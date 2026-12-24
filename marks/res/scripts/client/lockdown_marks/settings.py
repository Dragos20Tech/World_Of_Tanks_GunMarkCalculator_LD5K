# -*- coding: utf-8 -*-
"""The panel's settings: what config.json can hold, every text, and the page that Mod configurator shows in the garage.

The panel has a menu of its own (menu.py). The page in Mod configurator is for a game where that menu cannot open.

Mod configurator is ModsSettingsApi by izeberg and others (github.com/izeberg/modssettingsapi). config.json is always
the one that counts: without Mod configurator the panel works the same, and the file can be edited by hand."""
import random
import re
import time

from lockdown_marks import art

LINKAGE = 'lockdown5k.marks'
NEEDED = ('reach', 'always', 'never')
ICONS = ('gauge', 'medal')     # in the game's mods list: gui/maps/mods/lockdown_marks/icon_<name>.png
DEFAULTS = {'enabled': True, 'size': 100, 'colour': art.COLOURS[0], 'background': 100, 'x': -430, 'y': 44, 'locked': False, 'key': [],
            'only_random_battles': True, 'show_change': True, 'show_damage': True, 'show_needed': NEEDED[0], 'reactions': True, 'sunglasses': 5000,
            'icon': ICONS[0]}
# One click in the menu gives the three marks a country's colours, from the first to the third. The pictures are gui/maps/mods/lockdown_marks/flag_<country>.png.
# Where a flag has two colours one over the other, so does each mark.
FLAGS = (('classic', ('white', 'white', 'white')), ('ro', ('blue', 'yellow', 'red')), ('de', ('black', 'red', 'yellow')), ('at', ('red', 'white', 'red')),
         ('pl', ('white_red', 'white_red', 'white_red')), ('fr', ('blue', 'white', 'red')), ('be', ('black', 'yellow', 'red')), ('bg', ('white', 'green', 'red')),
         ('hr', ('red', 'white', 'blue')), ('cz', ('blue', 'white_red', 'white_red')), ('dk', ('red', 'white', 'red')), ('ee', ('blue', 'black', 'white')),
         ('fi', ('white', 'navy', 'white')), ('gr', ('blue', 'white', 'blue')), ('hu', ('red', 'white', 'green')), ('ie', ('green', 'white', 'orange')),
         ('it', ('green', 'white', 'red')), ('lv', ('maroon', 'white', 'maroon')), ('lt', ('yellow', 'green', 'red')), ('lu', ('red', 'white', 'sky')),
         ('md', ('blue', 'yellow', 'red')), ('nl', ('red', 'white', 'navy')), ('no', ('red', 'white', 'navy')), ('pt', ('green', 'yellow', 'red')),
         ('rs', ('red', 'blue', 'white')), ('sk', ('white', 'blue', 'red')), ('si', ('white', 'blue', 'red')), ('es', ('red', 'yellow', 'red')),
         ('se', ('blue', 'yellow', 'blue')), ('ch', ('red', 'white', 'red')), ('tr', ('red', 'white', 'red')), ('ua', ('blue_yellow', 'blue_yellow', 'blue_yellow')),
         ('gb', ('navy', 'white', 'red')),
         ('al', ('red', 'black', 'red')), ('ad', ('blue', 'yellow', 'red')), ('am', ('red', 'blue', 'orange')), ('az', ('sky', 'red', 'green')),
         ('by', ('white_red', 'red', 'green')), ('ba', ('navy', 'yellow', 'white')), ('cy', ('white', 'orange', 'green')), ('ge', ('white', 'red', 'white')),
         ('is', ('blue', 'white', 'red')), ('kz', ('sky', 'yellow', 'sky')), ('xk', ('blue', 'yellow', 'white')), ('li', ('navy', 'red', 'yellow')),
         ('mk', ('red', 'yellow', 'red')), ('mt', ('white', 'grey', 'red')), ('mc', ('red', 'white', 'red')), ('me', ('yellow', 'red', 'yellow')),
         ('ru', ('white', 'blue', 'red')), ('sm', ('white', 'sky', 'white')), ('va', ('yellow', 'white', 'yellow')),
         ('us', ('red', 'white', 'navy')), ('ca', ('red', 'white', 'red')), ('br', ('green', 'yellow', 'blue')),
         ('ar', ('sky', 'white', 'sky')), ('jp', ('white', 'red', 'white')), ('au', ('navy', 'white', 'red')))
# In the menu: the classic white and the five most used first, then the rest of Europe from A to Z in the player's language, and then the rest of the world.
FIRST = 6
WORLD = ('us', 'ca', 'br', 'ar', 'jp', 'au')
MARKS = ('mark1', 'mark2', 'mark3')
DEFAULTS.update(dict.fromkeys(MARKS, art.MARK_COLOURS[0]), flag=FLAGS[0][0])      # flag: the one the player clicked, or '' for colours of their own
# mascot: a class of tank or a character, or with mascot_auto the class of the player's own tank. gun: 'tank' is the mascot's colour. big and small: the size of the percentage and
# of the other numbers.
GUNS = ('tank',) + art.GUNS
DEFAULTS.update(mascot='medium', mascot_auto=False, gun=GUNS[0], digits=art.STYLES[0], big=100, small=100)
# theme: a Christmas theme from art.THEMES, or 'none'. With one, festive_hat: the mascot dresses up; festive_gun: the gun is the theme's; festive_motion: snow, lights and more move.
THEMES = ('none',) + art.THEMES
DEFAULTS.update(theme=THEMES[0], festive_hat=True, festive_gun=True, festive_motion=True)
# They are there on these days (month, day), the first and the last included, every year. On all others the panel has the player's own look, which a theme never changes.
CHRISTMAS = ((12, 20), (12, 26))
FESTIVE = ('theme', 'festive_hat', 'festive_gun', 'festive_motion')
LIMITS = {'big': (80, 150), 'small': (80, 150), 'size': (50, 200), 'background': (0, 100), 'sunglasses': (1000, 10000)}
STEPS = {'big': 10, 'small': 10, 'size': 5, 'background': 10, 'sunglasses': 250}
CHOICES = {'colour': art.COLOURS, 'mascot': art.MASCOTS, 'gun': GUNS, 'digits': art.STYLES, 'theme': THEMES, 'show_needed': NEEDED, 'icon': ICONS, 'mark1': art.MARK_COLOURS, 'mark2': art.MARK_COLOURS, 'mark3': art.MARK_COLOURS,
           'flag': tuple(name for name, _ in FLAGS) + ('',)}
HEX = re.compile('#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$')        # a mark can have any other colour too: '#rrggbb', or '#rrggbbaa' when it is see-through
NOT_ON_PAGE = ('x', 'y', 'flag')        # dragging changes the place, and the page has the three colours themselves
MENU_TEXTS = ('menu', 'tab_tank', 'tab_digits', 'mascots', 'kinds', 'tales', 'guns', 'styles', 'card_mascot', 'card_colours', 'card_digits', 'card_moods', 'tab_marks', 'card_flags', 'flags', 'own_colours', 'any_colour', 'surprise', 'pick_help', 'pick_wrong', 'pick_all', 'pick_back', 'paints', 'marks', 'tab_panel', 'tab_garage', 'tab_christmas', 'themes', 'theme_tales', 'card_themes', 'tab_feedback', 'letter_kind', 'letter_kinds', 'letter_hints', 'letter_text', 'letter_contact', 'letter_details',
              'letter_about', 'letter_to', 'letter_channel', 'letter_from', 'letter_who', 'letter_note', 'letter_send', 'letter_steps', 'letter_wait', 'letter_nowhere', 'letter_copy', 'letter_copied', 'icons', 'list', 'entry', 'pictures', 'card_numbers', 'card_when', 'card_place', 'battle_damage', 'moods', 'off',
              'place_help', 'key_none', 'key_press', 'ok', 'cancel', 'apply', 'defaults')

ENGLISH = {
    'title': 'LocKDowN5K_ marks of excellence panel',
    'hint': 'hint',             # the picture that shows the keys in battle
    'size': ('Size', 'From half to twice the normal size. You can also change it in battle: hold Ctrl and turn the mouse wheel over the panel.'),
    'colour': ('Mascot', ''),
    'mascot': ('Mascot', ''),
    'mascots': ('Light tank', 'Medium tank', 'Heavy tank', 'Tank destroyer', 'Artillery', 'Pirate', 'Viking', 'Sniper', 'Warrior'),
    'kinds': ('One for each class', 'For any tank, with moves of their own'),
    'tales': ('A cheeky parrot and a lucky coin', 'A swift axe and a horn to celebrate', 'One eye, one shot, no witnesses', 'A sharp sword and a fiery temper'),
    'mascot_auto': ('Match the tank I play', 'The mascot changes with your tank: play a heavy tank and the heavy one appears, play artillery and the artillery one does.'),
    'gun': ('Gun', ''),
    'guns': ('Same as the mascot', 'Teal', 'Green', 'Sand', 'Blue', 'Orange', 'Grey', 'White', 'Black', 'Red', 'Gold', 'Light green', 'Navy', 'Purple', 'Pink', 'Brown'),
    'digits': ('Style of the digits', ''),
    'styles': ('Block', 'Clean', 'Rounded', 'Stencil', 'Digital', 'Pixels'),
    'big': ('Size of the percentage', 'Only the percentage gets bigger or smaller. When it needs more room, the panel grows with it.'),
    'small': ('Size of the other numbers', 'Your damage, your average, the change and the damage for the next mark. When they need more room, the panel grows with them.'),
    'colours': ('Teal', 'Green', 'Sand', 'Blue', 'Orange', 'Grey', 'White', 'Black', 'Red', 'Gold', 'Light green', 'Navy', 'Purple', 'Pink'),
    'background': ('Background', 'How solid the dark plate behind the numbers is. At 0% only the tank, the barrel and the numbers are left.'),
    'locked': ('Lock the position and size', 'In battle, the panel can no longer be moved or resized by accident, and Ctrl no longer shows how. To change it there, untick this, then hold Ctrl and '
               'drag it, or turn the mouse wheel over it.'),
    'reset': 'Reset position',
    'key': ('Show or hide in battle', 'Press this key in battle to hide the panel, and press it again to bring it back. Right-click the field to clear it.'),
    'only_random_battles': ('Only in battles that count for marks', 'Random and grand battles. Untick this to see the panel in other battles too.'),
    'show_change': ('Show the change', 'The green or red number: how much this battle has changed your percentage so far.'),
    'show_damage': ('Show your damage and average', 'The damage that counts for marks in this battle, and the average you have to beat.'),
    'show_needed': ('Damage needed for the next mark', 'Within reach means at most two and a half times your average damage. When it is always shown, the number can be '
                    'very big while the mark is far away.'),
    'needed': ('When it is within reach', 'Always', 'Never'),
    'reactions': ('The tank reacts', 'It smiles when you pass your average, celebrates a new mark and hops when you do damage. The pirate, the viking, the sniper and '
                  'the warrior have moves of their own instead. Untick this for a calm tank.'),
    'sunglasses': ('Sunglasses at', 'The damage in one battle that makes the tank put its sunglasses on.'),
    'installed': 'The marks panel is installed. In battle, hold Ctrl and drag it where you want it, or turn the mouse wheel over it to make it bigger or smaller.',
    'where': 'Its settings are in the mods list, in Mod configurator.',
    'no_guiflash': 'The marks panel needs GUIFlash, and it is not installed.',
    'back': 'The marks panel is back in its normal place.',
    'where_menu': 'To set it up, click it in the mods list.',
    'broken': 'There is a mistake in the settings file of the marks panel, so the panel could not read it. Your file is still there: it is now called config_with_a_mistake.json.',
    'not_saved': 'The new settings of the marks panel work now, but they are lost when you close the game: Windows did not let the file '
                 'mods/configs/lockdown_marks/config.json be changed.',
    'no_menu': 'The menu of the marks panel could not open. Restart the game once. Until then, its settings are in Mod configurator.',
    'no_menu_file': 'The menu of the marks panel could not open. Restart the game once. Until then, its settings are in the file '
                    'mods/configs/lockdown_marks/config.json.',
    # the menu
    'entry': 'LocKDowN5K_ marks',       # the mods list has room for one line of about 20 letters
    'entry_tip': 'Set up the marks of excellence panel and see right away what it looks like.',
    'menu': 'Marks of excellence panel',
    'tab_tank': 'Tank',
    'tab_digits': 'Digits',
    'tab_marks': 'Marks',
    'marks': ('The three marks', 'A mark you still have to earn is a see-through outline, one you have is solid, and one that this battle would give you lights up.'),
    'mark1': ('First mark, 65%', ''),
    'mark2': ('Second mark, 85%', ''),
    'mark3': ('Third mark, 95%', ''),
    'paints': ('White', 'Grey', 'Black', 'Red', 'Dark red', 'Orange', 'Yellow', 'Light green', 'Green', 'Teal', 'Sky blue', 'Blue', 'Navy', 'Purple', 'Pink', 'Brown',
               'White-red', 'Blue-yellow'),
    'card_flags': 'Flags: one click colours all three',
    'own_colours': 'Your own colours',
    'own_colour': 'Your own colour',
    'any_colour': 'Any colour',
    'surprise': 'Surprise me',
    'pick_help': 'Drag, click or type a code in any box.',
    'pick_wrong': 'Not a colour yet. Try #55C9C1 or 85, 201, 193.',
    'pick_all': 'Use it for all three marks',
    'pick_back': 'Back to the flags',
    'flags': {'classic': 'Classic white', 'ro': 'Romania', 'de': 'Germany', 'at': 'Austria', 'pl': 'Poland', 'fr': 'France', 'be': 'Belgium', 'bg': 'Bulgaria', 'hr': 'Croatia',
              'cz': 'Czechia', 'dk': 'Denmark', 'ee': 'Estonia', 'fi': 'Finland', 'gr': 'Greece', 'hu': 'Hungary', 'ie': 'Ireland', 'it': 'Italy', 'lv': 'Latvia', 'lt': 'Lithuania',
              'lu': 'Luxembourg', 'md': 'Moldova', 'nl': 'Netherlands', 'no': 'Norway', 'pt': 'Portugal', 'rs': 'Serbia', 'sk': 'Slovakia', 'si': 'Slovenia', 'es': 'Spain',
              'se': 'Sweden', 'ch': 'Switzerland', 'tr': 'Turkey', 'ua': 'Ukraine', 'gb': 'United Kingdom', 'us': 'United States', 'ca': 'Canada', 'br': 'Brazil',
              'ar': 'Argentina', 'jp': 'Japan', 'au': 'Australia',
              'al': 'Albania', 'ad': 'Andorra', 'am': 'Armenia', 'az': 'Azerbaijan', 'by': 'Belarus', 'ba': 'Bosnia and Herzegovina', 'cy': 'Cyprus', 'ge': 'Georgia', 'is': 'Iceland',
              'kz': 'Kazakhstan', 'xk': 'Kosovo', 'li': 'Liechtenstein', 'mk': 'North Macedonia', 'mt': 'Malta', 'mc': 'Monaco', 'me': 'Montenegro', 'ru': 'Russia',
              'sm': 'San Marino', 'va': 'Vatican City'},
    'tab_christmas': 'Christmas',
    'card_themes': 'Christmas themes',
    'theme': ('Christmas theme', ''),
    'themes': ('No theme', 'Santa', 'Reindeer night', 'Christmas tree', 'Gingerbread', 'Carol singers'),
    'theme_tales': ('The panel as you know it', 'Red velvet, bells and a sleigh that flies by', 'Northern lights, snow and a shiny red nose', 'A fir garland with lights that blink',
                    'Icing, sweets and a candy cane for a gun', 'Romanian stitches, the star and a carol'),
    'festive_hat': ('The mascot dresses up', 'Every mascot wears something from the theme. The ones that have a hat of their own keep it on.'),
    'festive_gun': ('Wrapped gun', 'The gun gets the pattern of the theme, and the part you still have to fill stays dark. Untick this to see your own gun colour. Choosing a gun '
                    'colour in the Tank tab unticks it too.'),
    'festive_motion': ('Let it move', 'Snow falls, lights blink and the sleigh flies by. Nothing ever moves in front of your numbers. Untick this for a panel that stays still.'),
    'tab_panel': 'Panel',
    'tab_garage': 'Garage',
    'tab_feedback': 'Feedback',
    'letter_kind': 'What is it about?',
    'letter_kinds': ('Garage problem', 'Battle problem', 'An idea', 'Something else'),
    'letter_hints': ('What did you click, and what happened then?', 'Which tank did you play, and what did the panel show?', 'What would you like the panel to do?', 'What is on your mind?'),
    'letter_text': 'Your message',
    'letter_to': 'To',
    'letter_channel': ('Open the channel', 'Opened in your browser', 'twitch.tv/ lockdown5k_'),
    'letter_from': 'From',
    'letter_who': 'Your name or e-mail',
    'letter_contact': 'Only if you want an answer',
    'letter_details': 'Add these technical details',
    'letter_about': ('Panel', 'Game', 'Language', 'Screen', 'Tank', 'Changed settings', 'Errors'),
    'letter_note': 'Your message goes to LocKDowN5K_ by e-mail, and only when you press Send. It travels through FormSubmit, which keeps a copy for 30 days.',
    'letter_send': 'Send',
    'letter_steps': {'sending': 'Sending...', 'sent': 'Sent. Thank you for helping to make the panel better!',
                     'failed': 'It could not be sent, but your text is still here. Check your connection and try again, or copy it and send it on Twitch.'},
    'letter_wait': 'You can send the next message in a minute.',
    'letter_nowhere': 'Messages cannot be sent from here yet. Until then, click on the Twitch icon to reach LocKDowN5K_.',
    'letter_copy': 'Copy the text',
    'letter_copied': 'Copied',
    'letter_sent': 'Your message about the marks panel was sent. Thank you!',
    'letter_failed': 'Your message about the marks panel could not be sent. The text is still in the Feedback tab of its menu.',
    'icon': ('Icon in the mods list', ''),
    'icons': ('Gauge', 'Medal'),
    'list': 'Mods list',
    'card_mascot': 'Mascot',
    'card_colours': 'Colours',
    'card_moods': 'Moods',
    'card_digits': 'Style and size',
    'card_numbers': 'What it shows',
    'card_when': 'When it shows',
    'card_place': 'Place and size',
    'enabled': ('Show the panel in battle', ''),
    'battle_damage': 'Damage in this battle',
    'moods': ('Below average', 'Above average', 'New mark', 'Sunglasses'),
    'off': 'The panel is switched off',
    # under the scenes of the picture that explains a setting: lessons.py puts them together
    'pictures': {
        'mascot_auto': ('In a light tank', 'In a heavy', 'In artillery'),
        'big': ('80%', '150%'),
        'small': ('80%', '150%'),
        'size': ('Ctrl and wheel down', 'Ctrl and wheel up'),
        'background': ('100%', '0%'),
        'locked': ('Stays in place', 'Ctrl and drag to move'),
        'key': ('Shown', 'Hidden'),
        'only_random_battles': ('Random and grand battles', 'Other battles'),
        'show_change': ('With the change', 'Without it'),
        'show_damage': ('With your damage', 'Without it'),
        'show_needed': ('Within reach', 'Far away: only with "Always"'),
        'reactions': ('Above average', 'New mark', 'You do damage', 'Unticked'),
        'sunglasses': ('Below %s', '%s or more'),
        'festive_hat': ('Dressed up', 'As always'),
        'festive_gun': ('Wrapped', 'Your own colour'),
        'festive_motion': ('Moving', 'Still'),
        'marks': ('Still to earn', 'Earned', 'Won in this battle')},
    'place_help': 'Drag the panel on the small screen. In battle, hold Ctrl and drag it, or turn the mouse wheel over it to resize it.',
    'key_none': 'No key',
    'key_press': 'Press a key, or Esc to cancel',
    'ok': 'OK',
    'cancel': 'Cancel',
    'apply': 'Apply',
    'defaults': 'Restore defaults',
    'example': 'Example tank',
    'no_tank': 'Select a tank of tier 5 or higher that you have played to see its own numbers here.',
    'too_soon': 'Your %s needs a few more battles before it can show its own numbers here.',
    'cannot': 'Your %s cannot show this in one battle.',
    'three': 'It has all three marks, so you can see every colour.',
    'now': 'Now %.2f%%, average %s.',
    'next': 'The next mark needs %s damage in one battle.',
    'far': 'The next mark takes more than one battle.',
    'all_marks': 'It has all three marks.'}
ROMANIAN = {
    'title': 'LocKDowN5K_: panoul semnelor de excelență',
    'hint': 'hint_ro',
    'size': ('Mărime', 'De la jumătate până la dublul mărimii normale. O poți schimba și în luptă: ține apăsat Ctrl și învârte rotița mouse-ului deasupra panoului.'),
    'colour': ('Mascota', ''),
    'mascot': ('Mascota', ''),
    'mascots': ('Tanc ușor', 'Tanc mediu', 'Tanc greu', 'Distrugător', 'Artilerie', 'Piratul', 'Vikingul', 'Lunetistul', 'Războinicul'),
    'kinds': ('Câte una pentru fiecare clasă', 'Pentru orice tanc, cu mișcări proprii'),
    'tales': ('Un papagal obraznic și un ban norocos', 'Un topor iute și un corn pentru sărbătoare', 'Un ochi, un foc, niciun martor', 'O sabie ascuțită și un temperament de foc'),
    'mascot_auto': ('La fel ca tancul meu', 'Mascota se schimbă odată cu tancul tău: joci un tanc greu și apare cea grea, joci artilerie și apare cea de artilerie.'),
    'gun': ('Tunul', ''),
    'guns': ('La fel ca mascota', 'Turcoaz', 'Verde', 'Nisipiu', 'Albastru', 'Portocaliu', 'Gri', 'Alb', 'Negru', 'Roșu', 'Auriu', 'Verde deschis', 'Bleumarin', 'Mov', 'Roz', 'Maro'),
    'digits': ('Stilul cifrelor', ''),
    'styles': ('Bloc', 'Simplu', 'Rotunjit', 'Șablon', 'Digital', 'Pixeli'),
    'big': ('Mărimea procentului', 'Doar procentul devine mai mare sau mai mic. Când are nevoie de mai mult loc, panoul crește odată cu el.'),
    'small': ('Mărimea celorlalte cifre', 'Daunele tale, media, schimbarea și daunele pentru următorul semn. Când au nevoie de mai mult loc, panoul crește odată cu ele.'),
    'colours': ('Turcoaz', 'Verde', 'Nisipiu', 'Albastru', 'Portocaliu', 'Gri', 'Alb', 'Negru', 'Roșu', 'Auriu', 'Verde deschis', 'Bleumarin', 'Mov', 'Roz'),
    'background': ('Fundal', 'Cât de opacă este placa închisă la culoare din spatele cifrelor. La 0% rămân doar tancul, țeava și cifrele.'),
    'locked': ('Blochează poziția și mărimea', 'În luptă, panoul nu mai poate fi mutat sau mărit din greșeală, iar Ctrl nu mai arată cum. Ca să îl schimbi acolo, debifează aici, apoi ține apăsat '
               'Ctrl și trage-l sau învârte rotița mouse-ului deasupra lui.'),
    'reset': 'Resetează poziția',
    'key': ('Arată sau ascunde în luptă', 'Apasă tasta în luptă ca să ascunzi panoul și apas-o din nou ca să îl readuci. Clic dreapta pe câmp ca să o ștergi.'),
    'only_random_battles': ('Doar în luptele care contează pentru semne', 'Luptele aleatorii și marile bătălii. Debifează ca să vezi panoul și în celelalte lupte.'),
    'show_change': ('Arată schimbarea', 'Numărul verde sau roșu: cât ți-a schimbat procentul această luptă până acum.'),
    'show_damage': ('Arată daunele și media ta', 'Daunele din această luptă care contează pentru semne și media pe care trebuie să o depășești.'),
    'show_needed': ('Daunele necesare pentru următorul semn', 'La îndemână înseamnă cel mult de două ori și jumătate media ta de daune. Dacă sunt afișate mereu, numărul '
                    'poate fi foarte mare cât timp semnul este departe.'),
    'needed': ('Când sunt la îndemână', 'Mereu', 'Niciodată'),
    'reactions': ('Tancul reacționează', 'Zâmbește când îți depășești media, sărbătorește un semn nou și sare când faci daune. Piratul, vikingul, lunetistul și '
                  'războinicul au în schimb mișcările lor. Debifează pentru un tanc calm.'),
    'sunglasses': ('Ochelari de soare la', 'Daunele dintr-o luptă de la care tancul își pune ochelarii de soare.'),
    'installed': 'Panoul semnelor de excelență este instalat. În luptă, ține apăsat Ctrl și trage-l unde vrei sau învârte rotița mouse-ului deasupra lui ca să îl mărești ori '
                 'să îl micșorezi.',
    'where': 'Setările lui sunt în lista de moduri, la Mod configurator.',
    'no_guiflash': 'Panoul semnelor de excelență are nevoie de GUIFlash, care nu este instalat.',
    'back': 'Panoul semnelor de excelență este din nou la locul lui obișnuit.',
    'where_menu': 'Ca să îl reglezi, dă clic pe el în lista de moduri.',
    'broken': 'În fișierul cu setările panoului semnelor de excelență este o greșeală, așa că panoul nu l-a putut citi. Fișierul tău există în continuare: acum se numește config_with_a_mistake.json.',
    'not_saved': 'Noile setări ale panoului funcționează acum, dar se pierd când închizi jocul: Windows nu a permis modificarea fișierului '
                 'mods/configs/lockdown_marks/config.json.',
    'no_menu': 'Meniul panoului nu s-a putut deschide. Repornește jocul o dată. Până atunci, setările lui sunt la Mod configurator.',
    'no_menu_file': 'Meniul panoului nu s-a putut deschide. Repornește jocul o dată. Până atunci, setările lui sunt în fișierul '
                    'mods/configs/lockdown_marks/config.json.',
    # the menu
    'entry': 'Semne LocKDowN5K_',
    'entry_tip': 'Reglează panoul semnelor de excelență și vezi imediat cum arată.',
    'menu': 'Panoul semnelor de excelență',
    'tab_tank': 'Tanc',
    'tab_digits': 'Cifre',
    'tab_marks': 'Semne',
    'marks': ('Cele trei semne', 'Un semn pe care încă nu îl ai este un contur transparent, unul pe care îl ai este plin, iar unul pe care ți l-ar aduce această luptă strălucește.'),
    'mark1': ('Primul semn, 65%', ''),
    'mark2': ('Al doilea semn, 85%', ''),
    'mark3': ('Al treilea semn, 95%', ''),
    'paints': ('Alb', 'Gri', 'Negru', 'Roșu', 'Roșu închis', 'Portocaliu', 'Galben', 'Verde deschis', 'Verde', 'Turcoaz', 'Bleu', 'Albastru', 'Bleumarin', 'Mov', 'Roz', 'Maro',
               'Alb-roșu', 'Albastru-galben'),
    'card_flags': 'Steaguri: un clic le colorează pe toate trei',
    'own_colours': 'Culorile tale',
    'own_colour': 'Culoarea ta',
    'any_colour': 'Orice culoare',
    'surprise': 'Surprinde-mă',
    'pick_help': 'Trage, apasă sau scrie un cod în orice căsuță.',
    'pick_wrong': 'Încă nu e o culoare. Încearcă #55C9C1 sau 85, 201, 193.',
    'pick_all': 'Folosește-o la toate trei',
    'pick_back': 'Înapoi la steaguri',
    'flags': {'classic': 'Alb clasic', 'ro': 'România', 'de': 'Germania', 'at': 'Austria', 'pl': 'Polonia', 'fr': 'Franța', 'be': 'Belgia', 'bg': 'Bulgaria', 'hr': 'Croația',
              'cz': 'Cehia', 'dk': 'Danemarca', 'ee': 'Estonia', 'fi': 'Finlanda', 'gr': 'Grecia', 'hu': 'Ungaria', 'ie': 'Irlanda', 'it': 'Italia', 'lv': 'Letonia', 'lt': 'Lituania',
              'lu': 'Luxemburg', 'md': 'Moldova', 'nl': 'Țările de Jos', 'no': 'Norvegia', 'pt': 'Portugalia', 'rs': 'Serbia', 'sk': 'Slovacia', 'si': 'Slovenia', 'es': 'Spania',
              'se': 'Suedia', 'ch': 'Elveția', 'tr': 'Turcia', 'ua': 'Ucraina', 'gb': 'Regatul Unit', 'us': 'Statele Unite', 'ca': 'Canada', 'br': 'Brazilia',
              'ar': 'Argentina', 'jp': 'Japonia', 'au': 'Australia',
              'al': 'Albania', 'ad': 'Andorra', 'am': 'Armenia', 'az': 'Azerbaidjan', 'by': 'Belarus', 'ba': 'Bosnia și Herțegovina', 'cy': 'Cipru', 'ge': 'Georgia', 'is': 'Islanda',
              'kz': 'Kazahstan', 'xk': 'Kosovo', 'li': 'Liechtenstein', 'mk': 'Macedonia de Nord', 'mt': 'Malta', 'mc': 'Monaco', 'me': 'Muntenegru', 'ru': 'Rusia',
              'sm': 'San Marino', 'va': 'Vatican'},
    'tab_christmas': 'Crăciun',
    'card_themes': 'Teme de Crăciun',
    'theme': ('Tema de Crăciun', ''),
    'themes': ('Fără temă', 'Moș Crăciun', 'Noaptea renilor', 'Bradul', 'Turtă dulce', 'Colindători'),
    'theme_tales': ('Panoul așa cum îl știi', 'Catifea roșie, clopoței și o sanie în zbor', 'Auroră, ninsoare și un nas roșu lucios', 'O ghirlandă de brad cu luminițe care clipesc',
                    'Glazură, bomboane și o acadea drept tun', 'Cusături românești, steaua și un colind'),
    'festive_hat': ('Mascota se îmbracă festiv', 'Fiecare mascotă poartă ceva din temă. Cele care au deja o pălărie o păstrează pe cap.'),
    'festive_gun': ('Tun împachetat', 'Tunul primește modelul temei, iar partea pe care mai ai de umplut rămâne închisă la culoare. Debifează ca să vezi culoarea aleasă de tine. '
                    'Se debifează și când alegi o culoare de tun în fila Tanc.'),
    'festive_motion': ('Lasă-l să se miște', 'Ninge, luminițele clipesc și sania zboară. Nimic nu trece vreodată prin fața cifrelor. Debifează pentru un panou care stă nemișcat.'),
    'tab_panel': 'Panou',
    'tab_garage': 'În garaj',
    'tab_feedback': 'Feedback',
    'letter_kind': 'Despre ce este vorba?',
    'letter_kinds': ('Problemă în garaj', 'Problemă în luptă', 'O idee', 'Altceva'),
    'letter_hints': ('Pe ce ai apăsat și ce s-a întâmplat apoi?', 'Cu ce tanc ai jucat și ce arăta panoul?', 'Ce ai vrea să facă panoul?', 'Ce ai vrea să-i spui?'),
    'letter_text': 'Mesajul tău',
    'letter_to': 'Către',
    'letter_channel': ('Deschide canalul', 'Deschis în browser', 'twitch.tv/ lockdown5k_'),
    'letter_from': 'De la',
    'letter_who': 'Numele sau e-mailul tău',
    'letter_contact': 'Doar dacă vrei un răspuns',
    'letter_details': 'Adaugă aceste detalii tehnice',
    'letter_about': ('Panou', 'Joc', 'Limbă', 'Ecran', 'Tanc', 'Setări schimbate', 'Erori'),
    'letter_note': 'Mesajul ajunge la LocKDowN5K_ prin e-mail, și doar când apeși Trimite. Trece prin FormSubmit, care păstrează o copie timp de 30 de zile.',
    'letter_send': 'Trimite',
    'letter_steps': {'sending': 'Se trimite...', 'sent': 'Trimis. Mulțumesc că ajuți panoul să fie mai bun!',
                     'failed': 'Nu a putut fi trimis, dar textul tău este tot aici. Verifică-ți conexiunea și încearcă din nou, sau copiază-l și trimite-l pe Twitch.'},
    'letter_wait': 'Poți trimite următorul mesaj peste un minut.',
    'letter_nowhere': 'De aici nu se pot trimite încă mesaje. Până atunci, apasă pe iconița Twitch ca să ajungi la LocKDowN5K_.',
    'letter_copy': 'Copiază textul',
    'letter_copied': 'Copiat',
    'letter_sent': 'Mesajul tău despre panoul de semne a fost trimis. Mulțumesc!',
    'letter_failed': 'Mesajul tău despre panoul de semne nu a putut fi trimis. Textul este tot în fila Feedback din meniul lui.',
    'icon': ('Iconița din lista de moduri', ''),
    'icons': ('Cadran', 'Medalie'),
    'list': 'Listă moduri',
    'card_mascot': 'Mascota',
    'card_colours': 'Culori',
    'card_moods': 'Stări',
    'card_digits': 'Stil și mărime',
    'card_numbers': 'Ce arată',
    'card_when': 'Când apare',
    'card_place': 'Loc și mărime',
    'enabled': ('Arată panoul în luptă', ''),
    'battle_damage': 'Daune în această luptă',
    'moods': ('Sub medie', 'Peste medie', 'Semn nou', 'Ochelari de soare'),
    'off': 'Panoul este oprit',
    'pictures': {
        'mascot_auto': ('În tanc ușor', 'În tanc greu', 'În artilerie'),
        'big': ('80%', '150%'),
        'small': ('80%', '150%'),
        'size': ('Ctrl și rotița în jos', 'Ctrl și rotița în sus'),
        'background': ('100%', '0%'),
        'locked': ('Rămâne pe loc', 'Se mută cu Ctrl'),
        'key': ('Vizibil', 'Ascuns'),
        'only_random_battles': ('Aleatorii și mari bătălii', 'Celelalte lupte'),
        'show_change': ('Cu schimbarea', 'Fără ea'),
        'show_damage': ('Cu daunele tale', 'Fără ele'),
        'show_needed': ('La îndemână', 'Departe: doar cu „Mereu”'),
        'reactions': ('Peste medie', 'Semn nou', 'Faci daune', 'Debifat'),
        'sunglasses': ('Sub %s', 'Cel puțin %s'),
        'festive_hat': ('De sărbătoare', 'Ca de obicei'),
        'festive_gun': ('Împachetat', 'Culoarea ta'),
        'festive_motion': ('În mișcare', 'Nemișcat'),
        'marks': ('Încă nu îl ai', 'Îl ai', 'Câștigat acum')},
    'place_help': 'Trage panoul pe ecranul mic. În luptă, ține apăsat Ctrl și trage-l sau învârte rotița mouse-ului deasupra lui ca să îi schimbi mărimea.',
    'key_none': 'Nicio tastă',
    'key_press': 'Apasă o tastă sau Esc ca să renunți',
    'ok': 'OK',
    'cancel': 'Anulare',
    'apply': 'Aplică',
    'defaults': 'Valori implicite',
    'example': 'Tanc de exemplu',
    'no_tank': 'Selectează un tanc de nivelul 5 sau mai mare pe care l-ai jucat ca să vezi aici cifrele lui.',
    'too_soon': 'Tancul tău, %s, mai are nevoie de câteva lupte ca să îi vezi aici cifrele.',
    'cannot': 'Tancul tău, %s, nu poate arăta asta într-o singură luptă.',
    'three': 'Are toate cele trei semne, ca să vezi fiecare culoare.',
    'now': 'Acum %.2f%%, media %s.',
    'next': 'Următorul semn cere %s daune într-o luptă.',
    'far': 'Următorul semn cere mai mult de o luptă.',
    'all_marks': 'Are toate cele trei semne.'}


def texts(language):
    return ROMANIAN if language == 'ro' else ENGLISH


def christmas():
    """Whether today is one of these days, on the player's own calendar."""
    return CHRISTMAS[0] <= tuple(time.localtime()[1:3]) <= CHRISTMAS[1]


def own(value):
    """A colour the player made: '#rrggbb', or '#rrggbbaa' when it is see-through. None when the value is not one."""
    if not isinstance(value, basestring) or not HEX.match(value.strip().lower()):
        return None
    out = str(value.strip().lower())
    if len(out) < 6:
        out = '#' + ''.join(2 * c for c in out[1:])
    return out[:7] if out[7:] == 'ff' else out


def apart(one, two):
    """How different two colours look, from 0 to about 765: the eye sees green best, and red or blue by how much red there is."""
    a, b = [[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in (one, two)]
    red = (a[0] + b[0]) / 512.0
    return ((2 + red) * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 + (3 - red) * (a[2] - b[2]) ** 2) ** 0.5


def lucky(count, beside=()):
    """Random colours for so many marks. They go well together, are strong enough for the dark barrel, and nobody takes one for another or for those beside them."""
    for _ in range(80):
        out = roll(count)
        both = out + list(beside)
        if all(apart(c, d) >= 190 for i, c in enumerate(out) for d in both[i + 1:]):
            break
    return out


def roll(count):
    first = random.random()
    steps = random.choice(((0, 0.33, 0.67), (0, 0.42, 0.58), (0, 0.16, 0.5), (0, 0.16, 0.33), (0, 0.25, 0.5)))
    out = []
    for step in random.sample(steps, count):
        hue, pale, light = (first + step) % 1.0 * 6, 1 - random.uniform(0.55, 0.95), random.uniform(0.82, 1.0)
        # how much there is of red, green and blue on the way around the circle of colours; the darkest part, around blue, gets some white
        pale = max(pale, 0.3) if 3.6 < hue < 4.8 else pale
        rgb = [min(max(abs((hue - turn) % 6 - 3) - 1, 0), 1) for turn in (0, 2, 4)]
        out.append('#%02x%02x%02x' % tuple(int(round(255 * light * (pale + (1 - pale) * part))) for part in rgb))
    return out


def clean(new, old):
    """old with every usable value from new in it. Anything missing or senseless keeps its old value."""
    out = dict(old)
    for key, default in DEFAULTS.iteritems():
        value = new.get(key)
        if key in CHOICES:
            if value in CHOICES[key]:
                out[key] = CHOICES[key][CHOICES[key].index(value)]
            elif key in MARKS and own(value):
                out[key] = own(value)
        elif isinstance(default, list):
            if isinstance(value, list) and all(isinstance(v, int) for v in value):
                out[key] = value
        elif isinstance(value, (int, float)) and value - value == 0:        # true and false count as numbers here, NaN and Infinity do not
            out[key] = bool(value) if isinstance(default, bool) else int(round(value))
            if key in LIMITS:
                out[key] = min(max(out[key], LIMITS[key][0]), LIMITS[key][1])
            if key in ('big', 'small'):             # the plates are drawn for these sizes
                out[key] = int(round(out[key] / float(STEPS[key]))) * STEPS[key]
    return paint(out, old)


def flags(names):
    """The flags in the order of the menu; names: what the countries are called in the player's language."""
    plain = lambda name: reduce(lambda text, (a, b): text.replace(a, b), (('ț', 't'), ('Ț', 'T'), ('ș', 's'), ('Ș', 'S'), ('ă', 'a')), names[name])
    rest = [flag for flag in FLAGS[FIRST:] if flag[0] not in WORLD]
    return list(FLAGS[:FIRST]) + sorted(rest, key=lambda flag: plain(flag[0])) + [flag for flag in FLAGS if flag[0] in WORLD]


def paint(new, old):
    """The flag and the three colours always belong together. Another flag brings its colours; another colour makes the flag go."""
    flags = dict(FLAGS)
    now, before = [tuple(c[k] for k in MARKS) for c in (new, old)]
    if new['flag'] != old['flag'] and new['flag'] and (now == before or now in flags.values()):     # someone may write only the flag in config.json
        new.update(zip(MARKS, flags[new['flag']]))
    elif flags.get(new['flag']) != now:
        new['flag'] = FLAGS[0][0] if now == FLAGS[0][1] else ''
    return new


def step(key, value, more):
    """The next value up or down, where the menu's slider would also stop."""
    size, (low, high) = STEPS[key], LIMITS[key]
    return min(max((value // size + 1 if more else -(-value // size) - 1) * size, low), high)


def inside(x, y, shape, screen):
    """The place closest to x, y where the whole panel is on the screen. x counts from the middle, y from the top."""
    side, high, low = int(max(0, (screen[0] - shape.width) / 2.0)), int(shape.rise), int(max(0, screen[1] - shape.height))       # high: room for a hat
    return min(max(int(round(x)), -side), side), min(max(int(round(y)), high), low)


def to_page(config, themes=True):
    """The same values the way Mod configurator keeps them: a list's choice is its number, and the one after a mark's last is a colour of the player's own. themes: the
    page has them."""
    number = lambda key, value: CHOICES[key].index(value) if value in CHOICES[key] else len(CHOICES[key])
    return dict((key, number(key, value) if key in CHOICES else value) for key, value in config.iteritems() if key not in NOT_ON_PAGE and (themes or key not in FESTIVE))


def from_page(values):
    """A mark with a colour of the player's own keeps it: the page can only say that it has one."""
    out = dict(values)
    for key, options in CHOICES.iteritems():
        number = out.pop(key, None)
        if isinstance(number, (int, float)) and 0 <= number < len(options):
            out[key] = options[int(number)]
    return out


def template(t, themes=True):
    """The page. Its parts are plain dictionaries, so it does not depend on the version of the helper that builds them."""
    start = to_page(DEFAULTS)

    def part(kind, key, **more):
        label, tip = t[key]
        out = dict(more, type=kind, text=label, varName=key, value=start[key])
        if tip:
            out['tooltip'] = '{HEADER}%s{/HEADER}{BODY}%s{/BODY}' % (label, tip)
        return out

    def slider(key, unit=''):
        return part('Slider', key, minimum=LIMITS[key][0], maximum=LIMITS[key][1], snapInterval=STEPS[key], format='{{value}}' + unit, width=220)

    def menu(key, names):
        return part('Dropdown', key, options=[{'label': n} for n in names], width=220)

    return {'modDisplayName': t['title'], 'enabled': start['enabled'],
            'column1': [slider('size', '%'), slider('background', '%'), menu('mascot', t['mascots']), part('CheckBox', 'mascot_auto'), menu('colour', t['colours']), menu('gun', t['guns'])]
                       + [menu(mark, t['paints'] + (t['own_colour'],)) for mark in MARKS] + ([menu('theme', t['themes'])] + [part('CheckBox', key) for key in FESTIVE[1:]] if themes else []) + [part('CheckBox', 'locked', button={'text': t['reset'], 'width': 140, 'height': 25})],
            'column2': [menu('digits', t['styles']), slider('big', '%'), slider('small', '%'), part('CheckBox', 'only_random_battles'), part('CheckBox', 'show_change'), part('CheckBox', 'show_damage'),
                        menu('show_needed', t['needed']), part('CheckBox', 'reactions'), slider('sunglasses'), part('HotKey', 'key'), menu('icon', t['icons'])]}


def open_page(config, language, changed, pressed, themes):
    """Adds the page to Mod configurator. Gives back its API, or None when it is not installed."""
    try:
        from gui.modsSettingsApi import g_modsSettingsApi as api
    except ImportError:
        return None
    saved = api.setModTemplate(LINKAGE, template(texts(language), themes), changed, pressed)
    if saved != to_page(config, themes):
        api.updateModSettings(LINKAGE, to_page(config, themes))
    return api
