# -*- coding: utf-8 -*-
"""LocKDowN5K_'s marks of excellence panel for World of Tanks.

In the garage it remembers the selected tank's percentage and average (the game does not give them in battle).
In battle it works out, twice a second, where this battle would take them. It only shows your own numbers,
changes nothing in the game, and goes online only to send a message that you write in its Feedback tab."""
import codecs
import json
import os
import traceback

import BigWorld
from lockdown_marks import feedback, hotkey, menu, settings

VERSION = '1.15.1'
FOLDER = os.path.join('mods', 'configs', 'lockdown_marks')
CONFIG = os.path.join(FOLDER, 'config.json')
TANKS = os.path.join(FOLDER, 'tanks.json')
BROKEN = os.path.join(FOLDER, 'config_with_a_mistake.json')
NEW = '.new'         # a file that is being written
REST = 0.4          # seconds after the last turn of the mouse wheel before a new size is final
ENOUGH = 50         # different errors in game.log: after so many the next ones say nothing new


def log(*args):
    print '[lockdown_marks]', ' '.join(str(a) for a in args)


def write(path, text):
    """In two steps: a full disk, or a game that stops in the middle, must not leave half a file in the place of a good one."""
    with open(path + NEW, 'w') as f:
        f.write(text)
    if os.path.isfile(path):
        os.remove(path)
    os.rename(path + NEW, path)


def finish(path):
    """The game stopped between the last two of these steps."""
    if os.path.isfile(path + NEW) and not os.path.isfile(path):
        os.rename(path + NEW, path)


class Marks(object):

    def __init__(self):
        self.config = dict(settings.DEFAULTS)
        self.stamp = None           # when config.json last changed
        self.whole = True           # the flag and the colours in it belong together
        self.broken = False         # there is a mistake in it, so nothing of it could be used
        self.tanks = {}             # tank -> [percent, average, marks]
        self.unsaved = False        # there is something new in it
        self.view = None
        self.page = None            # Mod configurator, when it is installed
        self.menu = menu.Menu(self)
        self.post = feedback.Post(self)         # to LocKDowN5K_
        self.version = VERSION
        self.listed = False         # the menu is in the mods list
        self.kind = None            # the class of the player's tank, for a mascot that matches it
        self.last = None            # the texts that the panel shows now,
        self.model = None           # and what they were made from
        self.damage = 0
        self.hidden = False         # with the key, until it is pressed again
        self.held = False
        self.ctrl = False           # held in battle
        self.grip = None            # while the wheel turns: where the pointer is, and on which part of the panel
        self.resting = None         # the call that makes the new size final
        self.errors = []            # the first one first
        self.christmas = self.themes = self.guard(settings.christmas)      # the days of the Christmas themes; themes: Mod configurator's page was made on one of them
        self.language = self.guard(self.find_language)
        self.speaks, self.texts = self.guard(settings.texts, self.language) or ('en', settings.ENGLISH)
        self.news = []              # things to tell the player in the garage
        self.guard(self.load)
        self.guard(self.open_page)
        self.listed = self.guard(self.menu.join_list)
        self.guard(self.open_keys)
        if self.news and (self.listed or self.page):
            self.news.append('where_menu' if self.listed else 'where')
        self.guard(self.open_view)
        self.tick()

    def guard(self, job, *args):
        """An error is written to game.log once, and never reaches the game."""
        try:
            return job(*args)
        except Exception:
            self.once(traceback.format_exc())

    def once(self, text):
        if text not in self.errors and len(self.errors) < ENOUGH:
            self.errors.append(text)
            log(text)

    def find_language(self):
        from helpers import getClientLanguage
        return getClientLanguage()

    # files

    def load(self):
        if not os.path.isdir(FOLDER):
            os.makedirs(FOLDER)
        for path in (CONFIG, TANKS):
            self.guard(finish, path)
        self.guard(self.read_tanks)     # on its own: a damaged list must not cost the player the settings
        if not os.path.isfile(CONFIG):
            self.save_config()
            self.news.append('installed')
        else:
            self.read_config()
            self.save_config()      # adds the settings that came with a newer version

    def read_tanks(self):
        if os.path.isfile(TANKS):
            with open(TANKS) as f:
                saved = json.load(f)
            # a damaged line costs only its own tank, and the garage knows that one soon
            self.tanks = dict((int(k), v) for k, v in saved.iteritems()
                              if k.isdigit() and isinstance(v, list) and len(v) == 3 and all(isinstance(n, (int, float)) for n in v))

    def read_config(self):
        """True when the file changed since the last time. It is read again in the garage, so no restart is needed."""
        if not os.path.isfile(CONFIG) or os.path.getmtime(CONFIG) == self.stamp:
            return False
        self.stamp = os.path.getmtime(CONFIG)
        try:
            with codecs.open(CONFIG, 'r', 'utf-8-sig') as f:
                new = json.load(f)
            self.config = settings.clean(new, self.config)
        except (ValueError, AttributeError, OverflowError):
            # someone made a mistake in it: they may still be working on it, so it stays until the panel has to save
            self.broken = True
            self.once(traceback.format_exc())
            return False
        self.broken = False
        self.whole = all(new.get(k, self.config[k]) == self.config[k] for k in settings.MARKS + ('flag',))
        return True

    def save_config(self):
        if self.broken:
            self.set_aside()
        write(CONFIG, json.dumps(self.config, indent=4, sort_keys=True))
        self.stamp = os.path.getmtime(CONFIG)
        return True

    def set_aside(self):
        """The player's own file, with its mistake, gets another name, so that nothing they wrote is lost."""
        if os.path.isfile(CONFIG):
            if os.path.isfile(BROKEN):
                os.remove(BROKEN)
            os.rename(CONFIG, BROKEN)
            self.news.append('broken')
        self.broken = False

    def save_tanks(self):
        write(TANKS, json.dumps(self.tanks))
        self.unsaved = False

    def keep_config(self):
        """Saves what the player has just chosen, and tells them when Windows does not let it."""
        if not self.guard(self.save_config):
            from lockdown_marks import game
            game.notify(self.texts['not_saved'])

    # the settings, from the menu or from Mod configurator

    def open_page(self):
        self.page = settings.open_page(self.config, self.texts, lambda mod, new: self.guard(self.page_changed, mod, new),
                                       lambda mod, name, value: self.guard(self.button, mod, name), self.themes)

    def open_keys(self):
        from lockdown_marks import game
        game.on_key(lambda event: (self.guard(self.key), self.guard(self.hint)))
        self.guard(game.on_mouse, self.mouse)
        try:
            from PlayerEvents import g_playerEvents
            g_playerEvents.onAccountBecomeNonPlayer += lambda *args: self.guard(self.menu.close)       # a battle starts, or the connection is gone
        except ImportError:
            pass                    # step() closes it too, a little later

    def use(self, config):
        """The menu's settings are the panel's from now on."""
        if config != self.config:
            self.config = config
            self.restyle()
            self.fill_page()
            self.keep_config()

    def fill_page(self):
        if self.page:
            self.page.updateModSettings(settings.LINKAGE, settings.to_page(self.config, self.themes))

    def read_file(self):
        """Someone may have edited config.json by hand."""
        if self.read_config():
            self.restyle()
            self.fill_page()
            if not self.whole:          # only the flag, or only a colour, was written: the file gets the rest
                self.guard(self.save_config)

    def page_changed(self, mod, new):
        if mod != settings.LINKAGE:
            return
        config = settings.clean(settings.from_page(new), self.config)
        if config != self.config:
            self.config = config
            self.restyle()
            self.keep_config()
        elif any(new.get(mark, 0) != settings.to_page(config).get(mark) for mark in settings.MARKS if mark in new):
            BigWorld.callback(0, lambda: self.guard(self.fill_page))        # "your own colour" for a mark that has none: that takes the panel's own menu

    def button(self, mod, name):
        """The only button on the page: the panel goes back to its normal place."""
        if mod != settings.LINKAGE or name != 'locked':
            return
        from lockdown_marks import game
        self.config.update((k, settings.DEFAULTS[k]) for k in ('x', 'y'))
        self.restyle()
        self.keep_config()
        game.notify(self.texts['back'])

    def key(self):
        """After every key: when the chosen one has just gone down in battle, the panel hides or comes back."""
        from lockdown_marks import game
        if not self.config['key'] or not game.in_battle():
            return
        before, self.held = self.held, hotkey.down(self.config['key'])
        if self.held and not before and not game.typing():
            self.hidden = not self.hidden
            self.step()

    # the panel

    def open_view(self):
        try:
            from lockdown_marks.view import View
        except ImportError as e:
            if 'gambiter' not in str(e):
                raise
            self.news = ['no_guiflash']
            log(self.texts['no_guiflash'], 'https://github.com/CH4MPi/GUIFlash/releases')
            return
        self.view = View(self.panel(1.0), self.keys((1920.0, 1080.0, 1.0)), self.config['x'], self.config['y'], not self.config['locked'], lambda x, y: self.guard(self.moved, x, y))
        log(VERSION, 'loaded,', 'with' if self.listed else 'without', 'the mods list,', 'with' if self.page else 'without', 'Mod configurator')

    def panel(self, screen, config=None, keep=None):
        from lockdown_marks.panel import Panel
        c = config or self.config
        mascot = self.kind if c['mascot_auto'] and self.kind else c['mascot']
        return Panel(c['size'], screen, c['colour'], c['background'], not c['show_damage'] and c['show_needed'] == 'never', keep, [c[mark] for mark in settings.MARKS],
                     mascot, c['gun'], c['digits'], c['big'], c['small'], c['theme'] if self.christmas else None, c['festive_hat'], c['festive_gun'], c['festive_motion'])

    def keys(self, screen):
        from lockdown_marks.panel import Hint
        return Hint(self.texts['hint'], screen)

    def fit(self, screen):
        """Another size, look or interface scale."""
        new = self.panel(screen, keep=self.view.set if self.resting is not None else None)      # new pictures only when the wheel is still
        if new.look != self.view.panel.look:
            self.view.resize(new)
            self.last = None

    def restyle(self):
        """The settings changed. In the garage this prepares the panel for the next battle."""
        self.guard(self.menu.show_icon)
        self.last = None
        if not self.config['key']:
            self.hidden = self.held = False     # no key could bring the panel back
        if self.view:
            self.fit(self.view.panel.screen)
            self.put()

    def put(self):
        """The panel goes to its place, or as close as this screen allows: the resolution or the interface scale may have
        changed since. The settings keep the place the player chose."""
        from lockdown_marks import game
        x, y = settings.inside(self.config['x'], self.config['y'], self.view.panel, game.screen())
        self.view.place(x, y, not self.config['locked'])
        self.hint()

    def moved(self, x, y):
        """The player dragged the panel: keep it on the screen and remember the place."""
        from lockdown_marks import game
        self.config['x'], self.config['y'] = settings.inside(x, y, self.view.panel, game.screen())
        self.put()
        self.save_config()

    def mouse(self, event):
        """After every movement of the mouse and its wheel. True keeps it from the game."""
        if event.dz:
            return bool(self.guard(self.wheel, event.dz))
        if self.ctrl:
            self.guard(self.hint)       # it goes away while the player drags the panel
        return False

    def ready(self, game):
        """Ctrl is held and the mouse wheel can change the panel's size."""
        return bool(self.view and self.view.shown and hotkey.resizing() and game.in_battle()) and not self.config['locked']

    def hint(self):
        """While that is so, the keys show beside the panel."""
        from lockdown_marks import game
        if self.view and game.in_battle():
            self.ctrl = hotkey.down([-2])
            self.view.hint(self.keys(game.screen()), self.ready(game) and not game.typing())

    def wheel(self, turn):
        """Ctrl and the mouse wheel over the panel, in battle: it grows or shrinks around the pointer. True when it did."""
        from lockdown_marks import game
        if not self.ready(game):
            return False
        at, screen, shape = game.cursor(), game.screen(), self.view.panel
        if at is None:
            return False
        if self.grip is None or self.grip[0] != at:
            x, y = settings.inside(self.config['x'], self.config['y'], shape, screen)
            across, down = (at[0] - (screen[0] - shape.width) / 2.0 - x) / shape.width, (at[1] - y) / shape.height
            if not (0 <= across <= 1 and 0 <= down <= 1):
                return False
            self.grip = at, across, down        # kept while the pointer stays, so back at the old size it is back in the old place
        _, across, down = self.grip
        size = settings.step('size', self.config['size'], turn > 0)
        if size != self.config['size']:
            shape = self.panel(screen[2], dict(self.config, size=size))
            x, y = at[0] - (across - 0.5) * shape.width - screen[0] / 2.0, at[1] - down * shape.height
            self.config['size'] = size
            self.config['x'], self.config['y'] = settings.inside(x, y, shape, screen)
            if self.resting is not None:
                BigWorld.cancelCallback(self.resting)
            self.resting = BigWorld.callback(REST, self.rested)
            self.battle(game)
        return True

    def rested(self):
        """The wheel has stopped: sharper pictures for the new size, and it is saved."""
        self.grip = self.resting = None
        for job in (self.step, self.save_config, self.fill_page):
            self.guard(job)

    def tick(self):
        battle = self.guard(self.step)
        BigWorld.callback(0.5 if battle else 1.0, self.tick)

    def step(self):
        from lockdown_marks import game
        if BigWorld.player() is None or game.in_battle():
            self.menu.close()
        if BigWorld.player() is None:
            return False
        if game.in_battle():
            if self.view:
                self.battle(game)
            return True
        self.garage(game)
        return False

    def garage(self, game):
        if self.view:
            self.view.show(None)
        self.last, self.damage, self.held = None, 0, False
        self.kind = self.guard(game.kind)
        if not self.menu.is_open():
            self.christmas = self.guard(settings.christmas)     # here, so that it never begins or ends during a battle or in the open menu
        if self.view:
            self.fit(self.view.panel.screen)        # the mascot may match the tank, and Christmas may be over: the pictures get ready before the battle
        found = game.garage()
        if not found:
            return
        tank, values = found[0], list(found[1:])
        if self.tanks.get(tank) != values:
            self.tanks[tank], self.unsaved = values, True
        if self.unsaved:
            self.guard(self.save_tanks)
        if self.news:
            text, self.news = ' '.join(self.texts[n] for n in self.news), []
            game.notify(text)
        self.read_file()

    def battle(self, game):
        from lockdown_marks import core
        c = self.config
        tank = game.own_tank(c['only_random_battles']) if c['enabled'] and not self.hidden else None
        if tank is None:
            self.guard(game.battle)     # the game's list of what you spotted is short: it is read while the panel is hidden too
            self.view.show(None)
            self.last = None
            return
        self.kind = self.guard(game.kind) or self.kind
        self.fit(game.screen()[2])
        self.put()
        percent, average, marks = self.tanks.get(tank, (None, 0, 0))
        model = core.build(percent, average, core.counted(**game.battle()), marks)
        words = core.words(model, c['show_change'], c['show_damage'], c['show_needed'], c['reactions'], c['sunglasses'])
        if words != self.last or model != self.model or not self.view.shown:       # with the damage hidden, a hit may change no text at all
            new_mark = self.last is not None and words['new'] and not self.last['new']
            self.last, self.model = words, model
            self.view.show(model, words)
            if model['damage'] > self.damage and c['reactions']:
                BigWorld.callback(0.2, lambda: self.guard(self.view.react, new_mark))
            self.damage = model['damage']
        if c['reactions']:
            self.view.pass_time()


g_marks = Marks()       # the game itself calls a mod's init(), so nothing here has that name
