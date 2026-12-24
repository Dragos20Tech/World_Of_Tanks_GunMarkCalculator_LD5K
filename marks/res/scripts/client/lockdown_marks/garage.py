# -*- coding: utf-8 -*-
"""The card's place in the garage: it is a part of the garage's own page, so it opens, closes and hides together with it.

Two things of the game carry it. Mods can add parts to the garage page since client 2.4.1 (registerDynamicRandomHangarPresenters), and openwg_gameface
(gitlab.com/openwg/wot.gameface, in every big modpack) loads garage.js into it. Without one of them there is no card, and everything else works.

When it shows was learned from MoE Calculator by 14th_ua (github.com/drizzer14/moe-calculator): only in the plain garage, from tier 5, and not while the player
fits the tank out."""
from __future__ import absolute_import
import json

import BigWorld
from frameworks.wulf import ViewModel
from gui.impl.pub.view_component import ViewComponent
from helpers import dependency
import openwg_gameface

NAME = 'lockdown_marks'                                     # garage.js looks for this name
FILES = 'coui://gui/gameface/mods/lockdown_marks/'
PLACE = 'hangar/{root}'                                     # how the game calls the plain garage


class Model(ViewModel):

    def __init__(self):
        super(Model, self).__init__(properties=2, commands=1)

    def _initialize(self):
        super(Model, self)._initialize()
        self._addStringProperty('state', '')
        self.onAction = self._addCommand('onAction')
        openwg_gameface.gf_mod_inject(self, NAME, styles=[FILES + 'garage.css'], modules=[FILES + 'garage.js'])

    def tell(self, state):
        self._setString(0, state)


class Part(ViewComponent):
    """The card, as a part of the garage page. The game makes a new one every time it opens that page."""

    def __init__(self, card):
        super(Part, self).__init__(model=Model)
        self.card, self.model = card, self.getViewModel()
        self.model.onAction += self.heard

    def heard(self, args=None):
        self.card.heard((args or {}).get('text'))

    def _finalize(self):
        self.card.guard(self.leave)
        super(Part, self)._finalize()

    def leave(self):
        self.model.onAction -= self.heard
        self.card.gone(self)


class Garage(object):

    def __init__(self, guard, scene, action):
        """scene(): what the page has to know, as a dictionary. action(order): the player did something on the card. guard as in the mod."""
        self.guard, self.scene, self.action = guard, scene, action
        self.part = None            # while the garage page is open
        self.told = None            # the last text it got
        self.due = False            # it gets a new one in the next moment
        self.events = []

    def join(self, number):
        """number: what the client calls our menu's page. No other part of the garage has it."""
        from gui.shared.system_factory import registerDynamicRandomHangarPresenters
        registerDynamicRandomHangarPresenters(number, self.make)

    def make(self):
        """The garage page opens. An error here would leave the player without a garage, so the worst that can happen is a garage without the card."""
        part = self.guard(Part, self)
        if part is not None:
            self.part, self.told = part, None
            self.guard(self.listen)
            self.guard(self.tell)
        return part

    def gone(self, part):
        if part is self.part:
            self.part = None
            self.guard(self.deaf)

    def listen(self):
        """Everything that changes what the card shows. What none of these tells, the mod's own look at the garage finds within a second."""
        from CurrentVehicle import g_currentVehicle
        self.deaf()
        self.events = [g_currentVehicle.onChanged]
        for find in (lambda: loadout().onInteractorUpdated, lambda: lobby().onVisibleRouteChanged):
            event = self.guard(find)
            if event is not None:
                self.events.append(event)
        for event in self.events:
            event += self.soon

    def deaf(self):
        events, self.events = self.events, []
        for event in events:
            event -= self.soon

    def soon(self, *args, **kwargs):
        """Once for everything that happens at the same time."""
        if not self.due:
            self.due = True
            BigWorld.callback(0, lambda: self.guard(self.now))

    def now(self):
        self.due = False
        self.tell()

    def tell(self):
        if self.part is None:
            return
        state = json.dumps(self.scene())
        if state != self.told:
            self.told = state
            self.part.model.tell(state)

    def heard(self, text):
        self.guard(lambda: self.action(json.loads(text)))


def loadout():
    from skeletons.gui.game_control import ILoadoutController
    return dependency.instance(ILoadoutController)


def lobby():
    from gui.Scaleform.lobby_entry import getLobbyStateMachine
    return getLobbyStateMachine()


def plain():
    """The player looks at the garage itself: not at the tech tree or the depot, and not at shells or equipment for the tank."""
    machine = lobby()
    state = machine.visibleState if machine is not None else None
    return state is not None and state.getStateID().endswith(PLACE) and loadout().interactor is None


def rows():
    """How many rows of tanks there are at the bottom of the garage."""
    from account_helpers.settings_core.settings_constants import GAME
    from skeletons.account_helpers.settings_core import ISettingsCore
    return 2 if dependency.instance(ISettingsCore).getSetting(GAME.CAROUSEL_TYPE) else 1
