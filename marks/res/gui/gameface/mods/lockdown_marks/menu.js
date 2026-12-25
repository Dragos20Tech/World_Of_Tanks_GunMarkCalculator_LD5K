// The menu of LocKDowN5K_'s marks of excellence panel. It draws what lockdown_marks/menu.py sends and reports every
// click; the preview's pictures and places are worked out there, by the code that also draws the panel in battle.
// engine, viewEnv and window.model belong to the game. The rules its page engine has are at the top of menu.css.
import { cardView, cardPictures } from './card.js';

const ACCENTS = { teal: '#55c9c1', green: '#98cc60', sand: '#ecc87c', blue: '#8aa8f0', orange: '#f7a55c', grey: '#b6c2cc', white: '#f4f7f6',
    black: '#9aa9be', red: '#ff7a78', gold: '#ffc938', lime: '#a6e03a', navy: '#8b9cf0', purple: '#b98bf5', pink: '#ff8fc3' };
const SHARES = ['65%', '85%', '95%', '100%']; // what the three marks take, and the best there is
const PATIENCE = 250; // milliseconds the preview waits for new pictures before it changes anyway

let start, state, text; // what Python sent: once, last, and the last as text
let config; // the settings as the player sees them, a moment ahead of Python
let scale = 1, zoom = 1; // the game's interface scale, and how much bigger or smaller than that the page is

/* the size of everything, in rem: the preview fills the left of the screen and the settings the right, whatever its shape */
const BEST = [1720, 960], LEAST = [1350, 910]; // the page grows until it fills the screen with this; with less than the other it gets smaller
const EDGE = 32, GAP = 24, BARS = 194, INSIDE = 58, GUTTER = 40; // beside the page, between its halves, the bars with the room at them, a card's borders and padding, between a card's halves
const page = {}, layouts = []; // the page's measures, and what follows them
let stage = [0, 0], mini = 0, card = [0, 0, 0, 0]; // the preview's picture, the small screen's width, and for the panel on a theme: the room it has, how wide the card is inside, the room over it

function arrange(width, height) {
    const both = width - 2 * EDGE - GAP, few = pick(both * 0.36, 440, 900), many = Math.min(Math.floor(both - few), 1500);
    page.right = many;
    page.left = Math.floor(Math.min(both - many, 900));
    page.all = page.left + GAP + page.right;
    page.edge = Math.floor((width - page.all) / 2);
    page.high = Math.floor(height - BARS);
    page.inside = page.right - INSIDE;
    page.half = (page.inside - GUTTER) / 2;
    page.tight = page.inside < 790; // a narrow screen: less beside each other, more under each other
    layouts.forEach((job) => job());
}

const down = (n) => Math.floor(n * 10) / 10; // so that a row of them never gets too long
const each = (room, count, between) => down((room - between * (count - 1)) / count);

function size(box, width, height) {
    if (width !== null) box.style.width = width + 'rem';
    if (height !== undefined) box.style.height = height + 'rem';
}

// The last card of a page of settings ends where the preview does, unless there is too much on it.
function finish(box, over, needs) {
    const cards = Array.prototype.slice.call(box.parentNode.children), before = cards.slice(0, cards.indexOf(box)).filter((card) => card.style.display !== 'none').length; // their borders are a pixel, not a rem
    const left = page.high - over + before * 2 * (1 - 1 / (scale * zoom));
    box.style.height = left >= needs ? left + 'rem' : 'auto';
}

/* small helpers */
const pick = (n, low, high) => Math.min(Math.max(n, low), high);
const commas = (n) => { let s = String(n); for (let i = s.length - 3; i > (n < 0 ? 1 : 0); i -= 3) s = s.slice(0, i) + ',' + s.slice(i); return s; }; // for whole numbers
const twoFrames = (job) => requestAnimationFrame(() => requestAnimationFrame(job));

function el(name, parent, words) {
    const box = document.createElement('div');
    box.className = name;
    if (words !== undefined) box.textContent = words;
    if (parent) parent.appendChild(box);
    return box;
}

function turn(box, name, on) {
    if (on) box.classList.add(name);
    else box.classList.remove(name);
}

function sound(name) {
    try {
        const played = engine.call('PlaySound', name);
        if (played && played.catch) played.catch(() => {});
    } catch (e) { /* a menu without a click sound still works */ }
}

function onClick(box, job) {
    box.addEventListener('click', (e) => { if (!e.button) { sound('play'); job(); } });
}

/* orders to Python: at most one of a kind per frame, each with a number that comes back in the state */
let orders = [], sent = 0, looks = 0;

function send(what, more, kind) {
    if (kind) orders = orders.filter((o) => o.kind !== kind);
    if (!orders.length) requestAnimationFrame(flush);
    orders.push({ kind, order: Object.assign({ do: what }, more) });
}

function flush() {
    const list = orders;
    orders = [];
    list.forEach((o) => { o.order.n = ++sent; window.model.onAction({ text: JSON.stringify(o.order) }); });
    keepLooking();
}

// The game says when the state changed, but it can say so before the new text is there: so look again for a while.
function keepLooking() {
    if (!looks) requestAnimationFrame(look);
    looks = 90;
}

function look() {
    read();
    looks = Math.max(0, looks - 1);
    if (looks) requestAnimationFrame(look);
}

function read() {
    const now = window.model && window.model.state;
    if (!now || now === text) return;
    text = now;
    state = JSON.parse(now);
    show();
    listen();
    if (writing && !state.typing && state.n >= sent && !orders.length) leave(); // Esc
    if (pointed && state.tip && state.tip.key === pointed.key) {
        pointed.answer = state.tip;
        showTip();
    }
    if (state.n >= sent && !orders.length) fill();
}

function set(key, value) {
    config[key] = value;
    controls[key](value);
    send('set', { key, value }, 'set ' + key);
}

/* dragging */
let held = null;

function draggable(box, move, down) {
    box.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        if (down) down(e.clientX, e.clientY);
        held = { move, box, sure: e.buttons > 0 }; // sure: the game tells which buttons are down
        turn(box, 'slider-held', true);
        move(e.clientX, e.clientY);
    });
}

function letGo() {
    if (!held) return;
    turn(held.box, 'slider-held', false);
    held = null;
    if (state.n >= sent && !orders.length) fill();
}

/* the mouse wheel over something that shows a size */
// the next value up or down, where the slider would also stop
function stop(key, more) {
    const step = start.steps[key];
    return pick((more ? Math.floor(config[key] / step) + 1 : Math.ceil(config[key] / step) - 1) * step, ...start.limits[key]);
}

function turnable(box, turned) {
    box.addEventListener('wheel', (e) => {
        if (!e.deltaY) return;
        e.stopPropagation();
        e.preventDefault(); // the page beside it stays where it is
        if (!held) turned(e.deltaY < 0);
    });
}

/* pictures: loaded out of sight first, so nothing blinks */
const pictures = {}, dressed = [];
let store, waiting = false, since = 0, first = 0, awaited = null; // since when it waits for the pictures of the last state, and of the first one that it could not show

const panelPicture = (name) => `${start.pictures}${name}.png`;

function want(url) {
    if (pictures[url] !== undefined) return pictures[url];
    pictures[url] = false;
    const img = document.createElement('img'), done = () => {
        pictures[url] = true;
        dressed.forEach((d) => { const all = [d.url].concat(d.coat.map((layer) => layer[0])); if (all.indexOf(url) >= 0 && all.filter((one) => !pictures[one]).length === 0) paint(d); });
        if (waiting) show();
        else if (late) dance();
        if (next && !waiting) play(next);
        if (pointed && pointed.answer) showTip();
    };
    img.className = 'stored';
    img.addEventListener('load', done);
    img.addEventListener('error', done);
    img.src = url;
    store.appendChild(img);
    return pictures[url];
}

function paint(d) {
    if (d.coat.length && !d.layers) d.layers = 'abcde'.split('').map(() => el('coat', d.box)); // the last one is the picture
    (d.layers || []).forEach((layer, i) => {
        const shown = d.coat.length && (i === 4 ? [d.url, 1] : d.coat[i]);
        layer.style.display = shown ? 'block' : 'none';
        if (!shown) return;
        layer.style.backgroundImage = `url("${shown[0]}")`;
        layer.style.opacity = String(shown[1]);
    });
    d.box.style.backgroundImage = d.coat.length ? 'none' : `url("${d.url}")`;
}

// A box that gets another picture now and then: it keeps the old one until the new one is there. In a colour that is mixed, the picture has its paint under it: coat.
function wearer(box) {
    const d = { box, url: '', coat: [], layers: null, now: '' };
    dressed.push(d);
    return (look) => {
        const { url, coat } = look.url ? look : { url: look, coat: [] }, now = url + coat.join();
        if (d.now === now) return;
        Object.assign(d, { now, url, coat });
        if ([url].concat(coat.map((layer) => layer[0])).filter((one) => !want(one)).length === 0) paint(d);
    };
}

// The job, when all these pictures are there, or after a moment without them. A newer job of the same name takes its place.
const waits = {};
function whenThere(name, urls, job) {
    const mine = waits[name] = {}, began = Date.now();
    const look = () => {
        if (waits[name] !== mine) return;
        if (urls.filter((url) => !want(url)).length && Date.now() - began < PATIENCE) setTimeout(look, 30);
        else job();
    };
    look();
}

function painter(parent) {
    const parts = start.parts.map((name) => {
        const box = el('part', parent);
        box.style.display = 'none';
        return { name, box, now: '', picture: '' };
    });
    const paint = (scene, f, plate) => parts.forEach((p) => {
        const s = scene[p.name], now = s ? s.join() + f + plate : '';
        if (now === p.now) return;
        p.now = now;
        p.box.style.display = s ? 'block' : 'none';
        if (!s) return;
        if (p.picture !== s[0]) {
            p.picture = s[0];
            p.box.style.backgroundImage = `url("${panelPicture(s[0])}")`;
        }
        p.box.style.left = s[1] * f + 'rem';
        p.box.style.top = s[2] * f + 'rem';
        p.box.style.width = s[3] * f + 'rem';
        p.box.style.height = s[4] * f + 'rem';
        p.box.style.opacity = String(p.name === 'plate' ? plate : s.length > 5 ? s[5] : 1);
    });
    const find = (name) => parts.find((p) => p.name === name);
    return { paint, box: (name) => find(name).box, wear: (name, picture) => { const p = find(name); p.picture = picture; p.box.style.backgroundImage = `url("${panelPicture(picture)}")`; } };
}

/* the preview */
let resized; // shows the size under the preview
let big, small, panel, unit = 1, shown = null, hopping = false;

// How big the panel is here: as in battle. On a small screen the biggest ones have no room for that, so they come closer to each other, and every one is still bigger than the one before.
function seen(real, room) {
    const now = real / room, most = now * start.limits.size[1] / state.config.size, free = 0.75;
    return most <= 1 || now <= free ? Math.min(real, room) : room * Math.min(free + (1 - free) * (now - free) / (most - free), 1);
}

function show() {
    let ready = true;
    Object.keys(state.scene).forEach((part) => { if (!want(panelPicture(state.scene[part][0]))) ready = false; });
    const now = Date.now();
    if (!ready && awaited !== state) { // every change gets its own time, but a stream of changes does not hold the preview up for long
        awaited = state;
        since = now;
        first = first || now;
        setTimeout(() => { if (waiting) show(); }, PATIENCE + 10);
    }
    waiting = !ready && now - since < PATIENCE && now - first < 3 * PATIENCE;
    if (waiting) return;
    awaited = null;
    first = 0;
    drawn = state;
    const [w, h] = state.size, f = unit = seen(1 / zoom, Math.min((stage[0] - 28) / w, (stage[1] - 24 - 52) / (h + state.rise))); // rise: how far a hat is over the panel's top; 52: the size under it
    panel.style.left = Math.round((stage[0] - w * f) / 2) + 'rem';
    panel.style.top = Math.round(Math.max(state.rise * f + 12, stage[1] * 0.37 - h * f / 2)) + 'rem'; // in the sky, over the village
    panel.style.width = w * f + 'rem';
    panel.style.height = h * f + 'rem';
    if (act && (state.mascot !== shown.mascot || !state.acts[act.name] || !rehearsed())) endAct();
    const dancing = steps();
    if (dancing !== danced) stand();
    big.paint(posed(), f, state.plate);
    if (dancing !== danced) dance();
    small.paint(state.scene, mini / state.screen[0], state.plate);
    const star = state.scene.face[0].indexOf('face_star') >= 0, won = shown && star && !shown.star, more = shown && state.damage > shown.damage;
    if (state.acts.boxes) {
        rehearsed(); // they start to load
        if (shown && shown.mascot !== state.mascot) play('hit'); // it introduces itself
        else if (won || more) play(won ? 'star' : 'hit');
    } else {
        next = '';
        if ((won || more) && state.config.reactions) hop(state.unit * f * 5, won ? 3 : 1);
    }
    shown = { damage: state.damage, star, mascot: state.mascot };
}

/* a character's acts: Python sends them with every change, worked out by the code that plays them in battle */
const RANK = ['idle', 'hit', 'star'], BORED = [3500, 7000]; // a later act may interrupt an earlier one; milliseconds until it does something by itself
let act = null, next = '', bored = 0; // act: its name, the moment it is at and the timer to the next one; next: the act that waits for its pictures
let drawn; // the state that shows: Python may have sent a newer one, whose pictures are still loading

// The preview's parts, with the character as it stands now.
function posed() {
    if (!act) return drawn.scene;
    const scene = Object.assign({}, drawn.scene), pose = drawn.acts[act.name][act.at][1];
    start.figure.forEach((layer) => { if (pose[layer] === undefined) delete scene[layer]; else scene[layer] = drawn.acts.boxes[pose[layer]]; });
    return scene;
}

// Every picture of its acts is there.
const rehearsed = () => drawn.acts.boxes.filter((box) => !want(panelPicture(box[0]))).length === 0;

function play(name) {
    next = '';
    if (!drawn.acts[name] || act && RANK.indexOf(name) <= RANK.indexOf(act.name)) return;
    if (!rehearsed()) {
        next = name;
        return;
    }
    if (act) clearTimeout(act.timer);
    act = { name, at: 0 };
    moment();
}

function moment() {
    big.paint(posed(), unit, drawn.plate);
    act.timer = setTimeout(() => {
        if (act.at + 1 < drawn.acts[act.name].length) act.at++;
        else endAct();
        if (act) moment();
        else big.paint(posed(), unit, drawn.plate);
    }, drawn.acts[act.name][act.at][0] * 1000);
}

function endAct() {
    clearTimeout(act.timer);
    act = null;
    bored = 0;
}

function passTime() {
    const now = Date.now();
    if (!drawn || !drawn.acts.boxes || act || !config.enabled) bored = 0;
    else if (!bored) bored = now + BORED[0] + Math.random() * (BORED[1] - BORED[0]);
    else if (now > bored) play('idle');
}

/* a theme for Christmas or New Year's Eve: its snow, its lights and its sleigh, on the ways they have in battle and in the same time */
let danced = '', round = 0, late = false, partners = []; // what is moving now, how often something began to move, whether it waits for its pictures, and the timers to the next moments

const steps = () => (drawn.moves.length ? JSON.stringify(drawn.moves) + unit : '');

// Everything stops, and is hidden until something shows it.
function stand() {
    partners.forEach(clearTimeout);
    partners = [];
    danced = '';
    round++;
    start.moving.forEach((name) => {
        const look = big.box(name).style;
        look.display = 'none';
        look.transition = 'none';
        look.transform = 'none';
        look.opacity = '1';
    });
}

function dance() {
    late = drawn.moves.filter((move) => !want(panelPicture(move[1]))).length > 0;
    if (late) return;
    const mine = ++round, f = unit;
    danced = steps();
    drawn.moves.forEach(([name, picture, width, height, way], i) => {
        const box = big.box(name);
        big.wear(name, picture);
        put(box, 0, 0, width * f, height * f);
        const go = (at) => {
            if (round !== mine) return;
            const [seconds, x, y, alpha] = way[at], next = () => go((at + 1) % way.length);
            box.style.transition = seconds ? `transform ${seconds}s linear, opacity ${seconds}s linear` : 'none';
            box.style.transform = `translate(${x * f}rem, ${y * f}rem)`;
            box.style.opacity = String(alpha);
            box.style.display = 'block';
            if (seconds) partners[i] = setTimeout(next, seconds * 1000);
            else twoFrames(next); // a jump: it must be there before it moves on
        };
        go(0);
    });
}

// The same little jump as in battle.
function hop(high, times, again) {
    if (hopping && !again) return;
    const move = (y, seconds) => start.figure.filter((name) => /^(face|nose|topper|skin.)$/.test(name)).forEach((name) => {
        const look = big.box(name).style;
        look.transition = `transform ${seconds}s`;
        look.transform = `translateY(${name === 'topper' ? y * 1.6 : y}rem)`;
    });
    hopping = true;
    move(-high, 0.09);
    setTimeout(() => move(0, 0.12), 100);
    setTimeout(() => { if (times > 1) hop(high, times - 1, true); else hopping = false; }, 260);
}

/* the parts settings are made of */
const controls = {}; // setting -> shows a value

function section(sheet, title) {
    const box = el('card section', sheet);
    layouts.push(() => size(box, page.right));
    if (title) el('section-title', box, title);
    return box;
}

// Two columns. share: how wide the left one is; without it they are the same.
function columns(box, share, name) {
    const sides = el(name ? 'sides ' + name : 'sides', box), left = el('side', sides), right = el('side side-right', sides);
    layouts.push(() => {
        const width = share ? share() : page.half;
        size(left, width);
        size(right, down(page.inside - GUTTER - width));
    });
    return [left, right];
}

function label(parent, words, key) {
    const box = el('label', parent), name = el('label-text', box, words);
    if (key) info(box, name, key);
    return box;
}

function slider(parent, low, high, step, moved) {
    const box = el('slider', parent), ticks = el('ticks', box), track = el('track', box), part = el('track-fill', track), knob = el('knob', box);
    let value = low, lines = '';
    el('knob-dot', knob);
    const draw = () => {
        const share = pick((value - low) / (high - low), 0, 1) * 100 + '%';
        part.style.width = share;
        knob.style.left = share;
    };
    draggable(box, (x) => {
        const r = track.getBoundingClientRect(), v = pick(low + Math.round(pick((x - r.left) / r.width, 0, 1) * (high - low) / step) * step, low, high);
        if (v === value) return;
        value = v;
        draw();
        moved(v);
    });
    return {
        show(v) { if (!held || held.box !== box) { value = v; draw(); } },
        range(most) { if (most !== high && (!held || held.box !== box)) { high = most; draw(); } },
        mark(list) {
            const now = list.join() + '/' + high;
            if (now === lines) return;
            lines = now;
            while (ticks.firstChild) ticks.removeChild(ticks.firstChild);
            list.forEach((n) => { el('tick', ticks).style.left = pick((n - low) / (high - low), 0, 1) * 100 + '%'; });
        },
    };
}

function slide(parent, key, unit, last) {
    const row = el(last ? 'row row-last' : 'row', parent), [low, high] = start.limits[key];
    const value = el('value', label(row, start.labels[key][0], key)), bar = slider(row, low, high, start.steps[key], (v) => set(key, v)), normal = start.defaults[key];
    if (normal > low && normal < high) bar.mark([normal]);
    controls[key] = (v) => { value.textContent = commas(v) + unit; bar.show(v); };
    return row;
}

function check(parent, key, last) {
    const row = el(last ? 'check-row check-last' : 'check-row', parent), box = el('check', row), square = el('check-box', box);
    el('check-tick', square);
    info(row, el('check-text', box, start.labels[key][0]), key);
    onClick(box, () => set(key, !config[key]));
    controls[key] = (v) => turn(box, 'check-on', v);
}

function choice(parent, names, picked) {
    const all = names.map((name, i) => {
        const box = el('radio', parent);
        el('radio-dot', el('radio-ring', box));
        el('radio-text', box, name);
        onClick(box, () => picked(i));
        return box;
    });
    return (chosen) => all.forEach((box, i) => turn(box, 'radio-on', i === chosen));
}

function radios(parent, key, values, names) {
    label(parent, start.labels[key][0], key);
    const show = choice(parent, names, (i) => set(key, values[i]));
    controls[key] = (v) => show(values.indexOf(v));
}

/* text fields. The page engine has them, but whether the letters reach a page of a mod is up to the game. So the keys come from lockdown_marks/menu.py as well: when
   one did and the field did not change by itself, the page writes the letters, and draws the field and its cursor. */
let writing = null, native = null, heard = 0, unsure = 0; // the field the player is in; whether the engine writes (null: not known yet); the last key from Python

// value: what is in it at first; most: how many letters fit; say(value): the player changed it; left(): the player has left it; many: it has many lines; whole: the
// first key replaces all of it.
function writer(parent, { value, most, say, left, many, whole }) {
    const box = el(many ? 'field field-many' : 'field', parent), input = document.createElement(many ? 'textarea' : 'input'), drawing = el('field-text', box), hint = el('field-hint', box);
    const changed = [];
    let caret = value.length, chosen = false; // chosen: all of it is, so the next letter replaces it
    input.className = 'field-input';
    if (!many) input.type = 'text';
    input.maxLength = most;
    input.value = value;
    box.insertBefore(input, drawing);
    const show = () => {
        const own = native === false, here = own && writing === field;
        input.style.display = own ? 'none' : 'block';
        drawing.style.display = own ? 'block' : 'none';
        if (own) drawing.textContent = here && !chosen ? value.slice(0, caret) + '|' + value.slice(caret) : value;
        turn(drawing, 'field-chosen', here && chosen && value !== '');
        hint.style.display = value || here ? 'none' : 'block';
        turn(box, 'field-on', writing === field);
        if (own && here && many) drawing.scrollTop = caret === value.length ? drawing.scrollHeight : drawing.scrollTop;
    };
    const change = (now, mine) => {
        value = now;
        caret = Math.min(caret, value.length);
        show();
        changed.forEach((job) => job(value));
        if (mine) say(value);
    };
    const field = {
        box, show, hint: (words) => { hint.textContent = words; }, value: () => value, input,
        onChange(job) { changed.push(job); job(value); },
        set(now) { if (now === value) return; input.value = now; caret = now.length; change(now); },
        enter() { chosen = Boolean(whole); if (chosen && native !== false) setTimeout(() => { if (writing === field) input.select(); }, 30); }, // after the click, which would put the cursor somewhere
        left() { chosen = false; show(); if (left) left(); },
        // a key from Python: a letter, or the name of a key
        key(name) {
            if (chosen) {
                chosen = false;
                if (name.length < 3 || name === 'BACKSPACE' || name === 'DELETE') { input.value = ''; caret = 0; change('', name.length > 2); }
            }
            const before = value.slice(0, caret), after = value.slice(caret), back = before.slice(0, -1), pair = /[\uD800-\uDBFF]$/.test(back) ? before.slice(0, -2) : back;
            const line = before.lastIndexOf('\n') + 1, end = after.indexOf('\n') < 0 ? value.length : caret + after.indexOf('\n');
            const add = (letters) => { if (value.length + letters.length <= most) { caret += letters.length; input.value = before + letters + after; change(input.value, true); } };
            if (name === 'BACKSPACE') { if (caret) { caret = pair.length; input.value = pair + after; change(input.value, true); } }
            else if (name === 'DELETE') { if (after) { input.value = before + after.slice(1); change(input.value, true); } }
            else if (name === 'LEFTARROW') caret = Math.max(0, caret - 1);
            else if (name === 'RIGHTARROW') caret = Math.min(value.length, caret + 1);
            else if (name === 'HOME') caret = line;
            else if (name === 'END') caret = end;
            else if (name === 'RETURN' || name === 'NUMPADENTER') { if (many) add('\n'); else { leave(); return; } }
            else add(name);
            show();
        },
    };
    input.addEventListener('input', () => {
        if (native === null) { native = true; send('typing', { value: 'page' }, 'typing'); }
        caret = input.value.length;
        change(input.value.slice(0, most), true);
    });
    input.addEventListener('keydown', (e) => { if (!many && e.keyCode === 13) leave(); });
    box.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        if (writing === field && chosen) { chosen = false; show(); }
        enter(field);
    });
    input.addEventListener('focus', () => { if (writing !== field) enter(field); });
    return field;
}

const leave = () => enter(null);

function enter(field) {
    if (writing === field) {
        if (field && native !== false) field.input.focus();
        return;
    }
    const before = writing;
    writing = field;
    if (before) { before.input.blur(); before.left(); }
    if (field) {
        field.enter();
        if (native !== false) field.input.focus();
        field.show();
    }
    send('typing', { value: field ? native === null ? 'ask' : native ? 'page' : 'own' : null }, 'typing');
}

// The keys Python has heard of since the last time.
function listen() {
    const fresh = state.typed.filter((key) => key[0] > heard);
    if (native === true || !writing) {
        if (fresh.length) heard = fresh[fresh.length - 1][0];
        return;
    }
    if (!fresh.length) return;
    if (native === false) {
        fresh.forEach((key) => writing && writing.key(key[1]));
        heard = fresh[fresh.length - 1][0];
    } else if (!unsure && fresh.some((key) => key[1].length < 3 || key[1] === 'BACKSPACE' && writing.value())) unsure = setTimeout(() => {
        // a letter that nobody has written: from now on the page does
        unsure = 0;
        if (native !== null || !writing) return;
        native = false;
        writing.input.blur();
        send('typing', { value: 'own' }, 'typing');
        listen();
    }, 150);
}

/* colours. A mark's own one is kept as '#rrggbb', or '#rrggbbaa' when it is see-through. The picker thinks in hue (0 to 360), strength, light and opacity (0 to 1) */
const inHex = (n) => ('0' + Math.round(n).toString(16)).slice(-2);
const toRgb = ({ h, s, v }) => [5, 3, 1].map((turn) => { const k = (turn + h / 60) % 6; return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))); });
const toHex = (c) => '#' + toRgb(c).map(inHex).join('') + (Math.round(c.a * 255) < 255 ? inHex(c.a * 255) : '');

function fromRgb([r, g, b], a, was) {
    const v = Math.max(r, g, b), d = v - Math.min(r, g, b);
    const h = !d ? was ? was.h : 0 : 60 * (v === r ? ((g - b) / d + 6) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4);
    return { h, s: v ? d / v : was ? was.s : 0, v: v / 255, a }; // a grey keeps the hue there was, and black also its strength: so the knobs stay where they are
}

const fromHex = (hex, was) => { const n = [1, 3, 5, 7].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)); return fromRgb(n, hex.length > 7 ? n[3] / 255 : 1, was); };
const toHsl = ({ s, v }) => { const l = v * (1 - s / 2), m = Math.min(l, 1 - l); return [m > 1e-9 ? (v - l) / m : 0, l]; };
const fromHsl = (h, s, l, a) => { const v = l + s * Math.min(l, 1 - l); return { h, s: v ? 2 * (1 - l / v) : 0, v, a }; };
const percent = (n) => Math.round(n * 100) + '%', solid = (c) => ', ' + c.a.toFixed(2), hue = (c) => Math.round(c.h) % 360 + '\u00b0, ';

// the ways to write a colour: [its name, how it is shown]
const CODES = [
    ['HEX', (c) => toHex(c).toUpperCase()],
    ['RGB', (c) => toRgb(c).map(Math.round).join(', ')],
    ['RGBA', (c) => toRgb(c).map(Math.round).join(', ') + solid(c)],
    ['HSL', (c) => hue(c) + toHsl(c).map(percent).join(', ')],
    ['HSLA', (c) => hue(c) + toHsl(c).map(percent).join(', ') + solid(c)],
    ['HSV', (c) => hue(c) + percent(c.s) + ', ' + percent(c.v)],
    ['CMYK', (c) => toRgb(c).map((n) => percent(c.v ? 1 - n / 255 / c.v : 0)).join(', ') + ', ' + percent(1 - c.v)],
];

// What the player wrote, in the way of the box or in any other one that says so itself: '#5cf', 'rgba(85, 201, 193, 80%)', 'hsl(176 52% 56%)'. null: not a colour (yet).
function readColour(words, code, was) {
    let line = words.trim().toLowerCase(), kind = code.slice(0, 3).toLowerCase();
    const named = /^(rgb|hsl|hsv|hsb|cmyk)a?\s*[(:]?/.exec(line);
    if (line[0] === '#' || kind === 'hex' && !named) {
        let hex = line.replace(/^#/, '');
        if (!/^([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(hex)) return null;
        if (hex.length < 6) hex = hex.replace(/./g, '$&$&');
        return fromHex('#' + hex, was);
    }
    if (named) { kind = named[1].slice(0, 3); line = line.slice(named[0].length); }
    line = line.replace(/\)\s*;?$/, '').replace(/\u00b0|deg/g, ' ');
    if (!/^[\d\s.,;/%+-]+$/.test(line)) return null;
    const parts = line.match(/[+-]?(\d+\.?\d*|\.\d+)%?/g) || [], count = kind === 'cmy' ? 4 : 3;
    if (parts.length === count + 2 && /^[01]$/.test(parts[count])) parts.splice(count, 2, parts[count] + '.' + parts[count + 1]); // 0,8 is 0.8 in many countries
    if (parts.length !== count && parts.length !== count + 1) return null;
    const n = parts.map(Number.parseFloat), share = (i) => pick(parts[i].indexOf('%') < 0 && parts[i].indexOf('.') >= 0 && n[i] <= 1 ? n[i] : n[i] / 100, 0, 1), turned = (n[0] % 360 + 360) % 360;
    const a = parts.length > count ? pick(parts[count].indexOf('%') >= 0 || n[count] > 1 ? n[count] / 100 : n[count], 0, 1) : was.a;
    if (kind === 'rgb') return fromRgb([0, 1, 2].map((i) => pick(parts[i].indexOf('%') < 0 ? n[i] : n[i] * 2.55, 0, 255)), a, was);
    if (kind === 'hsl') return fromHsl(turned, share(1), share(2), a);
    if (kind === 'cmy') return fromRgb([0, 1, 2].map((i) => 255 * (1 - share(i)) * (1 - share(3))), a, was);
    return { h: turned, s: share(1), v: share(2), a };
}

/* the colour of the mascot and of the gun. There are pictures in the ready colours; any other one is mixed from up to four pictures that lie over each other, as
   panel.mix() in lockdown_marks/panel.py says, and so is the paint of a nation's tanks on the mascot */
const own = (v) => v[0] === '#', cloth = (v) => (v.slice(0, 5) === 'flag_' ? v.slice(5) : ''); // a colour of the player's own; a mark that wears a country's flag
const mixed = (colour) => (own(colour) ? colour : start.army[colour] || '');

// [[which of the eight purest colours, how solid]], from the lowest to the highest
function blend(hex) {
    const [[low, least], [middle], [high, most]] = [1, 3, 5].map((i, k) => [Number.parseInt(hex.slice(i, i + 2), 16) / 255, 'rgb'[k]]).sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1));
    const layers = [];
    let left = 1;
    [['w', low], [{ r: 'c', g: 'm', b: 'y' }[least], middle - low], [most, high - middle], ['k', 1 - high]].forEach(([letter, part]) => {
        layers.unshift([letter, left > 1e-9 ? Math.min(1, part / left) : 0]);
        left -= part;
    });
    return layers.filter((layer) => layer[1] > 0.002);
}

// what a wearer puts on: one picture, or the one without paint and its coat. name(end) is the picture's address, coat(end) the one of its paint
function inColour(colour, name, coat) {
    const hex = mixed(colour);
    return hex ? { url: name('_own'), coat: blend(hex).map(([letter, solid]) => [coat('_tint_' + letter), solid]) } : name(colour);
}

// The page itself takes the mascot's colour, light enough to be seen on the dark.
function accent(colour) {
    const hex = mixed(colour);
    if (!hex) return ACCENTS[colour];
    const rgb = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)), light = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255, more = Math.max(0, (0.6 - light) / (1 - light));
    return '#' + rgb.map((n) => inHex(n + (255 - n) * more)).join('');
}

// the ready colours in the picker: greys, and twelve hues from pale to dark
const HUES = [0, 22, 40, 54, 82, 128, 164, 188, 210, 236, 274, 326], TONES = [[0.28, 1], [0.55, 1], [0.8, 1], [1, 0.92], [1, 0.7], [0.95, 0.46]];
const CHART = [HUES.map((_, i) => ({ h: 0, s: 0, v: 1 - i / 11 }))].concat(TONES.map(([s, v]) => HUES.map((h) => ({ h, s, v }))));

/* explanations: a picture of what the setting does, a caption under each of its scenes, and the text */
const SCENES = 456, BETWEEN = 8, TICKED = ['locked', 'guide', 'show_change', 'show_damage', 'festive_hat', 'festive_gun', 'festive_motion']; // rem; and the pictures that show a setting ticked and unticked
let tipBox, tipBack, tipScenes, tipFront, tipCaptions, tipText, pointed = null; // pointed: the i the box belongs to, its setting, and what Python said about it

const across = (count) => (SCENES - BETWEEN * (count - 1)) / count;

// Python lays out the player's own panel in every scene: lockdown_marks/lessons.py
function explain(key) {
    const captions = start.texts.pictures[key];
    tipCaptions.textContent = '';
    captions.forEach((words, i) => {
        const box = el(captions.length > 2 ? 'tip-caption tip-caption-narrow' : 'tip-caption', tipCaptions);
        box.style.width = across(captions.length) + 'rem';
        if (i) box.style.marginLeft = BETWEEN + 'rem';
        if (TICKED.indexOf(key) >= 0) {
            const square = el('check-box tip-check', box);
            el('check-tick', square);
            turn(box, 'check-on', !i);
        }
        el('tip-words', box, key === 'sunglasses' ? words.replace('%s', commas(config.sunglasses)) : words);
    });
    tipText.textContent = start.labels[key][1];
    send('tip', { key }, 'tip');
}

function put(box, left, top, width, height) {
    box.style.left = left + 'rem';
    box.style.top = top + 'rem';
    box.style.width = width + 'rem';
    box.style.height = height + 'rem';
}

// The answer is there: the box shows when its pictures are ready, or after a moment without them.
function showTip() {
    const tip = pointed.answer;
    let ready = true;
    [tip.back, tip.front].forEach((name) => { if (name && !want(start.own + name)) ready = false; });
    tip.scenes.forEach((scene) => scene.parts.forEach((part) => { if (!want(panelPicture(part[0]))) ready = false; }));
    if (!ready && Date.now() - pointed.since < PATIENCE) return;
    pointed.answer = null;
    tipBack.style.backgroundImage = `url("${start.own}${tip.back}")`;
    tipFront.style.display = tip.front ? 'block' : 'none';
    if (tip.front) tipFront.style.backgroundImage = `url("${start.own}${tip.front}")`;
    tipScenes.textContent = '';
    const w = across(tip.scenes.length);
    tip.scenes.forEach((scene, i) => {
        const cell = el('tip-scene', tipScenes);
        put(cell, i * (w + BETWEEN), 0, w, 148);
        scene.under.forEach((f) => put(el('tip-gone', cell), ...f));
        scene.parts.forEach((part) => {
            const box = el('part', cell);
            box.style.backgroundImage = `url("${panelPicture(part[0])}")`;
            put(box, part[1], part[2], part[3], part[4]);
            if (part[5] !== 1) box.style.opacity = String(part[5]);
        });
        scene.lost.forEach((f) => put(el('tip-gone', cell), ...f));
        scene.over.forEach(([x, y, width, height]) => {
            put(el('tip-ring-edge', cell), x - 2.4, y - 2.4, width + 4.8, height + 4.8);
            put(el('tip-ring', cell), x - 1.2, y - 1.2, width + 2.4, height + 2.4);
        });
    });
    tipBox.style.display = 'block';
    tipBox.style.opacity = '0';
    twoFrames(placeTip);
}

function hideTip() {
    pointed = null;
    tipBox.style.display = 'none';
    send('tip', { key: null }, 'tip');
}

function info(row, name, key) {
    if (!start.labels[key][1]) return;
    const mark = el('info', row);
    el('info-dot', mark);
    el('info-stem', mark);
    [mark, name].forEach((box) => {
        box.addEventListener('mouseover', () => {
            if (pointed && pointed.mark === mark) return;
            pointed = { mark, key, answer: null, since: Date.now() };
            tipBox.style.display = 'none';
            explain(key);
            setTimeout(() => { if (pointed && pointed.answer) showTip(); }, PATIENCE + 10);
        });
        box.addEventListener('mouseout', hideTip);
    });
}

// Beside the i; where there is no room, under or over its line.
function placeTip() {
    if (!pointed) return;
    const r = pointed.mark.getBoundingClientRect(), t = tipBox.getBoundingClientRect(), w = document.body.offsetWidth, h = document.body.offsetHeight, gap = r.width * 0.7;
    const beside = r.right + gap + t.width + gap <= w, below = r.bottom + gap + t.height + gap <= h;
    tipBox.style.left = (beside ? r.right + gap : w - gap - t.width) + 'px';
    tipBox.style.top = (beside ? pick(r.top - gap, gap, Math.max(gap, h - gap - t.height)) : below ? r.bottom + gap : Math.max(gap, r.top - gap - t.height)) + 'px';
    tipBox.style.opacity = '1';
}

/* the page */
let fill = () => {}, layBar = () => {};
const COLOURED = ['tank', 'marks', 'panel', 'garage']; // the tabs whose picture has the player's colour in it
const TAB_ICONS = [20, 24, 28, 32, 38, 44, 54, 64]; // pixels: the sizes there are, so that they are always sharp

// The portrait of LocKDowN5K_ in the corner. The picture stands still; the banknotes and the stars around it are a film: FILM pictures in rows, of which one sees a single one.
const FILM = 60, ROW = 10, FRAME = 4000 / FILM, FACE = 64; // FACE: rem, as in menu.css. The pictures come from source/portrait.js

function portrait(parent) {
    const box = el('me', parent), film = el('me-film', el('me-window', box));
    el('me-ring', box);
    const show = () => {
        const now = Math.floor(Date.now() / FRAME) % FILM;
        film.style.transform = `translate(${-FACE * (now % ROW)}rem, ${-FACE * Math.floor(now / ROW)}rem)`;
        setTimeout(show, FRAME - Date.now() % FRAME + 1);
    };
    show();
}

function build() {
    const t = start.texts, menu = el('menu', document.body);
    store = el('store', document.body);

    const top = el('top', menu), brand = el('brand', top);
    portrait(brand);
    const title = el('brand-name', brand, t.name);
    const cross = el('close', top);
    el('close-line close-a', cross);
    el('close-line close-b', cross);
    onClick(cross, () => send('cancel'));

    const column = el('column', menu), scroll = el('scroll', column);
    const sheets = start.tabs.map(() => el('sheet', scroll)), tabs = el('tabs', top), icons = [];
    const names = start.tabs.map((name, i) => {
        const tab = el('tab' + (i ? '' : ' tab-first') + (i === start.tabs.length - 1 ? ' tab-last' : ''), tabs), box = el('tab-icon', tab);
        icons.push({ name, box, wear: wearer(box), word: el('tab-name', tab, t['tab_' + name]) });
        onClick(tab, () => open(i));
        return tab;
    });
    layouts.push(() => {
        const close = page.edge + page.all - 48;
        brand.style.left = page.edge + 'rem';
        cross.style.left = close + 'rem';
        column.style.left = page.edge + 'rem';
        size(column, page.all, page.high);
        scroll.style.left = page.left + GAP + 'rem';
        size(scroll, page.right, page.high);
        // the tabs are over the settings; on a narrow screen they begin right after the title
        const wide = (page.right - 48 - GAP) / names.length >= 126, first = page.edge + (wide ? page.left + GAP : TITLE), dot = scale * zoom, lay = (from, needs) => {
            const all = close - GAP - from, even = all / names.length, some = needs && Math.max(...needs) > even ? (all - needs.reduce((a, b) => a + b)) / names.length : null;
            tabs.style.left = from + 'rem';
            names.forEach((tab, i) => size(tab, down(some === null ? even : needs[i] + some)));
        };
        turn(tabs, 'tabs-tight', !wide);
        lay(first);
        // a picture is shown with as many pixels as it has
        const best = wide ? 29 : 27;
        icons.forEach((icon) => {
            icon.pixels = TAB_ICONS.reduce((a, b) => (Math.abs(b / dot - best) < Math.abs(a / dot - best) ? b : a), TAB_ICONS[0]);
            size(icon.box, icon.pixels / dot, icon.pixels / dot);
        });
        // all tabs are as wide as each other, unless a language has a word that is too long for that
        twoFrames(() => lay(wide ? first : Math.ceil(title.getBoundingClientRect().right / dot) + 24, icons.map((icon) => icon.pixels / dot + (icon.word.getBoundingClientRect().width / dot || 0) + 24)));
    });
    let opened = 0;
    const closers = []; // what the tabs do when the player opens another one
    const open = (i) => {
        if (i !== opened) send('tab', { value: start.tabs[i] }, 'tab'); // for the marks, the preview gets a tank that has all of them
        opened = i;
        leave();
        closers.forEach((job) => job());
        names.forEach((tab, k) => turn(tab, 'tab-on', k === i));
        sheets.forEach((sheet, k) => turn(sheet, 'sheet-on', k === i));
        scroll.scrollTop = 0;
        twoFrames(layBar);
    };

    preview(column, t);
    const pages = { tank, digits: numbers, marks, panel: place, christmas: festive, new_year: festive, garage: inGarage, feedback: letter };
    start.tabs.forEach((name, i) => pages[name](sheets[i])); // the tab for Christmas is there from 20 to 26 December only, and the one for New Year's Eve from 27 December to 2 January
    const sized = controls.size;
    controls.size = (v) => { sized(v); resized(); }; // the slider and the buttons in the preview say the same
    scrollbar(menu, scroll);

    const bottom = el('buttons', el('bottom', menu)), plain = el('button button-plain', bottom, t.defaults), right = el('buttons-right', bottom);
    const ok = el('button button-main', right, t.ok), cancel = el('button', right, t.cancel), apply = el('button', right, t.apply);
    layouts.push(() => { bottom.style.left = page.edge + 'rem'; size(bottom, page.all); });
    onClick(plain, () => send('defaults'));
    onClick(ok, () => send('ok'));
    onClick(cancel, () => send('cancel'));
    apply.addEventListener('click', () => { if (state.changed) { sound('play'); send('apply'); } });

    tipBox = el('tip', menu);
    const picture = el('tip-picture', tipBox);
    tipBack = el('tip-layer', picture);
    tipScenes = el('tip-layer', picture);
    tipFront = el('tip-layer', picture);
    start.backs.forEach((name) => want(start.own + name)); // there when the player points at an i
    tipCaptions = el('tip-captions', tipBox);
    tipText = el('tip-text', tipBox);
    open(0);

    const others = fill;
    fill = () => {
        config = Object.assign({}, state.config);
        Object.keys(controls).forEach((key) => controls[key](config[key]));
        others();
        turn(apply, 'button-idle', !state.changed);
        icons.forEach((icon) => {
            const name = (end) => `${start.own}tab_${icon.name}${end && end[0] !== '_' ? '_' + end : end}_${icon.pixels}.png`;
            icon.wear(COLOURED.indexOf(icon.name) < 0 ? name('') : inColour(config.colour, name, name));
        });
    };

    // the mascot, its colour and its gun's, and what it does
    function tank(sheet) {
        const first = section(sheet), head = el('head', first);
        el('section-title', head, t.card_mascot);
        check(el('head-right', head), 'mascot_auto', true);
        const before = controls.mascot_auto;
        // five for the classes of tanks, and the characters, which are for all of them
        const classes = start.mascots.length - start.characters.length, lines = t.kinds.map((words, i) => { el(i ? 'kinds-title kinds-next' : 'kinds-title', first, words); return el('mascots', first); });
        const kinds = start.mascots.map((name, i) => {
            const own = i >= classes, box = el(own ? 'kind kind-wide' : 'kind', lines[own ? 1 : 0]), picture = el('kind-picture', box), wear = wearer(picture), low = el('kind-low', box);
            if (!own) el('kind-sign', low).style.backgroundImage = `url("${start.own}class_${name}.png")`;
            el('kind-name', low, t.mascots[i]);
            if (own) el('kind-tale', low, t.tales[i - classes]);
            onClick(box, () => { config.mascot_auto = false; controls.mascot_auto(false); set('mascot', name); });
            return { name, box, wear, picture, low };
        });
        // on a narrow screen the characters stand in two rows of two
        const extra = el('mascots mascots-next', first), cast = kinds.slice(classes);

        // any other colour for one of the two: the picker takes the place of the mascots
        const card = section(sheet), picker = palette(card, (colour) => pickedNow(colour), null, () => pickFor(''), t.pick_done, true);
        card.style.display = 'none';
        let picked = ''; // the setting that is in it
        const anys = {};

        let [left, right] = columns(section(sheet, t.card_colours));
        const row = el('row row-last', left), value = el('value', label(row, start.labels.colour[0]));
        let colours;
        const all = start.colours.map((colour, i) => {
            if (i % 7 === 0) colours = el('paints', row);
            const box = el('colour', colours), picture = el('colour-tank', box), wear = wearer(picture);
            onClick(box, () => set('colour', colour));
            if (i % 7 === 6) more('colour', colours, value, i > 6);
            return { colour, box, wear, picture };
        });
        const under = el('row row-last', right), gun = el('value', label(under, start.labels.gun[0]));
        let guns, same, sameBox;
        const barrels = start.guns.map(([name, light, dark], i) => {
            if (i % 8 === 0) guns = el('paints', under);
            const box = el('gun', guns);
            if (i) {
                const bar = el('gun-bar', box);
                bar.style.backgroundColor = light;
                el('gun-low', bar).style.backgroundColor = dark;
            } else same = wearer(sameBox = el('gun-tank', box));
            onClick(box, () => setGun(name));
            if (i % 8 === 7) more('gun', guns, gun, i > 7);
            return box;
        });
        function setGun(name) {
            if (start.season && config[start.season.key] !== start.season.names[0]) { config.festive_gun = false; controls.festive_gun(false); } // the theme's own gun would hide it
            set('gun', name);
        }
        function pickedNow(colour) { if (picked === 'gun') setGun(colour); else set('colour', colour); }
        // at the end of the two rows: the button for any other colour, and under it the die
        function more(key, line, says, second) {
            const show = () => controls[key](config[key]);
            if (second) {
                const die = dice(line, key);
                die.addEventListener('mouseover', () => { says.textContent = t.surprise; });
                die.addEventListener('mouseout', show);
                anys[key].die = die;
                return;
            }
            const box = el('paint any-one', line), chip = el('any-chip', box), paint = el('any-paint', chip);
            box.addEventListener('mouseover', () => { says.textContent = t.any_colour; });
            box.addEventListener('mouseout', show);
            onClick(box, () => pickFor(picked === key ? '' : key));
            anys[key] = { box, show(v) {
                turn(box, 'paint-on', own(v));
                paint.style.display = own(v) ? 'block' : 'none';
                if (own(v)) paint.style.backgroundColor = v;
                if (picked === key) picker.follow(hexOf(v));
            } };
        }
        // a ready colour's own one, for the picker
        const hexOf = (v) => mixed(v) || (start.guns.find((c) => c[0] === (v === start.guns[0][0] ? config.colour : v)) || ['', mixed(config.colour)])[1].toLowerCase();
        function pickFor(key) {
            leave();
            picked = key;
            Object.keys(anys).forEach((name) => turn(anys[name].box, 'any-open', name === key));
            first.style.display = key ? 'none' : 'block';
            card.style.display = key ? 'block' : 'none';
            if (key) picker.open(start.labels[key][0], hexOf(config[key]), ready);
            twoFrames(layBar);
        }
        // every picture that a mixed colour can need, so that the preview follows the pointer at once
        function ready() {
            const folder = state.scene.barrel[0].split('/')[0], names = ['skin_' + state.mascot, 'collar', 'fill', 'goal'];
            names.forEach((name) => 'krgbcmyw'.split('').forEach((c) => want(panelPicture(`${folder}/${name}_tint_${c}`))));
            names.slice(1).forEach((name) => want(panelPicture(`${folder}/${name}_own`)));
        }
        // the pictures on the buttons are the player's own mascot, so every one of them follows the others
        const dress = () => {
            const mascot = config.mascot_auto ? state.mascot : config.mascot;
            kinds.forEach((k) => { k.wear(face(config.colour, k.name, 'grin', k.wide)); turn(k.box, 'kind-on', k.name === mascot); });
            all.forEach((c) => { c.wear(face(c.colour, mascot, 'grin', c.wide)); centre(c.picture, mascot, c.wide, true); turn(c.box, 'colour-on', c.colour === config.colour); });
            same(face(config.colour, mascot, 'grin', 47));
            centre(sameBox, mascot, 47, true);
        };
        controls.mascot = dress;
        controls.mascot_auto = (v) => { before(v); dress(); };
        controls.colour = (v) => {
            dress();
            value.textContent = own(v) ? v.toUpperCase() : start.army[v] ? t.nations[start.patterns.indexOf(v)] : t.colours[start.colours.indexOf(v)]; // the paint of a faction's tanks comes with a click in the tab of the marks
            anys.colour.show(v);
            document.documentElement.style.setProperty('--accent', accent(v));
        };
        controls.gun = (v) => {
            barrels.forEach((box, i) => turn(box, 'gun-on', start.guns[i][0] === v));
            gun.textContent = own(v) ? v.toUpperCase() : start.army[v] ? t.nations[start.patterns.indexOf(v)] : t.guns[start.guns.findIndex((c) => c[0] === v)];
            anys.gun.show(v);
        };

        const last = section(sheet, t.card_moods);
        [left, right] = columns(last);
        check(left, 'reactions', true);
        const glasses = slide(right, 'sunglasses', '', true), was = controls.reactions;
        controls.reactions = (v) => { was(v); turn(glasses, 'dim', !v); };

        layouts.push(() => {
            const rows = page.tight ? 2 : 1, spare = page.high - 729 - (rows - 1) * 114, tile = 48 + pick(spare * 0.12, 0, 16); // spare: what is left when everything has its smallest size; tile: a colour's height
            const high = 104 + pick(spare * (spare < 0 ? 1 : 0.4), -20, 70), highOwn = 104 + pick(spare * 0.36, 0, 46) / rows, wide = each(page.inside, classes, 10), wideOwn = each(page.inside, cast.length / rows, 12);
            turn(first, 'kinds-tight', page.tight);
            kinds.slice(0, classes).forEach((k) => {
                const picture = Math.min(high - 38, (wide - 12) / HEAD);
                size(k.box, wide, high);
                k.wide = picture * HEAD;
                size(k.picture, k.wide, picture);
                k.picture.style.marginLeft = (wide - 4 - k.wide) / 2 + 'rem';
                k.picture.style.marginTop = (high - 30 - picture) / 2 + 'rem';
            });
            extra.style.display = rows > 1 ? 'flex' : 'none';
            cast.forEach((k, i) => {
                const line = rows > 1 && i > 1 ? extra : lines[1];
                if (k.box.parentNode !== line) line.appendChild(k.box);
                k.wide = Math.min((highOwn - 8) * HEAD, wideOwn - 114);
                size(k.box, wideOwn, highOwn);
                size(k.picture, k.wide, k.wide / HEAD);
                size(k.low, wideOwn - k.wide - 14);
            });
            const colour = each(page.half, 8, 6);
            all.forEach((c) => {
                c.wide = Math.min(colour - 8, (tile - 10) * HEAD);
                size(c.box, colour, tile);
                size(c.picture, c.wide, c.wide / HEAD);
                centre(c.picture, config.mascot_auto ? state.mascot : config.mascot, c.wide, true);
            });
            size(anys.colour.box, colour, tile);
            size(anys.colour.die, colour, tile);
            const gun = each(page.half, 9, 8);
            size(anys.gun.box, gun, tile);
            size(anys.gun.die, gun, tile);
            const tall = 142 + high + rows * highOwn + (rows - 1) * 10; // the picker and the card with the mascots are as high, so that nothing under them moves
            size(first, null, tall);
            size(card, null, tall);
            picker.lay(tall - 76);
            barrels.forEach((box, i) => { size(box, gun, tile); if (i) size(box.firstChild, gun - 12, tile - 16); });
            size(sameBox, Math.min(47, gun - 5), Math.min(47, gun - 5) / HEAD);
            finish(last, 142 + high + rows * highOwn + (rows - 1) * 10 + 115 + 2 * tile + 32, 130);
        });
    }

    // how the digits look, and which numbers there are
    function numbers(sheet) {
        const first = section(sheet, t.card_digits), last = section(sheet, t.card_numbers);
        label(first, start.labels.digits[0]);
        let line;
        const all = start.styles.map((name, i) => {
            if (i % 3 === 0) line = el('styles', first);
            const box = el('style', line), picture = el('style-picture', box);
            picture.style.backgroundImage = `url("${start.own}digits_${name}.png")`;
            el('style-name', box, t.styles[i]);
            onClick(box, () => set('digits', name));
            return { box, picture };
        });
        controls.digits = (v) => all.forEach((style, i) => turn(style.box, 'style-on', start.styles[i] === v));
        let [left, right] = columns(first, null, 'under');
        slide(left, 'big', '%', true);
        slide(right, 'small', '%', true);
        layouts.push(() => {
            const wide = each(page.inside, 3, 12), high = pick((page.high - 380) / 2, 84, wide * 0.56), picture = Math.min(wide - 26, (high - 40) * SAMPLE);
            all.forEach((style) => {
                size(style.box, wide, high);
                size(style.picture, picture, picture / SAMPLE);
                style.picture.style.marginLeft = (wide - 4 - picture) / 2 + 'rem';
                style.picture.style.marginTop = (high - 30 - picture / SAMPLE) / 2 + 'rem';
            });
            finish(last, 184 + 2 * high + 16, 168);
        });

        [left, right] = columns(last, () => page.half - (page.tight ? 16 : 0));
        check(left, 'show_change');
        check(left, 'show_damage', true);
        radios(right, 'show_needed', start.needed, t.needed);
    }

    // a die that rolls when it is clicked, and picks a random colour for one mark, or for all three
    function dice(parent, mark, words) { // mark: or the mascot, or its gun
        const button = el(words ? 'paint lucky' : 'paint', parent), die = el('lucky-die', button), look = (i, angle) => { die.style.backgroundImage = `url("${start.own}dice_${i + 1}.png")`; die.style.transform = `rotate(${angle}deg)`; };
        let side = Math.max(start.marks.indexOf(mark) * 2, mark === 'colour' ? 1 : mark === 'gun' ? 3 : mark ? 0 : 4);
        const roll = (left) => {
            side = (side + 1 + Math.floor(Math.random() * 5)) % 6; // never the same one twice
            look(side, left && (left % 2 ? 18 : -18));
            if (left) setTimeout(() => roll(left - 1), 65);
        };
        look(side, 0);
        if (words) el('lucky-words', button, words);
        onClick(button, () => { roll(5); send('random', { value: mark }); });
        return button;
    }

    // what the marks look like, and a colour for each of the three: a ready one, any other one or a random one. Then what sets more at once: nations for the gun and the
    // marks, and flags for the colours of the marks
    const NATIONS = 53, AIR = 14; // rem: the title of their row and the room under it, and the edges of the buttons; the room under the first title
    function marks(sheet) {
        const box = section(sheet), head = el('head head-airy', box), kind = el('value', label(box, start.labels.pattern[0], 'pattern')), kinds = el('patterns', box), sides = el('sides', box), thirds = [], paints = [], owns = [], flags = [], lines = [];
        let picked = -1; // the mark that is in the picker, which then takes the place of the flags
        info(head, el('section-title', head, t.marks[0]), 'marks');
        for (let i = 1; i < 7; i++) want(start.own + 'dice_' + i + '.png');
        dice(el('head-right', head), null, t.surprise);
        const patterns = start.patterns.map((name, i) => {
            const button = el('pattern', kinds), picture = el('pattern-picture', button);
            picture.style.backgroundImage = `url("${start.own}pattern_${name}.png")`;
            button.addEventListener('mouseover', () => { kind.textContent = t.patterns[i]; });
            button.addEventListener('mouseout', () => controls.pattern(config.pattern));
            onClick(button, () => set('pattern', name)); // Python knows which colours come with it
            return [button, picture];
        });
        controls.pattern = (v) => {
            patterns.forEach(([button], i) => turn(button, 'pattern-on', start.patterns[i] === v));
            kind.textContent = t.patterns[start.patterns.indexOf(v)];
        };
        start.marks.forEach((key, k) => {
            const column = el(k ? 'third third-next' : 'third', sides), value = el('value', label(column, start.labels[key][0])), sign = el('value-flag', value), called = el('value-name', value);
            let line;
            thirds.push(column);
            const all = start.paints.map(([name, light, dark], i) => {
                if (i % 6 === 0) line = el('paints', column);
                const button = el('paint', line), mark = el('paint-mark', button), low = el('paint-low', mark);
                mark.style.backgroundColor = light;
                low.style.backgroundColor = dark;
                low.style.height = name.indexOf('_') > 0 ? '50%' : '34%'; // two colours, or one and its shade
                paints.push([button, mark]);
                onClick(button, () => { set(key, name); flag(start.flags.find((f) => f[0] === config.flag && f[1].every((c, n) => c === config[start.marks[n]]))); });
                return button;
            });
            line = el('paints', column);
            const any = el('paint any', line), chip = el('any-chip', any), paint = el('any-paint', chip), words = el('any-words', any, t.any_colour);
            onClick(any, () => pickFor(picked === k ? -1 : k));
            owns.push({ any, words, lucky: dice(line, key) });
            controls[key] = (v) => {
                all.forEach((button, i) => turn(button, 'paint-on', start.paints[i][0] === v));
                turn(any, 'paint-on', own(v));
                turn(chip, 'any-mine', own(v));
                paint.style.display = own(v) ? 'block' : 'none';
                if (own(v)) { paint.style.backgroundColor = v.slice(0, 7); paint.style.opacity = String(fromHex(v).a); }
                sign.style.display = cloth(v) ? 'block' : 'none'; // its name is in the row of the flags
                if (cloth(v)) sign.style.backgroundImage = `url("${start.own}flag_${cloth(v)}.png")`;
                called.textContent = own(v) ? v.toUpperCase() : cloth(v) ? '' : t.paints[start.paints.findIndex((c) => c[0] === v)];
                if (picked === k) picker.follow(hexOf(v, k));
            };
        });

        // where the picker starts: with a ready colour's light part, or with one of the flag's
        const hexOf = (v, k) => (own(v) ? v : (cloth(v) ? start.flags.find((f) => f[0] === cloth(v))[2][k] : start.paints.find((c) => c[0] === v)[1]).toLowerCase());

        const last = section(sheet), over = el('head', last), whose = (el('section-title', over, t.card_nations), el('value', over)), army = el('patterns nations', last);
        const nations = start.patterns.map((name, i) => {
            const button = el('nation', army), picture = el('nation-picture', button);
            picture.style.backgroundImage = `url("${start.own}nation_${name}.png")`;
            button.addEventListener('mouseover', () => { whose.textContent = t.nations[i]; });
            button.addEventListener('mouseout', () => controls.nation());
            onClick(button, () => send('set', { key: 'nation', value: name }, 'set nation')); // Python knows what comes with it, and tells
            return [button, picture];
        });
        controls.nation = () => {
            const now = start.patterns.findIndex((name, i) => config.colour === name && config.gun === name && config.pattern === name && start.marks.every((key) => config[key] === start.painted[i]));
            nations.forEach(([button], i) => turn(button, 'nation-on', i === now));
            whose.textContent = now < 0 ? '' : t.nations[now];
        };

        const title = el('head', last), chosen = (el('section-title', title, t.card_flags), el('value', title));
        const all = start.flags.map(([name, colours], i) => {
            const button = el('flag'), picture = el('flag-picture', button);
            picture.style.backgroundImage = `url("${start.own}flag_${name}.png")`;
            flags.push([button, picture]);
            button.addEventListener('mouseover', () => { chosen.textContent = t.flags[name]; });
            button.addEventListener('mouseout', () => controls.flag(config.flag));
            onClick(button, () => {
                start.marks.forEach((key, k) => { config[key] = colours[k]; controls[key](colours[k]); });
                set('flag', name);
            });
            return button;
        });
        controls.flag = (v) => {
            all.forEach((button, i) => turn(button, 'flag-on', start.flags[i][0] === v));
            chosen.textContent = t.flags[v] || t.own_colours;
        };
        // a colour of the player's own takes the flag away at once; Python says the same a moment later
        function flag(still) { if (!still) { config.flag = ''; controls.flag(''); } }

        const card = section(sheet), picker = palette(card, (colour) => { set(start.marks[picked], colour); flag(); }, (colour) => { start.marks.forEach((key) => set(key, colour)); flag(); }, () => pickFor(-1), t.pick_back);
        last.style.marginBottom = '0';
        card.style.display = 'none';
        function pickFor(k) {
            leave();
            picked = k;
            owns.forEach(({ any }, i) => turn(any, 'any-open', i === k));
            last.style.display = k < 0 ? 'block' : 'none';
            card.style.display = k < 0 ? 'none' : 'block';
            if (k >= 0) picker.open(start.labels[start.marks[k]][0], hexOf(config[start.marks[k]], k), ready);
            lay();
            twoFrames(layBar);
        }

        // a colour's name goes under the mark's when the longest ones don't fit beside each other. They are measured out of sight, as only the open tab has sizes
        const ruler = el('ruler', menu), names = start.marks.map((key) => el('label-text', ruler, start.labels[key][0])), longest = t.paints.concat('#DDDDDDDD').map((name) => el('value', ruler, name));
        let row = 0, need = 0; // flags in one, so far; what the names need
        const measure = () => twoFrames(() => {
            const widest = (boxes) => Math.max(...boxes.map((box) => box.getBoundingClientRect().width)) / (scale * zoom), now = Math.ceil(widest(names) + widest(longest)) + 8;
            if (now === need) return;
            need = now;
            lay();
            twoFrames(layBar);
        });
        const lay = () => {
            const third = each(page.inside, 3, GUTTER), paint = each(third, 6, 6);
            // as many flags in a row as make them biggest without a page that scrolls. On a low screen the six rows of buttons over them are lower too, or the flags would get tiny
            const under = page.tight || need > third, above = (under ? 143 : 121) + 45 + AIR; // with the names of the colours under those of the marks; and the pattern's name, with the room around its buttons
            const high = (count) => Math.min(each(page.inside, count, 8) * 0.72, 80), fits = (count) => Math.ceil(flags.length / count) * (high(count) + 8) - 8 <= room;
            let count, room, least = 42;
            do {
                least -= 2;
                room = page.high - 16 - above - 6 * least - 7 - 76 - NATIONS;
                count = 8;
                while (count < 20 && !fits(count)) count++;
            } while (least > 32 && (high(count) * scale * zoom < 30 || !fits(count))); // 30 pixels on the screen
            const rows = Math.ceil(flags.length / count), wide = each(page.inside, count, 8);
            const spare = pick((room - rows * (high(count) + 8) + 8) / (rows + 6), 0, 14), tall = least + spare, flat = high(count) + spare;
            thirds.forEach((box) => { size(box, third); turn(box, 'third-tight', under); });
            const place = each(page.inside, patterns.length, 6), bit = Math.min(place - 12, (tall - 10) * 46 / 32);
            patterns.forEach(([button, picture]) => { size(button, place, tall); size(picture, bit, bit * 32 / 46); });
            const gun = Math.min(place - 8, (tall - 10) * 2);
            nations.forEach(([button, picture]) => { size(button, place, tall); size(picture, gun, gun / 2); });
            paints.forEach(([button, mark]) => { size(button, paint, tall); size(mark, paint - 12, tall - 10); });
            owns.forEach(({ any, words, lucky }) => { size(any, third - 6 - 52, tall); size(words, third - 6 - 52 - 52); size(lucky, 52, tall); });
            while (lines.length < rows) lines.push(el('flags', last));
            lines.forEach((line, i) => {
                line.style.display = i < rows ? 'flex' : 'none';
                line.style.marginBottom = i < rows - 1 ? '8rem' : '0'; // there may be hidden ones after the last
            });
            flags.forEach(([button, picture], i) => {
                const w = Math.min(wide - 12, (flat - 12) * 1.5);
                if (row !== count) lines[Math.floor(i / count)].appendChild(button); // all of them again, or those that stay would come first
                button.style.marginRight = (i + 1) % count && i < flags.length - 1 ? '8rem' : '0';
                size(button, wide, flat);
                size(picture, w, w / 1.5);
            });
            row = count;
            const higher = above + 5 * tall + 7 + 16;
            finish(last, higher, 76 + NATIONS + tall + rows * (flat + 8) - 8);
            picker.lay(Math.max(page.high - higher - 76, 214));
            finish(card, higher, 76 + 214);
        };
        layouts.push(lay, measure);
    }

    // Any colour at all: a field and two bars to drag in, ready ones to click on, and its codes to read or to write. picked(colour) while the player changes it.
    // forAll(colour): for the button that gives it to all of them, which is only there with this. opaque: the colour cannot be see-through
    function palette(card, picked, forAll, close, words, opaque) {
        const head = el('head', card), title = el('section-title', head), note = el('value pick-note', head), back = el('button pick-back', head, words), body = el('sides', card);
        const [left, middle, right] = ['side', 'side pick-next', 'side pick-next'].map((name) => el(name, body));
        let now = { h: 0, s: 0, v: 1, a: 1 };
        const change = (c) => { now = Object.assign({}, now, c, opaque ? { a: 1 } : {}); draw(); picked(toHex(now)); };
        const where = (box, x, y) => { const r = box.getBoundingClientRect(); return [pick((x - r.left) / r.width, 0, 1), pick((y - r.top) / r.height, 0, 1)]; };

        // to the right it gets stronger, to the top lighter
        const field = el('pick-field', left);
        el('pick-layer pick-white', field);
        el('pick-layer pick-black', field);
        const spot = el('pick-spot', field), bars = [['pick-hue', (x) => ({ h: x * 360 })], ['pick-clear', (x) => ({ a: Math.round(x * 100) / 100 })]].slice(0, opaque ? 1 : 2).map(([name, value]) => {
            const bar = el('pick-bar', left);
            el('pick-layer ' + name, bar);
            const knob = el('pick-knob', bar);
            draggable(bar, (x, y) => change(value(where(bar, x, y)[0])));
            return { bar, knob };
        });
        draggable(field, (x, y) => { const [s, v] = where(field, x, y); change({ s, v: 1 - v }); });

        const chart = el('pick-chart', middle), cells = CHART.map((colours) => { const line = el('pick-line', chart); return colours.map((c) => { const cell = el('pick-cell', line); cell.style.backgroundColor = toHex(Object.assign({ a: 1 }, c)); onClick(cell, () => change(c)); return cell; }); });
        const every = forAll && el('button pick-all', middle, t.pick_all);
        if (every) onClick(every, () => forAll(toHex(now)));
        onClick(back, close);

        const wrong = (on) => { note.textContent = on ? t.pick_wrong : t.pick_help; turn(note, 'pick-wrong', on); };
        const codes = CODES.filter(([name]) => !opaque || !/^(RGB|HSL)A$/.test(name)).map(([name, show]) => {
            const row = el('pick-code', right);
            el('pick-name', row, name);
            const field = writer(row, {
                value: '', most: 40, whole: true,
                say(words) { const c = readColour(words, name, now); wrong(!c && words.trim() !== ''); turn(field.box, 'field-wrong', !c && words.trim() !== ''); if (c) change(c); },
                left() { wrong(false); turn(field.box, 'field-wrong', false); field.set(show(now)); }, // back to a proper one
            });
            return { row, field, show };
        });

        const draw = () => {
            const colour = toHex(now).slice(0, 7);
            field.style.backgroundColor = toHex({ h: now.h, s: 1, v: 1, a: 1 });
            spot.style.left = now.s * 100 + '%';
            spot.style.top = (1 - now.v) * 100 + '%';
            spot.style.backgroundColor = colour;
            bars[0].knob.style.left = now.h / 3.6 + '%';
            if (bars[1]) {
                bars[1].knob.style.left = now.a * 100 + '%';
                bars[1].bar.style.backgroundColor = colour;
            }
            codes.forEach(({ field, show }) => { if (writing !== field) field.set(show(now)); });
        };
        return {
            // prepare(): the pictures it will need start to load
            open(words, hex, prepare) { title.textContent = words; wrong(false); this.follow(hex); draw(); codes.forEach(({ field }) => field.show()); if (prepare) prepare(); },
            // it has another colour now: usually the one the picker sent a moment ago
            follow(hex) {
                if (hex !== toHex(now)) { now = fromHex(hex, now); draw(); }
            },
            lay(high) {
                const between = page.tight ? 18 : 26, wide = page.inside - 2 * between, a = down(wide * 0.38), b = down(wide * 0.31), c = down(wide - a - b);
                [left, middle, right].forEach((side, i) => { size(side, [a, b, c][i]); side.style.marginLeft = i ? between + 'rem' : '0'; });
                size(field, a, down(high - bars.length * (22 + 14)));
                bars.forEach(({ bar }) => size(bar, a, 22));
                const cell = down(b / 12), tall = down((high - (every ? 40 + 14 : 0)) / CHART.length);
                size(chart, cell * 12, tall * CHART.length);
                cells.forEach((line) => line.forEach((box) => size(box, cell, tall)));
                if (every) size(every, cell * 12, 40);
                const step = high / codes.length, box = Math.min(down(step - 6), 44);
                turn(right, 'pick-tight', page.tight);
                turn(note, 'pick-note-tight', page.tight);
                codes.forEach(({ row, field }, i) => { size(row, c, box); row.style.marginTop = i ? down((high - box * codes.length) / (codes.length - 1)) + 'rem' : '0'; size(field.box, c - 60, box); });
            },
        };
    }

    // every picture a mixed colour can need, so that the preview follows the pointer at once
    function ready() {
        const [, folder, sign] = /^(\d+)\/(sign_[a-z]+)/.exec(state.scene.ring1[0]); // all three marks have the same pictures
        'krgbcmyw'.split('').forEach((c) => { want(panelPicture(`${folder}/${sign}_on_tint_${c}`)); want(panelPicture(`${folder}/mini${sign}_tint_${c}`)); });
        ['on_own', 'on_dim', 'off_own'].forEach((end) => want(panelPicture(`${folder}/${sign}_${end}`)));
    }

    // when the panel shows, how big it is and where
    function place(sheet) {
        let [left, right] = columns(section(sheet, t.card_when), () => Math.max(page.half, 415)); // its longest line
        check(left, 'enabled');
        check(left, 'only_random_battles', true);
        hotkey(right, t);

        const last = section(sheet, t.card_place);
        [left, right] = columns(last, () => mini + 2);
        const spot = screen(left);
        let shape = '';
        layouts.unshift(() => { // before the columns: they follow it
            shape = state.screen.join();
            const beside = Math.max(312, page.inside * 0.3), ratio = state.screen[0] / state.screen[1];
            mini = Math.floor(pick((page.high - 158 - 16 - 76 - 64) * ratio, 300, page.inside - GUTTER - beside));
        });
        layouts.push(() => finish(last, 158 + 16, 76 + Math.max(mini / state.screen[0] * state.screen[1] + 64, 290))); // 290: the settings beside it
        el('help', left, t.place_help);
        slide(right, 'size', '%');
        slide(right, 'background', '%');
        check(right, 'locked');
        check(right, 'guide', true);
        onClick(el('button button-reset', right, t.reset), () => send('home'));
        const more = fill;
        fill = () => {
            more();
            if (state.screen.join() !== shape) layouts.forEach((job) => job()); // Python has heard of the window's new size only now
            spot();
        };
        layouts.push(spot);
    }

    // the themes for Christmas or for New Year's Eve, each as the player's own panel would look in it
    function festive(sheet) {
        const { key, names, title, words, tales } = start.season, box = section(sheet), head = el('head', box), tale = (el('section-title', head, title), el('value', head));
        let line;
        const all = names.map((name, i) => {
            if (i % 2 === 0) line = el('themes', box);
            const button = el('theme', line), scene = el('theme-scene', button), view = painter(scene);
            el('theme-name', button, words[i]);
            button.addEventListener('mouseover', () => { tale.textContent = tales[i]; });
            button.addEventListener('mouseout', () => controls[key](config[key]));
            onClick(button, () => set(key, name));
            return { button, scene, view };
        });
        const checks = el('theme-checks', box);
        ['festive_hat', 'festive_gun', 'festive_motion'].forEach((name) => check(el('theme-check', checks), name, true));
        controls[key] = (v) => {
            all.forEach((theme, i) => turn(theme.button, 'theme-on', names[i] === v));
            tale.textContent = tales[names.indexOf(v)];
            turn(checks, 'dim', v === names[0]);
        };
        layouts.push(() => {
            const wide = each(page.inside, 2, 12), high = pick(down((page.high - 142) / 3), 120, wide * 0.5);
            card = [wide - 32, high - 44, wide - 4, 8];
            all.forEach((theme) => size(theme.button, wide, high));
            finish(box, 0, 142 + 3 * high);
        });
        let shelf = '';
        const others = fill;
        fill = () => {
            others();
            const cards = state.cards, now = JSON.stringify([cards, card]);
            if (!cards || now === shelf) return;
            shelf = now;
            const urls = [];
            cards.scenes.forEach((scene) => Object.keys(scene).forEach((part) => urls.push(panelPicture(scene[part][0]))));
            whenThere('cards', urls, () => {
                const [w, h] = cards.size, f = Math.min(card[0] / w, card[1] / (h + cards.rise));
                all.forEach((theme, i) => {
                    put(theme.scene, (card[2] - w * f) / 2, cards.rise * f + (card[1] - (h + cards.rise) * f) / 2 + card[3], w * f, h * f);
                    theme.view.paint(cards.scenes[i], f, cards.plate);
                });
            });
        };
    }

    // a postcard to LocKDowN5K_: lockdown_marks/feedback.py sends it
    function letter(sheet) {
        const first = section(sheet, t.letter_kind), last = section(sheet), was = start.letter, tell = (key) => (value) => send('write', { key, value }, 'write ' + key);
        // what it is about: the player's own mascot shows it
        const line = el('mascots', first), kinds = ['garage', 'battle', 'idea', 'other'].map((name, i) => {
            const box = el('kind', line), scene = el('topic', box), head = el('topic-head', scene), sign = el('topic-sign', scene);
            sign.style.backgroundImage = `url("${start.own}letter_${name}.png")`;
            el('kind-name topic-name', box, t.letter_kinds[i]);
            onClick(box, () => { choose(i); send('write', { key: 'kind', value: i }, 'write kind'); });
            return { box, scene, head, sign, wear: wearer(head), mood: i < 2 ? 'calm' : 'grin' };
        });

        const post = el('post', last), text = el('post-text', post), side = el('post-side', post), edges = ['post-top', 'post-foot'].map((name) => el('post-edge ' + name, post));
        const count = el('value', label(text, t.letter_text)), words = writer(text, { value: was.text, most: start.letters.text, say: tell('text'), many: true });
        const top = el('post-row', side), to = el('post-to', top), stamp = el('stamp', top), pane = el('stamp-pane', stamp);
        el('post-small', to, t.letter_to);
        el('post-name', to, 'LocKDowN5K_');
        el('post-line', to);
        // his channel and this project. The one the mouse is on, or the one just clicked, says under it what it is
        const links = el('links', to), word = el('links-word', links);
        let over = null;
        const icons = [['twitch', t.letter_channel[0]], ['github', t.letter_project]].map(([place, about]) => {
            const box = el('link link-' + place, links), icon = { box, says: () => { const step = state.letter ? state.letter.places[place] : ''; return [step, step === 'open' ? t.letter_channel[1] : step === 'failed' ? start.places[place] : about]; } };
            el('link-logo', box);
            el('link-logo link-logo-on', box);
            onClick(box, () => send('visit', { value: place }));
            box.addEventListener('mouseover', () => { over = icon; tell_(); });
            box.addEventListener('mouseout', () => { over = null; tell_(); });
            return icon;
        });
        const tell_ = () => {
            const k = over ? icons.indexOf(over) : icons.findIndex((icon) => icon.says()[0] !== '');
            turn(links, 'links-told', k >= 0);
            if (k < 0) return;
            word.textContent = icons[k].says()[1];
            word.style.left = k * 68 + 'rem';
        };
        el('stamp-rays', pane);
        const face_ = el('stamp-face', pane), portrait = wearer(face_);
        el('stamp-frame', stamp);
        const mark = el('postmark', side), from = el('post-from', side);
        el('post-small', from, t.letter_from);
        const contact = writer(from, { value: was.contact, most: start.letters.contact, say: tell('contact') });
        el('post-small post-why', from, t.letter_contact);

        // the changed settings and the errors: what a button under them opens takes the place of the form
        const lists = [report(last, t.letter_about[5], t.letter_changed, changes), report(last, t.letter_about[6], t.letter_errors, mistakes)];

        // what helps to find a problem
        const row = el('check-row post-check', last), box = el('check', row), about = el('sides letter-about', last), halves = [el('side', about), el('side', about)];
        el('check-tick', el('check-box', box));
        el('check-text', box, t.letter_details);
        let details = was.details;
        const tick = () => { turn(box, 'check-on', details); turn(about, 'dim', !details); };
        onClick(box, () => { details = !details; tick(); send('write', { key: 'details', value: details }, 'write details'); });
        const lines = t.letter_about.slice(0, 5).map((name, i) => { const line = el('letter-line', halves[i < 4 ? 0 : 1]); el('letter-name', line, name); return el('letter-value', line); });
        // the language with its flag, and under the tank what its numbers are
        const flag = el('letter-flag', lines[2]), traits = el('traits', halves[1]), told = ['percent', 'average', 'marks'].map((name, i) => { const box = el('trait', traits), sign = el('trait-sign trait-' + name, box), words = el('trait-words', box), value = el('trait-value', words); el('trait-name', words, t.letter_tank[i]); return { box, sign, words, value }; });
        lines[2] = el('letter-spoken', lines[2]);
        lines[2].parentNode.className += ' letter-language';
        ['percent', 'average'].forEach((name, i) => { told[i].sign.style.backgroundImage = `url("${start.own}letter_${name}.png")`; });
        const pair = el('facts', halves[1]), buttons = lists.map((list, i) => { const button = el('fact', pair); el('fact-name', button, t.letter_about[5 + i]); onClick(button, () => turnTo(listed === i ? -1 : i)); return { button, count: el('fact-count', button) }; });
        let listed = -1; // the one that is open
        function turnTo(i) {
            leave();
            listed = i;
            buttons.forEach(({ button }, k) => turn(button, 'fact-on', k === i));
            lists.forEach((list, k) => { list.box.style.display = k === i ? 'block' : 'none'; });
            first.style.display = i < 0 ? 'block' : 'none';
            post.style.display = i < 0 ? 'flex' : 'none';
            scroll.scrollTop = 0;
            lay();
            twoFrames(() => { lay(); twoFrames(layBar); }); // now that the list has its height
        }
        lists.forEach((list) => onClick(list.back, () => turnTo(-1)));
        closers.push(() => { if (listed >= 0) turnTo(-1); });

        const under = el('letter-buttons', last), note = el('letter-note', under), copy = el('button', under, t.letter_copy), go = el('button button-main', under, t.letter_send);
        const choose = (i) => { kinds.forEach((kind, k) => turn(kind.box, 'kind-on', k === i)); words.hint(t.letter_hints[i]); };
        let wide = 80, facts = 96, foot = 44; // how wide the heads are, and how high the details and the last line
        const dress = () => {
            const mascot = config.mascot_auto ? state.mascot : config.mascot;
            kinds.forEach((kind) => { kind.wear(face(config.colour, mascot, kind.mood, wide)); centre(kind.head, mascot, wide); });
            portrait(face(config.colour, mascot, 'grin', 82));
            centre(face_, mascot, 82);
        };
        const lay = () => {
            const card = each(page.inside, 4, 12), body = 44 + facts + 10 + foot, best = pick(104 + (page.high - 766) * 0.2, 92, 150), high = Math.max(Math.min(best, page.high - 76 - 16 - 38 - 270 - body), 76), over = 76 + high + 16;
            wide = Math.min((high - 38) * HEAD, card - 70);
            kinds.forEach(({ box, scene, head, sign }) => {
                const prop = wide * 0.56, all = wide + prop - 12;
                size(box, card, high);
                size(scene, card - 4, high - 32);
                put(head, (card - 4 - all) / 2, (high - 32 - wide / HEAD) / 2 + 2, wide, wide / HEAD);
                put(sign, (card - 4 - all) / 2 + wide - 12, (high - 32 - prop) / 2 + 2, prop, prop);
            });
            const list = lists[listed], space = page.high - 38 - body;
            lists.forEach((one) => one.lay());
            const leftWide = down(Math.min(page.inside * 0.36, 300)), rightWide = down(page.inside - leftWide), pairs = rightWide - 13, share = pairs < 560 ? 0.6 : 0.5; // on a narrow page the longer name gets more
            buttons.forEach(({ button }, i) => size(button, down(pairs * (i ? 1 - share : share))));
            size(halves[0], leftWide);
            size(halves[1], rightWide - 1);
            lines.forEach((line, i) => size(i === 2 ? line.parentNode : line, (i < 4 ? leftWide - 150 : rightWide - 88) - 18));
            // every number has as much room for its words, beside signs of their own width
            const signs = [40, 24, 60], third = down((rightWide - 1 - 16 - 3 * 18 - 124) / 3);
            told.forEach(({ box, words }, i) => { size(box, third + 18 + signs[i]); size(words, third); });
            if (list) {
                const high = Math.max(space, Math.ceil(list.body.getBoundingClientRect().height / (scale * zoom)));
                size(list.box, page.inside, high);
                finish(last, 0, 36 + high + body);
                return;
            }
            const tall = Math.max(270, page.high - over - 38 - body), half = page.inside - 36 - 41, right = page.tight ? 292 : Math.round(half * 0.41);
            size(post, page.inside, tall);
            edges.forEach((edge) => size(edge, page.inside)); // the game counts 100% without the padding
            size(text, half - right, tall - 48);
            size(side, right + 41, tall - 48);
            size(words.box, null, tall - 48 - 32);
            size(top, right);
            size(to, right - 104 - 14);
            size(from, right);
            finish(last, over, 36 + tall + body);
            dress();
        };
        layouts.push(() => { lay(); measure(); });
        // long details and long notes take some room from the postcard. The details are never cut off, for all of them are sent: the page scrolls instead
        const measure = () => twoFrames(() => {
            const high = (boxes, low, most) => pick(Math.ceil(Math.max(...boxes.map((box) => box.getBoundingClientRect().height)) / (scale * zoom)), low, most), now = [high(halves, 96, Infinity), high([note], 44, 84)];
            if (now[0] === facts && now[1] === foot || !note.getBoundingClientRect().height) return; // or another tab is open
            [facts, foot] = now;
            lay();
            twoFrames(layBar);
        });
        const ready = () => state.letter && state.letter.open && !state.letter.busy && words.value().trim() !== '';
        const look = () => {
            const step = state.letter ? state.letter.step : '';
            turn(go, 'button-idle', !ready());
            turn(mark, 'postmark-on', step === 'sent');
            tell_();
            copy.style.display = step === 'failed' ? 'flex' : 'none';
            size(note, page.inside - 170 - 16 - (step === 'failed' ? 182 : 0));
            const words = state.letter && !state.letter.open ? t.letter_nowhere : step ? t.letter_steps[step] : state.letter && state.letter.busy ? t.letter_wait : t.letter_note;
            if (note.textContent !== words) { note.textContent = words; measure(); }
            turn(note, 'letter-loud', step !== '' || Boolean(state.letter && !state.letter.open));
        };
        words.onChange((v) => { count.textContent = commas(v.length) + ' / ' + commas(start.letters.text); if (state) look(); });
        layouts.push(look);
        go.addEventListener('click', () => { if (ready()) { sound('play'); turnTo(-1); copy.textContent = t.letter_copy; send('send'); } });
        onClick(copy, () => { send('copy'); copy.textContent = t.letter_copied; });
        contact.hint(t.letter_who);
        choose(was.kind);
        tick();
        [contact, words].forEach((field) => field.show());

        let before = '', known = '';
        const others = fill;
        fill = () => {
            others();
            dress();
            const now = state.letter;
            if (!now) return;
            [now.changed, now.errors].forEach((rows, i) => {
                const count = i ? now.wrong : rows.length;
                buttons[i].count.textContent = String(count);
                turn(buttons[i].count, 'fact-wrong', i > 0 && count > 0);
                if (lists[i].fill(rows, count) && listed === i) twoFrames(() => { lay(); twoFrames(layBar); });
            });
            const facts_ = JSON.stringify([now.details, now.numbers, now.flag]);
            if (facts_ !== known) {
                known = facts_;
                now.details.forEach(([i, v]) => { lines[i].textContent = v; });
                flag.style.display = now.flag ? 'block' : 'none';
                if (now.flag) flag.style.backgroundImage = `url("${start.own}${now.flag}.png")`;
                traits.style.display = now.numbers ? 'flex' : 'none';
                if (now.numbers) {
                    told.forEach(({ value }, i) => { value.textContent = i < 2 ? now.numbers[i] : `${now.numbers[2]} / 3`; });
                    told[2].sign.style.backgroundImage = `url("${start.own}letter_marks_${now.numbers[2]}.png")`;
                }
                measure();
            }
            if (now.step === 'sent' && before === 'sending' && now.empty) words.set(''); // not when the player went on writing
            before = now.step;
            look();
        };
    }

    // One of the two lists behind the postcard. words: what it has, and what it says when it is empty; draw(list, rows): its lines, gives back what lays them out
    function report(parent, title, words, draw) {
        const box = el('report', parent), body = el('report-body', box), head = el('head', body), name = el('section-title', head), back = el('button report-back', el('head-right', head));
        el('report-arrow', back);
        el('report-back-name', back, t.letter_back);
        const about = el('report-about', body), list = el('report-list', body), none = el('report-none', body), happy = el('report-face', el('report-stage', none)), wear = wearer(happy);
        el('report-fine', none, words[1]);
        box.style.display = 'none';
        let before = '', arrange = null;
        const lay_ = () => {
            size(body, page.inside);
            size(about, page.inside);
            if (arrange) arrange(page.inside);
        };
        return {
            box, body, back, lay: lay_,
            // true when it has other lines now
            fill(rows, count) {
                const mascot = config.mascot_auto ? state.mascot : config.mascot, now = JSON.stringify([rows, count]);
                wear(face(config.colour, mascot, 'grin', 120));
                centre(happy, mascot, 120, true);
                if (now === before) return false;
                before = now;
                name.textContent = count ? `${title}: ${count}` : title;
                about.textContent = words[0];
                [[about, count > 0], [list, count > 0], [none, !count]].forEach(([part, on]) => { part.style.display = on ? 'block' : 'none'; });
                list.textContent = '';
                arrange = count ? draw(list, rows) : null;
                lay_();
                return true;
            },
        };
    }

    // The changed settings: the menu's tab on the left, and in each line what the setting is called, its normal value and the player's.
    function changes(list, rows) {
        const groups = [], cells = [];
        rows.forEach(([tab, name, was, now, wasLook, nowLook]) => {
            let group = groups[groups.length - 1];
            if (!group || group.tab !== tab) {
                const box = el('change-group', list);
                group = { tab, title: el('change-tab', box, t['tab_' + tab]), lines: el('change-lines', box) };
                groups.push(group);
            }
            const line = el(cells.length % 2 ? 'change' : 'change change-odd', group.lines), title = el('change-name', line, name), before = el('change-was', line), arrow = el('change-arrow', line), after = el('change-now', line);
            el('change-text', before, was);
            swatch(before, wasLook);
            swatch(after, nowLook);
            el('change-text', after, now);
            if (was) el('change-tip', arrow);
            cells.push([title, before, arrow, after]);
        });
        return (width) => {
            const tab = Math.min(150, width * 0.17), rest = width - tab, narrow = rest < 700, wide = [down(rest * (narrow ? 0.34 : 0.42)), down(rest * (narrow ? 0.27 : 0.25)), 40]; // each line has 12 beside it
            groups.forEach((group) => { size(group.title, tab); size(group.lines, down(rest)); });
            cells.forEach((row) => row.forEach((cell, i) => size(cell, i < 3 ? wide[i] : down(rest - wide[0] - wide[1] - 65))));
        };
    }

    // A small square with the colour, or the flag.
    function swatch(parent, look) {
        if (!look) return;
        if (cloth(look)) {
            el('change-flag', parent).style.backgroundImage = `url("${start.own}${look}.png")`;
            return;
        }
        const paint = el('change-paint', el('change-chip', parent));
        paint.style.backgroundColor = look.slice(0, 7);
        paint.style.opacity = String(fromHex(look).a);
    }

    // The errors, each with its number, what happened, and where in the mod.
    function mistakes(list, rows) {
        const cells = rows.map(([number, what, where]) => {
            const line = el('mistake', list), text = (el('mistake-number', line, String(number)), el('mistake-text', line));
            el('mistake-what', text, what);
            if (where) el('mistake-where', text, where);
            return text;
        });
        return (width) => cells.forEach((cell) => size(cell, width - 34 - 14 - 32));
    }

    // the card in the garage, as it will look there, and what the player can change about it. And the icon the mod has in the game's mods list
    function inGarage(sheet) {
        const first = section(sheet), head = el('head', first);
        el('section-title', head, t.card_garage);
        check(el('head-right', head), 'garage', true);
        const hall = el('hall', first), back = el('hall-picture', hall), holder = el('hall-card', hall), view = cardView(holder, start.card), help = el('hall-help', hall, t.garage_help + ' ' + t.garage_open);
        let low = 0; // how high the help is
        holder.addEventListener('mouseenter', () => view.hover(true));
        holder.addEventListener('mouseleave', () => view.hover(false));
        turnable(holder, (more) => { const v = stop('garage_size', more); if (v !== config.garage_size) set('garage_size', v); });

        const line = el('goals', first);
        let picked = -1; // the mark that is in the picker, which then takes the place of what is under it
        const goals = start.goals.map((key, i) => {
            const box = el('paint goal', line), chip = el('any-chip', box), paint = el('any-paint', chip), words = el('goal-words', box), top = el('goal-top', words), strokes = i < 3 ? i + 1 : 0; // 100% is no mark
            for (let k = 0; k < strokes; k++) el('goal-stroke', top);
            el('goal-name', top, SHARES[i]);
            const code = el('goal-code', words);
            onClick(box, () => pickFor(picked === i ? -1 : i));
            controls[key] = (v) => {
                paint.style.backgroundColor = v.slice(0, 7);
                paint.style.opacity = String(fromHex(v).a);
                code.textContent = v.toUpperCase();
                turn(again, 'button-idle', start.goals.every((name, n) => config[name] === start.originals[n]));
                if (picked === i) picker.follow(v);
            };
            return box;
        });
        const again = el('button goal-back', line, t.garage_colours);
        onClick(again, () => { start.goals.forEach((key, i) => { config[key] = start.originals[i]; }); start.goals.forEach((key) => controls[key](config[key])); send('garage_colours'); });

        const middle = section(sheet), [left, right] = columns(middle);
        slide(left, 'garage_size', '%');
        slide(left, 'garage_background', '%', true);
        check(right, 'garage_mascot');
        check(right, 'garage_locked', true);
        const home = el('button button-reset button-home', right, t.reset);
        onClick(home, () => send('garage_home'));
        const shown = controls.garage;
        controls.garage = (v) => { shown(v); turn(holder, 'dim', !v); };

        const last = section(sheet, start.labels.icon[0]), [tiles, beside] = columns(last), pair = el('icons', tiles), picture = (name, size) => `url("${start.own}icon_${name}${size}.png")`;
        const all = start.icons.map((name, i) => {
            const box = el('icon', pair), big = el('icon-picture', box);
            big.style.backgroundImage = picture(name, '_big');
            el('icon-name', box, t.icons[i]);
            onClick(box, () => set('icon', name));
            return { box, big };
        });
        const list = el('list', beside);
        el('list-title', list, t.list);
        const rows = [], other = () => { const row = el('list-row', list); el('list-blank', row); el('list-line', row); rows.push(row); };
        other();
        const row = el('list-row', list), icon = el('list-icon', row);
        rows.push(row);
        const called = el('list-name', row, t.entry);
        for (let i = 0; i < 4; i++) other(); // as many as there is room for
        controls.icon = (v) => {
            all.forEach(({ box }, i) => turn(box, 'icon-on', start.icons[i] === v));
            icon.style.backgroundImage = picture(v, '');
        };

        const card = section(sheet), picker = palette(card, (colour) => set(start.goals[picked], colour), null, () => pickFor(-1), t.pick_done);
        last.style.marginBottom = '0';
        card.style.display = 'none';
        function pickFor(k) {
            leave();
            picked = k;
            goals.forEach((box, i) => turn(box, 'any-open', i === k));
            [middle, last].forEach((box) => { box.style.display = k < 0 ? 'block' : 'none'; });
            card.style.display = k < 0 ? 'none' : 'block';
            if (k >= 0) picker.open((start.labels[start.goals[k]] || [SHARES[k]])[0], config[start.goals[k]]);
            lay();
            twoFrames(layBar);
        }

        let high = 0; // of the garage
        // the card is as big as in the garage, unless there is no room for that; it stands between the top and the help
        const stand = () => {
            const card = state.card;
            if (!card) return;
            const over = card.rise / card.size[1], wide = card.size[0], tall = card.size[1] + card.rise, room = high - low, f = Math.min(1 / zoom, (page.inside - 40) / wide, (room - 16) / tall);
            whenThere('card', cardPictures(card.scene), () => {
                size(holder, wide * f, card.size[1] * f);
                holder.style.left = (page.inside - wide * f) / 2 + 'rem';
                holder.style.top = (room - tall * f) / 2 + over * card.size[1] * f + 'rem';
                view.paint(card.scene, f);
            });
        };
        const lay = () => {
            const spare = page.high - 716, under = 2 * 16 + 38 + 124; // the part in the middle, and the room between the three
            high = 150 + pick(spare * 0.6, 0, 130);
            const over = 38 + 38 + high + 12 + 46, tall = pick(page.high - over - under - 76, 146, 260), wide = Math.max(page.inside, high * 1040 / 280);
            size(hall, page.inside, high);
            size(back, wide, wide * 280 / 1040);
            back.style.left = (page.inside - wide) / 2 + 'rem';
            back.style.top = (high - wide * 280 / 1040) * 0.72 + 'rem';
            const goal = each(page.inside, 5, 8);
            goals.forEach((box) => { size(box, goal); turn(box, 'goal-tight', goal < 150); });
            size(again, goal);
            const tile = each(page.half, 2, 12), side = Math.min(tall - 46, tile - 20);
            all.forEach(({ box, big }) => {
                size(box, tile, tall);
                size(big, side, side);
                big.style.marginLeft = (tile - 4 - side) / 2 + 'rem';
                big.style.marginTop = (tall - 32 - side) / 2 + 'rem';
            });
            // whole rows only, and the mod's own is always one of them
            const count = Math.max(Math.min(Math.floor((tall - 50) / 60), rows.length), 1);
            size(list, page.half, tall);
            called.style.fontSize = Math.min(17, (page.half - 84) / 14) + 'rem'; // it is 14 times as wide as it is high, and beside the icon
            rows.forEach((one, i) => { one.style.display = (count === 1 ? one === row : i < count) ? 'flex' : 'none'; size(one, null, (tall - 50) / count); });
            finish(last, over + under, 76 + tall);
            picker.lay(Math.max(page.high - over - 16 - 76, 290));
            finish(card, over + 16, 76 + 290);
            stand();
        };
        layouts.push(lay);
        const more = fill;
        let shape = '';
        fill = () => {
            more();
            turn(home, 'button-idle', !config.garage_place.length);
            const now = JSON.stringify(state.card), tall = help.getBoundingClientRect().height / (scale * zoom); // nothing while another tab is open
            if (!state.card || now === shape && Math.abs(tall - low) < 1) return;
            shape = now;
            low = tall || low;
            stand();
        };
    }
}

// How wide the pictures of heads and of digits are for their height; how far a tight page's tabs are from its edge; and of the calm heads: where they begin in their
// picture, where they end, and where the middle is of what one sees of them (source/heads.js measures these).
const HEAD = 108 / 76, SAMPLE = 300 / 84, TITLE = 398;
const HEADS = { light: [0.005, 0.894, 0.544], medium: [0.102, 0.907, 0.617], heavy: [0.014, 1.000, 0.555], td: [0.037, 0.972, 0.538], spg: [0.060, 0.949, 0.529], pirate: [0.100, 0.876, 0.506], viking: [0.086, 0.919, 0.513], sniper: [0.105, 0.885, 0.506], warrior: [0.144, 0.866, 0.490] };

// moves such a picture so that what one sees of the head is where the middle of the picture was. row: it is in a flex row that centres it, where only half of a margin counts
function centre(box, mascot, wide, row) {
    const [left, right, middle] = HEADS[mascot], k = row ? 2 : 1;
    box.style.marginLeft = (0.5 - (left + right) / 2) * wide * k + 'rem';
    box.style.marginTop = (0.5 - middle) * wide / HEAD * k + 'rem';
}

// a mascot's head for the buttons: one picture, also when the mascot is a character with a hat and more. wide: how many rem it gets
function face(colour, mascot, mood, wide) {
    const whole = start.characters.indexOf(mascot) >= 0, folder = whole ? start.head : start.sizes.find((z) => z * 1.15 >= wide * scale * zoom) || start.sizes[start.sizes.length - 1];
    return inColour(colour, (end) => panelPicture(`${folder}/${whole ? 'head' : 'face'}_${mood}${mascot === 'medium' ? '' : '_' + mascot}${end === start.colours[0] ? '' : end[0] === '_' ? end : '_' + end}`),
        (end) => panelPicture(`${folder}/${whole ? 'headskin' : 'skin'}_${mascot}${end}`));
}

function preview(column, t) {
    const box = el('card preview', column), view = el('stage', box), valley = el('stage-picture', view);
    panel = el('panel', view);
    big = painter(panel);
    const off = el('off-note', view);
    el('off-text', off, t.off);
    // its size: two buttons, and the mouse wheel anywhere on the picture
    const bench = el('resize', view), tool = el('resize-tool', bench), step = (more) => { const v = stop('size', more); if (v !== config.size) set('size', v); };
    const [less, more] = [false, true].map((up) => { const button = el('resize-button', tool); el('resize-line', button); if (up) el('resize-line resize-up', button); onClick(button, () => step(up)); return button; });
    const middle = el('resize-middle'), size_ = (el('resize-wheel', middle), el('resize-size', middle));
    tool.insertBefore(middle, more);
    turnable(view, step);
    resized = () => {
        size_.textContent = config.size + '%';
        [less, more].forEach((button, i) => turn(button, 'resize-end', config.size === start.limits.size[i]));
    };

    const side = el('try', box), name = el('try-tank', side), now = el('try-now', side), value = el('value', label(side, t.battle_damage));
    const bar = slider(side, 0, state.most, 10, (v) => { value.textContent = commas(v); send('damage', { value: v }, 'damage'); });
    const rows = el('chips', side);
    let line;
    const chips = start.moods.map((mood, i) => {
        if (i % 2 === 0) line = el('chip-line', rows);
        const chip = el('chip', line, t.moods[i]);
        onClick(chip, () => send('mood', { value: mood }));
        return chip;
    });
    layouts.push(() => {
        stage = [page.left - 42, page.high - 42 - 16 - 216];
        size(box, page.left, page.high);
        size(view, ...stage);
        size(side, stage[0]);
        chips.forEach((chip) => size(chip, each(stage[0], 2, 10)));
        // the picture covers it, whatever its shape
        const k = Math.max(stage[0] / 760, stage[1] / 560);
        put(valley, (stage[0] - 760 * k) / 2, (stage[1] - 560 * k) / 2, 760 * k, 560 * k);
    });
    fill = () => {
        name.textContent = state.tank[0];
        now.textContent = state.tank[1];
        value.textContent = commas(state.damage);
        bar.range(state.most);
        bar.show(state.damage);
        bar.mark(state.marks);
        chips.forEach((chip, i) => turn(chip, 'chip-on', start.moods[i] === state.mood));
        turn(panel, 'panel-off', !config.enabled);
        off.style.display = config.enabled ? 'none' : 'flex';
        resized();
    };
}

function hotkey(parent, t) {
    label(parent, start.labels.key[0], 'key');
    const box = el('key', parent), name = el('key-text', box), clear = el('key-clear', box);
    el('key-line close-a', clear);
    el('key-line close-b', clear);
    clear.addEventListener('mousedown', (e) => { e.stopPropagation(); sound('play'); send('no_key'); });
    box.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        if (e.button === 2) send('no_key');
        else if (e.button === 0) { sound('play'); send(state.listening ? 'quiet' : 'listen'); }
    });
    document.addEventListener('mousedown', () => { if (state.listening) send('quiet'); });
    layouts.push(() => turn(box, 'key-tight', page.tight));
    controls.key = () => {
        name.textContent = state.listening ? t.key_press : state.key || t.key_none;
        turn(box, 'key-listening', state.listening);
        turn(name, 'key-set', Boolean(state.key) && !state.listening);
        clear.style.display = state.key ? 'block' : 'none';
    };
}

/* the player's screen, small, with the panel where it will be */
function screen(parent) {
    const box = el('screen', parent);
    let w, h, high, spot, made;
    const hud = (name, ...place) => put(el(name, box), ...place.map((n) => n * mini / 470));
    const make = () => {
        [w, h] = state.screen;
        made = mini;
        high = Math.round(mini * h / w);
        box.style.width = mini + 2 + 'rem';
        box.style.height = high + 2 + 'rem';
        box.textContent = '';
        // roughly where the game keeps its own things
        const low = high * 470 / mini;
        hud('hud', 187, 0, 96, 12);
        for (let i = 0; i < 9; i++) {
            hud('hud-line hud-team', 4, 18 + i * 9, 52 - (i * 7) % 15, 5);
            hud('hud-line hud-foe', 414 + (i * 11) % 17, 18 + i * 9, 52 - (i * 11) % 17, 5);
        }
        hud('hud', 388, low - 82, 78, 78);
        hud('hud', 4, low - 44, 88, 40);
        hud('hud', 175, low - 18, 120, 14);
        spot = el('place', box);
        small = painter(el('place-panel', spot));
    };

    let left = 0, top = 0, grip = [0, 0];
    const size = () => [state.size[0] / w, state.size[1] / h];
    const draw = () => {
        const [a, b] = size();
        spot.style.left = left * mini - 2 + 'rem';
        spot.style.top = top * high - 2 + 'rem';
        spot.style.width = a * mini + 4 + 'rem';
        spot.style.height = b * high + 4 + 'rem';
    };
    const at = (x, y) => { const r = box.getBoundingClientRect(); return [(x - r.left) / r.width, (y - r.top) / r.height]; };
    draggable(box, (x, y) => {
        const [px, py] = at(x, y), [a, b] = size();
        left = pick(px - grip[0], 0, Math.max(0, 1 - a));
        top = pick(py - grip[1], state.rise / h, Math.max(0, 1 - b));
        draw();
        send('place', { left, top }, 'place');
    }, (x, y) => {
        const [px, py] = at(x, y), [a, b] = size(), inside = px >= left && px <= left + a && py >= top && py <= top + b;
        grip = inside ? [px - left, py - top] : [a / 2, b / 2];
    });
    return () => {
        if (state.screen[0] !== w || state.screen[1] !== h || mini !== made) {       // the game's window has another size now
            make();
            if (drawn) small.paint(drawn.scene, mini / w, drawn.plate);
        }
        if (!held || held.box !== box) [left, top] = state.place;
        draw();
    };
}

/* the game's page engine draws no scrollbar of its own */
function scrollbar(menu, scroll) {
    const bar = el('bar', menu), thumb = el('bar-thumb', bar);
    layouts.push(() => { bar.style.left = page.edge + page.all + 9 + 'rem'; size(bar, null, page.high); });
    layBar = () => {
        const all = scroll.scrollHeight, seen = scroll.clientHeight, needed = all > seen + 2;
        bar.style.display = needed ? 'block' : 'none';
        if (!needed) return;
        thumb.style.height = seen / all * 100 + '%';
        thumb.style.top = scroll.scrollTop / all * 100 + '%';
    };
    scroll.addEventListener('scroll', layBar);
    draggable(bar, (x, y) => {
        const r = bar.getBoundingClientRect(), all = scroll.scrollHeight, seen = scroll.clientHeight;
        scroll.scrollTop = pick((y - r.top) / r.height * all - seen / 2, 0, all - seen);
        layBar();
    });
}

function fit(width, height) {
    if (!width) ({ width, height } = viewEnv.getClientSizePx());
    const most = Math.min(width / BEST[0], height / BEST[1]), dot = most >= scale ? most : Math.min(scale, width / LEAST[0], height / LEAST[1]); // pixels in a rem
    zoom = dot / scale;
    document.documentElement.style.fontSize = dot + 'px';
    arrange(width / dot, height / dot);
    twoFrames(placeTip);
    document.body.style.width = width + 'px';
    document.body.style.height = height + 'px';
    viewEnv.resizeViewPx(width, height);
    show();
    if (!held) fill();
    twoFrames(layBar);
}

function begin() {
    start = JSON.parse(window.model.start);
    text = window.model.state;
    state = JSON.parse(text);
    config = Object.assign({}, state.config);
    scale = state.screen[2];
    document.documentElement.setAttribute('lang', start.language);
    build();
    fit();
    document.addEventListener('mousemove', (e) => {
        if (held && held.sure && e.buttons === 0) letGo();
        else if (held) held.move(e.clientX, e.clientY);
    });
    document.addEventListener('mouseup', letGo);
    document.addEventListener('mousedown', () => { if (writing) leave(); });
    engine.on('self.onScaleUpdated', (now) => { scale = now; fit(); send('look'); });
    engine.on('clientResized', (w, h) => { fit(w, h); send('look'); });
    engine.on('viewEnv.onDataChanged', () => { keepLooking(); read(); });
    viewEnv.addDataChangedCallback('model', 0, true);
    read();
    setInterval(passTime, 250);
}

const built = window.isDomBuilt ? Promise.resolve() : new Promise((done) => engine.on('self.onDomBuilt', done));
Promise.all([engine.whenReady, built]).then(() => twoFrames(() => {
    let tries = 0;
    const attempt = () => {
        if (!(window.model && window.model.start) && ++tries < 300) {
            requestAnimationFrame(attempt);
            return;
        }
        try {
            begin();
        } catch (e) {
            console.error('[lockdown_marks] the menu could not start: ' + (e && e.stack || e));
        }
    };
    attempt();
})).catch((e) => console.error('[lockdown_marks] the menu could not start: ' + (e && e.stack || e)));
