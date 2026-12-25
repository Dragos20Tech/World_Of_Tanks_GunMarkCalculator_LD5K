# -*- coding: utf-8 -*-
"""The card in the garage: your percentage and average on the selected tank, and the damage its marks take. Nothing from the game in here either.

It is laid out like the panel in battle and with the same mascot, gun and digits, but on a plate of 360 x 92, and a percentage is where it belongs on a true scale
from 0 to 100%. The page (garage.js) only draws what scene() gives it."""
import math

from lockdown_marks import art, card_art, core
from lockdown_marks.panel import CAPE, HALF, PIPE, SKIN, Panel, sharp, whole

GOALS = core.MARKS + (100.0,)
TOP, FOOT = 17.5, 72.6                      # the middle of the two rows
RIGHT = 341                                 # where both end
AVERAGE = 1.32                              # the average is so much bigger than the numbers under the barrel
BETWEEN = 5                                 # at least so much from one number under the barrel to the next
LETTERS, MOST = 6, 99999                    # at most in a number: 12,345
SURE = 10.0                                 # under this percentage nobody can work out from it what a mark takes
FIGURE = CAPE + ('collar', 'tie', 'back') + SKIN + ('face', 'smile', 'hat', 'nose', 'topper', 'prop', 'fx')
# From back to front. A part that ends in _fill is a shape for the page to paint.
PARTS = (('plate', 'edge', 'trim', 'barrel', 'cap') + PIPE + ('fill', 'cover', 'tip', 'brake', 'brake_fill') + tuple('ring%d%s' % (i, end) for i in (1, 2, 3) for end in ('', '_fill')) + FIGURE
         + tuple('pct%d' % i for i in range(7)) + ('strokes', 'shell') + tuple('avg%d' % i for i in range(LETTERS))
         + tuple('sign%d' % i for i in (1, 2, 3)) + tuple('sign4%d%s' % (i, end) for i in range(4) for end in ('', '_fill'))
         + tuple('goal%d%d%s' % (goal, i, end) for goal in (1, 2, 3, 4) for i in range(LETTERS) for end in ('', '_fill')))


def cut(percent):
    """Not rounded: 84.999 must never read as 85.00, because the mark is not there yet."""
    return math.floor(percent * 100 + 1e-6) / 100.0


class Card(Panel):

    def __init__(self, size=100, screen=1.0, colour='teal', plate=100, figure=True, mascot='medium', gun='tank', digits=art.STYLES[0], colours=('#ffffff',) * 4,
                 theme=None, hat=True, wrapped=True):
        """figure: with the mascot, or only its gun. colours: of the three marks and of 100%, '#rrggbb' or '#rrggbbaa'. The rest is as for the panel in battle."""
        super(Card, self).__init__(size, screen, colour, plate, mascot=mascot, gun=gun, digits=digits, theme=theme, hat=hat, wrapped=wrapped, lively=False)
        self.real, self.figure, self.colours = size * screen, figure, colours
        self.wide, self.high, self.top, self.bar_w, self.small = card_art.WIDTH, card_art.HEIGHT, card_art.MOVED, card_art.BAR_W, AVERAGE
        self.width, self.height = self.wide * self.scale, self.high * self.scale
        over = (self.resting().values() if figure else []) + ([self.own('trim_' + self.theme)] if self.theme else [])
        self.rise = max([0] + [-box[2] for box in over])            # how far a hat or a garland is over the plate

    def own(self, name, dx=0.0, dy=0.0, zoom=1.0, there=None):
        """One of the card's own pictures: its name with the folder, and its box. there: (left, top, width, height), when card_art.BOXES does not have it."""
        size = sharp(card_art.SIZES, self.real * zoom)
        k, r = size / 100.0, self.scale * zoom / (size / 100.0)
        x, y, w, h = there or card_art.BOXES[name]
        left, top = math.floor(x * k + 1e-9), math.floor(y * k + 1e-9)
        w, h = math.ceil((x + w) * k - 1e-9) - left, math.ceil((y + h) * k - 1e-9) - top
        return 'card/%d/%s' % (size, name), round((left + whole(dx / zoom * k)) * r), round((top + whole(dy / zoom * k)) * r), w * r, h * r

    def number(self, text, zoom):
        """How wide a number under the barrel is."""
        glyphs = card_art.GLYPHS[self.digits]
        return sum(glyphs[c][1] for c in text) * zoom

    def paint(self, out, key, box, colour):
        """A picture and, over it, its shape in a colour."""
        out[key] = box
        out[key + '_fill'] = (box[0] + '_fill',) + box[1:] + (int(colour[7:] or 'ff', 16) / 255.0, colour[:7])

    def write(self, out, key, text, x, zoom, colour):
        """A number under the barrel, from x on. Gives back where it ends."""
        glyphs, end = card_art.GLYPHS[self.digits], '' if self.digits == art.STYLES[0] else '_' + self.digits
        for i, c in enumerate(text):
            name, step, left, top, w, h = glyphs[c]
            self.paint(out, key + str(i), self.own('d_' + name + end, x - left * zoom, FOOT - (HALF['s'] + top) * zoom, zoom, (0, 0, w, h)), colour)
            x += step * zoom
        return x

    def mascot_there(self, out, happy):
        """The mascot behind its gun. smile: how it looks while the pointer is on the card."""
        def drawn(box):
            return (self.path(box[0]),) + box[1:]
        for name in ('collar', 'tie'):
            out[name] = drawn(self.box(name, dy=self.top))
        out['face'], out['smile'] = [drawn(self.box('face_' + mood, dy=self.top)) for mood in ('grin' if happy else 'calm', 'grin')]
        out.update((name, drawn(box)) for name, box in self.resting().iteritems())
        for what in ('cape', 'skin'):
            out.update(self.painted(what, dy=self.top))

    def painted(self, what, **where):
        """The paint under a picture, when it is mixed: each layer with how solid it is."""
        return dict((name, (self.path(box[0]),) + box[1:] + (self.solid[name],)) for name, box in self.coat(what, **where).iteritems())

    def scene(self, percent, average, marks, table=None, exact=False):
        """part -> (picture, left, top, width, height) and, for one to paint, (how solid, '#rrggbb').
        percent, average, marks: what the game says about the tank. table: {percent: damage}, for 65, 85, 95 and 100. exact: these are Wargaming's own numbers;
        worked out ones are only good to a few percent, so their last digit would say more than anybody knows."""
        out, start = {}, 104 if self.figure else 52
        plain = lambda name: name + '_' + self.theme if self.theme else name
        wrapped = lambda name: name + '_' + self.theme if self.wrapped else name
        out['plate'], out['edge'], out['barrel'] = self.own(plain('plate')), self.own('plate_edge'), self.own(wrapped('barrel'))
        if self.plate < 100:
            out['plate'] += (self.plate / 100.0,)
        if self.theme:
            out['trim'] = self.own('trim_' + self.theme)

        w = min(max(percent, 0.0), 100.0) / 100.0 * self.bar_w
        if self.wrapped:
            if w < self.bar_w - 1:
                box = self.box('cover', 26 + w, self.top, width=self.bar_w - w - 1)
                out['cover'] = (self.path(box[0]),) + box[1:]
        else:
            box = self.box('fill', dy=self.top, width=26 + w)
            out['fill'] = (self.path(box[0]),) + box[1:]
            out.update(self.painted('pipe', dy=self.top, width=26 + w))
        if percent > 0:
            out['tip'] = self.own('tip', w)
        self.paint(out, 'brake', self.own('brake'), self.colours[3])
        for i, mark in enumerate(core.MARKS, 1):
            there = i <= marks or percent + 1e-9 >= mark
            self.paint(out, 'ring%d' % i, self.own('ring_on' if there else 'ring_off', card_art.BAR_X + mark / 100.0 * self.bar_w - 9), self.colours[i - 1])
        if self.figure:
            self.mascot_there(out, marks >= len(core.MARKS))
        else:
            out['cap'] = self.own('cap')

        lettering = {}
        x = self.text(lettering, 'pct', '%.2f%%' % cut(percent), 'b', 'white', start, TOP)
        if marks:
            out['strokes'] = self.own('strokes%d' % min(marks, 3), x + 3, TOP - 8)
        lettering['shell'] = self.box('shell', RIGHT - 12.5, TOP - 6.5 * AVERAGE)
        self.text(lettering, 'avg', core.commas(min(average, MOST)), 's', 'white', RIGHT - 16.5, TOP, right=True)
        out.update((part, (self.path(box[0]),) + box[1:]) for part, box in lettering.iteritems())

        # under the barrel, with as much between them as there is room for
        number = lambda n: core.commas(n if exact else int(round(n / 10.0)) * 10)
        texts = [number(table[goal]) if table and 0 < table.get(goal, 0) <= MOST else '--' for goal in GOALS]
        signs = [card_art.BOXES['small%d' % i][2] - 2.5 for i in (1, 2, 3)] + [self.number('100%', 1.0) + 3]
        start, wide = 66 if self.figure else 50, [sign + self.number(text, 1.0) for sign, text in zip(signs, texts)]
        zoom = min(1.0, (RIGHT - start - 3 * BETWEEN) / sum(wide))
        between, x = (RIGHT - start - zoom * sum(wide)) / 3.0, start
        for i, (sign, text, colour) in enumerate(zip(signs, texts, self.colours), 1):
            if i < 4:
                out['sign%d' % i] = self.own('small%d' % i, x - 1, FOOT - 6 * zoom, zoom)
            else:
                self.write(out, 'sign4', '100%', x, zoom, colour)
            self.write(out, 'goal%d' % i, text, x + sign * zoom, zoom, colour)
            x += (sign + self.number(text, 1.0)) * zoom + between
        return out
