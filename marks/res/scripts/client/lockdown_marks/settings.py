# -*- coding: utf-8 -*-
"""The panel's settings: what config.json can hold, and the page that Mod configurator shows in the garage. The texts are in words/.

The panel has a menu of its own (menu.py). The page in Mod configurator is for a game where that menu cannot open.

Mod configurator is ModsSettingsApi by izeberg and others (github.com/izeberg/modssettingsapi). config.json is always
the one that counts: without Mod configurator the panel works the same, and the file can be edited by hand."""
import random
import re
import time

from lockdown_marks import art
from lockdown_marks.panel import CLOTH
from lockdown_marks.words import ENGLISH, texts

LINKAGE = 'lockdown5k.marks'
NEEDED = ('reach', 'never')
ICONS = ('gauge', 'medal')     # in the game's mods list: gui/maps/mods/lockdown_marks/icon_<name>.png
DEFAULTS = {'enabled': True, 'size': 100, 'colour': art.COLOURS[0], 'background': 100, 'x': -430, 'y': 44, 'locked': False, 'key': [],
            'only_random_battles': True, 'show_change': True, 'show_damage': True, 'show_needed': NEEDED[0], 'reactions': True, 'sunglasses': 5000,
            'icon': ICONS[0]}
# guide: the keys show beside the panel while Ctrl is held. After GUIDE_BATTLES battles it goes off by itself, and guide_battles is how many of them there were.
GUIDE_BATTLES = 2
DEFAULTS.update(guide=True, guide_battles=0)
# One click in the menu gives every mark a country's whole flag: its colour is then 'flag_ro'. The pictures on the buttons are gui/maps/mods/lockdown_marks/flag_<country>.png.
# The three colours beside a flag are where the picker starts when the player changes such a mark. Until version 1.18 they were what the marks got, so a file from then still has them.
FLAGS = (('classic', ('white', 'white', 'white')), ('ro', ('blue', 'yellow', 'red')), ('de', ('black', 'red', 'yellow')), ('at', ('red', 'white', 'red')),
         ('pl', ('white_red', 'white_red', 'white_red')), ('fr', ('blue', 'white', 'red')), ('be', ('black', 'yellow', 'red')), ('bg', ('white', 'green', 'red')),
         ('hr', ('red', 'white', 'blue')), ('cz', ('blue', 'white_red', 'white_red')), ('dk', ('red', 'white', 'red')), ('ee', ('blue', 'black', 'white')),
         ('fi', ('white', 'navy', 'white')), ('gr', ('blue', 'white', 'blue')), ('hu', ('red', 'white', 'green')), ('ie', ('green', 'white', 'orange')),
         ('it', ('green', 'white', 'red')), ('lv', ('maroon', 'white', 'maroon')), ('lt', ('yellow', 'green', 'red')), ('lu', ('red', 'white', 'sky')),
         ('md', ('blue', 'yellow', 'red')), ('nl', ('red', 'white', 'navy')), ('no', ('red', 'white', 'navy')), ('pt', ('green', 'yellow', 'red')),
         ('rs', ('red', 'blue', 'white')), ('sk', ('white', 'blue', 'red')), ('si', ('white', 'blue', 'red')), ('es', ('red', 'yellow', 'red')),
         ('se', ('blue', 'yellow', 'blue')), ('ch', ('red', 'white', 'red')), ('tr', ('red', 'white', 'red')), ('ua', ('blue_yellow', 'blue_yellow', 'blue_yellow')),
         ('gb', ('navy', 'white', 'red')),
         ('al', ('red', 'black', 'red')), ('ad', ('blue', 'yellow', 'red')), ('am', ('red', 'blue', 'orange')), ('az', ('sky', 'red', 'green')),
         ('by', ('white_red', 'red', 'green')), ('ba', ('navy', 'yellow', 'white')), ('cy', ('white', 'orange', 'green')), ('ge', ('white', 'red', 'white')),
         ('is', ('blue', 'white', 'red')), ('kz', ('sky', 'yellow', 'sky')), ('xk', ('blue', 'yellow', 'white')), ('li', ('navy', 'red', 'yellow')),
         ('mk', ('red', 'yellow', 'red')), ('mt', ('white', 'grey', 'red')), ('mc', ('red', 'white', 'red')), ('me', ('yellow', 'red', 'yellow')),
         ('ru', ('white', 'blue', 'red')), ('sm', ('white', 'sky', 'white')), ('va', ('yellow', 'white', 'yellow')),
         ('us', ('red', 'white', 'navy')), ('ca', ('red', 'white', 'red')), ('br', ('green', 'yellow', 'blue')),
         ('ar', ('sky', 'white', 'sky')), ('jp', ('white', 'red', 'white')), ('au', ('navy', 'white', 'red')))
# In the menu: the classic white and the five most used first, then the rest of Europe from A to Z in the player's language, and then the rest of the world.
FIRST = 6
WORLD = ('us', 'ca', 'br', 'ar', 'jp', 'au')
MARKS = ('mark1', 'mark2', 'mark3')
WORN = dict((name, (CLOTH + name,) * 3 if name != FLAGS[0][0] else colours) for name, colours in FLAGS)       # flag -> what the three marks have with it
CLOTHS = tuple(CLOTH + name for name, _ in FLAGS[1:])
DEFAULTS.update(dict.fromkeys(MARKS, art.MARK_COLOURS[0]), flag=FLAGS[0][0])      # flag: the one the player clicked, or '' for colours of their own
# pattern: the nation in the game whose marks these are, for they look different on the tanks of each. Every pattern can have every colour. The normal one is France's wide stripe.
PATTERNS = tuple(nation for nation, _, _ in art.NATIONS)
DEFAULTS.update(pattern='france')
# mascot: a class of tank or a character, or with mascot_auto the class of the player's own tank. gun: 'tank' is the mascot's colour. A nation's name is the paint of its tanks, for the mascot (colour) and
# for the gun. Both can have any other colour too: '#rrggbb'. big and small: the size of the percentage and
# of the other numbers.
GUNS = ('tank',) + art.GUNS
COLOURS = art.COLOURS + PATTERNS
PAINTED = ('colour', 'gun')
DEFAULTS.update(mascot='medium', mascot_auto=False, gun=GUNS[0], digits=art.STYLES[0], big=100, small=100)
# The card in the garage. garage_place: [] is its normal one, over the row of tanks; otherwise how far to the right and down it is, in ten thousandths of the room there is.
# garage_mark1 to 4: the colours of 65, 85, 95 and 100%. They are not the ones of the marks in battle.
GARAGE_MARKS = ('garage_mark1', 'garage_mark2', 'garage_mark3', 'garage_mark4')
GARAGE_COLOURS = ('#60ff00', '#02c4cc', '#d042f3', '#e08a1e')
# garage_guide: the keys show beside the card while Ctrl is held over it. It is there until the game is closed for the first time, so this goes off as soon as the player has a card.
DEFAULTS.update(zip(GARAGE_MARKS, GARAGE_COLOURS), garage_guide=True, garage=True, garage_size=100, garage_background=100, garage_mascot=True, garage_locked=False, garage_place=[])
SAME = {'garage_size': 'size', 'garage_background': 'background', 'garage_mascot': 'mascot', 'garage_locked': 'locked', 'garage_mark1': 'mark1', 'garage_mark2': 'mark2', 'garage_mark3': 'mark3'}     # called like these
ROOM = 10000
# theme: a Christmas theme from art.THEMES, or 'none'. With one, festive_hat: the mascot dresses up; festive_gun: the gun is the theme's; festive_motion: snow, lights and more move.
THEMES = ('none',) + art.THEMES
DEFAULTS.update(theme=THEMES[0], festive_hat=True, festive_gun=True, festive_motion=True)
# party: the same for New Year's Eve, from art.PARTIES. The three switches are for both.
PARTIES = ('none',) + art.PARTIES
DEFAULTS.update(party=PARTIES[0])
# They are there on these days (month, day), the first and the last included, every year. On all others the panel has the player's own look, which a theme never changes.
SEASONS = (('christmas', (12, 20), (12, 26)), ('new_year', (12, 27), (1, 2)))
# season -> the setting with its theme, all there are, and the menu's texts: the title, their names, and a line about each
THEMED = {'christmas': ('theme', THEMES, 'card_themes', 'themes', 'theme_tales'), 'new_year': ('party', PARTIES, 'card_parties', 'parties', 'party_tales')}
FESTIVE = ('theme', 'party', 'festive_hat', 'festive_gun', 'festive_motion')
LIMITS = {'big': (80, 150), 'small': (80, 150), 'size': (50, 200), 'background': (0, 100), 'garage_size': (50, 200), 'garage_background': (0, 100), 'sunglasses': (1000, 10000)}
STEPS = {'big': 10, 'small': 10, 'size': 5, 'background': 10, 'garage_size': 5, 'garage_background': 10, 'sunglasses': 250}
CHOICES = {'colour': COLOURS, 'mascot': art.MASCOTS, 'gun': GUNS, 'digits': art.STYLES, 'theme': THEMES, 'party': PARTIES, 'show_needed': NEEDED, 'icon': ICONS, 'mark1': art.MARK_COLOURS, 'mark2': art.MARK_COLOURS, 'mark3': art.MARK_COLOURS, 'pattern': PATTERNS,
           'flag': tuple(name for name, _ in FLAGS) + ('',)}
HEX = re.compile('#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$')        # a mark can have any other colour too: '#rrggbb', or '#rrggbbaa' when it is see-through
COUNTED = ('guide_battles', 'garage_guide')         # the panel keeps these for itself: the player never chooses them
NOT_ON_PAGE = ('x', 'y', 'flag', 'garage_place') + COUNTED + tuple(SAME) + GARAGE_MARKS[3:]        # dragging changes the place, the page has the three colours themselves, and the panel counts the battles; of the card it only has whether it is there
MENU_TEXTS = ('name', 'entry', 'tab_tank', 'tab_digits', 'mascots', 'kinds', 'tales', 'guns', 'styles', 'card_mascot', 'card_colours', 'card_digits', 'card_moods', 'tab_marks', 'card_flags', 'flags', 'own_colours', 'any_colour', 'patterns', 'nations', 'card_nations', 'surprise', 'pick_help', 'pick_done', 'pick_wrong', 'pick_all', 'pick_back', 'paints', 'marks', 'tab_panel', 'tab_garage', 'card_garage', 'garage_help', 'garage_open', 'garage_note', 'garage_colours', 'tab_christmas', 'tab_new_year', 'tab_feedback', 'letter_kind', 'letter_kinds', 'letter_hints', 'letter_text', 'letter_contact', 'letter_details',
              'letter_about', 'letter_to', 'letter_channel', 'letter_project', 'letter_from', 'letter_who', 'letter_note', 'letter_send', 'letter_steps', 'letter_back', 'letter_tank', 'letter_changed', 'letter_errors', 'letter_wait', 'letter_nowhere', 'letter_copy', 'letter_copied', 'icons', 'list', 'pictures', 'card_numbers', 'card_when', 'card_place', 'battle_damage', 'moods', 'off',
              'place_help', 'key_none', 'key_press', 'ok', 'cancel', 'apply', 'defaults')


def season():
    """Which of these days today is one of, on the player's own calendar: 'christmas', 'new_year' or None."""
    today = tuple(time.localtime()[1:3])
    return next((name for name, first, last in SEASONS if (first <= today <= last if first <= last else today >= first or today <= last)), None)


def festive(config, season):
    """The theme the player chose for these days, or None."""
    return config[THEMED[season][0]] if season else None


def own(value):
    """A colour the player made: '#rrggbb', or '#rrggbbaa' when it is see-through. None when the value is not one."""
    if not isinstance(value, basestring) or not HEX.match(value.strip().lower()):
        return None
    out = str(value.strip().lower())
    if len(out) < 6:
        out = '#' + ''.join(2 * c for c in out[1:])
    return out[:7] if out[7:] == 'ff' else out


def apart(one, two):
    """How different two colours look, from 0 to about 765: the eye sees green best, and red or blue by how much red there is."""
    a, b = [[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in (one, two)]
    red = (a[0] + b[0]) / 512.0
    return ((2 + red) * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 + (3 - red) * (a[2] - b[2]) ** 2) ** 0.5


def lucky(count, beside=()):
    """Random colours for so many marks. They go well together, are strong enough for the dark barrel, and nobody takes one for another or for those beside them."""
    for _ in range(80):
        out = roll(count)
        both = out + list(beside)
        if all(apart(c, d) >= 190 for i, c in enumerate(out) for d in both[i + 1:]):
            break
    return out


def roll(count):
    first = random.random()
    steps = random.choice(((0, 0.33, 0.67), (0, 0.42, 0.58), (0, 0.16, 0.5), (0, 0.16, 0.33), (0, 0.25, 0.5)))
    out = []
    for step in random.sample(steps, count):
        hue, pale, light = (first + step) % 1.0 * 6, 1 - random.uniform(0.55, 0.95), random.uniform(0.82, 1.0)
        # how much there is of red, green and blue on the way around the circle of colours; the darkest part, around blue, gets some white
        pale = max(pale, 0.3) if 3.6 < hue < 4.8 else pale
        rgb = [min(max(abs((hue - turn) % 6 - 3) - 1, 0), 1) for turn in (0, 2, 4)]
        out.append('#%02x%02x%02x' % tuple(int(round(255 * light * (pale + (1 - pale) * part))) for part in rgb))
    return out


def clean(new, old):
    """old with every usable value from new in it. Anything missing or senseless keeps its old value."""
    out = dict(old)
    for key, default in DEFAULTS.iteritems():
        value = new.get(key)
        if key in CHOICES:
            if value in CHOICES[key]:
                out[key] = CHOICES[key][CHOICES[key].index(value)]
            elif key in MARKS and (own(value) or value in CLOTHS):
                out[key] = own(value) or str(value)
            elif key in PAINTED and own(value):
                out[key] = own(value)[:7]           # paint is never see-through
        elif key in GARAGE_MARKS:
            out[key] = own(value) or out[key]
        elif isinstance(default, list):
            if isinstance(value, list) and all(isinstance(v, int) for v in value) and (key != 'garage_place' or len(value) in (0, 2)):
                out[key] = [min(max(v, 0), ROOM) for v in value] if key == 'garage_place' else value
        elif isinstance(value, (int, float)) and abs(value) < float('inf'):        # true and false count as numbers here, NaN and Infinity do not
            out[key] = bool(value) if isinstance(default, bool) else int(round(value))
            if key in LIMITS:
                out[key] = min(max(out[key], LIMITS[key][0]), LIMITS[key][1])
            if key in ('big', 'small'):             # the plates are drawn for these sizes
                out[key] = int(round(out[key] / float(STEPS[key]))) * STEPS[key]
    if not out['guide']:
        out['guide_battles'] = 0        # when the player ticks it again, it stays for as many battles as the first time
    return paint(out, old)


def fought(config):
    """The settings after one more battle with the panel. The guide goes off when it has been there for long enough."""
    battles = config['guide_battles'] + 1
    return clean({'guide': battles < GUIDE_BATTLES, 'guide_battles': battles}, config) if config['guide'] else config


def flags(order):
    """The flags in the order of the menu; order: the rest of Europe from A to Z, as the player's language sorts it."""
    flags = dict(FLAGS)
    return list(FLAGS[:FIRST]) + [(name, flags[name]) for name in order] + [flag for flag in FLAGS if flag[0] in WORLD]


def paint(new, old):
    """The flag and the three colours always belong together. Another flag brings its colours; another colour makes the flag go."""
    flag, (now, before) = new['flag'], [tuple(c[k] for k in MARKS) for c in (new, old)]
    if flag and (flag != old['flag'] and (now == before or now in WORN.values()) or now == dict(FLAGS)[flag]):     # someone may write only the flag in config.json, or the file is from version 1.18
        new.update(zip(MARKS, WORN[flag]))
    elif WORN.get(flag) != now:
        new['flag'] = next((name for name, colours in WORN.iteritems() if colours == now), '')
    return new


def painted(pattern):
    """The colours the three marks have in the game."""
    return dict.fromkeys(MARKS, dict((nation, colour) for nation, _, colour in art.NATIONS)[pattern])


def dress(config, pattern):
    """config with another pattern. It brings the colours it has in the game, unless the player chose others; the same pattern once more brings them too."""
    out, before = clean({'pattern': pattern}, config), config['pattern']
    if pattern == before or all(config[mark] == colour for mark, colour in painted(before).iteritems()):
        out = clean(painted(out['pattern']), out)
    return out


def uniform(config, nation):
    """config with everything the tanks of a nation have in the game: the paint for the mascot and the gun, and the marks with their colour."""
    return clean(dict(painted(nation), colour=nation, gun=nation, pattern=nation), config) if nation in PATTERNS else config


def step(key, value, more):
    """The next value up or down, where the menu's slider would also stop."""
    size, (low, high) = STEPS[key], LIMITS[key]
    return min(max((value // size + 1 if more else -(-value // size) - 1) * size, low), high)


def stops(key):
    """Every value where the slider stops."""
    return range(LIMITS[key][0], LIMITS[key][1] + 1, STEPS[key])


def inside(x, y, shape, screen):
    """The place closest to x, y where the whole panel is on the screen. x counts from the middle, y from the top."""
    side, high, low = int(max(0, (screen[0] - shape.width) / 2.0)), int(shape.rise), int(max(0, screen[1] - shape.height))       # high: room for a hat
    return min(max(int(round(x)), -side), side), min(max(int(round(y)), high), low)


def on_page(key, season):
    """The page has this setting. The themes are only there in their season."""
    return key not in NOT_ON_PAGE and (key not in FESTIVE or bool(season) and key not in [theme for name, (theme, _, _, _, _) in THEMED.iteritems() if name != season])


def to_page(config, season='christmas'):
    """The same values the way Mod configurator keeps them: a list's choice is its number, and the one after the last is a colour of the player's own, or for a mark a flag."""
    number = lambda key, value: CHOICES[key].index(value) if value in CHOICES[key] else len(CHOICES[key])
    return dict((key, number(key, value) if key in CHOICES else value) for key, value in config.iteritems() if on_page(key, season))


def from_page(values):
    """What has a colour of the player's own keeps it: the page can only say that it has one."""
    out = dict(values)
    for key, options in CHOICES.iteritems():
        number = out.pop(key, None)
        if isinstance(number, (int, float)) and 0 <= number < len(options):
            out[key] = options[int(number)]
    return out


def template(t, season='christmas'):
    """The page. Its parts are plain dictionaries, so it does not depend on the version of the helper that builds them."""
    start = to_page(DEFAULTS, season)

    def part(kind, key, **more):
        label, tip = t[key]
        out = dict(more, type=kind, text=label, varName=key, value=start[key])
        if tip:
            out['tooltip'] = '{HEADER}%s{/HEADER}{BODY}%s{/BODY}' % (label, tip)
        return out

    def slider(key, unit=''):
        return part('Slider', key, minimum=LIMITS[key][0], maximum=LIMITS[key][1], snapInterval=STEPS[key], format='{{value}}' + unit, width=220)

    def menu(key, names):
        return part('Dropdown', key, options=[{'label': n} for n in names], width=220)

    mine = (t['own_colour'],)
    themes = [menu(THEMED[season][0], t[THEMED[season][3]])] + [part('CheckBox', key) for key in FESTIVE[2:]] if season else []
    return {'modDisplayName': t['entry'], 'enabled': start['enabled'],
            'column1': [slider('size', '%'), slider('background', '%'), menu('mascot', t['mascots']), part('CheckBox', 'mascot_auto'), menu('colour', t['colours'] + t['nations'] + mine), menu('gun', t['guns'] + t['nations'] + mine)]
                       + [menu('pattern', t['patterns'])] + [menu(mark, t['paints'] + mine) for mark in MARKS] + themes + [part('CheckBox', 'locked', button={'text': t['reset'], 'width': 140, 'height': 25}), part('CheckBox', 'guide')],
            'column2': [menu('digits', t['styles']), slider('big', '%'), slider('small', '%'), part('CheckBox', 'only_random_battles'), part('CheckBox', 'show_change'), part('CheckBox', 'show_damage'),
                        menu('show_needed', t['needed']), part('CheckBox', 'reactions'), slider('sunglasses'), part('HotKey', 'key'), menu('icon', t['icons']), part('CheckBox', 'garage')]}


def open_page(config, words, changed, pressed, season):
    """Adds the page to Mod configurator. Gives back its API, or None when it is not installed."""
    try:
        from gui.modsSettingsApi import g_modsSettingsApi as api
    except ImportError:
        return None
    saved = api.setModTemplate(LINKAGE, template(words, season), changed, pressed)
    if saved != to_page(config, season):
        api.updateModSettings(LINKAGE, to_page(config, season))
    return api
