# LocKDowN5K_ marks of excellence panel

**A gun mark calculator for World of Tanks (PC).** While you play, it shows what your marks of excellence percentage would be if the battle ended now, and how much damage you still need for the next mark.

![Four of the mascots in battle: the pirate, the viking, the sniper and the warrior](docs/images/four-characters-moving.gif)

### [⬇ Download the mod (ZIP, 28 MB)](https://github.com/Dragos20Tech/World_Of_Tanks_GunMarkCalculator_LD5K/raw/main/download/lockdown-marks-panel.zip)

Version 1.15.1, made for game version 2.4.2.2, in 32 languages. It was tested outside the game, with a stand-in for the game client; this version has not been tried in the real game yet. If something is off, please [open an issue](https://github.com/Dragos20Tech/World_Of_Tanks_GunMarkCalculator_LD5K/issues).

**On this page:** [How to read it](#how-to-read-it) · [Make it yours](#make-it-yours) · [Install](#install) · [In battle](#in-battle) · [If nothing shows up](#if-nothing-shows-up) · [What goes online](#what-goes-online) · [How it was built](#how-it-was-built) · [For developers](#for-developers) · [Thanks](#thanks) · [Licence](#licence)

## How to read it

![The panel with every number explained](docs/images/how-to-read-it.png)

The percentage is a forecast. The game gives your real percentage and average only in the garage, so the panel remembers those and works out the battle from there: your own damage, plus the biggest one of spotting, tracking and stun damage, averaged over about 100 battles. Players worked out that method; Wargaming has not published it.

A battle always starts a little in the red and turns green when you pass your average. Tanks below tier 5 have no marks, so they have no panel.

## Make it yours

The mod has a menu of its own in the garage. The preview on the left is the real panel, and it changes with everything you touch.

![The Tank tab of the menu: nine mascots, their colours and the gun's colours](docs/images/menu-tank.png)

- **Nine mascots:** one for each class of tank, plus a pirate, a viking, a sniper and a warrior with moves of their own.
- **14 colours** for the mascot, and 16 choices for its gun.
- **Six styles of digits**, with sizes you choose.
- **Any colour for each of the three marks:** ready ones, the flags of 57 countries, a colour picker (HEX, RGB, HSL and more), or a roll of the dice.
- **Five Christmas themes**, every year from 20 to 26 December. Afterwards your panel gets its old look back by itself.
- **Every setting explained** with a picture when you point at the round **i** beside it.

![The Marks tab of the menu: a colour for each mark, and the flags of 57 countries](docs/images/menu-marks.png)

<details>
<summary><b>More pictures:</b> the Christmas themes, the languages, all mascots and digits</summary>

![Five Christmas themes: Santa, Reindeer night, Christmas tree, Gingerbread and Carol singers](docs/images/five-themes-moving.gif)

![The menu in several languages](docs/images/menu-languages.png)

![All mascots, gun colours and styles of digits](docs/images/mascots-guns-digits.png)

![The pictures that explain the settings](docs/images/all-explanations.png)

</details>

## Install

1. Close the game.
2. If you use a modpack such as Aslain's, run its installer and untick any other marks of excellence calculator, so the two do not overlap. Do this first, because the installer can clear the mods folder.
3. [Download the ZIP](https://github.com/Dragos20Tech/World_Of_Tanks_GunMarkCalculator_LD5K/raw/main/download/lockdown-marks-panel.zip) and copy `lockdown5k.marks_1.15.1.wotmod` from it into `World_of_Tanks\mods\<version>\`. That is the folder with the highest number, for example `2.4.2.2`. If an older `lockdown5k.marks_…` file is there, delete it; your settings are kept.
4. Check that **GUIFlash** is there too: a file whose name starts with `gambiter.guiflash`, in the same folder or in one inside it. The panel is drawn by it. If it is missing, get it from [its releases page](https://github.com/CH4MPi/GUIFlash/releases) and copy it to the same place.
5. Start the game and stay in the garage for a few seconds with your tank selected. Then play a random battle.

After every game update or modpack reinstall, copy the file into the new version folder again.

The menu opens from the mods list in the garage. It needs **modsListApi**, which comes with Aslain's modpack and many others, and game version 2.4.1 or newer. Without it the panel still works.

## In battle

Hold <kbd>Ctrl</kbd> so the mouse pointer shows, and point at the panel:

| Do this | To |
| --- | --- |
| Drag it | move it |
| Turn the mouse wheel | make it bigger or smaller, from 50% to 200% |
| Press a key you chose in the menu | show or hide it |

Its place and size are kept for the next battles.

## Languages

The mod follows the language of your game: Bulgarian, Chinese (Simplified and Traditional), Croatian, Czech, Danish, Dutch, English, Finnish, French, German, Greek, Hungarian, Italian, Japanese, Korean, Latvian, Lithuanian, Norwegian, Polish, Portuguese (Portugal and Brazil), Romanian, Russian, Serbian, Spanish (Spain and Latin America), Swedish, Thai, Turkish, Ukrainian and Vietnamese. In any other language, everything is in English.

The translations were not checked by native speakers yet. If a word sounds wrong in yours, please [open an issue](https://github.com/Dragos20Tech/World_Of_Tanks_GunMarkCalculator_LD5K/issues).

## If nothing shows up

- **No panel:** check that "Show the panel in battle" is ticked in the menu, and press your show-or-hide key if you chose one.
- **It shows `--`:** select that tank in the garage once, so the panel can read its percentage.
- **No menu:** restart the game once after you copied the file.
- **Still nothing:** [open an issue](https://github.com/Dragos20Tech/World_Of_Tanks_GunMarkCalculator_LD5K/issues) and add the lines with `[lockdown_marks]` and `GUIFlash` from the game's log (`game.log` or `python.log` in the `World_of_Tanks` folder).

The [full guide](marks/README.txt) explains every setting. It is also in the ZIP.

## What goes online

The panel shows only your own numbers and changes nothing in the game. It sends nothing by itself.

The menu has a Feedback tab for messages to LocKDowN5K_. **It is not connected yet in version 1.15.1**, so nothing leaves your computer from there; please open an issue instead. Once it is connected, a message is sent only when you press Send. It travels through [FormSubmit](https://formsubmit.co), which passes it on by e-mail and keeps a copy for 30 days.

## How it was built

The entire project was built with **Claude Code** as the harness and **Claude Opus 5.6** at **Extra High (`xhigh`)** effort: the code, the drawings, the 32 languages and this page. LocKDowN5K_ decided what the mod should do and how it should look.

| | |
| --- | --- |
| Harness | Claude Code |
| Model | Claude Opus 5.6 |
| Effort | Extra High (`xhigh`) |
| Built | 23 and 24 December 2026 |
| Total API cost | **about US$192** |
| Commits until launch | **9** |

**About the cost.** It is what the work costs at the [API's list prices](https://platform.claude.com/docs/en/about-claude/pricing), worked out from the token counts that Claude Code recorded: US$182.88 for 1,001 requests with 269 million tokens, most of them the same conversation read again from the cache, plus an estimated US$8.67 for the automatic conversation summaries that the records leave out. It is not an invoice, so what was really billed can differ. Ten short web look-ups ran on Claude Haiku 5.5, for three cents in total. The total covers everything from the first request for this mod to its launch.

**About the commits.** The mod was built in one long Claude Code session before it had a repository. The first seven commits are the versions that were kept from it, 1.11.0 to 1.15.1, each exactly as it was packed. The other two add the drawing scripts and this page.

## For developers

```
marks/      the mod: Python 2.7 for the game, the menu's page, the pictures and the players' guide
source/     the scripts that draw the pictures and pack the mod
download/   the finished ZIP
docs/       the pictures on this page
```

**Pack the mod.** This needs Python 2.7, because the game reads only its bytecode. It writes `lockdown5k.marks_1.15.1.wotmod` into the folder you name:

```
python source/build-marks.py .
```

**Draw the pictures again.** This needs Node.js, and Windows for its fonts:

```
npm install
npm run draw:panel
npm run draw:menu
npm run squeeze
```

`draw:panel` replaces all pictures of the panel, more than 11,000 of them. `squeeze` then makes the package about 15% smaller without a visible difference.

## Thanks

- **GUIFlash** by GambitER and CH4MPi, which draws the panel in battle.
- **modsListApi** by poliroid, and **ModsSettingsApi** by izeberg, poliroid and Kurzdor.
- [**MoE Calculator**](https://github.com/drizzer14/moe-calculator) by 14th_ua and [**MoE Battle**](https://github.com/Wonder849/wot-moe-mod) by Wonder849, which showed where the game keeps these numbers.

## Licence

The code and the pictures are under the [MIT License](LICENSE). You may use, change and share them, also in your own mods, as long as you keep the copyright line and the licence text with them.

The Twitch logo on the feedback postcard belongs to Twitch and is not part of this licence.

---

Made for [LocKDowN5K_ on Twitch](https://www.twitch.tv/lockdown5k_). This is a fan project. It is not made, endorsed or supported by Wargaming; World of Tanks is a trademark of its owner.
