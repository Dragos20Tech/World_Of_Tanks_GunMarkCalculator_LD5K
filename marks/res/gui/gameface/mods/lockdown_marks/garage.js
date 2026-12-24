// The card with the gun marks in the garage. openwg_gameface loads this into the game's own garage page; lockdown_marks/garage.py tells it what to show.
// engine, viewEnv and window.subViews belong to the game.
import { cardView, cardPictures } from './card.js';

const NAME = 'lockdown_marks';
const SIDE = 46; // rem: from the card to the right edge of the screen, in its normal place
// The normal place is over the row of tanks, and over what the game has above it. From big to small: the screens it goes for, how high one and two rows of tanks are, and the rest.
const ROOM = [[2560, 1440, 195, 225, 143], [1920, 1080, 157, 185, 117], [1600, 900, 144, 163, 105], [0, 0, 97, 149, 98]];
const LATER = 400, PATIENCE = 300; // milliseconds: until the pointer gets an explanation, and that new pictures are waited for
const ORDER = 10000; // a place is told in so many parts of the room there is

const pick = (n, low, high) => Math.min(Math.max(n, low), high);

let number = null, model = null, watch = null; // the card's part of the page, what it was told, and the game's promise to say when that changes
let text = '', state = null;
let root, view, tip, tipName, tipLines, store, ruler;

function el(name, parent) {
    const box = document.createElement('div');
    box.className = 'lockdown-marks-' + name;
    parent.appendChild(box);
    return box;
}

/* what Python says. The garage page can live longer than its parts, so the card's one is looked for again when it is gone */
const ours = (id) => {
    const part = window.subViews.get(id), found = part && part.model, mine = found && found.ModInjectModel;
    return mine && mine.name === NAME ? found : null;
};

function find() {
    model = number === null ? null : ours(number);
    if (model) return;
    const ids = window.subViews.ids().filter ? window.subViews.ids() : Array.from(window.subViews.ids()), id = ids.find((id) => ours(id));
    if (watch !== null) viewEnv.removeDataChangedCallback(watch, number);
    number = id === undefined ? null : id;
    model = number === null ? null : ours(number);
    watch = model ? viewEnv.addDataChangedCallback('model', number, true) : null;
}

function read() {
    find();
    const now = model ? model.state : '';
    if (now === text) return;
    text = now;
    const next = now ? JSON.parse(now) : { shown: false };
    if (!next.shown) {
        state = null;
        letGo(false);
        leave();
        root.style.display = 'none';
        return;
    }
    if (!view) view = cardView(root, next.parts);
    // the pictures first, so nothing blinks; for a moment only
    const urls = cardPictures(next.scene).filter((url) => !want(url)), began = Date.now();
    const show = () => {
        if (text !== now) return;
        if (urls.some((url) => !want(url)) && Date.now() - began < PATIENCE) setTimeout(show, 20);
        else draw(next);
    };
    show();
}

// The game says when something changed, but it can say so before the new text is there.
function look() {
    [0, 30, 90, 200].forEach((ms) => setTimeout(read, ms));
}

const send = (order) => { if (model) model.onAction({ text: JSON.stringify(order) }); };

const pictures = {};
function want(url) {
    if (pictures[url] === undefined) {
        const img = document.createElement('img');
        pictures[url] = false;
        img.onload = img.onerror = () => { pictures[url] = true; };
        img.src = url;
        store.appendChild(img);
    }
    return pictures[url];
}

/* where it is */
let at = [0, 0]; // rem

const dot = () => ruler.getBoundingClientRect().width / 100 || 1; // pixels in a rem

function screen() {
    const { width, height } = viewEnv.getClientSizePx(), k = dot();
    return [width / k, height / k];
}

// The room the card can move in: how far its left and its top edge can go, and where the top one begins.
function room() {
    const [w, h] = screen(), high = Math.ceil(state.rise);
    return [Math.max(0, w - state.size[0]), Math.max(0, h - state.size[1] - high), high];
}

function put(left, top) {
    const [w, h, high] = room();
    at = [pick(left, 0, w), pick(top, high, high + h)];
    root.style.left = at[0] + 'rem';
    root.style.top = at[1] + 'rem';
}

function settle() {
    if (!state || held) return;
    const [w, h, high] = room(), [x, y] = state.place, [width, height] = screen();
    if (state.place.length) {
        put(x / ORDER * w, high + y / ORDER * h);
        return;
    }
    const [, , one, two, more] = ROOM.find(([a, b]) => width >= a && height >= b);
    put(width - SIDE - state.size[0], height - (state.rows > 1 ? two : one) - more - state.size[1]);
}

function draw(next) {
    const before = state;
    state = next;
    const [w, h] = state.size, live = before && before.size.join() === state.size.join();
    root.className = 'lockdown-marks-card' + (live ? ' lockdown-marks-live' : '') + (state.locked ? '' : ' lockdown-marks-free'); // live: another tank, so the barrel fills up or empties
    ['fill', 'cover', 'tip'].forEach((part) => { view.box(part).className = 'lockdown-marks-slides'; });
    root.style.width = w + 'rem';
    root.style.height = h + 'rem';
    root.style.display = 'block';
    view.paint(state.scene, 1);
    settle();
    if (told) tell();
}

/* the pointer: the card lights up, and says more when it stays */
let timer = 0, told = false;
const OTHER = ['ja', 'ko', 'zh_tw', 'zh_sg', 'vi', 'th']; // languages with letters that the usual font does not have

function tell() {
    told = true;
    tip.className = 'lockdown-marks-tip' + (OTHER.indexOf(state.language) < 0 ? '' : ' lockdown-marks-tip-other');
    tipName.textContent = state.about[0];
    tipLines.textContent = '';
    state.about.slice(1).forEach((words) => { el('tip-line', tipLines).textContent = words; });
    tip.style.display = 'block';
    tip.style.opacity = '0';
    requestAnimationFrame(() => requestAnimationFrame(() => {
        if (!told || !state) return;
        const k = dot(), box = tip.getBoundingClientRect(), [width] = screen(), w = box.width / k, h = box.height / k, over = at[1] - state.rise - 10 - h;
        tip.style.left = pick(at[0] + state.size[0] - w, 8, width - w - 8) + 'rem';
        tip.style.top = (over >= 8 ? over : at[1] + state.size[1] + 10) + 'rem';
        tip.style.opacity = '1';
    }));
}

function enter() {
    if (!state || held) return;
    view.hover(true);
    clearTimeout(timer);
    timer = setTimeout(() => { if (state && !held) tell(); }, LATER);
}

function leave() {
    clearTimeout(timer);
    told = false;
    tip.style.display = 'none';
    if (view && !held) view.hover(false);
}

/* Ctrl and drag moves it, with Shift only along one side; Ctrl and the wheel makes it bigger or smaller */
let held = null;

function grab(e) {
    if (e.button !== 0 || !e.ctrlKey || !state || state.locked) return;
    e.stopPropagation();
    e.preventDefault();
    leave();
    held = { x: e.clientX, y: e.clientY, from: at.slice(), moved: false, sure: e.buttons > 0 }; // sure: the game tells which buttons are down
    view.hover(true);
}

function move(e) {
    if (!held) return;
    if (held.sure && e.buttons === 0) {
        letGo(true);
        return;
    }
    e.stopPropagation();
    const k = dot(), x = (e.clientX - held.x) / k, y = (e.clientY - held.y) / k, along = e.shiftKey && Math.abs(x) >= Math.abs(y), down = e.shiftKey && !along;
    if (x || y) held.moved = true;
    put(held.from[0] + (down ? 0 : x), held.from[1] + (along ? 0 : y));
}

// keep: the player has put it here
function letGo(keep) {
    if (!held) return;
    const { moved } = held;
    held = null;
    view.hover(false);
    if (!state) return;
    if (!keep || !moved) {
        settle();
        return;
    }
    const [w, h, high] = room();
    state.place = [w ? Math.round(at[0] / w * ORDER) : 0, h ? Math.round((at[1] - high) / h * ORDER) : 0];
    send({ do: 'place', x: state.place[0], y: state.place[1] });
}

function wheel(e) {
    if (!e.ctrlKey || !e.deltaY || !state || state.locked || held) return;
    e.stopPropagation();
    e.preventDefault();
    leave();
    send({ do: 'size', more: e.deltaY < 0 });
    look();
}

function begin() {
    store = el('store', document.body);
    ruler = el('ruler', document.body);
    root = el('card', document.body);
    tip = el('tip', document.body);
    tipName = el('tip-name', tip);
    tipLines = el('tip-lines', tip);
    root.addEventListener('mouseover', enter);
    root.addEventListener('mouseout', leave);
    root.addEventListener('mousedown', grab);
    root.addEventListener('wheel', wheel);
    document.addEventListener('mousemove', move, true);
    document.addEventListener('mouseup', () => letGo(true), true);
    engine.on('viewEnv.onDataChanged', look);
    engine.on('subViews.onAdded', look);
    ['clientResized', 'self.onScaleUpdated'].forEach((name) => engine.on(name, () => { leave(); [0, 60, 300].forEach((ms) => setTimeout(settle, ms)); }));
    read();
    setInterval(read, 500); // in case the game says nothing
}

try {
    begin();
} catch (e) {
    console.error('[lockdown_marks] the card in the garage could not start: ' + (e && e.stack || e));
}
