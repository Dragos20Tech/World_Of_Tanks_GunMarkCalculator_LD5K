# -*- coding: utf-8 -*-
"""Every text of the panel: one file for each language that World of Tanks has, called what the game calls the language.

A file holds WORDS. In it are the same names as in en.py, and lists have as many texts as there. Whatever a file does not have, or has in another shape, is English, and so
is everything in a language without a file. 'hint' is the picture that shows the keys in battle, which has words in it too; 'order' is the rest of Europe from A to Z."""
from lockdown_marks.words.en import WORDS as ENGLISH

LANGUAGES = ('en', 'ro', 'bg', 'cs', 'da', 'de', 'el', 'es', 'es_ar', 'fi', 'fr', 'hr', 'hu', 'it', 'ja', 'ko', 'lt', 'lv', 'nl', 'no', 'pl', 'pt', 'pt_br', 'ru', 'sr', 'sv', 'th',
             'tr', 'uk', 'vi', 'zh_sg', 'zh_tw')
# other names for some of them, in case the game ever uses one
ALSO = {'cz': 'cs', 'dk': 'da', 'gr': 'el', 'jp': 'ja', 'kr': 'ko', 'nb': 'no', 'nn': 'no', 'se': 'sv', 'ua': 'uk', 'vn': 'vi', 'br': 'pt_br', 'tw': 'zh_tw', 'cn': 'zh_sg', 'zh': 'zh_sg',
        'zh_hk': 'zh_tw', 'zh_mo': 'zh_tw', 'zh_hant': 'zh_tw'}
# the country whose flag stands for a language, where it is not called the same
FLAGS = {'en': 'gb', 'cs': 'cz', 'da': 'dk', 'el': 'gr', 'es_ar': 'ar', 'ja': 'jp', 'ko': 'kr', 'pt_br': 'br', 'sr': 'rs', 'sv': 'se', 'uk': 'ua', 'vi': 'vn', 'zh_sg': 'sg', 'zh_tw': 'tw'}


def plain(language):
    return language.strip().lower().replace('-', '_') if isinstance(language, basestring) else ''


def pick(language):
    """The file for what the game calls its language: 'de', 'pt_br'. A variety without a file of its own gets the main one, and everything else English."""
    name = plain(language)
    for part in (name, '_'.join(name.split('_')[:2]), name.split('_')[0]):
        part = ALSO.get(part, part)
        if part in LANGUAGES:
            return str(part)
    return 'en'


def flag(language):
    """The country whose flag goes with what the game calls its language, or '' for one that is not in the list."""
    name = plain(language)
    return str(FLAGS.get(name, name)) if name in LANGUAGES else ''


def texts(language):
    """The file's name, and all its texts."""
    name = pick(language)
    if name == 'en':
        return name, ENGLISH
    return name, whole(__import__('lockdown_marks.words.' + name, globals(), locals(), ['WORDS']).WORDS, ENGLISH)


def whole(words, english):
    """words in the shape of english, which fills every gap."""
    if isinstance(english, dict):
        return dict((key, whole(words.get(key) if isinstance(words, dict) else None, part)) for key, part in english.iteritems())
    if isinstance(english, tuple):
        return words if isinstance(words, tuple) and len(words) == len(english) and all(alike(a, b) for a, b in zip(words, english)) else english
    return words if alike(words, english) else english


def alike(text, english):
    """A text that is there where the English one is, and has places for the same numbers and names."""
    return isinstance(text, str) and bool(text) == bool(english) and all(text.count(mark) == english.count(mark) for mark in ('%s', '%.2f'))
