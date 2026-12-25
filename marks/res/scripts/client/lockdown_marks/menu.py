# -*- coding: utf-8 -*-
"""The panel's own menu in the garage, opened from the mods list.

The page only draws. The preview is worked out here by the same code that runs in battle, so it cannot look different
there. Whatever the player changes goes into a draft; OK and Apply make it the panel's settings, everything else
throws it away."""
from __future__ import absolute_import
import json

import BigWorld
from lockdown_marks import art, card, core, feedback, hotkey, lessons, panel, settings

ID = 'lockdown5k.marks.menu'            # in the mods list
OWN = 'gui/maps/mods/lockdown_marks/'   # the menu's own pictures
ICONS = OWN + 'icon_'                   # and its name in the settings
PICTURES = 'img://gui/maps/icons/lockdown_marks/'
# percent, average and marks to show when the player's own tank cannot show something
EXAMPLES = ((84.71, 3312, 1), (96.2, 3650, 3))
MOODS = (('under', 'calm'), ('over', 'grin'), ('mark', 'star'), ('five', 'five'))
SHOWN_BY = {'sunglasses': 'five', 'reactions': 'over'}      # these settings need a battle in which they matter
FAR = 5000          # the damage slider reaches at least this far: room for everything the example tanks show
TABS = ('tank', 'digits', 'marks', 'panel', 'christmas', 'new_year', 'garage', 'feedback')      # the two in the middle only in their season: settings.SEASONS
KEYS = ('BACKSPACE', 'DELETE', 'LEFTARROW', 'RIGHTARROW', 'HOME', 'END', 'RETURN', 'NUMPADENTER')       # what a text field does with them is up to the page
WAIT = 0.2          # seconds for the mods list to close before the menu opens


def damage_for(mood, tank, sunglasses):
    """Damage in one battle that puts this tank in a mood, or None when no damage does."""
    percent, average, marks = tank
    start = core.build(percent, average, 0, marks)
    if not start['ready']:
        return None
    need = start['need'] if start['need'] and start['need'] <= core.REACH * average else None
    if mood == 'under':
        damage = int(average * 0.6)
    elif mood == 'over':
        damage = min(int(average * 1.2), (average + min(n for n in (need, sunglasses, 10 ** 6) if n)) // 2)
    elif mood == 'mark':
        damage = need
    else:
        damage = sunglasses
    if damage is None:
        return None
    face = core.words(core.build(percent, average, damage, marks), sunglasses=sunglasses)['face']
    return damage if face == dict(MOODS)[mood] else None


class Menu(object):

    def __init__(self, marks):
        self.marks = marks          # the mod: its settings, texts and tanks
        self.page = None
        self.list = None            # the mods list, once the menu is in it
        self.listening = False      # for a new key
        self.before = []            # the one there was until then
        self.escape = False         # it closed the menu and is still held down

    # opening and closing

    def join_list(self):
        """Adds the menu to the mods list (github.com/poliroid's modsListApi). False when there is no such list."""
        try:
            from gui.modsListApi import g_modsListApi
        except ImportError:
            return False
        t = self.marks.texts
        self.icon = self.marks.config['icon']
        # A row of the list has room for one line. With hard spaces a name that is too wide loses its last letters, and not a whole
        # word that goes to a second line nobody sees. The hint has all of it.
        g_modsListApi.addModification(id=ID, name=t['entry'].replace(' ', '\xc2\xa0'), description='{HEADER}%s{/HEADER}{BODY}%s{/BODY}' % (t['entry'], t['entry_tip']), icon=ICONS + self.icon + '.png',
                                      enabled=True, login=False, lobby=True, callback=self.clicked)
        self.list = g_modsListApi
        self.watch_keys()
        return True

    def show_icon(self):
        """The player may have chosen another icon: the list changes it at once."""
        if self.list and self.icon != self.marks.config['icon']:
            self.icon = self.marks.config['icon']
            self.list.updateModification(id=ID, icon=ICONS + self.icon + '.png')

    def clicked(self):
        BigWorld.callback(WAIT, lambda: self.marks.guard(self.open))

    def open(self):
        from lockdown_marks import game
        if self.is_open() or game.in_battle():
            return
        try:
            from lockdown_marks import window
            number = window.layout()
        except ImportError as e:            # a client from before such pages, or one that has moved them
            self.marks.once('the menu needs a newer client: %s' % e)
            number = None
        if number is None:
            game.notify(self.marks.texts['no_menu' if self.marks.page else 'no_menu_file'])
            return
        parent = window.garage()
        if parent is None:
            return
        self.marks.guard(self.marks.read_file)
        self.marks.kind = self.marks.guard(game.kind)
        self.begin(game.tank(), game.screen(), game.garage())
        self.page = window.Page(number, parent, json.dumps(self.start()), json.dumps(self.state()), lambda text: self.marks.guard(self.act, text))

    def is_open(self):
        return self.page is not None and self.page.open()

    def close(self):
        page, self.page, self.listening = self.page, None, False
        if page:
            page.close()

    def begin(self, tank, screen, found=None):
        """tank: (name, level, percent, average, marks) of the selected one, or None. screen: width, height and scale. found: game.garage()"""
        self.draft = dict(self.marks.config)
        self.screen = screen
        self.name = tank[0] if tank else ''
        self.number = found[0] if found else None
        self.fresh = bool(tank and tank[1] >= 5 and tank[3])       # it has played, but maybe too little
        self.own = tank[2:] if tank and tank[1] >= 5 and core.build(tank[2], tank[3], 0, tank[4])['ready'] else None
        self.done = 0               # the page's last order that is in the state
        self.listening = False
        self.tip = None             # the setting the player points at, for its explanation
        self.tabs = [tab for tab in TABS if tab not in settings.THEMED or tab == self.marks.season]
        self.tab = self.tabs[0]     # the one that is open
        self.cards = None           # the panel in every theme of the season, and the settings it was laid out with
        self.typing = None          # the player is in a text field: 'ask' until the page knows whether it gets the letters itself, then 'page' or 'own'
        self.typed = []             # the last keys, for a page that does not: [(number, a letter or one of KEYS)]
        self.count = 0
        self.tank_ = tank
        self.seen = []              # the technical details as the Feedback tab shows them
        if self.marks.post.step == 'sent':
            self.marks.post.step = ''
        self.look_at(mood='over')

    # the keyboard: the game asks here first while the menu is open

    def watch_keys(self):
        import game as client           # the game's own, not lockdown_marks.game
        before = client.handleKeyEvent

        def handle(event):
            if (self.page or self.escape) and self.marks.guard(self.on_key, event):
                return True             # nobody else gets this key
            return before(event)
        client.handleKeyEvent = handle

    def on_key(self, event):
        import Keys
        pressed, again = bool(event.isKeyDown()), getattr(event, 'isRepeatedEvent', None)
        again = bool(again and again())     # the key is only held down
        if self.escape and event.key == Keys.KEY_ESCAPE:
            if again or not pressed:
                self.escape = pressed
                return True
            self.escape = False         # it was let go somewhere else, this is a new press
        if not self.is_open():
            return False
        if event.key == Keys.KEY_ESCAPE:
            if again:
                pass                # one press does one thing: leave the text field, stop listening, or close
            elif pressed and self.typing:
                self.typing = None
                self.tell()
            elif pressed and self.listening:
                self.heard(self.before)
                self.tell()
            elif pressed:
                self.escape = True
                self.close()
            return True
        if self.typing:
            return self.type(event) if pressed else self.typing == 'own'
        if not self.listening or not hotkey.usable(event.key):
            return False
        if pressed:
            self.draft['key'] = hotkey.catch(event.key)
        else:
            self.heard()
        self.tell()
        return True

    def heard(self, key=None):
        """That was the new key, or it stays as it was before."""
        if self.listening and (key is not None or self.draft['key'] == hotkey.ALONE):
            self.draft['key'] = self.before
        self.listening = False

    def type(self, event):
        """A key while the player is in a text field. The game may give the letters to the page or not, so the page hears of them here as well. True when nobody else
        should get this key."""
        import Keys
        if self.typing == 'page':
            return False
        letter = feedback.plain(getattr(event, 'character', None) or u'')
        name = next((k for k in KEYS if getattr(Keys, 'KEY_' + k, None) == event.key), None)
        if name or letter and letter >= u' ' and letter != u'\x7f' and not hotkey.down([-2]):
            self.count += 1
            self.typed = self.typed[-40:] + [(self.count, name or letter)]
            self.tell()
        return self.typing == 'own'

    # what the player does on the page

    def act(self, text):
        from lockdown_marks import game
        if not self.is_open():
            return
        self.screen = game.screen()     # the player can resize the game's window while the menu is open
        order = json.loads(text)
        self.done = order['n']
        what = order['do']
        if what == 'set':
            self.change(order['key'], order['value'])
        elif what == 'damage':
            self.look_at(damage=order['value'])
        elif what == 'mood':
            self.look_at(mood=order['value'] if order['value'] in [mood for mood, _ in MOODS] else 'over')
        elif what == 'tip':
            self.tip = order['key'] if order['key'] in self.marks.texts['pictures'] else None
        elif what == 'tab':
            before, self.tab = self.tab, order['value'] if order['value'] in self.tabs else self.tabs[0]
            self.typing = None
            if 'marks' in (before, self.tab):
                self.look_at(self.mood, self.damage)
        elif what == 'typing':
            self.typing = order['value'] if order['value'] in ('ask', 'page', 'own') else None
            self.heard()
        elif what == 'write':
            self.marks.post.write(order['key'], order['value'])
        elif what == 'send':
            self.marks.post.send(self.seen, lambda: self.marks.guard(self.tell))
        elif what == 'copy':
            self.marks.post.copy()
        elif what == 'visit':
            self.marks.post.visit(order['value'], lambda: self.marks.guard(self.tell))
        elif what == 'place':
            self.put(order['left'], order['top'])
        elif what == 'random':          # one of the marks, the mascot or the gun, or all three marks
            what, there = order['value'], ()
            if what in settings.MARKS:                                          # a colour unlike the other two, and unlike the one it had
                there = [self.draft[mark] for mark in settings.MARKS]
            beside = [c if c[0] == '#' else art.MARK_PAINTS[art.MARK_COLOURS.index(c)][0] for c in there if c not in settings.CLOTHS]
            if what in settings.PAINTED:                                        # the mascot or the gun
                beside = [c for c in [self.draft[key] for key in settings.PAINTED] if c[0] == '#']
                self.change(what, settings.lucky(1, beside)[0])
            else:
                marks = (what,) if there else settings.MARKS
                self.draft = settings.clean(dict(zip(marks, settings.lucky(len(marks), beside))), self.draft)
                self.look_at(self.mood, self.damage)
        elif what == 'home':
            self.draft.update((k, settings.DEFAULTS[k]) for k in ('x', 'y'))
        elif what == 'garage_home':
            self.draft['garage_place'] = []
        elif what == 'garage_colours':
            self.draft.update(zip(settings.GARAGE_MARKS, settings.GARAGE_COLOURS))
        elif what == 'defaults':
            unseen = dict((k, self.draft[k]) for k in settings.FESTIVE if not settings.on_page(k, self.marks.season))      # they are for next Christmas, or for the next New Year's Eve
            unseen['garage_guide'] = self.draft['garage_guide']         # the player has had that one
            self.listening, self.draft = False, dict(settings.DEFAULTS, **unseen)
            self.look_at(self.mood, self.damage)
        elif what in ('listen', 'quiet', 'no_key'):
            self.heard()
            if what == 'no_key':
                self.draft['key'] = []
            self.listening, self.before = what == 'listen', self.draft['key']
        elif what in ('apply', 'ok'):
            self.heard()
            self.apply()
        if what in ('ok', 'cancel'):
            self.close()
        self.tell()

    def change(self, key, value):
        self.draft = {'pattern': settings.dress, 'nation': settings.uniform}.get(key, lambda draft, value: settings.clean({key: value}, draft))(self.draft, value)
        if key == 'mascot':
            self.draft['mascot_auto'] = False       # a mascot the player picks is there to stay
        elif key in ('gun', 'nation') and settings.festive(self.draft, self.marks.season) not in (None, settings.THEMES[0]):
            self.draft['festive_gun'] = False       # the player wants to see it, and the theme's own gun would hide it
        if key in SHOWN_BY:
            self.look_at(mood=SHOWN_BY[key])
        elif key == 'show_needed' and (self.words['new'] or not core.near(self.model)):
            self.look_at(mood='under', needs_next=True)
        else:
            self.look_at(self.mood, self.damage)

    def apply(self):
        self.marks.use(dict(self.draft))        # with the place as the player chose it: this screen may be smaller than the one it was chosen on
        self.draft = dict(self.marks.config)

    # the preview

    def look_at(self, mood=None, damage=None, needs_next=False):
        """A battle with this much damage, or one that shows a mood: with the player's own tank when it can, or an example."""
        glasses = self.draft['sunglasses']
        tanks = [t for t in (self.own,) + EXAMPLES if t and (not needs_next or core.near(core.build(t[0], t[1], 0, t[2])))]
        if self.tab == 'marks':         # a tank with all three marks shows their colours best
            tanks.sort(key=lambda t: t[2] < 3)
        self.mood, self.tank = mood, tanks[0]
        if mood:
            fits = [(t, damage_for(mood, t, glasses)) for t in tanks]
            self.tank, self.damage = next((f for f in fits if f[1] is not None), (tanks[0], int(tanks[0][1] * 1.2)))
        else:
            self.damage = int(min(max(damage or 0, 0), self.most()))
        percent, average, marks = self.tank
        d = self.draft
        self.model = core.build(percent, average, self.damage, marks)
        self.words = core.words(self.model, d['show_change'], d['show_damage'], d['show_needed'], d['reactions'], d['sunglasses'])

    def most(self):
        """Where the damage slider ends."""
        average = (self.own or EXAMPLES[0])[1]
        return int(-(-max(FAR, average * core.REACH, self.draft['sunglasses'] * 1.05) // 500) * 500)

    def placed(self):
        """The panel's place, kept on the screen at the size it has now."""
        return settings.inside(self.draft['x'], self.draft['y'], self.shape(), self.screen)

    def shape(self):
        return self.marks.panel(self.screen[2], self.draft)

    def put(self, left, top):
        """The player dragged the panel on the small screen: its left and top edge as parts of the screen."""
        width, height, _ = self.screen
        shape = self.shape()
        x, y = left * width + shape.width / 2.0 - width / 2.0, top * height
        self.draft['x'], self.draft['y'] = settings.inside(x, y, shape, self.screen)

    # what the page gets

    def start(self):
        """Once, when it opens."""
        t, season = self.marks.texts, self.marks.season
        labels = dict([(k, t[k]) for k in settings.DEFAULTS.keys() + ['marks'] if k in t and k != 'flag'] + [(k, (t[same][0], '')) for k, same in settings.SAME.iteritems()])
        if season == 'new_year':
            labels['festive_motion'] = (t['festive_motion'][0], t['party_motion'])
        return {'language': self.marks.speaks, 'pictures': PICTURES, 'parts': panel.PARTS, 'colours': art.COLOURS,
                'mascots': art.MASCOTS, 'characters': sorted(art.CHARACTERS), 'figure': panel.FIGURE, 'moving': panel.SPARKS, 'season': dict(zip(('key', 'names', 'title', 'words', 'tales'), settings.THEMED[season][:2] + tuple(t[k] for k in settings.THEMED[season][2:]))) if season else None, 'tabs': self.tabs, 'army': panel.ARMY, 'letter': self.marks.post.draft, 'letters': feedback.LIMITS, 'places': dict((place, shown) for place, (_, shown) in feedback.PLACES.items()), 'head': art.HEAD_SIZE, 'sizes': art.SIZES, 'guns': [(name,) + (art.GUN_PAINTS[i - 1] if i else ('', '')) for i, name in enumerate(settings.GUNS) if name not in settings.PATTERNS], 'styles': art.STYLES,
                'limits': settings.LIMITS, 'steps': settings.STEPS, 'defaults': settings.DEFAULTS, 'needed': settings.NEEDED, 'moods': [m for m, _ in MOODS],
                'icons': settings.ICONS, 'backs': sorted(set(n for key in t['pictures'] for n in lessons.pictures(key) if n)),
                'marks': settings.MARKS, 'paints': [(name,) + art.MARK_PAINTS[i] for i, name in enumerate(art.MARK_COLOURS)], 'patterns': settings.PATTERNS, 'painted': [settings.painted(nation)[settings.MARKS[0]] for nation in settings.PATTERNS], 'flags': [(name, settings.WORN[name], [art.MARK_PAINTS[art.MARK_COLOURS.index(c)][0] for c in colours]) for name, colours in settings.flags(t['order'])], 'own': 'img://' + OWN,
                'card': card.PARTS, 'goals': settings.GARAGE_MARKS, 'originals': settings.GARAGE_COLOURS,
                'labels': labels,
                'texts': dict((k, t[k]) for k in ('colours', 'needed', 'reset') + settings.MENU_TEXTS)}

    def state(self):
        """After every change."""
        shape = self.shape()
        scene = shape.scene(self.model, self.words)
        x, y = self.placed()
        width, height, _ = self.screen
        d = self.draft
        return {'n': self.done, 'config': d, 'changed': d != self.marks.config, 'key': hotkey.name(d['key']), 'listening': self.listening,
                'screen': self.screen, 'size': (shape.width, shape.height), 'rise': shape.rise, 'unit': shape.scale, 'plate': shape.plate / 100.0, 'mascot': shape.mascot,
                'scene': self.drawn(shape, scene),
                'acts': self.acts(shape), 'moves': self.moves(shape),
                'cards': self.shelf() if self.tab in settings.THEMED else None, 'letter': self.answers() if self.tab == 'feedback' else None, 'card': self.card() if self.tab == 'garage' else None,
                'typing': self.typing, 'typed': self.typed,
                'tip': lessons.answer(self.tip, self.marks.panel, d, self.marks.texts['hint'], self.marks.season) if self.tip else None,
                'place': ((width / 2.0 + x - shape.width / 2.0) / width, y / float(height)),
                'mood': self.mood, 'damage': self.damage, 'most': self.most(), 'marks': self.lines(), 'tank': self.about()}

    @staticmethod
    def drawn(shape, scene, digits=None):
        """A scene for the page: part -> its picture, its place and its size, and how solid it is when it is see-through. digits: how exact."""
        return dict((part, (shape.path(box[0]),) + (box[1:] if digits is None else tuple(round(n, digits) for n in box[1:]))
                     + ((round(shape.solid[box[0]], 4),) if box[0] in shape.solid and box[0] in panel.SHEER else ())) for part, box in scene.iteritems())

    @staticmethod
    def moves(shape):
        """What moves in the theme: (part, its picture, its size, its way)."""
        return [(name, shape.path(name)) + shape.spark(name)[3:] + (way,) for name, way in sorted(shape.ways().iteritems())]

    def card(self):
        """The card in the garage, as the draft makes it: with the player's own tank, or an example."""
        tank = self.own or EXAMPLES[0]
        return self.marks.card_scene(self.screen[2], self.draft, self.number if self.own else None, *tank)[0]

    def shelf(self):
        """The player's own panel in every theme, for the cards: they show what the player would get."""
        look, (key, names) = dict(self.draft, x=0, y=0, size=100, festive_motion=False), settings.THEMED[self.marks.season][:2]
        if self.cards is None or self.cards[0] != (look, self.marks.kind):
            more = dict((k, look[k]) for k in ('background', 'show_change', 'show_damage', 'show_needed', 'reactions', 'sunglasses'))
            views = [lessons.View(self.marks.panel, look, lessons.USUAL, 200, **dict(more, **{key: theme})) for theme in names]
            shape = views[0].shape
            self.cards = (look, self.marks.kind), {
                'size': (shape.width, shape.height), 'rise': max(v.shape.rise for v in views), 'plate': shape.plate / 100.0,
                'scenes': [self.drawn(v.shape, v.scene, 2) for v in views]}
        return self.cards[1]

    def details(self):
        return self.marks.post.details(self.tank_, self.screen, self.draft)

    def answers(self):
        """What the Feedback tab has to know."""
        post, self.seen = self.marks.post, self.details()       # Send takes these, so nothing goes out that was not on the screen
        return dict(post.lists(self.draft), step=post.step, places=post.places, busy=post.busy(), open=bool(feedback.CODE), empty=not post.draft['text'],
                    details=[(number, value) for number, name, value in self.seen if name not in ('Tank', 'Settings', 'Errors')] + [(4, self.tank_[0] if self.tank_ else '-')],
                    numbers=post.numbers(self.tank_) if self.tank_ else None, flag=post.flag())

    def acts(self, shape):
        """What a character can do in this mood, for the preview: act -> [(seconds, layer -> number of its picture)], and the pictures. Empty for the other mascots."""
        out, boxes = {}, []
        if shape.character and self.draft['reactions']:
            for name in panel.ACTS:
                out[name] = moments = []
                for seconds, pose in shape.act(name, self.words['face']):
                    here = {}
                    for layer, box in pose.iteritems():
                        box = (shape.path(box[0]),) + tuple(round(n, 2) for n in box[1:])
                        if box not in boxes:
                            boxes.append(box)
                        here[layer] = boxes.index(box)
                    moments.append((seconds, here))
            out['boxes'] = boxes
        return out

    def lines(self):
        """The damage numbers worth a line on the slider."""
        average, need = self.model['average'], self.model['need']
        return sorted(set(n for n in (average, need, self.draft['sunglasses'] if self.draft['reactions'] else None) if n and n <= self.most()))

    def about(self):
        """The tank in the preview: its name, and what the menu says about it."""
        t = self.marks.texts
        if self.tab == 'marks' and self.tank != self.own and self.tank[2] == 3:
            return t['example'], t['three']
        if not self.own:
            return t['example'], t['too_soon'] % self.name if self.fresh else t['no_tank']
        if self.tank != self.own:
            return t['example'], t['cannot'] % self.name
        return self.name, ' '.join(self.words_for(self.name, self.own, model=self.model))

    def words_for(self, name, numbers, table=None, model=None, sure=True):
        """[where a tank is now, what its next mark takes]. numbers: its percentage, average and marks. table: Wargaming's numbers, when they are there. sure: it has
        played enough for the second one."""
        t, (percent, average, marks) = self.marks.texts, numbers
        model = model or core.build(percent, average, 0, marks, table)
        if not model['ready']:
            return [t['too_soon'] % name]
        now = t['now'] % (percent, core.commas(average))
        if model['next'] is None:
            return [now, t['all_marks']]
        if not sure:
            return [now, t['too_soon'] % name]
        return [now, t['far'] if model['need'] > core.REACH * average else t['next'] % core.commas(model['need'])]

    def tell(self):
        if self.is_open():
            self.page.tell(json.dumps(self.state()))
