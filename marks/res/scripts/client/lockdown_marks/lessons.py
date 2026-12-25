# -*- coding: utf-8 -*-
"""The picture behind every round i in the menu: what a setting does, in two to four scenes side by side.

The scenery and the keys are pictures (source/menu-tips.js). The panel between them is laid out here by the code that lays it out in battle, with the mascot, the
colours and the digits the player has chosen, so an explanation always shows their own panel."""
from lockdown_marks import art, core, panel, settings

WIDE, HIGH, GAP = 456.0, 148.0, 8.0         # rem: the whole picture, and what is between its scenes
LOOK = ('colour', 'mascot', 'mascot_auto', 'gun', 'digits', 'big', 'small', 'theme', 'party', 'festive_hat', 'festive_gun', 'pattern') + settings.MARKS       # what the scenes take from the player; the rest is normal
HEAD, BARREL = panel.CAPE + ('collar', 'tie') + panel.FIGURE, ('plate', 'trim', 'barrel') + panel.PIPE + ('fill', 'cover', 'tip', 'ring1', 'ring2', 'ring3') + panel.BURSTS + panel.MIXED[:12]
# percent, average, damage and marks of the tanks in the scenes
USUAL, FAR, NEW_MARK, FIVE = (84.93, 4217, 4343, 1), (76.4, 3105, 3420, 1), (84.93, 4217, 4960, 1), (91.6, 4630, 6250, 2)
MARKS = ((62.4, 3105, 3420, 0), (96.4, 3650, 4120, 3), (94.93, 3650, 5480, 2))
NATIONS = ('ussr', 'germany', 'italy')      # whose marks stand for all patterns
LEFT, MIDDLE, BIG = 9, 73.8, 0.735          # where the panel is in a scene of its own: its left edge, its middle, its size


class Scene(object):
    """One of the scenes: the parts of a panel, and frames around some of them."""

    def __init__(self):
        self.under, self.parts, self.lost, self.over = [], [], [], []

    def draw(self, view, x, y, k, only=None):
        """The panel, or only some of its parts, with its corner at x, y and k times its normal size."""
        for name in panel.PARTS:
            if name in view.scene and (only is None or name in only):
                box = view.scene[name]
                self.parts.append((view.shape.path(box[0]), x + box[1] * k, y + box[2] * k, box[3] * k, box[4] * k, view.shape.solid.get(box[0], 1)))
        return self

    def gone(self, x, y, w, h):
        """The panel was here."""
        self.under.append((x, y, w, h))
        return self

    def lose(self, x, y, w, h):
        """Something was here, on the panel."""
        self.lost.append((x, y, w, h))
        return self

    def ring(self, x, y, w, h):
        """Look here."""
        self.over.append((x, y, w, h))
        return self


class View(object):
    """The player's panel in a battle, with some settings changed."""

    def __init__(self, make, draft, battle, sharp=150, **changes):
        """sharp: which pictures. The ones for 150% are sharp enough for an explanation, also on a big screen."""
        d = dict(settings.DEFAULTS, festive_motion=False, **dict((k, draft[k]) for k in LOOK))
        d.update(changes)
        percent, average, damage, marks = battle
        model = core.build(percent, average, damage, marks)
        self.shape = make(1.0, d, sharp)
        words = core.words(model, d['show_change'], d['show_damage'], d['show_needed'], d['reactions'], d['sunglasses'])
        self.scene, self.face = self.shape.scene(model, words), words['face']
        self.k = min(1.0, float(art.WIDTH) / self.shape.width)          # a panel with bigger digits is wider: it still fits the scene

    def pose(self, act):
        """A character in the middle of one of its acts, at the moment that shows best what it does."""
        moments = self.shape.act(act, self.face) if act else ()
        if moments:
            self.scene = dict((part, box) for part, box in self.scene.iteritems() if part not in panel.FIGURE)
            self.scene.update(moments[self.shape.character['best'][act]][1])
        return self

    def around(self, *names):
        """A frame around parts of the panel, in the panel's own units."""
        boxes = [box[1:] for name, box in self.scene.iteritems() if name.startswith(names)]
        x, y = min(b[0] for b in boxes), min(b[1] for b in boxes)
        return x - 2, y - 2, max(b[0] + b[2] for b in boxes) - x + 3, max(b[1] + b[3] for b in boxes) - y + 4


def lesson(key, make, draft, hint='hint', season='christmas'):
    """The scenes that explain a setting. make(screen, settings, keep) gives a panel.Panel. hint: the picture of the keys in the player's language. season: from settings.THEMED."""
    def view(battle=USUAL, **changes):
        return View(make, draft, battle, **changes)

    def shown(v, scale=BIG, left=LEFT, middle=MIDDLE, ring=(), gone=None):
        """The panel in the middle of its scene, with a frame around some parts, or where they were on another panel."""
        k = scale * v.k
        x, y = left, middle - v.shape.height * k / 2.0
        scene = Scene().draw(v, x, y, k)
        for box, add in ((ring and v.around(*ring), scene.ring), (gone, scene.lose)):
            if box:
                add(x + box[0] * k, y + box[1] * k, box[2] * k, box[3] * k)
        return scene

    def head(v, x, y, k, count):
        """Only the mascot, in one of so many scenes. A character with a high hat or something in its hand gets smaller, so all of it is in the scene."""
        if v.shape.character or v.shape.hat:
            boxes, wide = [v.scene[part][1:] for part in HEAD if part in v.scene], (WIDE - GAP * (count - 1)) / count
            left, top, right, low = [f(n) for f, n in ((min, [b[0] for b in boxes]), (min, [b[1] for b in boxes]), (max, [b[0] + b[2] for b in boxes]), (max, [b[1] + b[3] for b in boxes]))]
            floor, middle = min(y + low * k, HIGH + 4), x + (left + right) / 2.0 * k
            k = min(k, (floor - 3) / (low - top), (wide - 4) / (right - left))
            x, y = min(max(middle - (left + right) / 2.0 * k, 2 - left * k), wide - 2 - right * k), floor - low * k
        return Scene().draw(v, x, y, k, HEAD)

    def moving(v):
        """What moves in the theme, each at a moment when it can be seen. Lights that blink are not all on at the same time."""
        for i, (name, way) in enumerate(sorted(v.shape.ways().iteritems())):
            clear = max(moment[3] for moment in way)            # the lights of the disco are never quite solid
            there = [moment for moment in way if moment[3] == clear]
            if i == 0 or not v.shape.moves[i][2]:
                box, (_, x, y, _) = v.shape.spark(name), there[i % len(there)]
                v.scene[name] = (box[0], x, y) + box[3:]
                v.shape.solid[name] = clear
        return v

    plain = dict(big=100, small=100)            # scenes without numbers have the normal plate
    if key == 'size':
        v, scenes = view(), []
        for k, before in ((0.42, 0.6), (0.74, None)):       # the pointer stays where it is, and the panel changes its size around it: as in battle
            at = [(112 - 0.5 * v.shape.width * z * v.k, 108 - 0.64 * v.shape.height * z * v.k) for z in (k, before or k)]
            scene = Scene().draw(v, at[0][0], at[0][1], k * v.k)
            scenes.append(scene.gone(at[1][0], at[1][1], v.shape.width * before * v.k, v.shape.height * before * v.k) if before else scene)
        return scenes
    if key in ('big', 'small'):
        views = [view(**{key: size}) for size in settings.LIMITS[key]]
        k = min(v.k for v in views)
        for v in views:
            v.k = k                             # the same tank in both, so only the digits and the plate change
        return [shown(v) for v in views]
    if key == 'mascot_auto':
        return [head(view(mascot=mascot, mascot_auto=False, **plain), 27, 40, 1.12, 3) for mascot in ('light', 'heavy', 'spg')]
    if key[:7] == 'festive':                    # without a theme these say nothing, so the first one shows them
        theme, names = settings.THEMED[season][:2]
        both = [{theme: draft[theme] if draft[theme] != names[0] else names[1], key: on} for on in (True, False)]
        if key == 'festive_hat':
            return [head(view(**dict(plain, **more)), 48, 34, 1.2, 2) for more in both]
        if key == 'festive_gun':
            return [Scene().draw(view(**dict(plain, **more)), -88, 30, 1.0, BARREL) for more in both]
        return [shown(moving(v) if v.shape.lively else v, middle=88) for v in [view(**more) for more in both]]
    if key == 'marks':
        return [Scene().draw(view(battle, **plain), -168, 20, 1.2, BARREL) for battle in MARKS]
    if key == 'pattern':
        return [Scene().draw(view(MARKS[1], **dict(plain, pattern=nation, **settings.painted(nation))), -168, 20, 1.2, BARREL) for nation in NATIONS]
    if key == 'background':
        return [shown(view()), shown(view(background=0))]
    if key in ('show_change', 'show_damage'):
        names = ('chg', 'arrow') if key == 'show_change' else ('dmg', 'avg', 'shell')
        v = view()
        return [shown(v, ring=names), shown(view(**{key: False}), gone=v.around(*names))]
    if key == 'show_needed':
        v = view()
        return [shown(v, ring=('goal', 'need')), shown(view(FAR), gone=v.around('goal', 'need'))]
    if key == 'reactions':
        return [head(view(battle, **dict(plain, **more)).pose(act), 7, y, 0.96, 4) for battle, y, act, more in (
            (USUAL, 38, None, {}), (NEW_MARK, 38, 'star', {}), (USUAL, 26, 'hit', {}), (USUAL, 38, None, {'reactions': False}))]
    if key == 'sunglasses':
        return [head(view(battle, sunglasses=5000, **plain), 48, 16, 1.28, 2) for battle in (USUAL, FIVE)]
    v = view()
    if key == 'locked':
        return [shown(v), shown(v, 0.64, 34, 95.4).gone(12, 14, 150, 52)]
    if key == 'guide':                          # the keys under the panel, and then only the place where they were
        sharp, k = 150, 0.62
        middle = max(42, 3 + (v.shape.rise + v.shape.height / 2.0) * v.k * k)          # lower with a high hat
        scenes = [shown(v, k, 24, middle) for _ in range(2)]
        w, h = [n * 100.0 / sharp * k for n in art.BOXES[sharp][hint][2:]]
        x, y = 24 + (v.shape.width * v.k * k - w) / 2, middle + v.shape.height * v.k * k / 2 + 3
        scenes[0].parts.append(('%d/%s' % (sharp, hint), x, y, w, h, 1))
        scenes[1].gone(x, y, w, h)
        return scenes
    if key == 'key':
        return [shown(v, middle=99.8), Scene().gone(31, 69, 188, 64)]
    if key == 'only_random_battles':
        return [shown(v, 0.58, 32, 88.7), Scene().gone(46, 64, 144, 50)]
    raise KeyError(key)


BACKS = {'marks': 'back3', 'pattern': 'back3', 'mascot_auto': 'back3', 'reactions': 'back_reactions', 'sunglasses': 'back_sunglasses', 'only_random_battles': 'back_only_random_battles'}
FRONTS = ('size', 'reactions', 'sunglasses', 'locked', 'key', 'only_random_battles', 'mascot_auto')


def pictures(key):
    """The two pictures the panel goes between; the second one is '' where nothing is in front of it."""
    return 'tip_%s.png' % BACKS.get(key, 'back2'), 'tip_front_%s.png' % key if key in FRONTS else ''


def answer(key, make, draft, hint='hint', season='christmas'):
    """All of it, for the page."""
    back, front = pictures(key)
    near = lambda box: tuple(round(n, 4 if i == 5 else 2) if isinstance(n, float) else n for i, n in enumerate(box))  # the sixth is how solid it is: a mixed colour needs it exactly
    return {'key': key, 'back': back, 'front': front,
            'scenes': [dict((name, map(near, getattr(s, name))) for name in ('under', 'parts', 'lost', 'over')) for s in lesson(key, make, draft, hint, season or 'christmas')]}
