// The card with the gun marks, for the garage (garage.js) and for its preview in the menu (menu.js). lockdown_marks/card.py lays it out; this only draws it.
const OWN = 'coui://gui/gameface/mods/lockdown_marks/', SHARED = 'img://gui/maps/icons/lockdown_marks/'; // its own pictures, and those it has from the panel in battle

export const cardPicture = (name) => `${name.slice(0, 5) === 'card/' ? OWN : SHARED}${name}.png`;

// A picture can be the shape that a colour is seen through. An engine that cannot do that shows the shape in white, and a coloured bar where the ring is.
const looks = document.createElement('div').style, MASKS = 'maskImage' in looks || 'webkitMaskImage' in looks;

const SECRET = { edge: 1, smile: 1 }; // only under the pointer; the smile takes the place of the face

// parts: their names, from back to front
export function cardView(parent, parts) {
    const all = parts.map((name) => {
        const box = document.createElement('div'), look = box.style;
        look.position = 'absolute';
        look.display = 'none';
        look.pointerEvents = 'none';
        look.backgroundSize = '100% 100%';
        look.backgroundRepeat = 'no-repeat';
        parent.appendChild(box);
        return { name, box, now: '', url: '' };
    });
    let last = null, over = false;

    const dress = (p, s) => {
        const url = cardPicture(s[0]), look = p.box.style, colour = s[6];
        if (colour && !MASKS && /^ring|^brake/.test(p.name)) {
            look.backgroundImage = 'none';
            look.backgroundColor = colour;
            look.transform = 'scale(0.45, 0.6)';
            p.url = '';
            return;
        }
        if (colour && MASKS) look.backgroundColor = colour;
        if (p.url === url) return;
        p.url = url;
        if (colour && MASKS) {
            look.maskImage = look.webkitMaskImage = `url("${url}")`;
            look.maskSize = look.webkitMaskSize = '100% 100%';
            look.maskRepeat = look.webkitMaskRepeat = 'no-repeat';
        } else look.backgroundImage = `url("${url}")`;
    };

    const seen = (name) => (name === 'face' ? !over || !last.scene.smile : over || !SECRET[name]);

    // scene: part -> [picture, left, top, width, height, how solid, colour]; f: how many rem a unit is
    const draw = () => all.forEach((p) => {
        const s = last.scene[p.name], shown = Boolean(s) && seen(p.name), now = shown ? s.join() + '/' + last.f : '';
        if (now === p.now) return;
        p.now = now;
        const look = p.box.style;
        look.display = shown ? 'block' : 'none';
        if (!shown) return;
        dress(p, s);
        look.left = s[1] * last.f + 'rem';
        look.top = s[2] * last.f + 'rem';
        look.width = s[3] * last.f + 'rem';
        look.height = s[4] * last.f + 'rem';
        look.opacity = String(s.length > 5 ? s[5] : 1);
    });

    return {
        paint(scene, f) { last = { scene, f }; draw(); },
        hover(on) { if (over !== on) { over = on; if (last) draw(); } },
        box: (name) => all.find((p) => p.name === name).box,
    };
}

export const cardPictures = (scene) => Object.keys(scene).map((part) => cardPicture(scene[part][0]));
