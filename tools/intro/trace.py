# يحوّل شعار الجامعة الرسمي لمسارات (contours) علشان نبني منها المجسّم: python3 tools/intro/trace.py
import json, os
import numpy as np
from PIL import Image
import contourpy
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
im = Image.open(os.path.join(R, 'assets/img/logo.png')).convert('RGBA')
K = 6; W, H = im.size
bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); bg.alpha_composite(im)
a = np.asarray(bg.convert('RGB').resize((W * K, H * K), Image.BICUBIC)).astype(float) / 255
r, g, b = a[..., 0], a[..., 1], a[..., 2]
red, blue = np.clip(r - b, 0, 1) / .75, np.clip(b - r, 0, 1) / .8      # شدة كل لون
def rdp(p, e):
    if len(p) < 3: return p
    s, t = p[0], p[-1]; d = t - s; n = np.hypot(*d)
    q = np.abs(d[0] * (p[:, 1] - s[1]) - d[1] * (p[:, 0] - s[0])) / n if n > 1e-9 else np.hypot(*(p - s).T)
    i = int(q.argmax())
    return np.vstack([rdp(p[:i + 1], e)[:-1], rdp(p[i:], e)]) if q[i] > e else np.array([s, t])
area = lambda p: .5 * np.sum(p[:-1, 0] * p[1:, 1] - p[1:, 0] * p[:-1, 1])
def inside(pt, p):
    x, y = pt; c = False
    for (x1, y1), (x2, y2) in zip(p[:-1], p[1:]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c
CX, CY, SC = 143.2, 143.6, 100.0                                      # مركز الشعار، ووحدة القياس 100 بكسل
def shapes(m, eps, amin):
    ls = [l for l in contourpy.contour_generator(z=m).lines(.5) if np.allclose(l[0], l[-1])]
    ls = [rdp(l / K, eps) for l in ls]; ls = [l for l in ls if abs(area(l)) > amin and len(l) > 3]
    ls.sort(key=lambda l: -abs(area(l))); out = []
    for l in ls:
        host = [o for o in out if inside(l[0], o[0])]
        inner = host and not any(inside(l[0], h) for h in host[-1][1:])
        (host[-1] if inner else out).append(l if inner else [l])
    n = lambda l: [[round((x + .5 / K - CX) / SC, 4), round((CY - y - .5 / K) / SC, 4)] for x, y in l[:-1]]
    return [[n(l) for l in s] for s in out]
lo = red.copy(); lo[:int(163.6 * K)] = 0                               # ERU فقط؛ النجمة مرسومة لوحدها
star = [(555,288),(590,508),(795,405),(588,543),(795,642),(552,562),(551,748),(518,540),(335,642),(515,505),(333,404),(553,486)]
J = {'eru': shapes(lo, .12, 20),
     'star': [[round((x / 4 - CX) / SC, 4), round((CY - y / 4) / SC, 4)] for x, y in star]}
json.dump(J, open(os.path.join(R, 'tools/intro/logo.json'), 'w'), separators=(',', ':'))
# الكتابة الزرقاء زي ما هي من الشعار الرسمي (خطوطها أرفع من إنها تتجسّم): صورة شفافة بمقاس 3x
T = np.asarray(bg.convert('RGB').resize((W * 3, H * 3), Image.LANCZOS)).astype(float) / 255
al = np.clip((T[..., 2] - T[..., 0]) / .8, 0, 1)
out = np.zeros(T.shape[:2] + (4,), np.uint8); out[..., 2] = 200; out[..., 3] = (al * 255).round()
Image.fromarray(out, 'RGBA').quantize(64, method=Image.Quantize.FASTOCTREE).save(os.path.join(R, 'assets/img/logo-text.png'), optimize=True)
print({k: len(v) for k, v in J.items()}, W, H)
