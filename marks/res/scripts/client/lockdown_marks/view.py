# -*- coding: utf-8 -*-
"""Shows a panel.scene() in battle with GUIFlash (github.com/CH4MPi/GUIFlash)."""
import random

import BigWorld
from gui.mods.gambiter import flash as library, g_guiFlash as flash
from gui.mods.gambiter.flash import COMPONENT_EVENT, COMPONENT_TYPE
from lockdown_marks import art, panel
from lockdown_marks.panel import ACTS, STATES

NAME = 'lockdown_marks'
HINT = NAME + '_hint'      # not a part of the panel: GUIFlash's frame goes around everything in it, even what is hidden
SIZE = NAME + '_size'      # neither is this
FOLDER = 'maps/icons/lockdown_marks'
SEE_THROUGH = ('plate', 'plate_low') + panel.SHEER
SWAP = 0.15         # seconds a new digit gets to load, out of sight, before it replaces the old one
SWAP_ALL = 0.4      # and the whole panel, when it gets pictures of another size
BORED = (8, 14)     # seconds without anything to do before the first of them
# GUIFlash slows every movement down towards its end. What moves in a Christmas theme has to go on evenly, so each part of its way is the start of one that
# takes so many times longer, and the next part takes over long before that slows down.
FURTHER = 10
AT_ONCE = 0.02      # seconds: a movement this short is a jump, and it ends the one before, which a new place alone would not
MARGIN = 0.1        # seconds until such a jump is over for sure
LOOK_AGAIN = 0.5    # seconds between two looks whether GUIFlash's page is there


class View(object):
    """Every picture of the panel exists twice: one copy shows, and the other one loads what comes next, out of sight."""

    def __init__(self, first, hint, size, x, y, drag, moved):
        """first: a panel.Panel(). hint: a panel.Hint(). size: a panel.Size(). drag: the player may move it. Every part starts with a real picture and size, even while it is hidden."""
        self.moved = moved
        self.panel = first
        self.set = first.set    # of the pictures that show: the panel may already have another one, whose pictures are loading
        self.shown = False
        self.sent = {}          # part -> what GUIFlash was last told, so only changes are sent
        self.front = {}         # slot -> which of its two copies is showing
        self.wait = None        # the call that will show what is loading
        self.ready = 0          # when the pictures that were asked for last are there
        self.now = None         # the numbers that show, and
        self.next = None        # the ones that follow when their pictures are there
        self.scene = {}         # slot -> its box, for everything that shows
        self.act = None         # what the character is doing,
        self.pose = None        # how it stands at this moment of it: layer -> its box,
        self.turn = None        # and the call that brings the next moment
        self.bored = 0          # when it may do something by itself
        self.ways = {}          # what moves in a Christmas theme: its slot -> its way, while it does,
        self.turns = {}         # the calls that bring the next moment of each,
        self.dance = None       # and the look of the panel they belong to
        self.states = dict(('%s_%s' % (order, pic), pic) for order, _, pics in STATES for pic in pics)      # slot -> its picture
        self.orders = dict((key, order) for order, key, _ in STATES)
        self.layers = [self.orders[layer] for layer in panel.FIGURE]
        self.create(NAME, COMPONENT_TYPE.PANEL, {'x': x, 'y': y, 'width': first.width, 'height': first.height,
                                                 'alignX': 'center', 'alignY': 'top', 'drag': drag, 'border': True, 'limit': False, 'visible': False})
        for slot, pic in self.states.iteritems():
            self.pair(slot, self.waiting(pic))
        for key, count in panel.TEXTS:
            for i in range(count):
                self.pair(self.slot('%s%d' % (key, i)), first.box('b_white_0' if key == 'pct' else 's_white_0'))
        self.create(HINT, COMPONENT_TYPE.IMAGE, dict(self.files('%d/%s' % (hint.set, hint.name)), x=0, y=0, width=hint.width, height=hint.height,
                                                     alignX='center', alignY='top', limit=False, visible=False))
        self.create(SIZE, COMPONENT_TYPE.PANEL, {'x': 0, 'y': 0, 'width': size.width, 'height': size.height, 'alignX': 'center', 'alignY': 'top', 'limit': False, 'visible': False})
        boxes = self.everywhere(size)
        for part in size.parts():
            self.create(self.piece(part), COMPONENT_TYPE.IMAGE, dict(self.placed(boxes[part]), limit=False, visible=False))
        self.sized = None       # what the parts of the size show: its look and the number
        COMPONENT_EVENT.UPDATED += self.on_moved

    def slot(self, part, box=None):
        """A state's place is the one of its picture; a letter has its own, on top of everything."""
        return '%s_%s' % (self.orders[part], box[0]) if part in self.orders else '50_' + part

    @staticmethod
    def alias(slot, copy):
        return '%s.%s_%d' % (NAME, slot, copy)

    def pair(self, slot, box):
        self.front[slot] = 0
        for copy in (0, 1):
            self.create(self.alias(slot, copy), COMPONENT_TYPE.IMAGE, dict(self.picture(box), limit=False, visible=False))

    def create(self, alias, kind, props):
        self.sent[alias] = dict(props)
        flash.createComponent(alias, kind, props)

    def tell(self, alias, props, **motion):
        old = self.sent[alias]
        new = dict((k, v) for k, v in props.iteritems() if old.get(k) != v)
        if new:
            old.update(new)
            flash.updateComponent(alias, new, motion or None)

    def ask(self, alias, picture):
        """A picture of a state, which may have to load."""
        if self.sent[alias]['image'] != picture['image']:
            self.ready = BigWorld.time() + SWAP_ALL
        self.tell(alias, picture)

    @staticmethod
    def files(name):
        path = '%s/%s.png' % (FOLDER, name)
        return {'image': '../' + path, 'imageAlt': 'img://gui/' + path}

    def picture(self, box):
        name, x, y, w, h = box
        out = dict(self.files(self.panel.path(name)), x=x, y=y, width=w, height=h)
        if name in SEE_THROUGH:
            out['alpha'] = self.panel.solid.get(name, 1.0)
        return out

    def resize(self, new):
        """Another size, look or interface scale. While the panel shows, show() has to follow with the numbers of this moment."""
        self.forget()
        self.stop()
        self.rest()
        if self.shown and (new.width, new.height) != (self.panel.width, self.panel.height):
            self.unframe()
        self.panel = new
        self.tell(NAME, {'width': new.width, 'height': new.height})
        if not self.shown:
            for slot, pic in self.states.iteritems():
                self.ask(self.alias(slot, self.front[slot]), self.picture(self.waiting(pic)))
            self.set = new.set
        elif new.set == self.set:
            self.swap()             # what shows now gets its new size at once, even when new digits still have to load

    @staticmethod
    def unframe():
        """GUIFlash draws a frame around what is under the pointer, and it would keep the old size until the mouse moves."""
        events = getattr(library, 'g_guiEvents', None)
        if events:
            events.toggleCursor(False)
            events.toggleCursor(True)

    def waiting(self, pic):
        """Where a picture is while it does not show. One of a character's acts waits in the corner, and so does what comes with a theme: some of them fly far out,
        and GUIFlash's frame would go around them there."""
        if pic in panel.SPARKS and self.panel.known(pic) != 'tie':
            box = self.panel.spark(pic)
        else:
            box = self.panel.box(pic)
        return box[:1] + (0, 0) + box[3:] if panel.LAYER.match(pic) or pic in panel.SPARKS or pic in panel.WORN or pic == 'trim' else box

    def hide(self, slot, copy):
        """A letter stays where it is, and the picture of a state goes where it waits."""
        place = self.waiting(self.states[slot])[1:3] if slot in self.states else ()
        self.tell(self.alias(slot, copy), dict(zip('xy', place), visible=False))

    def wanted(self, scene):
        """slot -> its picture. The states that do not show are in it too, so they are ready when the battle needs them."""
        boxes = dict((slot, self.waiting(pic)) for slot, pic in self.states.iteritems())
        boxes.update(scene)
        return dict((slot, self.picture(box)) for slot, box in boxes.iteritems())

    def lay(self, numbers):
        """slot -> its box, for everything that shows."""
        scene = self.panel.scene(*numbers)
        if self.pose is not None:           # a character goes on with what it is doing
            scene = dict((part, box) for part, box in scene.iteritems() if part not in panel.FIGURE)
            scene.update(self.pose)
        return dict((self.slot(part, box), box) for part, box in scene.iteritems())

    def show(self, model, words=None):
        """core.build() and core.words(), or None to hide the panel. New pictures load out of sight first; then everything changes at once."""
        if self.shown and self.wait is not None and self.panel.set == self.set:
            self.swap(self.next)
        self.forget()
        if model is None:
            self.stop()
            self.rest()
            self.tell(HINT, {'visible': False})
            self.tell(SIZE, {'visible': False})
            if self.shown:
                self.shown = False
                self.tell(NAME, {'visible': False})
            return
        self.next, late = (model, words), 0
        for slot, new in self.wanted(self.lay(self.next)).iteritems():
            copy = self.front[slot]
            if self.sent[self.alias(slot, copy)]['image'] != new['image']:
                (self.ask if slot in self.states else self.tell)(self.alias(slot, 1 - copy), dict(new, visible=False))
                late = max(late, SWAP_ALL if slot in self.states else SWAP)
        if not self.shown:
            late = self.ready - BigWorld.time()     # it got another size while it was hidden, and is called back at once
        if late > 0:
            self.wait = BigWorld.callback(late, self.loaded)
        else:
            self.swap(self.next)

    def loaded(self):
        self.wait = None            # it has just run: the engine must not be told to cancel it
        self.swap(self.next)

    def forget(self):
        """What is loading goes on loading, but it does not show by itself any more."""
        if self.wait is not None:
            BigWorld.cancelCallback(self.wait)
            self.wait = None

    def swap(self, numbers=None):
        """Draws these numbers, or the ones that show already."""
        self.forget()
        self.set = self.panel.set
        self.now = numbers or self.now
        self.scene = self.lay(self.now)
        wanted = self.wanted(self.scene)
        for slot, copy in self.front.items():
            new = wanted.get(slot)
            if new is None:                 # a letter that is not needed now
                self.tell(self.alias(slot, copy), {'visible': False})
                continue
            if slot in self.ways:
                continue                    # it goes on moving
            if self.sent[self.alias(slot, copy)]['image'] != new['image']:
                self.front[slot] = 1 - copy
                self.hide(slot, copy)
            self.tell(self.alias(slot, self.front[slot]), dict(new, visible=slot in self.scene))
        if not self.shown:
            self.shown = True
            self.tell(NAME, {'visible': True})
        if self.dance is None:
            self.dance = self.panel.look
            for name, way in self.panel.ways().iteritems():
                slot = self.slot(name, (name,))
                self.ways[slot] = way
                self.turns[slot] = BigWorld.callback(MARGIN, lambda slot=slot: self.drift(slot, 0))

    @staticmethod
    def on_stage():
        """GUIFlash's page comes some time after the battle does. What is told to move before that is put at the end of its way at once."""
        views = getattr(library, 'g_guiViews', None)
        return views is None or getattr(views, 'ui', views) is not None

    def glide(self, slot, seconds, **props):
        """GUIFlash moves it by itself. What it was doing with the same properties ends."""
        alias = self.alias(slot, self.front[slot])
        self.sent[alias].update(props)
        flash.updateComponent(alias, props, {'duration': seconds})

    def drift(self, slot, i):
        """Something of a theme goes to a moment of its way, and then to the one after it."""
        if not self.on_stage():
            self.turns[slot] = BigWorld.callback(LOOK_AGAIN, lambda: self.drift(slot, 0))
            return
        way = self.ways[slot]
        (_, x0, y0, alpha0), (seconds, x, y, alpha) = way[i - 1], way[i]
        if not seconds:
            self.glide(slot, AT_ONCE, x=x, y=y, alpha=alpha)
            self.tell(self.alias(slot, self.front[slot]), {'visible': True})
        else:
            if (x, y) != (x0, y0):
                more = 1 / (1 - (1 - 1.0 / FURTHER) ** 2)
                self.glide(slot, seconds * FURTHER, x=x0 + (x - x0) * more, y=y0 + (y - y0) * more)
            elif way[i - 2][1:3] != (x, y):
                self.glide(slot, AT_ONCE, x=x, y=y)         # it has arrived
            if alpha != alpha0:
                self.glide(slot, seconds, alpha=alpha)
        self.turns[slot] = BigWorld.callback(seconds or MARGIN, lambda: self.drift(slot, (i + 1) % len(way)))

    def rest(self):
        """Nothing of the theme moves any more."""
        for turn in self.turns.itervalues():
            BigWorld.cancelCallback(turn)
        for slot in self.ways:
            self.tell(self.alias(slot, self.front[slot]), {'visible': False})
            self.glide(slot, AT_ONCE, x=0, y=0, alpha=1)
        self.ways, self.turns, self.dance = {}, {}, None

    def react(self, new_mark):
        """You did damage. A character has an act for it, and the other mascots jump."""
        if not self.play('star' if new_mark else 'hit') and not self.panel.character:
            self.hop(3 if new_mark else 1)

    def pass_time(self):
        """Now and then in battle: a character that had nothing to do for a while does something by itself."""
        now = BigWorld.time()
        if self.act:
            return
        if not self.bored:
            self.bored = now + random.uniform(*BORED)
        elif now >= self.bored:
            self.play('idle')

    def play(self, name):
        """True when the character starts this act. It does not while its pictures are still loading."""
        if not self.shown or self.panel.set != self.set or self.act and ACTS.index(name) <= ACTS.index(self.act):
            return False
        moments = self.panel.act(name, self.now[1]['face'])
        if not moments:
            return False
        self.stop()
        self.act = name
        self.move(moments)
        return True

    def move(self, moments):
        """The first of these moments shows, and the others follow."""
        self.turn = None
        self.pose = moments[0][1] if moments else None
        if not moments:
            self.act, self.bored = None, 0
        old = dict((slot, box) for slot, box in self.scene.iteritems() if slot[:2] in self.layers)
        new = dict((slot, box) for slot, box in self.lay(self.now).iteritems() if slot[:2] in self.layers)
        for slot, box in new.iteritems():
            if old.get(slot) != box:
                self.tell(self.alias(slot, self.front[slot]), {'x': box[1], 'y': box[2], 'visible': True})
        for slot in old:
            if slot not in new:             # after the new ones are there, so there is always a face
                self.hide(slot, self.front[slot])
            self.scene.pop(slot)
        self.scene.update(new)
        if moments:
            self.turn = BigWorld.callback(moments[0][0], lambda: self.move(moments[1:]))

    def stop(self):
        """The character stands still again. What shows is not changed: something that draws everything follows."""
        if self.turn is not None:
            BigWorld.cancelCallback(self.turn)
        self.act = self.pose = self.turn = None
        self.bored = 0

    def hop(self, times=1):
        """The tank jumps a little when you do damage."""
        head = [(slot, 1.6 if slot.endswith('topper') else 1) for slot in self.scene if slot.startswith(self.orders['face']) or self.states.get(slot) in panel.WORN + panel.SKIN]
        if not self.shown or not head:
            return

        def move(up=0, **motion):
            for slot, more in head:             # a Christmas hat flies a little higher than the head it is on
                if slot in self.scene:
                    alias = self.alias(slot, self.front[slot])
                    self.sent[alias].pop('y')       # always sent: a new size may have come in the middle of the last movement
                    self.tell(alias, {'y': self.scene[slot][2] - up * more * self.panel.scale}, **motion)
        move(5, duration=0.09)
        BigWorld.callback(0.1, lambda: move(duration=0.12))
        BigWorld.callback(0.25, lambda: self.hop(times - 1) if times > 1 else move())

    def on_moved(self, alias, props):
        if alias == NAME and 'x' in props and 'y' in props:
            self.sent[NAME].update(x=props['x'], y=props['y'])
            self.moved(props['x'], props['y'])

    def place(self, x, y, drag):
        self.tell(NAME, {'x': x, 'y': y, 'drag': drag})

    def hint(self, hint, on):
        """A panel.Hint(), beside the panel. It gets its picture and place while it is hidden too, so it is there at once when Ctrl goes down."""
        x, y = hint.place(self.panel, self.sent[NAME]['x'], self.sent[NAME]['y'])
        self.tell(HINT, dict(self.files('%d/%s' % (hint.set, hint.name)), x=x, y=y, width=hint.width, height=hint.height, visible=on))

    @staticmethod
    def piece(part):
        """The name of a part of the size. The plate is under the digits: GUIFlash stacks them in the order of their names."""
        return '%s.%s' % (SIZE, '0_plate' if part is None else '1_%d_%s' % (part[0], 'pct' if part[1] == '%' else part[1]))

    def placed(self, box):
        name, x, y, w, h = box
        return dict(self.files(name), x=x, y=y, width=w, height=h)

    @staticmethod
    def everywhere(size):
        """Each part of a panel.Size() -> a box where it can be."""
        out = {}
        for number in size.sizes:
            out.update(size.scene(number))
        return out

    def size(self, size, number, keys):
        """A panel.Size() with this number, beside the panel, or None instead of the number to hide it. Its pictures load while it is hidden. keys: it leaves room for them,
        also when they have just gone, so that it does not jump while someone reads it."""
        if self.sized is None or self.sized[0] != size.look or number not in (None, self.sized[1]):
            boxes, scene = self.everywhere(size), size.scene(number) if number else {}
            for part in size.parts():
                self.tell(self.piece(part), dict(self.placed(scene.get(part, boxes[part])), visible=part in scene))
            self.sized = size.look, number
        hint = self.sent[HINT]
        x, y = size.place(self.panel, self.sent[NAME]['x'], self.sent[NAME]['y'], (hint['y'], hint['height']) if keys else None)
        self.tell(SIZE, {'x': x, 'y': y, 'width': size.width, 'height': size.height, 'visible': bool(number)})
