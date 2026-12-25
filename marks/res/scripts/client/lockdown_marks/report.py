# -*- coding: utf-8 -*-
"""The two lists in the Feedback tab: the settings the player has changed, and what went wrong in the mod.

The tab shows them in the player's language, and the message has the same lines in English: feedback.py sends nothing that is not in these lists."""
import re

from lockdown_marks import art, hotkey, settings
from lockdown_marks.panel import ARMY, CLOTH

FESTIVE = settings.FESTIVE[2:]              # these three are for both seasons: they are in the tab of the one that is on
PLACES = {'place': ('x', 'y'), 'garage_place': ('garage_place',)}       # a line of the list -> its settings
# the menu's tabs, and what the player can change in each
TABS = (('tank', ('mascot', 'mascot_auto', 'colour', 'gun', 'reactions', 'sunglasses')),
        ('digits', ('digits', 'big', 'small', 'show_change', 'show_damage', 'show_needed')),
        ('marks', ('flag',) + settings.MARKS + ('pattern',)),
        ('panel', ('enabled', 'only_random_battles', 'key', 'place', 'size', 'background', 'locked', 'guide')),
        ('christmas', ('theme',)), ('new_year', ('party',)),
        ('garage', ('garage',) + settings.GARAGE_MARKS + ('garage_size', 'garage_background', 'garage_mascot', 'garage_locked', 'garage_place', 'icon')))
NAMES = {'mascot': 'mascots', 'digits': 'styles', 'pattern': 'patterns', 'show_needed': 'needed', 'theme': 'themes', 'party': 'parties', 'icon': 'icons'}       # setting -> the menu's texts for all it can be
MOST, LONG = 10, 300                        # errors in the list, and letters of one. Their whole text is only in game.log
SPACE = 2000                                # letters the message has for the settings (source/feedback-mail)
WHERE = re.compile(r'File "(?:.*[\\/])?([^"\\/]+)", line (\d+), in (.+)')


def plain(text):
    """As unicode. Everything of the game is UTF-8, but Windows writes its own errors in the encoding of its language."""
    if not isinstance(text, str):
        return text
    for encoding in ('utf-8', 'mbcs'):
        try:
            return text.decode(encoding)
        except (UnicodeDecodeError, LookupError):
            pass
    return text.decode('utf-8', 'replace')


def paint(key, value, t):
    """What a colour is called."""
    if settings.own(value):
        return settings.own(value).upper()
    if value in settings.CLOTHS:
        return t['flags'][value[len(CLOTH):]]
    if key in settings.MARKS:
        return t['paints'][art.MARK_COLOURS.index(value)]
    if value in settings.PATTERNS:
        return t['nations'][settings.PATTERNS.index(value)]
    return t['guns'][settings.GUNS.index(value)]


def look(key, value):
    """The colour or the flag to show beside its name: '#rrggbb', 'flag_ro' or ''."""
    if key == 'flag':
        return CLOTH + value if CLOTH + value in settings.CLOTHS else ''
    if key not in settings.MARKS + settings.GARAGE_MARKS + settings.PAINTED or value == settings.GUNS[0]:
        return ''
    if settings.own(value) or value in settings.CLOTHS:
        return value
    if key in settings.MARKS:
        return art.MARK_PAINTS[art.MARK_COLOURS.index(value)][0]
    return ARMY.get(value) or art.GUN_PAINTS[art.GUNS.index(value)][0]


def say(key, config, t):
    """What a line of the list says about this setting."""
    if key == 'place':
        return 'x %d, y %d' % (config['x'], config['y'])
    value = config[key]
    if key == 'garage_place':
        return 'x %g%%, y %g%%' % (value[0] / 100.0, value[1] / 100.0) if value else ''
    if key == 'key':
        return hotkey.name(value) or t['key_none']
    if key == 'flag':
        return t['flags'][value] if value else t['own_colours']
    if key in NAMES:
        return t[NAMES[key]][settings.CHOICES[key].index(value)]
    if isinstance(value, bool):
        return t['switch'][0 if value else 1]
    if isinstance(value, str):
        return paint(key, value, t)
    return '{:,}'.format(value) + ('' if key == 'sunglasses' else '%')


def name(key, t):
    """What the menu calls a setting."""
    if key == 'flag':
        return t['card_flags']
    if key in PLACES:
        return t['place']
    if key == 'garage_mark4':
        return '100%'
    words = t[settings.SAME.get(key, key)][0]
    return '%s / %s' % (t['card_colours'], words) if key in settings.PAINTED else words


def changed(config, t, season):
    """Every setting that is not the normal one: [(its tab, its name, the normal value, the player's, and the colour or flag of both)]. t: the texts."""
    out, normal = [], settings.DEFAULTS
    for tab, keys in TABS:
        for key in keys + (FESTIVE if tab == (season or 'christmas') else ()):
            if any(config[k] != normal[k] for k in PLACES.get(key, (key,))) and not (key in settings.MARKS and config['flag']):       # a flag says it for all three marks
                out.append((tab, name(key, t), say(key, normal, t), say(key, config, t)) + (('', '') if key in PLACES else (look(key, normal[key]), look(key, config[key]))))
    return out


def settings_text(rows, t):
    """The same lines for the message. When it has no room for all of that, the normal values stay out."""
    line = lambda tab, words, before, now: '%s / %s: %s' % (t['tab_' + tab], words, before + ' → ' + now if before else now)
    whole = '\n'.join(line(*row[:4]) for row in rows)
    return whole if len(plain(whole)) <= SPACE else '\n'.join(line(tab, words, '', now) for tab, words, _, now, _, _ in rows)


def errors(texts):
    """The last ones, the newest first: [(its number, what happened, where in the mod)]."""
    out = []
    for number, text in reversed(list(enumerate(texts, 1))[-MOST:]):
        text = plain(text).strip()
        what, where = text.split('\n')[-1].strip(), WHERE.findall(text)
        out.append((number, what if len(what) <= LONG else what[:LONG - 3] + '...', '%s:%s, %s' % where[-1] if where else ''))
    return out


def errors_text(rows):
    return u'\n'.join('%d. %s%s' % (number, what, ' (%s)' % where if where else '') for number, what, where in rows)
