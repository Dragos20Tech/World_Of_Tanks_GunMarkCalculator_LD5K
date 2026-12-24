# -*- coding: utf-8 -*-
"""The menu's window: one page of the game's own page engine (Gameface) over the whole garage.

The page is gui/gameface/mods/lockdown_marks/menu.html, and gui/gen_resources/lockdown_marks.json tells the client
about it when the game starts. Client 2.4.1 or newer; an older one simply does not know the page."""
from __future__ import absolute_import
from frameworks.wulf import ViewFlags, ViewModel, ViewSettings, WindowFlags, WindowLayer, WindowStatus
from gui.impl.pub import ViewImpl, WindowImpl
from helpers import dependency
from skeletons.gui.impl import IGuiLoader

NAME = 'mods.lockdown_marks.views.Menu'


def layout():
    """The number the client gave the page, or None when it does not know it."""
    from gui.impl.gen import R
    found = R
    for part in NAME.split('.'):
        found = getattr(found, part, None)
        if found is None:
            return None
    number = found()
    return number if isinstance(number, (int, long)) and number > 0 else None


def garage():
    """The window that the menu belongs to, once it is there."""
    main = dependency.instance(IGuiLoader).windowsManager.getMainWindow()
    if main is None or main.proxy is None or main.windowStatus != WindowStatus.LOADED:
        return None
    return main


class Model(ViewModel):
    """What the page and the mod tell each other: two texts for the page, and one command back."""

    def __init__(self, start, state):
        self.first = (start, state)
        super(Model, self).__init__(properties=2, commands=1)

    def _initialize(self):
        super(Model, self)._initialize()
        self._addStringProperty('start', self.first[0])
        self._addStringProperty('state', self.first[1])
        self.onAction = self._addCommand('onAction')

    def tell(self, state):
        self._setString(1, state)


class Window(WindowImpl):

    def __init__(self, page, parent):
        super(Window, self).__init__(WindowFlags.WINDOW | WindowFlags.WINDOW_FULLSCREEN, content=page, layer=WindowLayer.TOP_WINDOW,
                                     parent=parent, name='lockdownMarksMenu')

    def _onReady(self):
        self.show(True)


class Page(object):

    def __init__(self, number, parent, start, state, action):
        """action(text) after everything the player does on the page."""
        self.action = action
        self.model = Model(start, state)
        self.model.onAction += self.heard
        self.window = Window(ViewImpl(ViewSettings(layoutID=number, flags=ViewFlags.VIEW, model=self.model)), parent)
        self.window.load()

    def heard(self, args=None):
        self.action((args or {}).get('text'))

    def tell(self, state):
        if self.open():
            self.model.tell(state)

    def open(self):
        """False when the game has taken the window away, for example because a battle starts."""
        return self.window.proxy is not None and self.window.windowStatus not in (WindowStatus.DESTROYING, WindowStatus.DESTROYED)

    def close(self):
        if self.open():
            self.model.onAction -= self.heard
            self.window.destroy()
