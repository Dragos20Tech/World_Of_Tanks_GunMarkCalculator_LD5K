# LocKDowN's MoE Calculator

**A gun mark calculator for World of Tanks (PC).** While you play, it shows what your marks of excellence percentage would be if the battle ended now, and how much damage you still need for the next mark. In the garage, a card shows the average damage that every mark takes.

![Four of the mascots in battle: the pirate, the viking, the sniper and the warrior](docs/images/four-characters-moving.gif)

### [⬇ Download the mod (ZIP, 45 MB)](https://github.com/Dragos20Tech/World_Of_Tanks_GunMarkCalculator_LD5K/raw/main/download/lockdown-marks-panel.zip)

Version 1.20.2, made for game version 2.4.2.2, in 32 languages. If something is off, please [open an issue](https://github.com/Dragos20Tech/World_Of_Tanks_GunMarkCalculator_LD5K/issues).

**On this page:** [How to read it](#how-to-read-it) · [In the garage](#in-the-garage) · [Make it yours](#make-it-yours) · [Install](#install) · [In battle](#in-battle) · [If nothing shows up](#if-nothing-shows-up) · [What goes online](#what-goes-online) · [How it was built](#how-it-was-built) · [For developers](#for-developers) · [Thanks](#thanks) · [Licence](#licence)

## How to read it

![The panel with every number explained](docs/images/how-to-read-it.png)

The percentage is a forecast. The game gives your real percentage and average only in the garage, so the panel remembers those and works out the battle from there: your own damage, plus the biggest one of spotting, tracking and stun damage, averaged over about 100 battles. Players worked out that method; Wargaming has not published it.

A battle always starts a little in the red and turns green when you pass your average. Tanks below tier 5 have no marks, so they have no panel.

## In the garage

A card at the bottom right shows the marks of the tank you selected, from tier 5 up: your percentage, your average damage, and the average that 65%, 85%, 95% and 100% take.

![The Garage tab of the menu: the card as it looks in the garage, its colours and its size](docs/images/menu-garage.png)

On the gun barrel, a mark you have is solid and one you still need is only an outline. The damage for each mark is worked out from your own percentage and average. Close to your own percentage it is usually 1 to 3% off; far from it, or below about 40%, it can be 10% off.

Click the card to open the mod's menu. Hold <kbd>Ctrl</kbd> and drag it to move it, or turn the mouse wheel over it to resize it; its size in percent shows beside it. The first time you play with the mod, a small guide with these keys shows there too, until you close the game. The **Garage** tab of the menu changes its colours, size and background, or turns it off.

## Make it yours

The mod has a menu of its own in the garage. The preview on the left is the real panel, and it changes with everything you touch. Turn the mouse wheel over it, or click − and +, to change the panel's size.

![The Tank tab of the menu: nine mascots, and any colour for the mascot and for the gun](docs/images/menu-tank.png)

- **Nine mascots:** one for each class of tank, plus a pirate, a viking, a sniper and a warrior with moves of their own.
- **Any colour for the mascot and its gun:** ready ones, the paint of a nation's tanks, a colour picker, or a roll of the dice.
- **Six styles of digits**, with sizes you choose.
- **The marks of all 11 nations:** each one's pattern as its tanks wear it in the game, like the red star of the USSR, the axe of Japan or the tank of Italy. A new panel has the wide white stripe of France.
- **A faction in one click:** the mascot and the gun in the paint of its tanks, and the marks in its pattern and colour.
- **The flags of 57 countries:** each mark wears the whole flag, in every pattern.
- **Any colour for each of the three marks:** ready ones, a colour picker (HEX, RGB, HSL and more), or a roll of the dice.
- **Five Christmas themes**, every year from 20 to 26 December, and **five for New Year's Eve**, from 27 December to 2 January. Afterwards your panel gets its old look back by itself.
- **Every setting explained** with a picture when you point at the round **i** beside it.

![The Marks tab of the menu with the flag of Romania on every mark: the pattern of the marks, a colour for each mark, the factions, and the flags of 57 countries](docs/images/menu-marks.png)

![The New Year's Eve tab of the menu: Fireworks, Champagne, Disco, Midnight and Confetti](docs/images/menu-new-year.png)

![The panel with the mascot, the gun and the marks of each faction, and with the flags of six countries: USSR star, Germany three stripes, USA star, China star, France and United Kingdom wide stripe, Japan axe, Czechoslovakia two stripes, Sweden narrow stripe, Poland crossed maces, Italy tank](docs/images/mark-patterns.png)

The patterns are drawn for this panel after the marks in the game; they are not the game's own pictures. The paint has the hue that ten tanks of each nation have in the game's [Tankopedia](https://worldoftanks.eu/en/tankopedia/), but stronger and lighter, so that the gun stands out on the dark panel.

<details>
<summary><b>More pictures:</b> the Christmas themes, the languages, all mascots and digits</summary>

![Five Christmas themes: Santa, Reindeer night, Christmas tree, Gingerbread and Carol singers](docs/images/five-themes-moving.gif)

![The menu in several languages](docs/images/menu-languages.png)

![All mascots, gun colours and styles of digits](docs/images/mascots-guns-digits.png)

![The pictures that explain the settings](docs/images/all-explanations.png)

</details>

## Install

The ZIP has everything the mod needs, so it also works in a game without any other mods.

1. Close the game.
2. If you use a modpack such as Aslain's, run its installer and untick any other marks of excellence calculator, so the two do not overlap. Do this first, because the installer can clear the mods folder.
3. If you have an older version of this mod, delete its `lockdown5k.marks_…` file from `World_of_Tanks\mods\2.4.2.2\`. Your settings are kept.
4. [Download the ZIP](https://github.com/Dragos20Tech/World_Of_Tanks_GunMarkCalculator_LD5K/raw/main/download/lockdown-marks-panel.zip) and copy the `mods` folder from it into your `World_of_Tanks` folder. Windows adds its files to the `mods` folder that is already there.
5. Start the game and stay in the garage for a few seconds with your tank selected. Then play a random battle.

These four files are in `World_of_Tanks\mods\2.4.2.2\` then:

| File | What it is for |
| --- | --- |
| `lockdown5k.marks_1.20.2.wotmod` | this mod |
| `gambiter.guiflash_0.6.7.wotmod` | [GUIFlash](https://github.com/CH4MPi/GUIFlash/releases/tag/v0.6.7), which draws the panel in battle |
| `me.poliroid.modslistapi_1.8.0.wotmod` | [modsListApi](https://gitlab.com/wot-public-mods/mods-list/-/releases/v1.8.0), the mods list that opens the settings menu |
| `net.openwg.gameface_1.2.2.wotmod` | [OpenWG Gameface](https://gitlab.com/openwg/wot.gameface/-/releases/v1.2.2), for the mods list and the card in the garage |

If your modpack brings some of the last three along, that is fine: the game uses the newest copy of each. Keep modsListApi and OpenWG Gameface together, because modsListApi closes the game when OpenWG Gameface is missing.

After every game update or modpack reinstall, copy the four files into the folder of the new game version.

The menu opens with a click on the marks card in the garage, or from the mods list, under **LD5K's MoE Calculator**. It needs game version 2.4.1 or newer.

## In battle

Hold <kbd>Ctrl</kbd> so the mouse pointer shows, and point at the panel:

| Do this | To |
| --- | --- |
| Drag it | move it |
| Turn the mouse wheel | make it bigger or smaller, from 50% to 200% |
| Press a key you chose in the menu | show or hide it |

The size in percent shows beside the panel while you turn the wheel. Its place and size are kept for the next battles.

In your first two battles, holding <kbd>Ctrl</kbd> also shows a small guide with these keys. It goes away by itself after that. **Show the shortcut guide** in the menu turns it off sooner, or brings it back for two more battles.

## Languages

The mod follows the language of your game: Bulgarian, Chinese (Simplified and Traditional), Croatian, Czech, Danish, Dutch, English, Finnish, French, German, Greek, Hungarian, Italian, Japanese, Korean, Latvian, Lithuanian, Norwegian, Polish, Portuguese (Portugal and Brazil), Romanian, Russian, Serbian, Spanish (Spain and Latin America), Swedish, Thai, Turkish, Ukrainian and Vietnamese. In any other language, everything is in English.

The translations were not checked by native speakers yet. If a word sounds wrong in yours, please [open an issue](https://github.com/Dragos20Tech/World_Of_Tanks_GunMarkCalculator_LD5K/issues).

## If nothing shows up

- **Nothing at all:** check that all four files are in the `mods` folder of your game version.
- **No panel:** check that "Show the panel in battle" is ticked in the menu, and press your show-or-hide key if you chose one.
- **It shows `--`:** select that tank in the garage once, so the panel can read its percentage.
- **No card in the garage:** check that "Show the marks card in the garage" is ticked in the menu, and select a tank from tier 5 up.
- **No menu:** restart the game once after you copied the file.
- **Still nothing:** [open an issue](https://github.com/Dragos20Tech/World_Of_Tanks_GunMarkCalculator_LD5K/issues) and add the lines with `[lockdown_marks]` and `GUIFlash` from the game's log (`game.log` or `python.log` in the `World_of_Tanks` folder).

The [full guide](marks/README.txt) explains every setting. It is also in the ZIP.

## What goes online

The panel shows only your own numbers and changes nothing in the game. It sends nothing by itself.

The menu has a Feedback tab for messages to LocKDowN5K_. A message is sent only when you press Send, and technical details go with it only while that box is ticked. The tab shows all of these details, with a list of the settings you changed and one of the errors, and exactly what it shows is sent. The message goes to [a small script](source/feedback-mail) in the Google account of LocKDowN5K_, which puts it into the mailbox there.

![The Feedback tab of the menu with the list of changed settings: each one with its normal value and the player's own](docs/images/menu-feedback.png)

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
source/     the scripts that draw the pictures and pack the mod, and the one that receives the feedback
download/   the finished ZIP
docs/       the pictures on this page
```

**Pack the mod.** This needs Python 2.7, because the game reads only its bytecode. It writes `lockdown5k.marks_1.20.2.wotmod` into the folder you name:

```
python source/build-marks.py .
```

**Draw the pictures again.** This needs Node.js, and Windows for its fonts:

```
npm install
npm run draw:panel
npm run draw:garage
npm run draw:menu
npm run squeeze
```

`draw:panel` replaces all pictures of the panel, about 23,000 of them, and `draw:garage` those of the card. `squeeze` then makes the package about 15% smaller without a visible difference.

## Thanks

- **GUIFlash** by GambitER and CH4MPi, which draws the panel in battle.
- **modsListApi** and **OpenWG Gameface** by Andrii Andruschyshyn (poliroid), which carry the menu and the card in the garage.
- **ModsSettingsApi** by izeberg, poliroid and Kurzdor.
- [**MoE Calculator**](https://github.com/drizzer14/moe-calculator) by 14th_ua and [**MoE Battle**](https://github.com/Wonder849/wot-moe-mod) by Wonder849, which showed where the game keeps these numbers.

## Licence

The code and the pictures are under the [MIT License](LICENSE). You may use, change and share them, also in your own mods, as long as you keep the copyright line and the licence text with them.

The ZIP also has GUIFlash, modsListApi and OpenWG Gameface, exactly as their authors released them. They are under the MIT License too, and their licence texts are in the `licences` folder of the ZIP.

The Twitch and GitHub logos on the feedback postcard belong to Twitch and GitHub and are not part of this licence. Neither is the portrait of LocKDowN5K_ in the corner of the menu (`source/portrait.png` and the pictures made from it).

---

Made for [LocKDowN5K_ on Twitch](https://www.twitch.tv/lockdown5k_). This is a fan project. It is not made, endorsed or supported by Wargaming; World of Tanks is a trademark of its owner.
