# Writes the panel's parts for a few battles as JSON, for source/marks-preview.js. Python 2.7, like the game.
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'marks', 'res', 'scripts', 'client'))
from lockdown_marks import core, panel, settings
BATTLES = json.loads(sys.argv[1])       # [[percent, average, damage, marks already earned, {a setting: its value; act: the name of a character's act, and at: which moment of it}], ...]
size, screen = float(sys.argv[2]), float(sys.argv[3]); out = []
for b in BATTLES:
    more = b.pop() if isinstance(b[-1], dict) else {}; c = settings.clean(more, dict(settings.DEFAULTS, size=size))
    p = panel.Panel(c['size'], screen, c['colour'], c['background'], not c['show_damage'] and c['show_needed'] == 'never', None, [c[k] for k in settings.MARKS], c['mascot'], c['gun'], c['digits'], c['big'], c['small'], c['theme'], c['festive_hat'], c['festive_gun'], c['festive_motion'], c['pattern'])
    m = core.build(*b); w = core.words(m, c['show_change'], c['show_damage'], c['show_needed'], c['reactions'], c['sunglasses'])
    scene, act = p.scene(m, w), p.act(more['act'], w['face']) if 'act' in more else []
    if act:
        scene = dict([(k, v) for k, v in scene.items() if k not in panel.FIGURE], **act[more['at'] % len(act)][1])
    if p.lively:            # at: what moves shows where it is after so many seconds
        for name, way in p.ways().items():
            t = more.get('after', 0) % sum(w[0] for w in way); box = p.spark(name)
            for before, now in zip(way[-1:] + way, way):
                if now[0] and t <= now[0]:
                    x, y, alpha = [a + (b - a) * t / now[0] for a, b in zip(before[1:], now[1:])]; scene[name] = (box[0], x, y) + tuple(box[3:]) + (alpha,); break
                t -= now[0]
    out.append({'moments': [seconds for seconds, _ in act], 'm': m, 'w': w, 'width': p.width, 'height': p.height, 'plate': p.plate / 100.0, 'parts': dict((k, (p.path(v[0]),) + tuple(v[1:]) + ((p.solid[v[0]],) if v[0] in panel.MIXED else ())) for k, v in scene.items())})
p = panel.Panel(size, screen)
print json.dumps({'set': p.set, 'width': p.width, 'height': p.height, 'scenes': out})
