# -*- coding: utf-8 -*-
"""Reads your own numbers from the game: the tank's record in the garage, and this battle's damage.

Where to find these numbers in the client was learned from two open-source calculators:
MoE Calculator by 14th_ua (github.com/drizzer14/moe-calculator) and MoE Battle by Wonder849."""
from __future__ import absolute_import      # so that "game" is the game's own file and not this one
import BigWorld
from helpers import dependency


CLASSES = {'lightTank': 'light', 'mediumTank': 'medium', 'heavyTank': 'heavy', 'AT-SPG': 'td', 'SPG': 'spg'}     # the game's names for them, and the mascots'


def in_battle():
    return getattr(BigWorld.player(), 'arena', None) is not None


def garage():
    """(tank, percent, average, marks) of the tank selected in the garage, or None."""
    from CurrentVehicle import g_currentVehicle
    from dossiers2.ui.achievements import ACHIEVEMENT_BLOCK, MARK_ON_GUN
    from skeletons.gui.shared import IItemsCache
    if not g_currentVehicle.isPresent():
        return None
    items = dependency.instance(IItemsCache).items
    if not items.dossiers.isSynced():           # before that the game answers with zeros
        return None
    tank = g_currentVehicle.item.intCD
    dossier = items.getVehicleDossier(tank)
    if dossier is None:
        return None

    def record(name):
        try:
            return dossier.getRecordValue(ACHIEVEMENT_BLOCK.TOTAL, name) or 0
        except KeyError:                        # never played
            return 0
    return tank, record('damageRating') / 100.0, int(record('movingAvgDamage')), int(record(MARK_ON_GUN))


def tank():
    """(name, level, percent, average, marks) of the tank selected in the garage, or None."""
    from CurrentVehicle import g_currentVehicle
    found = garage()
    if not found:
        return None
    name = g_currentVehicle.item.shortUserName
    return (name.encode('utf-8') if isinstance(name, unicode) else name, g_currentVehicle.item.level) + found[1:]


def kind():
    """The class of the tank you are playing, or of the one selected in the garage, as in CLASSES; None when there is no tank."""
    if in_battle():
        player = BigWorld.player()
        vehicle = (player.arena.vehicles.get(player.playerVehicleID) or {}).get('vehicleType')
        return next((CLASSES[tag] for tag in vehicle.type.tags if tag in CLASSES), None) if vehicle else None
    from CurrentVehicle import g_currentVehicle
    return CLASSES.get(g_currentVehicle.item.type) if g_currentVehicle.isPresent() else None


def own_tank(only_random):
    """The tank you are playing, or None in a battle where marks do not count."""
    from constants import ARENA_GUI_TYPE
    player = BigWorld.player()
    if only_random and player.arena.guiType not in (ARENA_GUI_TYPE.RANDOM, ARENA_GUI_TYPE.EPIC_RANDOM):
        return None
    vehicle = (player.arena.vehicles.get(player.playerVehicleID) or {}).get('vehicleType')
    if not vehicle or vehicle.type.level < 5:   # marks start at tier 5
        return None
    return vehicle.type.compactDescr


class Assists(object):
    """Spotting and tracking damage, kept apart: only the bigger one counts for the marks.

    The game's log holds just its last 100 lines, so new lines are added up as they come. When the server sends
    its own totals (after a reconnect, for example), those are the new starting point."""

    def __init__(self):
        self.source = self.summary = self.last = None
        self.spot = self.track = 0

    def read(self, source, summary, kind):
        from BattleFeedbackCommon import BATTLE_EVENT_TYPE
        lines = source.getLoogedEfficiency(kind)            # oldest first; the game spells it like this
        if source is not self.source:                       # another battle
            self.__init__()
            self.source = source
        if summary is not None and summary is not self.summary:
            self.summary = summary
            inside = lambda name: int(getattr(summary, '_BattleSummaryFeedbackEvent__' + name, 0) or 0)
            self.spot, self.track = inside('radioAssistDamage'), inside('trackAssistDamage')
        else:
            for line in reversed(lines):
                if line is self.last:
                    break
                if line.getBattleEventType() == BATTLE_EVENT_TYPE.TRACK_ASSIST:
                    self.track += line.getDamage()
                elif line.getBattleEventType() == BATTLE_EVENT_TYPE.RADIO_ASSIST:
                    self.spot += line.getDamage()
        if lines:
            self.last = lines[-1]
        return self.spot, self.track


assists = Assists()


def battle():
    """{damage, spot, track, stun, assist} so far in this battle."""
    from gui.battle_control.battle_constants import FEEDBACK_EVENT_ID, PERSONAL_EFFICIENCY_TYPE as KIND
    from skeletons.gui.battle_session import IBattleSessionProvider
    shared = dependency.instance(IBattleSessionProvider).shared
    totals = shared.personalEfficiencyCtrl if shared else None
    if totals is None:
        return dict(damage=0)
    total = lambda kind: int(totals.getTotalEfficiency(kind) or 0)
    summary = shared.feedback.getCachedEvent(FEEDBACK_EVENT_ID.DAMAGE_LOG_SUMMARY) if shared.feedback else None
    spot, track = assists.read(totals, summary, KIND.ASSIST_DAMAGE)
    return dict(damage=total(KIND.DAMAGE), spot=spot, track=track, stun=total(KIND.STUN), assist=total(KIND.ASSIST_DAMAGE))


def on_key(handler):
    """handler(event) after every key that goes down or up."""
    from gui import InputHandler
    InputHandler.g_instance.onKeyDown += handler
    InputHandler.g_instance.onKeyUp += handler


def on_mouse(handler):
    """handler(event) for every movement of the mouse and its wheel, before the game gets it. True keeps it from the game."""
    import game as client                       # the game's own, not this file
    before = client.handleMouseEvent
    client.handleMouseEvent = lambda event: handler(event) or before(event)


def cursor():
    """Where the mouse pointer is, in the units the panel is placed in, or None while the game does not show it."""
    import GUI
    pointer = GUI.mcursor()
    if not pointer.active or not pointer.visible:
        return None
    (x, y), (width, height, _) = pointer.position, screen()      # -1 to 1, and up is more
    return (x + 1) / 2.0 * width, (1 - y) / 2.0 * height


def typing():
    """The player is writing in the battle chat."""
    from messenger import MessengerEntry
    return bool(MessengerEntry.g_instance.gui.isFocused())


def screen():
    """(width, height, interface scale) in the units the panel is placed in."""
    import GUI
    from gui.shared.personality import ServicesLocator
    scale = float(ServicesLocator.settingsCore.interfaceScale.get() or 1.0)
    width, height = GUI.screenResolution()[:2]
    return width / scale, height / scale, scale


def notify(text):
    from gui import SystemMessages
    SystemMessages.pushMessage(text, type=SystemMessages.SM_TYPE.Information)
