# -*- coding: utf-8 -*-
"""Packs marks/ into the .wotmod the game loads. Run with Python 2.7: python build-marks.py [folder for the result]
The game reads only Python 2.7 bytecode, and only packages that are not compressed.
After the pictures were drawn anew, run node source/squeeze-pictures.js marks/res/gui/maps first: it makes the package 15% smaller."""
import marshal, os, re, struct, sys, zipfile
assert sys.version_info[:2] == (2, 7)
import imp
ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'marks')
meta = open(os.path.join(ROOT, 'meta.xml'), 'rb').read()
out = os.path.join(sys.argv[1] if len(sys.argv) > 1 else ROOT, 'lockdown5k.marks_%s.wotmod' % re.search('<version>(.+?)</version>', meta).group(1))
WHEN = (2026, 12, 23, 12, 0, 0)
with zipfile.ZipFile(out, 'w', zipfile.ZIP_STORED) as z:
    put = lambda name, data='': z.writestr(zipfile.ZipInfo(name, WHEN), data)
    put('meta.xml', meta)
    for folder, folders, files in os.walk(os.path.join(ROOT, 'res')):
        folders.sort()
        inside = os.path.relpath(folder, ROOT).replace(os.sep, '/')
        put(inside + '/')
        for name in sorted(files):
            data = open(os.path.join(folder, name), 'rb').read()
            if name.endswith('.py'):        # the name in the bytecode is the one inside the game, not this computer's
                code = compile(data.replace('\r\n', '\n'), (inside + '/' + name)[4:], 'exec')
                name, data = name + 'c', imp.get_magic() + struct.pack('<I', 0) + marshal.dumps(code)
            elif not name.endswith(('.png', '.html', '.css', '.js', '.json')):
                continue
            put(inside + '/' + name, data)
print out
