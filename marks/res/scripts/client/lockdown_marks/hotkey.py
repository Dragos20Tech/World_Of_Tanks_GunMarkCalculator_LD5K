# -*- coding: utf-8 -*-
"""The key that hides the panel: which keys are down, what a combination is called, and catching a new one.

A combination is a flat list of the game's key numbers, the way Mod configurator keeps it: -1 is either Alt key,
-2 either Ctrl key and -3 either Shift key."""
from __future__ import absolute_import
import BigWorld
import Keys

HELD = ((-2, 'Ctrl', ('KEY_LCONTROL', 'KEY_RCONTROL')), (-1, 'Alt', ('KEY_LALT', 'KEY_RALT')), (-3, 'Shift', ('KEY_LSHIFT', 'KEY_RSHIFT')))
# The menu itself needs these.
NOT_USABLE = ('KEY_NONE', 'KEY_ESCAPE', 'KEY_RETURN', 'KEY_LEFTMOUSE', 'KEY_RIGHTMOUSE', 'KEY_MIDDLEMOUSE', 'KEY_MOUSE0', 'KEY_MOUSE1', 'KEY_MOUSE2')

ALONE = [-2]        # Ctrl shows the mouse pointer in battle, to drag the panel: with this key it would hide each time


def numbers(names):
    return [getattr(Keys, n) for n in names if hasattr(Keys, n)]


def tidy(keys):
    """The left and the right Ctrl key are the same one here."""
    same = dict((k, special) for special, _, names in HELD for k in numbers(names))
    return sorted(set(same.get(k, k) for k in keys))


def down(keys):
    """Every key of the combination is held down now."""
    either = dict((special, numbers(names)) for special, _, names in HELD)
    return bool(keys) and all(any(BigWorld.isKeyDown(k) for k in either.get(key, (key,))) for key in tidy(keys))


def dragging():
    return any(BigWorld.isKeyDown(k) for k in numbers(('KEY_LEFTMOUSE',)))


def resizing():
    """Ctrl is held, and the player is not dragging anything."""
    return down([-2]) and not dragging()


def usable(key):
    return key not in numbers(NOT_USABLE)


def catch(key):
    """The combination of a key that has just gone down and the Ctrl, Alt and Shift keys held with it."""
    return tidy([key] + [special for special, _, names in HELD if any(BigWorld.isKeyDown(k) for k in numbers(names))])


def name(keys):
    """What the menu calls it, for example Ctrl + J."""
    keys = tidy(keys)
    out = [word for special, word, _ in HELD if special in keys]
    for key in keys:
        if key >= 0:
            found = sorted(n[4:] for n in dir(Keys) if n.startswith('KEY_') and getattr(Keys, n) == key)
            word = found[0].replace('_', ' ') if found else str(key)
            out.append(word if len(word) < 4 else word.capitalize())
    return ' + '.join(out)
