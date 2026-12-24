# -*- coding: utf-8 -*-
"""What a player writes to LocKDowN5K_ in the menu's Feedback tab, on its way to him.

This is the only thing in the mod that goes online, and only when the player presses Send. (The postcard's Twitch icon opens his channel, but in the
player's own browser.) The message goes to FormSubmit (formsubmit.co), which
passes it on to his mailbox. CODE stands for his address there, so the address itself is not in the mod."""
from __future__ import absolute_import
import collections
import json
import re

import BigWorld
from lockdown_marks import core, settings

CODE = ''           # from FormSubmit's own mail, after the address was confirmed. Without it nothing can be sent, and the tab says so.
URL = 'https://formsubmit.co/ajax/'
HOME = 'https://www.twitch.tv/lockdown5k_'          # his channel. FormSubmit wants to know which page a message comes from, too
HEADERS = {'Content-Type': 'application/json', 'Accept': 'application/json', 'Origin': 'https://www.twitch.tv', 'Referer': HOME}
KINDS = ('Problem in the garage', 'Problem in battle', 'Idea', 'Message')
LIMITS = {'text': 1000, 'contact': 100}
PATIENCE, GIVE_UP = 30.0, 45        # seconds: what the game gives the connection, and when nothing at all came back
PAUSE = 60                          # seconds between two messages
OPENED = 5                          # seconds in which the tab says that the browser has the channel, and in which it is not opened again
ERRORS, LONG = 3, 1500              # so many of the mod's last errors, and so many letters of each
ADDRESS = re.compile(r'[^@\s]+@[^@\s]+\.[^@\s]+$')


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


class Post(object):

    def __init__(self, marks):
        self.marks = marks          # the mod
        self.draft = {'kind': 0, 'text': u'', 'contact': u'', 'details': True}      # kept while the game runs, so nobody loses a text by closing the menu
        self.step = ''              # then 'sending', and 'sent' or 'failed'
        self.number = 0             # of the message on its way: an answer to an older one means nothing
        self.free = 0               # when the next one may go
        self.channel = ''           # 'open' for a moment after a click on the Twitch icon, or 'failed'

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

    def details(self, tank, screen):
        """What helps to find a problem: [(its number in the texts, its name in the message, what it is)]. The tab shows all of it, and nothing else is added."""
        config, errors = self.marks.config, self.marks.errors
        changed = ', '.join('%s %s' % (k, json.dumps(v)) for k, v in sorted(config.items()) if v != settings.DEFAULTS[k])
        about = '%s, %.2f%%, %s, %d/3' % (tank[0], tank[2], core.commas(tank[3]), tank[4]) if tank else '-'
        return [(0, 'Panel', self.marks.version), (1, 'Game', self.marks.guard(version) or '-'), (2, 'Language', self.marks.language or '-'),
                (3, 'Screen', '%d x %d, %g' % (round(screen[0] * screen[2]), round(screen[1] * screen[2]), screen[2])), (4, 'Tank', about), (5, 'Settings', changed or '-'),
                (6, 'Errors', u'%d: %s' % (len(errors), plain(errors[-1]).strip().split('\n')[-1][:120]) if errors else '-')]

    def letter(self, details):
        """The message as FormSubmit takes it: names that start with _ are for FormSubmit, everything else becomes a row of the mail."""
        d = self.draft
        contact = d['contact'].strip()
        out = collections.OrderedDict((('_subject', u'Marks panel: ' + KINDS[d['kind']]), ('_template', 'table'), ('_captcha', 'false'), ('About', KINDS[d['kind']]),
                                       ('Message', d['text'].strip())))
        if contact:
            out['email' if ADDRESS.match(contact) else 'From'] = contact        # with 'email' he can simply answer the mail
        if d['details']:
            out.update((name, plain(value)) for _, name, value in details)
            if self.marks.errors:
                out['Errors'] = u'\n\n'.join(plain(e)[-LONG:] for e in self.marks.errors[-ERRORS:])
        return out

    def send(self, details, told):
        """told(): something changed."""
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
            BigWorld.fetchURL(URL + CODE, answered, HEADERS, PATIENCE, 'POST', json.dumps(self.letter(details)))
        except Exception:
            self.marks.guard(self.fail)
            answered()

    @staticmethod
    def fail():
        raise

    def arrived(self, response):
        """True when FormSubmit says that it has the message."""
        code, body = getattr(response, 'responseCode', 0), getattr(response, 'body', '') or ''
        try:
            good = 200 <= code < 300 and str(json.loads(body)['success']).lower() == 'true'
        except (ValueError, KeyError, TypeError):
            good = False
        if not good:
            self.marks.once('the message was not sent: %s %s' % (code, plain(body)[:200].encode('ascii', 'replace')))
        return good

    def visit(self, told):
        """His Twitch channel, in the player's own browser. The page can only ask for it: the address is always this one."""
        if self.channel == 'open':      # the second half of a double click
            return
        try:
            BigWorld.wg_openWebBrowser(HOME)        # the game's own links open like this as well
        except Exception:
            self.channel = 'failed'     # the tab shows the address then
            self.marks.guard(self.fail)
            return

        def over():
            self.channel = ''
            told()
        self.channel = 'open'
        BigWorld.callback(OPENED, over)

    def copy(self):
        """The text goes to the clipboard, so the player can send it another way."""
        from gui.shared.utils import copyToClipboard
        copyToClipboard(self.draft['text'].strip().encode('utf-8'))


def version():
    from helpers import getShortClientVersion
    return getShortClientVersion().replace('v.', '').strip()
