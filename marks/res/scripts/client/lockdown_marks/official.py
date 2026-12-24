# -*- coding: utf-8 -*-
"""Wargaming's own numbers: the damage that 65, 85, 95 and 100% take on a tank today, from Wargaming.net Public API.

This needs an application ID, which LocKDowN5K_ gets for free at developers.wargaming.net and puts in ID. While ID is empty nothing here goes online,
and the card in the garage works the damage out from the player's own percentage and average (core.estimate).
With one, the client asks for the selected tank, once a day at most. All that is sent is the number of the tank: nothing about the player."""
import json
import time

ID = ''
HOSTS = {'EU': 'eu', 'NA': 'com', 'ASIA': 'asia'}       # the game's names for its servers, and Wargaming's for theirs
URL = 'https://api.worldoftanks.%s/wot/tanks/mastery/?application_id=%s&distribution=damage&percentile=65,85,95,100&tank_id=%d'
GOALS = (65, 85, 95, 100)
FRESH = 20 * 3600       # seconds until a tank's numbers are asked for again: Wargaming works them out once a day
AGAIN = 300             # and after an answer without numbers
KEPT = 14 * 86400       # older ones are no use, not even while there is no connection
TIMEOUT = 15.0


def read(body, tank):
    """{percent: damage} from an answer, {} when there are no numbers for this tank yet, None when it is no proper answer."""
    try:
        answer = json.loads(body)
        rows = answer['data']['distribution'] if answer['status'] == 'ok' else None
        if not isinstance(rows, dict):
            return None
        row = rows.get(str(tank)) or {}
        out = dict((goal, int(row[str(goal)])) for goal in GOALS if row.get(str(goal)))
    except (ValueError, KeyError, TypeError, AttributeError):
        return None
    numbers = [out.get(goal, 0) for goal in GOALS]
    return out if numbers[0] > 0 and numbers == sorted(numbers) else {}


class Official(object):

    def __init__(self, guard, ready):
        """guard(job, *args): an error in the job must not reach the game. ready() when new numbers are there."""
        self.guard, self.ready = guard, ready
        self.known = {}         # tank -> (when, {percent: damage})
        self.asked = {}         # tank -> not again before

    def numbers(self, tank):
        """What is known about the tank, or None. When that is nothing, or old, this asks for it."""
        if not ID:
            return None
        now = time.time()
        when, row = self.known.get(tank, (0, None))
        if now - when > FRESH and now >= self.asked.get(tank, 0):
            self.asked[tank] = now + AGAIN
            self.guard(self.ask, tank)
        return row if row and now - when < KEPT else None

    def ask(self, tank):
        import BigWorld
        from constants import CURRENT_REALM
        if CURRENT_REALM in HOSTS:
            BigWorld.fetchURL(URL % (HOSTS[CURRENT_REALM], ID, tank), lambda answer: self.guard(self.heard, tank, answer), {}, TIMEOUT, 'GET', '')

    def heard(self, tank, answer):
        row = read(answer.body, tank) if answer is not None and answer.responseCode == 200 else None
        if row is None:
            return
        self.known[tank] = (time.time(), row)
        self.ready()

    # with the other files of the mod, so that the next game knows them too

    def keep(self):
        now = time.time()
        return dict((tank, [int(when), dict(row)]) for tank, (when, row) in self.known.iteritems() if row and now - when < KEPT)

    def take(self, saved):
        for tank, line in saved.iteritems() if isinstance(saved, dict) else ():
            if tank.isdigit() and isinstance(line, list) and len(line) == 2 and isinstance(line[0], (int, float)) and isinstance(line[1], dict):
                row = read(json.dumps({'status': 'ok', 'data': {'distribution': {tank: line[1]}}}), int(tank))
                if row:
                    self.known[int(tank)] = (min(line[0], time.time()), row)
