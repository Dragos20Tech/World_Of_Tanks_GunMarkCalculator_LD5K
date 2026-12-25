# -*- coding: utf-8 -*-
"""The marks of excellence maths. Nothing from the game in here, so it can be tested on its own."""
import math

MARKS = (65.0, 85.0, 95.0)
STEPS = (20, 40, 55, 65, 75, 85, 95, 100)   # the percentages Wargaming publishes damage for
# The usual shape of those numbers, as a share of the 65% one: the middle value over 804 tanks on
# the EU server, December 2026. Scaled to your own percentage and average, it gives each mark's damage.
SHAPE = (0.256, 0.593, 0.829, 1.0, 1.197, 1.441, 1.794, 2.079)
K = 2.0 / 101                               # how much one battle weighs in the average (about 100 battles)
FIVE_K = 5000
REACH = 2.5                                 # a mark is within reach up to this many times the average damage


def counted(damage, spot=0, track=0, stun=0, assist=0):
    """Damage that counts for the marks: your own plus the best one of spotting, tracking and stun."""
    best = max(spot, track)
    if not best:                            # the game has not split spotting and tracking yet
        best = assist
    return int(max(0, damage + max(best, stun)))


def curve(table):
    """[(damage, percent), ...] rising from 0, or [] when the table is no use."""
    out = [(0.0, 0.0)]
    for p in sorted(table or {}):
        if table[p] > out[-1][0]:
            out.append((float(table[p]), float(p)))
    return out if len(out) > 1 else []


def percent_at(damage, line):
    for (d0, p0), (d1, p1) in zip(line, line[1:]):
        if damage <= d1:
            return p0 + (p1 - p0) * (max(0.0, damage) - d0) / (d1 - d0)
    return line[-1][1]


def estimate(percent, average):
    """{percent: damage} worked out from your own percentage and average on this tank."""
    if average <= 0 or percent < 0.5:
        return {}
    shape = curve(dict((p, s) for p, s in zip(STEPS, SHAPE)))
    for (s0, p0), (s1, p1) in zip(shape, shape[1:]):
        if percent <= p1:
            unit = s0 + (s1 - s0) * (percent - p0) / (p1 - p0)
            break
    return dict((p, average / unit * s) for p, s in zip(STEPS, SHAPE))     # not rounded: the damage a mark needs must really give it


def after(average, damage):
    return average + K * (damage - average)


def needed(average, target):
    """Damage in this one battle that lifts the average to the target."""
    return int(math.ceil(max(0.0, average + (target - average) / K)))


def marks_of(percent):
    return sum(1 for m in MARKS if percent + 1e-9 >= m)


def build(percent, average, damage, earned=0, table=None):
    """Everything the panel shows.

    percent, average, earned: what the garage says about this tank (percent None: not seen in the garage yet).
    A mark stays on the gun for good, so earned can be more than the percentage alone would give.
    table: {percent: damage}, only for checking the estimate against real numbers."""
    line = curve(table) or curve(estimate(percent or 0.0, average))
    marks = max(earned, marks_of(percent or 0.0))
    out = {'damage': damage, 'average': int(average), 'ready': bool(line), 'percent': percent,
           'delta': 0.0, 'marks': marks, 'now': marks, 'next': None, 'need': None}
    if not line:
        return out
    # move the official percentage by the change on the curve, so the curve's own error cancels out
    delta = percent_at(after(average, damage), line) - percent_at(average, line)
    now = min(100.0, max(0.0, percent + delta))
    out.update(percent=now, delta=now - percent, now=max(marks, marks_of(now)))
    target = [d for d, p in line if marks < len(MARKS) and p == MARKS[marks]]
    if target:
        out['next'] = marks + 1
        out['need'] = needed(average, target[0])
    return out


def commas(n):
    return '{:,}'.format(int(n))


def near(m):
    """One good battle can bring the next mark."""
    return m['need'] is not None and m['need'] <= REACH * max(m['average'], 1)


def words(m, change=True, damage=True, needed='reach', reactions=True, sunglasses=FIVE_K):
    """The panel's texts, and which face the tank makes. An empty text is not shown.

    change, damage: show how much this battle changed the percentage; show your damage and average.
    needed: when to show the damage that is missing for the next mark: 'reach' or 'never'.
    reactions: the tank makes faces. sunglasses: the damage it puts them on at."""
    out = everything(m, needed, sunglasses)
    if not change:
        out['delta'] = ''
    if not damage:
        out['damage'] = out['average'] = ''
    if not reactions:
        out['face'] = 'calm'
    return out


def everything(m, needed, sunglasses):
    if not m['ready']:
        return {'percent': '--' if m['percent'] is None else '%.2f%%' % m['percent'], 'delta': '', 'tone': 'grey', 'damage': commas(m['damage']), 'dtone': 'white',
                'average': commas(m['average']) if m['average'] else '', 'need': '', 'face': 'calm', 'big': 'white', 'new': False}
    # cut, not rounded: 84.999 must never read as 85.00, because the mark is not there yet
    cut = lambda v: math.floor(abs(v) * 100 + 1e-6) / 100.0
    d = cut(m['delta']) if m['delta'] >= 0 else -cut(m['delta'])
    new = m['now'] > m['marks']
    up = m['damage'] >= m['average']
    return {'percent': '%.2f%%' % cut(m['percent']), 'delta': '%+.2f' % d if d else '0.00',
            'tone': 'green' if d > 0 else 'red' if d < 0 else 'grey',
            'damage': commas(m['damage']), 'dtone': 'gold' if new else 'green' if up else 'white', 'average': commas(m['average']),
            'need': commas(m['need']) if needed == 'reach' and near(m) and not new else '', 'big': 'gold' if new else 'white', 'new': new,
            'face': 'star' if new else 'five' if m['damage'] >= sunglasses else 'grin' if up else 'calm'}
