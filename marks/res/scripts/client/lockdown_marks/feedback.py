# -*- coding: utf-8 -*-
"""What a player writes to LocKDowN5K_ in the menu's Feedback tab, on its way to him.

This is the only thing in the mod that goes online, and only when the player presses Send. (The postcard's icons open his channel and this
project on GitHub, but in the player's own browser.) The message goes to a small script in his Google account, which puts it into his mailbox (source/feedback-mail in the project).
CODE is the script's public name, so his address is not in the mod."""
from __future__ import absolute_import
import collections
import json

import BigWorld
from lockdown_marks import core, report, words
from lockdown_marks.report import plain
from lockdown_marks.panel import CLOTH
from lockdown_marks.words import ENGLISH

# The name of the web app that Google made from the script. Without it nothing can be sent, and the tab says so.
CODE = 'AKfycbzdVgISXzXEUiWJZx1HZKkMNBCx-7TitFnKVsYgOGxfLbdR7bz3H28hHJhzYMAB-ypg'
URL = 'https://script.google.com/macros/s/%s/exec'
# what the postcard's icons open, and how the tab writes it
PLACES = {'twitch': ('https://www.twitch.tv/lockdown5k_', 'twitch.tv/lockdown5k_'),
          'github': ('https://github.com/Dragos20Tech/World_Of_Tanks_GunMarkCalculator_LD5K', 'github.com/Dragos20Tech')}
HEADERS = {'Content-Type': 'application/json', 'Accept': 'application/json'}
KINDS = ('Problem in the garage', 'Problem in battle', 'Idea', 'Message')
LIMITS = {'text': 1000, 'contact': 100}
PATIENCE, GIVE_UP = 90.0, 100       # seconds: what the game gives the connection, and when nothing at all came back. Google wakes the script up first, which takes a while
PAUSE = 60                          # seconds between two messages
OPENED = 5                          # seconds in which the tab says that the browser has the page, and in which it is not opened again


class Post(object):

    def __init__(self, marks):
        self.marks = marks          # the mod
        self.draft = {'kind': 0, 'text': u'', 'contact': u'', 'details': True}      # kept while the game runs, so nobody loses a text by closing the menu
        self.step = ''              # then 'sending', and 'sent' or 'failed'
        self.number = 0             # of the message on its way: an answer to an older one means nothing
        self.free = 0               # when the next one may go
        self.places = dict.fromkeys(PLACES, '')     # 'open' for a moment after a click on its icon, or 'failed'

    def write(self, key, value):
        """The player changed something in the tab."""
        if key in LIMITS:
            self.draft[key] = plain(value)[:LIMITS[key]]
            if key == 'text' and value and self.step in ('sent', 'failed'):
                self.step = ''
        elif key == 'kind' and value in range(len(KINDS)):
            self.draft['kind'] = value
        elif key == 'details':
            self.draft['details'] = bool(value)

    def busy(self):
        return self.step == 'sending' or BigWorld.time() < self.free

    def details(self, tank, screen, config):
        """What helps to find a problem: [(its number in the texts, its name in the message, what it is)]. The tab shows all of it, the tank as in numbers() and the
        last two as lists(), and letter() adds nothing to it. config: the settings as the menu shows them now."""
        changed = report.settings_text(report.changed(config, ENGLISH, self.marks.season), ENGLISH)
        about = '%s: %s for marks, average damage %s, %d of 3 marks earned' % ((tank[0],) + self.numbers(tank)) if tank else '-'
        return [(0, 'Panel', self.marks.version), (1, 'Game', self.marks.guard(version) or '-'), (2, 'Language', self.marks.language or '-'),
                (3, 'Screen', '%d x %d, %g' % (round(screen[0] * screen[2]), round(screen[1] * screen[2]), screen[2])), (4, 'Tank', about), (5, 'Settings', changed or '-'),
                (6, 'Errors', report.errors_text(report.errors(self.marks.errors)) or '-')]

    @staticmethod
    def numbers(tank):
        """The selected tank's: (its percentage, its average damage, how many marks it has). In the tab each one says what it is."""
        return '%.2f%%' % tank[2], core.commas(tank[3]), tank[4]

    def flag(self):
        """The picture beside the language, or ''."""
        country = words.flag(self.marks.language)
        return CLOTH + country if country else ''

    def lists(self, config):
        """What the tab shows of the changed settings and the errors: the same lines as in details(), in the player's language."""
        return {'changed': report.changed(config, self.marks.texts, self.marks.season), 'errors': report.errors(self.marks.errors), 'wrong': len(self.marks.errors)}

    def letter(self, details):
        """The message as the script takes it. It writes the mail. details: what the tab shows, and exactly that is sent."""
        d = self.draft
        out = collections.OrderedDict((('About', KINDS[d['kind']]), ('Message', d['text'].strip())))
        if d['contact'].strip():
            out['From'] = d['contact'].strip()
        if d['details']:
            out.update((name, plain(value)) for _, name, value in details if value != '-')
        return out

    def send(self, details, told):
        """details: the ones the player sees. told(): something changed."""
        if not CODE or self.busy() or not self.draft['text'].strip():
            return
        self.step, self.number = 'sending', self.number + 1
        number, text = self.number, self.draft['text']

        def answered(response=None):
            if number != self.number or self.step != 'sending':
                return
            good = self.marks.guard(self.arrived, response)
            self.step = 'sent' if good else 'failed'
            if good:
                if self.draft['text'] == text:      # the player may have gone on writing
                    self.draft['text'] = u''
                self.free = BigWorld.time() + PAUSE
                BigWorld.callback(PAUSE + 0.1, told)
            if not self.marks.menu.is_open():       # the player reads it in the garage then
                self.marks.news.append('letter_' + self.step)
            told()
        BigWorld.callback(GIVE_UP, answered)
        try:
            BigWorld.fetchURL(URL % CODE, answered, HEADERS, PATIENCE, 'POST', json.dumps(self.letter(details)))
        except Exception:
            self.marks.guard(self.fail)
            answered()

    @staticmethod
    def fail():
        raise

    def arrived(self, response):
        """True when the script has the message. Google keeps the script's answer at a second address. If the game does not go there by itself, the way there
        (302) is what comes back, and if it goes there with the message once more, that is refused (405). Either happens only after the script has done its
        work: when something goes wrong in it, Google shows an error page instead."""
        code, body = getattr(response, 'responseCode', 0), getattr(response, 'body', '') or ''
        try:
            good = code == 405 or code == 302 and 'accounts.google' not in self.way(response) or 200 <= code < 300 and str(json.loads(body)['success']).lower() == 'true'
        except (ValueError, KeyError, TypeError):
            good = False
        if not good:
            self.marks.once('the message was not sent: %s %s' % (code, plain(body)[:200].encode('ascii', 'replace')))
        return good

    @staticmethod
    def way(response):
        """Where the answer sends us. To Google's sign-in, when the script is not open to everyone."""
        try:
            return repr(response.headers())
        except Exception:       # not every answer has them
            return ''

    def visit(self, place, told):
        """His Twitch channel or the project on GitHub, in the player's own browser. The page can only name one: the addresses are always these."""
        if self.places.get(place, 'open') == 'open':        # the second half of a double click
            return
        try:
            BigWorld.wg_openWebBrowser(PLACES[place][0])    # the game's own links open like this as well
        except Exception:
            self.places[place] = 'failed'       # the tab shows the address then
            self.marks.guard(self.fail)
            return

        def over():
            self.places[place] = ''
            told()
        self.places[place] = 'open'
        BigWorld.callback(OPENED, over)

    def copy(self):
        """The text goes to the clipboard, so the player can send it another way."""
        from gui.shared.utils import copyToClipboard
        copyToClipboard(self.draft['text'].strip().encode('utf-8'))


def version():
    from helpers import getShortClientVersion
    return getShortClientVersion().replace('v.', '').strip()
