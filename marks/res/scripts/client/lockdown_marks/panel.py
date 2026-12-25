# -*- coding: utf-8 -*-
"""Turns the texts from core.words() into pictures and places. Nothing from the game in here either.

Everything is laid out on a panel of 288 x 92, or a larger one when its digits are bigger. scene() gives, for each part of the panel, the picture to show and
its box; a part that is missing from the answer is hidden."""
import math
import re

from lockdown_marks import art, core

HALF = {'b': 11.25, 's': 5.9}       # half the height of the lettering at its normal size

TEXTS = (('pct', 7), ('chg', 6), ('dmg', 7), ('avg', 8), ('need', 10))     # text -> the most characters it can have
# The parts from back to front. GUIFlash stacks them in the order of their names, so each name starts with a number.
# These parts have one picture for each state: in battle the others are hidden, so nothing has to load in the middle of it.
# A character has more of them, for its acts. Each has other ones, so here they are only numbers: 'fx0' is the first picture of its layer 'fx'.
def numbered(layer):
    return tuple('%s%d' % (layer, i) for i in range(max(len(c['layers'].get(layer, ())) for c in art.CHARACTERS.itervalues())))


# A mark in a colour of the player's own is mixed from up to four pictures that lie over each other: 'tint1a' is the lowest one of the first mark, and 'mini1a' of
# the first small one. ring1 is then only its outline, and burst1 the sparks behind it.
MIX = 'abcd'
MARK_NUMBERS = range(1, len(core.MARKS) + 1)
MIXED = tuple('%s%d%s' % (what, i, layer) for what in ('tint', 'mini') for i in MARK_NUMBERS for layer in MIX)
BURSTS = tuple('burst%d' % i for i in MARK_NUMBERS)
SIGNS = {'ring': 'sign', 'tint': 'sign', 'mini': 'minisign'}        # what the pictures of a mark and of a small one are called
# The mascot and the gun can have a colour of the player's own too, and the mascot the paint of a nation's tanks. It is mixed like that as well: what is painted -> the
# picture that lies over the paint, and has as much room as it. The faces of a mascot all have the same paint under them.
COATS = {'skin': 'face', 'cape': 'collar', 'pipe': 'fill', 'toy': 'goal'}
SKIN, CAPE, PIPE, TOY = [tuple(what + layer for layer in MIX) for what in ('skin', 'cape', 'pipe', 'toy')]
SHEER = MIXED + SKIN + CAPE + PIPE + TOY        # everything that is mixed: these pictures are see-through
ARMY = dict((nation, art.GUN_PAINTS[art.GUNS.index(nation)][0].lower()) for nation, _, _ in art.NATIONS)
CLOTH = 'flag_'         # a mark that wears the whole flag of a country: 'flag_ro'. The flag, cut to the mark's shape, is the only picture under the outline
# What moves in a Christmas theme: 'spark0' is the first of them. Each theme has other ones.
SPARKS = tuple('spark%d' % i for i in range(max(len(moves) for moves in art.MOVES.itervalues())))
STATES = (('00', 'plate', ('plate', 'plate_low')), ('01', 'trim', ('trim',))) + tuple(('02', spark, (spark,)) for spark in SPARKS) + (
          ('05', 'barrel', ('barrel',)),) + tuple(('09', pipe, (pipe,)) for pipe in PIPE) + (('10', 'fill', ('fill',)), ('10', 'cover', ('cover',)), ('11', 'tip', ('tip',))) + tuple(('18', burst, (burst,)) for burst in BURSTS) + tuple(('19', tint, (tint,)) for tint in MIXED[:12]) + (
          ('20', 'ring1', ('ring1_off', 'ring1_on', 'ring1_new')), ('21', 'ring2', ('ring2_off', 'ring2_on', 'ring2_new')),
          ('22', 'ring3', ('ring3_off', 'ring3_on', 'ring3_new'))) + tuple(('29', cape, (cape,)) for cape in CAPE) + (('30', 'collar', ('collar',)), ('31', 'tie', ('tie',)),
          ('33', 'back', numbered('back'))) + tuple(('34', skin, (skin,)) for skin in SKIN) + (('35', 'face', ('face_calm', 'face_grin', 'face_star', 'face_five') + tuple('face_' + f for f in art.OTHER_FACES)),
          ('36', 'hat', numbered('hat')), ('36', 'nose', ('nose',)), ('36', 'topper', ('topper',)), ('37', 'prop', numbered('prop')), ('38', 'fx', numbered('fx')), ('40', 'arrow', ('up', 'down')),
          ('41', 'shell', ('shell',))) + tuple(('41', toy, (toy,)) for toy in TOY) + (('42', 'goal', ('goal',)),) + tuple(('42', tint, (tint,)) for tint in MIXED[12:]) + (('43', 'mini1', ('mini1',)), ('44', 'mini2', ('mini2',)), ('45', 'mini3', ('mini3',)))
ACTS = ('idle', 'hit', 'star')      # a character's acts: a later one may interrupt an earlier one
WORN = ('nose', 'topper')            # what a mascot wears at Christmas, over its own hat
FIGURE = art.LAYERS + WORN + SKIN   # everything that moves with the mascot
LAYER = re.compile('(%s)([0-9]+)$' % '|'.join(layer for layer in art.LAYERS if layer != 'face'))
PARTS = [key for _, key, _ in STATES] + ['%s%d' % (key, i) for key, count in TEXTS for i in range(count)]     # the lettering is on top


def whole(n):
    """Rounded, and 7.4999999999 counts as a half: tiny errors in the sums must not move a picture."""
    return round(round(n, 6))


def sharp(sizes, real):
    """The smallest set of pictures that is large enough, or the largest one."""
    return next((s for s in sizes if s >= real - 0.5), sizes[-1])


def share(percent):
    """Where a percentage sits on the barrel, 0 to 1."""
    (a, b) = art.STOPS[0]
    for (p, s) in art.STOPS[1:]:
        if percent <= p:
            return b + (s - b) * (max(0.0, percent) - a) / float(p - a)
        a, b = p, s
    return 1.0


def paint(colour):
    """The colour to mix for a mascot or a gun, or None when there are pictures of it in this colour."""
    return colour if colour[0] == '#' else ARMY.get(colour)


def mix(colour):
    """A colour as '#rrggbb', or '#rrggbbaa' when it is see-through -> [(which of the eight purest colours, how solid it lies on what is under it)], from the lowest
    to the highest. A flag is a picture of its own. Every colour is a mix of black, a pure one, the one between the two strongest, and white; a layer hides that much of all the ones under it."""
    if colour.startswith(CLOTH):
        return [(colour[len(CLOTH):], solid) for solid in (1.0, 0.0, 0.0, 0.0)]        # there are always four layers
    parts = [int(colour[i:i + 2], 16) / 255.0 for i in range(1, len(colour), 2)]
    solid = parts[3] if len(parts) > 3 else 1.0
    (low, least), (middle, _), (high, most) = sorted(zip(parts[:3], 'rgb'))
    out, left = [], 1.0
    for letter, part in (('w', low), ({'r': 'c', 'g': 'm', 'b': 'y'}[least], middle - low), (most, high - middle), ('k', 1 - high)):
        out.insert(0, (letter, min(1.0, part * solid / left) if left > 1e-9 else 0.0))
        left -= part * solid
    return out


def dark(colour):
    """So dark that the mark needs a lighter edge on the dark barrel."""
    if colour.startswith(CLOTH):
        return False        # black cloth has its lighter edge in its own picture
    r, g, b = [int(colour[i:i + 2], 16) for i in (1, 3, 5)]
    return 0.2126 * r + 0.7152 * g + 0.0722 * b < 46


class Panel(object):

    def __init__(self, size=100, screen=1.0, colour='teal', plate=100, low=False, keep=None, marks=art.MARK_COLOURS[:1] * 3,
                 mascot='medium', gun='tank', digits=art.STYLES[0], big=100, small=100, theme=None, hat=True, wrapped=True, lively=True, pattern='france'):
        """size: what the player chose. screen: the game's interface scale. plate: how solid the dark plate is, 0 to 100. low: no bottom row.
        keep: use this set of pictures, even when another one is sharper. marks: the colour of each mark, from art.MARK_COLOURS, or any other as '#rrggbb' or '#rrggbbaa', or a country's flag as 'flag_ro'.
        colour: the mascot's, from art.COLOURS, any other as '#rrggbb', or a nation from art.NATIONS for the paint of its tanks.
        mascot: from art.MASCOTS. gun: from art.GUNS, any other colour as '#rrggbb', or 'tank' for the mascot's own colour. digits: from art.STYLES.
        big, small: the size of the percentage and of the other numbers, as in art.LAYOUTS.
        theme: from art.THEMES or art.PARTIES, or None. With one, hat: the mascot dresses up. wrapped: the gun is the theme's. lively: its lights and its snow move.
        pattern: the marks look like those of this nation in art.NATIONS."""
        self.size, self.screen, self.colour, self.plate, self.low, self.marks = size, screen, colour, plate, low, tuple(marks)
        self.mascot, self.gun, self.digits, self.big, self.small = mascot, colour if gun == 'tank' else gun, digits, big / 100.0, small / 100.0
        self.sign = dict((nation, drawing) for nation, drawing, _ in art.NATIONS)[pattern]
        self.mixes = [mix(mark) if mark[0] == '#' or mark.startswith(CLOTH) else None for mark in self.marks]
        self.solid = dict((what + '%d' % i + layer, alpha) for i, mixed in enumerate(self.mixes, 1) if mixed for layer, (_, alpha) in zip(MIX, mixed) for what in ('tint', 'mini'))
        self.solid.update(dict.fromkeys(('plate', 'plate_low'), plate / 100.0))         # how solid a picture is, when it is not just as it was drawn
        self.theme = theme if theme in art.THEMES + art.PARTIES else None
        self.hat, self.wrapped, self.lively = [bool(self.theme and wish) for wish in (hat, wrapped, lively)]
        self.moves = art.MOVES[self.theme] if self.theme else ()
        body, tube = paint(colour), self.gun if self.gun[0] == '#' and not self.wrapped else None
        self.coats = dict((what, mix(own) if own else ()) for what, own in (('skin', body), ('cape', body), ('pipe', tube), ('toy', tube)))
        self.solid.update((what + layer, alpha) for what, coat in self.coats.iteritems() for layer, (_, alpha) in zip(MIX, coat))
        self.scale = size / 100.0
        real = size * screen                                             # what ends up on the monitor
        self.set = keep or sharp(art.SIZES, real)
        self.look = (size, screen, colour, plate, low, self.marks, mascot, self.gun, digits, big, small, self.set, self.theme, self.hat, self.wrapped, self.lively, self.sign)
        wide, high, self.top, foot, self.bar_w, plate_end, low_end, barrel_end = art.LAYOUTS[big, small]
        self.ends = {'plate': plate_end, 'plate_low': low_end, 'barrel': barrel_end}
        self.glyphs = art.GLYPHS[digits]
        self.letters = dict((kind + pic, (0, 0, w, h)) for kind, all_ in self.glyphs.iteritems() for pic, _, _, _, w, h in all_.itervalues())
        self.high, self.floor = high, (67 if low else 87) + self.top + (0 if low else foot)         # and where the plate ends
        self.wide, self.middle, self.bottom = wide, 20.25 + self.top / 2.0, 73.9 + self.top + foot / 2.0       # and the middle of the two rows of numbers
        self.width, self.height = wide * self.scale, high * self.scale
        self.character = art.CHARACTERS.get(mascot)
        over = self.resting().values() + ([self.box('trim')] if self.theme else [])
        self.rise = max([0] + [-box[2] for box in over] + [-y for spark in self.ways().itervalues() for _, _, y, _ in spark])      # how far a hat or a sleigh is over the panel's top

    def known(self, name):
        """The name the picture has in art.BOXES. A picture that this mascot or theme does not have is a small one that is there anyway, and stays hidden."""
        if name in SPARKS:
            number = int(name[5:])
            return 'spark_' + self.moves[number][0] + (self.ends['barrel'] if self.moves[number][1] else '') if number < len(self.moves) else 'tie'
        if name == 'trim':
            return 'trim_' + self.theme + self.ends['barrel'] if self.theme else 'tie'
        if name in WORN:
            return 'tie' if not self.hat else 'topper_%s_%s' % (self.theme, self.mascot) if name == 'topper' else 'nose_' + self.mascot if self.theme == art.NOSY else 'tie'
        if name in BURSTS:
            return 'signburst'
        if name in SHEER and name not in MIXED:
            what = name[:-1]
            return 'tie' if not self.coats[what] else COATS[what] if what != 'skin' else 'face_calm_' + self.mascot if self.character else 'face_calm'
        if name in MIXED and not self.mixes[int(name[4]) - 1]:
            return 'tie'
        if name[:4] in SIGNS:
            return SIGNS[name[:4]]
        layer = LAYER.match(name)
        if layer:
            layer, number = layer.groups()
            pictures = self.character['layers'].get(layer, ()) if self.character else ()
            picture = dict(enumerate(pictures)).get(int(number))        # not every character has as many
            return 'tie' if picture is None else '%s_%s_%s' % (self.mascot, layer, picture)
        if name[:5] == 'face_':
            return name + '_' + self.mascot if self.character else name.rstrip('2')
        return name + self.ends.get(name, '')

    def zoom(self, name):
        """How much bigger than normal the player wants this picture: the numbers, and the small pictures that go with them."""
        if name[:2] == 'b_':
            return self.big
        return self.small if name[:2] == 's_' or name[:4] == 'mini' or name in TOY or name in ('up', 'down', 'shell', 'goal') else 1.0

    def source(self, name):
        """The set of pictures it comes from. A big number comes from a larger set, so it is as sharp as the rest."""
        zoom = self.zoom(name)
        return self.set if zoom == 1 else sharp(art.DIGIT_SIZES if name[1] == '_' else art.SIZES, self.set * zoom)

    def box(self, name, dx=0.0, dy=0.0, width=None):
        """dx, dy: how far to move the picture, in panel units."""
        zoom, k = self.zoom(name), self.source(name) / 100.0             # k: panel units -> picture pixels
        r = self.scale * zoom / k                                        # picture pixels -> screen units
        if name[1] == '_':
            w, h = [math.ceil(n * k - 1e-9) for n in self.letters[name[0] + name[name.rindex('_') + 1:]][2:]]
            x = y = 0
        else:
            known = self.known(name)
            x, y, w, h = art.BOXES[self.set if zoom == 1 else self.source(name)][known]
            if known in ('sign', 'signburst'):          # it is where the first mark is
                dx += (share(core.MARKS[int(name.lstrip('ringtburs')[0]) - 1]) - share(core.MARKS[0])) * art.BAR_W
        x, y = x + whole(dx / zoom * k), y + whole(dy / zoom * k)
        if width is not None:
            w = max(1, round(width * k))
        return name, round(x * r), round(y * r), w * r, h * r           # GUIFlash places things on whole units

    def file(self, name):
        """The picture's file: every style of the digits, every mascot and every colour has its own, and the first one is not in the name."""
        if name[1] == '_':
            return name if self.digits == art.STYLES[0] else name + '_' + self.digits
        colour, normal = None, art.COLOURS[0]
        if name[:5] == 'face_':
            colour, name = 'own' if self.coats['skin'] else self.colour, self.known(name)
            if self.mascot != 'medium' and not self.character:
                name += '_' + self.mascot
        elif name == 'collar':
            colour = 'own' if self.coats['cape'] else self.colour
        elif name in ('fill', 'goal'):
            colour = self.theme if self.wrapped and name == 'goal' else 'own' if self.gun[0] == '#' else self.gun
        elif name in SHEER and name not in MIXED and self.known(name) != 'tie':
            what = name[:-1]
            return '%s_tint_%s' % ('skin_' + self.mascot if what == 'skin' else COATS[what], self.coats[what][MIX.index(name[-1])][0])
        elif name in MIXED and self.known(name) != 'tie':
            return '%s_tint_%s' % (self.mark('mini' if name[:4] == 'mini' else 'ring%s_on' % name[4]), self.mixes[int(name[4]) - 1][MIX.index(name[5])][0])
        elif name[:4] in ('ring', 'mini') and name not in MIXED:
            number = int(name[4]) - 1
            colour, normal = self.marks[number], art.MARK_COLOURS[0]
            if self.mixes[number]:
                colour = 'dim' if name[5:] == '_on' and dark(colour) else 'own' if name[5:] != '_new' else normal       # a new one is an earned one with sparks: this is not used
            if name[5:] == '_new' and colour != normal:
                name = name[:5] + '_on'                 # only white ones turn golden; what tells that a mark is new is the burst behind it
            name = self.mark('mini' if name[:4] == 'mini' else name)        # the small ones have the same picture for all three
        else:
            return self.known(name) + ('_' + self.theme if self.theme and name in ('plate', 'plate_low') or self.wrapped and name == 'barrel' else '')
        return name if colour == normal else name + '_' + colour

    def mark(self, name):
        """What the picture of a mark is called, but for its colour: 'mini' or 'ring<number>_<state>'. All three have the same one."""
        return 'minisign_' + self.sign if name == 'mini' else 'sign_%s_%s' % (self.sign, name[6:])

    def tinted(self, out, what, number, dx, dy):
        """The colour under a mark's outline, when it is one of the player's own."""
        for layer, (_, alpha) in zip(MIX, self.mixes[number - 1] or ()):
            if alpha > 0.002:
                name = '%s%d%s' % (what, number, layer)
                out[name] = self.box(name, dx, dy)

    def coat(self, what, dx=0, dy=0, width=None):
        """The paint under a picture from COATS, when it is mixed. Where it is and how wide is the same as for the picture."""
        return dict((what + layer, self.box(what + layer, dx, dy, width)) for layer, (_, alpha) in zip(MIX, self.coats[what]) if alpha > 0.002)

    def path(self, name):
        """The same with its folder."""
        return '%d/%s' % (self.source(name), self.file(name))

    def length(self, text, kind):
        """How wide a line of lettering is."""
        glyphs = self.glyphs[kind]
        return sum(glyphs[c][1] for c in text) * (self.big if kind == 'b' else self.small)

    def text(self, out, key, text, kind, tone, x, middle, right=False):
        """Lays a line of lettering from x (or up to x, when right), with its middle at a height. Gives back where it ends."""
        glyphs, zoom = self.glyphs[kind], self.big if kind == 'b' else self.small
        if right:
            x -= self.length(text, kind)
        for i, c in enumerate(text):
            pic, step, left, top = glyphs[c][:4]
            out['%s%d' % (key, i)] = self.box('%s_%s_%s' % (kind, tone, pic), x - left * zoom, middle - (HALF[kind] + top) * zoom)
            x += step * zoom
        return x

    def bar(self, percent):
        """The filled part of the barrel and its bright end. A wrapped gun is the other way round: all of it is there, and what is not filled yet is dark."""
        w = share(percent) * self.bar_w
        left = art.BAR_X - 26
        out = {'tip': self.box('tip', w, self.top)}
        if not self.wrapped:
            out['fill'] = self.box('fill', dy=self.top, width=art.BAR_X + w - left)
            out.update(self.coat('pipe', dy=self.top, width=art.BAR_X + w - left))
        elif w < self.bar_w - 1:
            out['cover'] = self.dark(w)
        return out

    def dark(self, w):
        """The part of a wrapped gun that is still to be filled, from here to its end."""
        return self.box('cover', 26 + w, self.top, width=self.bar_w - w - 1)

    def layer(self, layer, picture, dx=0, dy=0):
        """One of a character's pictures by its own name, moved by so many panel units."""
        return self.box('%s%d' % (layer, self.character['layers'][layer].index(picture)), dx, dy + self.top)

    def resting(self):
        """What is around a mascot's face between two acts."""
        out = dict((layer, self.layer(layer, picture)) for layer, picture in self.character['rest'].iteritems()) if self.character else {}
        out.update(self.worn())
        return out

    def worn(self, nose=(0, 0), hat=(0, 0)):
        """What the mascot wears at Christmas, moved with its face and with its own hat."""
        return dict((name, self.box(name, dx, dy + self.top)) for name, (dx, dy) in zip(WORN, (nose, hat)) if self.known(name) != 'tie')

    def ways(self):
        """What moves in the theme: its picture -> its way, as [(seconds to get there, x, y, how visible)] in the same units as a box."""
        if not self.lively:
            return {}
        r = self.scale
        return dict((name, [(seconds, round((x + more * (self.wide - art.WIDTH)) * r + self.box(name)[1]), round((y + lower * (self.floor - 87)) * r + self.box(name)[2]), alpha)
                            for seconds, x, more, y, lower, alpha in move[4]]) for name, move in zip(SPARKS, self.moves))

    def spark(self, name):
        """The box of something that moves, where its picture is. The northern lights are as wide as the plate."""
        narrower = self.moves[int(name[5:])][3]
        return self.box(name, width=self.wide - narrower if narrower else None)

    def act(self, name, face):
        """One of a character's little acts, or nothing when the mascot is not one: [(seconds, layer -> its box)]. face: the mood it is in. A layer that is
        missing from the answer is hidden."""
        out = []
        for seconds, changes in self.character['acts'][name] if self.character else ():
            pose = dict(self.resting(), face=self.box('face_' + face, dy=self.top))
            head = changes.get('face', (0, 0, 0))[1:]
            pose.update(self.coat('skin', head[0], head[1] + self.top))
            pose.update(self.worn(head, changes['hat'][1:] if 'hat' in changes else head if 'hat' not in self.character['rest'] else (0, 0)))
            for layer, (picture, dx, dy) in changes.iteritems():
                if layer == 'face':
                    pose[layer] = self.box('face_' + face + (picture if face + picture in art.OTHER_FACES else ''), dx, dy + self.top)
                else:
                    pose[layer] = self.layer(layer, picture, dx, dy)
            out.append((seconds, pose))
        return out

    def scene(self, m, w):
        """m: core.build(), w: core.words()."""
        top, q = self.top, self.small
        out = dict((name, self.box(name, dy=top)) for name in ('barrel', 'collar', 'tie'))
        out['plate'] = self.box('plate_low' if self.low else 'plate')
        out['face'] = self.box('face_' + w['face'], dy=top)
        for part in (self.resting(), self.coat('skin', dy=top), self.coat('cape', dy=top)):
            out.update(part)
        self.text(out, 'pct', w['percent'], 'b', w['big'], 104, self.middle)
        if w['delta']:
            number, x, middle = w['delta'].lstrip('+-'), self.wide - 13, self.middle - 0.35
            self.text(out, 'chg', number, 's', w['tone'], x, middle, right=True)
            if w['tone'] != 'grey':
                out['arrow'] = self.box('up' if w['tone'] == 'green' else 'down', x - self.length(number, 's') - 14 * q, middle - 4.9 * q)
        if m['ready']:
            out.update(self.bar(m['percent']))
        elif self.wrapped:
            out['cover'] = self.dark(-26)
        if self.theme:
            out['trim'] = self.box('trim')
            if not self.lively:
                out.update((name, self.spark(name)) for name, move in zip(SPARKS, self.moves) if move[2])        # lights that do not blink are on
        for i, mark in enumerate(core.MARKS, 1):
            state = 'off' if i > m['now'] else 'new' if i > m['marks'] else 'on'
            right = share(mark) * (self.bar_w - art.BAR_W)
            if state == 'new':
                out['burst%d' % i] = self.box('burst%d' % i, right, top)
                state = 'on' if self.mixes[i - 1] else state
            self.tinted(out, 'tint', i, right, top)
            out['ring%d' % i] = self.box('ring%d_%s' % (i, state), right, top)
        x = 72 + 13 * q
        if w['damage']:
            out['shell'] = self.box('shell', 72, self.bottom - 6.9 * q)
            x = self.text(out, 'dmg', w['damage'], 's', w['dtone'], x, self.bottom)
        room = self.wide - 24
        if w['need']:
            self.text(out, 'need', w['need'], 's', 'gold', room, self.bottom, right=True)
            room -= self.length(w['need'], 's') + 31 * q
            out['goal'] = self.box('goal', room, self.bottom - 5.9 * q)
            out.update(self.coat('toy', room, self.bottom - 5.9 * q))
            for i in range(m['next']):          # as many small marks on it as the tank would have
                spot = room + (10 + (i - (m['next'] - 1) / 2.0) * 7.2) * q, self.bottom - 4.9 * q
                self.tinted(out, 'mini', i + 1, *spot)
                out['mini%d' % (i + 1)] = self.box('mini%d' % (i + 1), *spot)
        if w['average'] and x + 2 * q + self.length('/' + w['average'], 's') < room + 2 * q:      # gives way when both numbers are huge
            self.text(out, 'avg', '/' + w['average'], 's', 'grey', x + 2 * q, self.bottom)
        return out


class Beside(object):
    """A picture that shows beside the panel. It has its own size, the same share of every monitor, so it can be read when the panel is small too."""
    GAP = 4

    def __init__(self, name, screen, zoom=1.0):
        """screen: (width, height, interface scale), as game.screen() gives it. zoom: bigger than in battle."""
        self.name, self.screen = name, screen
        real = max(100, screen[1] * screen[2] / 10.8) * zoom             # what ends up on the monitor: 100 on a normal one
        self.set = sharp(art.SIZES, real)
        self.r = real / screen[2] / self.set                             # picture pixels -> screen units
        self.width, self.height = [n * self.r for n in art.BOXES[self.set][name][2:]]

    def beside(self, x, top, bottom):
        """Under what is there from top to bottom, or over it when there is no room. x, like the panel's own, is from the middle of the screen."""
        side = max(0, (self.screen[0] - self.width) / 2.0)
        under = bottom + self.GAP
        return round(min(max(x, -side), side)), round(under if under + self.height <= self.screen[1] else top - self.GAP - self.height)


class Hint(Beside):
    """The keys that change the panel's size, shown while Ctrl is held. name: its picture, which has the words in it."""

    def place(self, panel, x, y):
        """Beside the panel and its hat."""
        return self.beside(x, y - panel.rise, y + panel.height)


class Size(Beside):
    """The panel's size in percent, shown while the player changes it: a plate, and on it the digits in the panel's own style. Like the states of the panel, every digit
    it can need has a picture of its own, so nothing has to load while the wheel turns."""

    def __init__(self, sizes, digits, screen, zoom=1.0):
        """sizes: all that the wheel can stop at. digits: from art.STYLES."""
        super(Size, self).__init__('size', screen, zoom)
        self.sizes, self.digits = tuple(sizes), digits
        self.look = (digits, screen)

    def parts(self):
        """Each picture it can need: (how far from the end it stands, its character), or None for the plate."""
        return [None] + sorted(set(part for size in self.sizes for part in self.spread(size)))

    @staticmethod
    def spread(size):
        text = '%d%%' % size
        return [(len(text) - 1 - i, c) for i, c in enumerate(text)]

    def scene(self, size):
        """The parts that show this size -> (picture, x, y, width, height)."""
        glyphs, k = art.GLYPHS[self.digits]['b'], self.set / 100.0       # k: panel units -> picture pixels
        parts = self.spread(size)
        x = (art.BOXES[100]['size'][2] - sum(glyphs[c][1] for _, c in parts)) / 2.0
        middle = art.BOXES[100]['size'][3] / 2.0
        out = {None: (self.file('size'), 0, 0, self.width, self.height)}
        for part in parts:
            pic, step, left, top, w, h = glyphs[part[1]]
            across, down = whole((x - left) * k), whole((middle - HALF['b'] - top) * k)
            out[part] = (self.file('b_white_' + pic + ('' if self.digits == art.STYLES[0] else '_' + self.digits)), round(across * self.r), round(down * self.r),
                         math.ceil(w * k - 1e-9) * self.r, math.ceil(h * k - 1e-9) * self.r)
            x += step
        return out

    def file(self, name):
        return '%d/%s' % (self.set, name)

    def place(self, panel, x, y, hint=None):
        """Beside the panel, and beside the keys too. hint: their (y, height), or None without them."""
        top, bottom = y - panel.rise, y + panel.height
        if hint:
            top, bottom = min(top, hint[0]), max(bottom, hint[0] + hint[1])
        return self.beside(x, top, bottom)
