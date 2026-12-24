// The menu of LocKDowN5K_'s marks of excellence panel. It draws what lockdown_marks/menu.py sends and reports every
// click; the preview's pictures and places are worked out there, by the code that also draws the panel in battle.
// engine, viewEnv and window.model belong to the game. The rules its page engine has are at the top of menu.css.

const ACCENTS = { teal: '#55c9c1', green: '#98cc60', sand: '#ecc87c', blue: '#8aa8f0', orange: '#f7a55c', grey: '#b6c2cc', white: '#f4f7f6' };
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
    const before = Array.prototype.indexOf.call(box.parentNode.children, box); // their borders are a pixel, not a rem
    const left = page.high - over + before * 2 * (1 - 1 / (scale * zoom));
    box.style.height = left >= needs ? left + 'rem' : 'auto';
}

/* small helpers */
const pick = (n, low, high) => Math.min(Math.max(n, low), high);
const commas = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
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

/* pictures: loaded out of sight first, so nothing blinks */
const pictures = {}, dressed = [];
let store, waiting = false, since = 0, first = 0, awaited = null; // since when it waits for the pictures of the last state, and of the first one that it could not show

const panelPicture = (name) => `${start.pictures}${name}.png`;

function want(url) {
    if (pictures[url] !== undefined) return pictures[url];
    pictures[url] = false;
    const img = document.createElement('img'), done = () => {
        pictures[url] = true;
        dressed.forEach((d) => { if (d.url === url) paint(d); });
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

const paint = (d) => { d.box.style.backgroundImage = `url("${d.url}")`; };

// A box that gets another picture now and then: it keeps the old one until the new one is there.
function wearer(box) {
    const d = { box, url: '' };
    dressed.push(d);
    return (url) => {
        if (d.url === url) return;
        d.url = url;
        if (want(url)) paint(d);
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
        if (p.name === 'plate') p.box.style.opacity = String(plate);
    });
    const find = (name) => parts.find((p) => p.name === name);
    return { paint, box: (name) => find(name).box, wear: (name, picture) => { const p = find(name); p.picture = picture; p.box.style.backgroundImage = `url("${panelPicture(picture)}")`; } };
}

/* the preview */
let big, small, panel, unit = 1, shown = null, hopping = false;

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
    const [w, h] = state.size, f = unit = Math.min(1 / zoom, (stage[0] - 28) / w, (stage[1] - 24) / (h + state.rise)); // as big as in battle. rise: how far a hat is over the panel's top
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

/* a Christmas theme: its snow, its lights and its sleigh, on the ways they have in battle and in the same time */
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
    const move = (y, seconds) => ['face', 'nose', 'topper'].forEach((name) => {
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

function writer(parent, key, value, many) {
    const box = el(many ? 'field field-many' : 'field', parent), input = document.createElement(many ? 'textarea' : 'input'), drawing = el('field-text', box), hint = el('field-hint', box);
    const most = start.letters[key], changed = [];
    let caret = value.length;
    input.className = 'field-input';
    if (!many) input.type = 'text';
    input.maxLength = most;
    input.value = value;
    box.insertBefore(input, drawing);
    const show = () => {
        const own = native === false, here = own && writing === field;
        input.style.display = own ? 'none' : 'block';
        drawing.style.display = own ? 'block' : 'none';
        if (own) drawing.textContent = here ? value.slice(0, caret) + '|' + value.slice(caret) : value;
        hint.style.display = value || here ? 'none' : 'block';
        turn(box, 'field-on', writing === field);
        if (own && here && many) drawing.scrollTop = caret === value.length ? drawing.scrollHeight : drawing.scrollTop;
    };
    const change = (now, tell) => {
        value = now;
        caret = Math.min(caret, value.length);
        show();
        changed.forEach((job) => job(value));
        if (tell) send('write', { key, value }, 'write ' + key);
    };
    const field = {
        box, show, hint: (words) => { hint.textContent = words; }, value: () => value, input,
        onChange(job) { changed.push(job); job(value); },
        set(now) { input.value = now; caret = now.length; change(now); },
        // a key from Python: a letter, or the name of a key
        key(name) {
            const before = value.slice(0, caret), after = value.slice(caret), back = before.slice(0, -1), pair = /[\uD800-\uDBFF]$/.test(back) ? before.slice(0, -2) : back;
            const line = before.lastIndexOf('\n') + 1, end = after.indexOf('\n') < 0 ? value.length : caret + after.indexOf('\n');
            const add = (letters) => { if (value.length + letters.length <= most) { caret += letters.length; input.value = before + letters + after; change(input.value, true); } };
            if (name === 'BACKSPACE') { if (caret) { caret = pair.length; input.value = pair + after; change(input.value, true); } }
            else if (name === 'DELETE') { if (after) { input.value = before + after.slice(1); change(input.value, true); } }
            else if (name === 'LEFTARROW') caret = Math.max(0, caret - 1);
            else if (name === 'RIGHTARROW') caret = Math.min(value.length, caret + 1);
            else if (name === 'HOME') caret = line;
            else if (name === 'END') caret = end;
            else if (name === 'RETURN' || name === 'NUMPADENTER') { if (many) add('\n'); }
            else add(name);
            show();
        },
    };
    input.addEventListener('input', () => {
        if (native === null) { native = true; send('typing', { value: 'page' }, 'typing'); }
        caret = input.value.length;
        change(input.value.slice(0, most), true);
    });
    box.addEventListener('mousedown', (e) => { e.stopPropagation(); enter(field); });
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
    if (before) { before.input.blur(); before.show(); }
    if (field) {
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

/* explanations: a picture of what the setting does, a caption under each of its scenes, and the text */
const SCENES = 456, BETWEEN = 8, TICKED = ['locked', 'show_change', 'show_damage', 'festive_hat', 'festive_gun', 'festive_motion']; // rem; and the pictures that show a setting ticked and unticked
let tipBox, tipBack, tipScenes, tipFront, tipCaptions, tipText, pointed = null; // pointed: the i the box belongs to, its setting, and what Python said about it

const across = (count) => (SCENES - BETWEEN * (count - 1)) / count;

// Python lays out the player's own panel in every scene: lockdown_marks/lessons.py
function explain(key) {
    const captions = start.texts.pictures[key];
    tipCaptions.textContent = '';
    captions.forEach((words, i) => {
        const box = el('tip-caption', tipCaptions);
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

function build() {
    const t = start.texts, menu = el('menu', document.body);
    store = el('store', document.body);

    const top = el('top', menu), brand = el('brand', top), head = el('brand-tank', brand), mascot = wearer(head);
    const title = el('brand-name', brand, t.menu);
    const cross = el('close', top);
    el('close-line close-a', cross);
    el('close-line close-b', cross);
    onClick(cross, () => send('cancel'));

    const column = el('column', menu), scroll = el('scroll', column);
    const sheets = start.tabs.map(() => el('sheet', scroll)), tabs = el('tabs', top), icons = [];
    const names = start.tabs.map((name, i) => {
        const tab = el('tab' + (i ? '' : ' tab-first') + (i === start.tabs.length - 1 ? ' tab-last' : ''), tabs), box = el('tab-icon', tab);
        icons.push({ name, box, wear: wearer(box) });
        el('tab-name', tab, t['tab_' + name]);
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
        const wide = (page.right - 48 - GAP) / names.length >= 126, lay = (from) => {
            tabs.style.left = from + 'rem';
            names.forEach((tab) => size(tab, down((close - GAP - from) / names.length)));
        };
        turn(tabs, 'tabs-tight', !wide);
        lay(page.edge + (wide ? page.left + GAP : TITLE));
        if (!wide) twoFrames(() => lay(Math.ceil(title.getBoundingClientRect().right / (scale * zoom)) + 24));
        // a picture is shown with as many pixels as it has
        const best = wide ? 29 : 27, dot = scale * zoom;
        icons.forEach((icon) => {
            icon.pixels = TAB_ICONS.reduce((a, b) => (Math.abs(b / dot - best) < Math.abs(a / dot - best) ? b : a));
            size(icon.box, icon.pixels / dot, icon.pixels / dot);
        });
    });
    let opened = 0;
    const open = (i) => {
        if (i !== opened) send('tab', { value: start.tabs[i] }, 'tab'); // for the marks, the preview gets a tank that has all of them
        opened = i;
        writing = null;
        names.forEach((tab, k) => turn(tab, 'tab-on', k === i));
        sheets.forEach((sheet, k) => turn(sheet, 'sheet-on', k === i));
        scroll.scrollTop = 0;
        twoFrames(layBar);
    };

    preview(column, t);
    const pages = { tank, digits: numbers, marks, panel: place, christmas, garage: inGarage, feedback: letter };
    start.tabs.forEach((name, i) => pages[name](sheets[i])); // the Christmas tab is there from 20 to 26 December only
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
        mascot(face(config.colour, state.mascot, 'calm', 74));
        // the hats and the antennas need room in the pictures, so what one sees of a head is not in the middle of them: this puts it there
        const [left, right, middle] = HEADS[state.mascot];
        head.style.left = -left * 74 + 'rem';
        title.style.marginLeft = 14 - (1 - right + left) * 74 + 'rem';
        head.style.top = (0.5 - middle) * 52 + 'rem';
        icons.forEach((icon) => icon.wear(`${start.own}tab_${icon.name}${COLOURED.indexOf(icon.name) < 0 ? '' : '_' + config.colour}_${icon.pixels}.png`));
    };

    // the mascot, its colour and its gun's, and what it does
    function tank(sheet) {
        const first = section(sheet), head = el('head', first);
        el('section-title', head, t.card_mascot);
        const auto = check(el('head-right', head), 'mascot_auto', true), before = controls.mascot_auto;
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
        const extra = el('mascots mascots-next', first), own = kinds.slice(classes);

        let [left, right] = columns(section(sheet, t.card_colours));
        const row = el('row row-last', left), value = el('value', label(row, start.labels.colour[0])), colours = el('colours', row);
        const all = start.colours.map((colour) => {
            const box = el('colour', colours), picture = el('colour-tank', box), wear = wearer(picture);
            onClick(box, () => set('colour', colour));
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
            onClick(box, () => {
                if (controls.theme && config.theme !== start.themes[0]) { config.festive_gun = false; controls.festive_gun(false); } // the theme's own gun would hide it
                set('gun', name);
            });
            return box;
        });
        // the pictures on the buttons are the player's own mascot, so every one of them follows the others
        const dress = () => {
            const mascot = config.mascot_auto ? state.mascot : config.mascot;
            kinds.forEach((k) => { k.wear(face(config.colour, k.name, 'grin', k.wide)); turn(k.box, 'kind-on', k.name === mascot); });
            all.forEach((c) => { c.wear(face(c.colour, mascot, 'grin', c.wide)); turn(c.box, 'colour-on', c.colour === config.colour); });
            same(face(config.colour, mascot, 'grin', 47));
        };
        controls.mascot = dress;
        controls.mascot_auto = (v) => { before(v); dress(); };
        controls.colour = (v) => {
            dress();
            value.textContent = t.colours[start.colours.indexOf(v)];
            document.documentElement.style.setProperty('--accent', ACCENTS[v]);
        };
        controls.gun = (v) => barrels.forEach((box, i) => {
            turn(box, 'gun-on', start.guns[i][0] === v);
            if (start.guns[i][0] === v) gun.textContent = t.guns[i];
        });

        const last = section(sheet, t.card_moods);
        [left, right] = columns(last);
        check(left, 'reactions', true);
        const glasses = slide(right, 'sunglasses', '', true), was = controls.reactions;
        controls.reactions = (v) => { was(v); turn(glasses, 'dim', !v); };

        layouts.push(() => {
            const rows = page.tight ? 2 : 1, spare = page.high - 505 - 208 - (rows - 1) * 114; // what is left when everything has its smallest size
            const high = 104 + pick(spare * (spare < 0 ? 1 : 0.55), -16, 70), highOwn = 104 + pick(spare * 0.45, 0, 46) / rows, wide = each(page.inside, classes, 10), wideOwn = each(page.inside, own.length / rows, 12);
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
            own.forEach((k, i) => {
                const line = rows > 1 && i > 1 ? extra : lines[1];
                if (k.box.parentNode !== line) line.appendChild(k.box);
                k.wide = Math.min((highOwn - 8) * HEAD, wideOwn - 114);
                size(k.box, wideOwn, highOwn);
                size(k.picture, k.wide, k.wide / HEAD);
                size(k.low, wideOwn - k.wide - 14);
            });
            const colour = each(page.half, all.length, 6), tile = pick(colour * 0.88, 54, 87);
            all.forEach((c) => {
                c.wide = Math.min(colour - 10, (tile - 14) * HEAD);
                size(c.box, colour, tile);
                size(c.picture, c.wide, c.wide / HEAD);
            });
            const gun = each(page.half, 8, 8);
            barrels.forEach((box, i) => { size(box, gun); if (i) size(box.firstChild, gun - 12); });
            size(sameBox, Math.min(47, gun - 5), Math.min(47, gun - 5) / HEAD);
            finish(last, 142 + high + rows * highOwn + (rows - 1) * 10 + 194 + 32, 130);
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
            const wide = each(page.inside, 3, 12), high = pick((page.high - 405) / 2, 84, wide * 0.56), picture = Math.min(wide - 26, (high - 40) * SAMPLE);
            all.forEach((style) => {
                size(style.box, wide, high);
                size(style.picture, picture, picture / SAMPLE);
                style.picture.style.marginLeft = (wide - 4 - picture) / 2 + 'rem';
                style.picture.style.marginTop = (high - 30 - picture / SAMPLE) / 2 + 'rem';
            });
            finish(last, 184 + 2 * high + 16, 205);
        });

        [left, right] = columns(last, () => page.half - (page.tight ? 16 : 0));
        check(left, 'show_change');
        check(left, 'show_damage', true);
        radios(right, 'show_needed', start.needed, t.needed);
    }

    // a colour for each of the three marks, and flags that set all of them
    function marks(sheet) {
        const box = section(sheet), head = el('head', box), sides = el('sides', box), thirds = [], paints = [], flags = [], lines = [];
        info(head, el('section-title', head, t.marks[0]), 'marks');
        start.marks.forEach((key, k) => {
            const column = el(k ? 'third third-next' : 'third', sides), value = el('value', label(column, start.labels[key][0]));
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
            controls[key] = (v) => {
                all.forEach((button, i) => turn(button, 'paint-on', start.paints[i][0] === v));
                value.textContent = t.paints[start.paints.findIndex((c) => c[0] === v)];
            };
        });

        const last = section(sheet), title = el('head', last), chosen = (el('section-title', title, t.card_flags), el('value', title));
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

        let row = 0; // flags in one, so far
        layouts.push(() => {
            const third = each(page.inside, 3, GUTTER), paint = each(third, 6, 6);
            // as many flags in a row as make them biggest without a page that scrolls
            const above = page.tight ? 143 : 121; // with the names of the colours under those of the marks
            const room = page.high - 16 - above - 3 * 40 - 76, high = (count) => Math.min(each(page.inside, count, 8) * 0.72, 80);
            let count = 8;
            while (count < 20 && Math.ceil(flags.length / count) * (high(count) + 8) - 8 > room) count++;
            const rows = Math.ceil(flags.length / count), wide = each(page.inside, count, 8);
            const spare = pick((room - rows * (high(count) + 8) + 8) / (rows + 3), 0, 18), tall = 40 + spare, flat = high(count) + spare;
            thirds.forEach((box) => { size(box, third); turn(box, 'third-tight', page.tight); });
            paints.forEach(([button, mark]) => { size(button, paint, tall); size(mark, paint - 12, tall - 10); });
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
            finish(last, above + 3 * tall + 16, 76 + rows * (flat + 8) - 8);
        });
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
        layouts.push(() => finish(last, 158 + 16, 76 + Math.max(mini / state.screen[0] * state.screen[1] + 64, 250)));
        el('help', left, t.place_help);
        slide(right, 'size', '%');
        slide(right, 'background', '%');
        check(right, 'locked', true);
        onClick(el('button button-reset', right, t.reset), () => send('home'));
        const more = fill;
        fill = () => {
            more();
            if (state.screen.join() !== shape) layouts.forEach((job) => job()); // Python has heard of the window's new size only now
            spot();
        };
        layouts.push(spot);
    }

    // the Christmas themes, each as the player's own panel would look in it
    function christmas(sheet) {
        const box = section(sheet), head = el('head', box), tale = (el('section-title', head, t.card_themes), el('value', head));
        let line;
        const all = start.themes.map((name, i) => {
            if (i % 2 === 0) line = el('themes', box);
            const button = el('theme', line), scene = el('theme-scene', button), view = painter(scene);
            el('theme-name', button, t.themes[i]);
            button.addEventListener('mouseover', () => { tale.textContent = t.theme_tales[i]; });
            button.addEventListener('mouseout', () => controls.theme(config.theme));
            onClick(button, () => set('theme', name));
            return { button, scene, view };
        });
        const checks = el('theme-checks', box);
        ['festive_hat', 'festive_gun', 'festive_motion'].forEach((key) => check(el('theme-check', checks), key, true));
        controls.theme = (v) => {
            all.forEach((theme, i) => turn(theme.button, 'theme-on', start.themes[i] === v));
            tale.textContent = t.theme_tales[start.themes.indexOf(v)];
            turn(checks, 'dim', v === start.themes[0]);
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

    // a message to LocKDowN5K_: lockdown_marks/feedback.py sends it
    function letter(sheet) {
        const last = section(sheet, t.card_letter), [left, right] = columns(last, () => page.half + (page.tight ? 16 : 0)), was = start.letter;
        label(left, t.letter_kind);
        const kinds = choice(left, t.letter_kinds, (i) => { choose(i); send('write', { key: 'kind', value: i }, 'write kind'); });
        label(el('letter-next', left), t.letter_contact);
        const contact = writer(left, 'contact', was.contact);
        const row = el('check-row letter-next', left), box = el('check', row), about = el('letter-about', left);
        el('check-tick', el('check-box', box));
        el('check-text', box, t.letter_details);
        let details = was.details;
        const tick = () => { turn(box, 'check-on', details); turn(about, 'dim', !details); };
        onClick(box, () => { details = !details; tick(); send('write', { key: 'details', value: details }, 'write details'); });
        const lines = t.letter_about.map((name) => { const line = el('letter-line', about); el('letter-name', line, name); return el('letter-value', line); });

        const count = el('value', label(right, t.letter_text)), words = writer(right, 'text', was.text, true);
        const choose = (i) => { kinds(i); words.hint(t.letter_hints[i]); };
        const under = el('letter-buttons', right), go = el('button button-main', under, t.letter_send), copy = el('button', under, t.letter_copy), note = el('letter-note', right);
        layouts.push(() => {
            size(words.box, null, Math.max(200, page.high - 76 - 24 - 8 - 60 - (page.tight ? 100 : 78)));
            lines.forEach((line) => size(line, page.half - 32 - 150));
            finish(last, 0, 520);
        });
        const ready = () => state.letter && state.letter.open && !state.letter.busy && words.value().trim() !== '';
        const look = () => {
            const step = state.letter ? state.letter.step : '';
            turn(go, 'button-idle', !ready());
            copy.style.display = step === 'failed' ? 'flex' : 'none';
            note.textContent = state.letter && !state.letter.open ? t.letter_nowhere : step ? t.letter_steps[step] : state.letter && state.letter.busy ? t.letter_wait : t.letter_note;
            turn(note, 'letter-loud', step !== '' || Boolean(state.letter && !state.letter.open));
        };
        words.onChange((v) => { count.textContent = commas(v.length) + ' / ' + commas(start.letters.text); if (state) look(); });
        go.addEventListener('click', () => { if (ready()) { sound('play'); leave(); copy.textContent = t.letter_copy; send('send'); } });
        onClick(copy, () => { send('copy'); copy.textContent = t.letter_copied; });
        document.addEventListener('mousedown', () => { if (writing) leave(); });
        choose(was.kind);
        tick();
        [contact, words].forEach((field) => field.show());

        let before = '';
        const others = fill;
        fill = () => {
            others();
            const now = state.letter;
            if (!now) return;
            now.details.forEach(([i, v]) => { lines[i].textContent = v; });
            if (now.step === 'sent' && before === 'sending' && now.empty) words.set(''); // not when the player went on writing
            before = now.step;
            look();
        };
    }

    // the icon the mod has in the game's mods list, and that list with it
    function inGarage(sheet) {
        const last = section(sheet, start.labels.icon[0]), [left, right] = columns(last), picture = (name, size) => `url("${start.own}icon_${name}${size}.png")`;
        const all = start.icons.map((name, i) => {
            const box = el('icon', left), big = el('icon-picture', box);
            big.style.backgroundImage = picture(name, '_big');
            el('icon-name', box, t.icons[i]);
            onClick(box, () => set('icon', name));
            return { box, big };
        });
        const list = el('list', right);
        el('list-title', list, t.list);
        const rows = [], other = () => { const row = el('list-row', list); el('list-blank', row); el('list-line', row); rows.push(row); };
        other();
        other();
        other();
        const row = el('list-row', list), icon = el('list-icon', row);
        rows.push(row);
        el('list-name', row, t.entry);
        for (let i = 0; i < 8; i++) other(); // as many as there is room for
        layouts.push(() => {
            const room = page.high - 76, high = pick((room - 16) / 2, 180, 380), side = Math.min(high - 80, page.half - 60, 240);
            all.forEach(({ box, big }) => {
                size(box, page.half, high);
                size(big, side, side);
                big.style.marginLeft = (page.half - 4 - side) / 2 + 'rem';
                big.style.marginTop = (high - 40 - side) / 2 + 'rem';
            });
            // whole rows only
            const tall = high * 2 + 16, count = Math.min(Math.floor((tall - 50) / 75), rows.length);
            size(list, page.half, tall);
            rows.forEach((one, i) => { one.style.display = i < count ? 'flex' : 'none'; size(one, null, (tall - 50) / count); });
            finish(last, 0, 76 + high * 2 + 16);
        });
        controls.icon = (v) => {
            all.forEach(({ box }, i) => turn(box, 'icon-on', start.icons[i] === v));
            icon.style.backgroundImage = picture(v, '');
        };
    }
}

// How wide the pictures of heads and of digits are for their height; how far a tight page's tabs are from its edge; and of the calm heads: where they begin in their
// picture, where they end, and where the middle is of what one sees of them (source/heads.js measures these).
const HEAD = 108 / 76, SAMPLE = 300 / 84, TITLE = 398;
const HEADS = { light: [0.005, 0.894, 0.544], medium: [0.102, 0.907, 0.617], heavy: [0.014, 1.000, 0.555], td: [0.037, 0.972, 0.538], spg: [0.060, 0.949, 0.529], pirate: [0.100, 0.876, 0.506], viking: [0.086, 0.919, 0.513], sniper: [0.105, 0.885, 0.506], warrior: [0.144, 0.866, 0.490] };

// a mascot's head for the buttons: one picture, also when the mascot is a character with a hat and more. wide: how many rem it gets
const face = (colour, mascot, mood, wide) => panelPicture(`${start.characters.indexOf(mascot) < 0 ? (start.sizes.find((z) => z * 1.15 >= wide * scale * zoom) || start.sizes[start.sizes.length - 1]) + '/face' : start.head + '/head'}_${mood}${mascot === 'medium' ? '' : '_' + mascot}${colour === start.colours[0] ? '' : '_' + colour}`);

function preview(column, t) {
    const box = el('card preview', column), view = el('stage', box), valley = el('stage-picture', view);
    panel = el('panel', view);
    big = painter(panel);
    const off = el('off-note', view);
    el('off-text', off, t.off);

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
}));
