"""Trains the doodle model on Quick, Draw! (Google, CC BY 4.0) and writes doodle.bin + doodle.json for the site."""
import json, math, numpy as np, torch, torch.nn as nn, torch.nn.functional as F
torch.manual_seed(1); np.random.seed(1)
from PIL import Image, ImageDraw
# The first 12 are the ones on the buttons. There are no hearts in Quick, Draw!, so those are made here and left out of the test.
C = ("hamburger,car,envelope,hand,star,house,clock,bird,sailboat,lightning,microphone,book,"
     "pizza,ice cream,cake,donut,coffee cup,apple,bicycle,bus,traffic light,stop sign,moon,sun,cloud,snowman,mountain,rainbow,door,campfire,"
     "light bulb,duck,airplane,helicopter,butterfly,tree,pencil,eyeglasses,laptop,headphones,cell phone,yoga,smiley face,fish,key,calculator,"
     "camera,eye,syringe,diamond,spider,snake,mushroom,umbrella,cat,dog,flower,guitar,crown,heart").split(",")
R = np.random.default_rng(1)
def heart():
    t = np.linspace(0, 2 * math.pi, 60) + R.normal(0, .25); e = R.uniform(2.2, 3.4); lobe = R.uniform(.7, 1.4)
    x = np.sign(np.sin(t)) * np.abs(np.sin(t)) ** e * 16 * R.uniform(.8, 1.25); y = -(13 * np.cos(t) - 5 * lobe * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t))
    w = sum(R.normal(0, .5, (2, 1)) * np.sin(k * t + R.uniform(0, 6.3, (2, 1))) for k in (1, 2, 3, 5)); x, y = x + w[0], y + w[1] + x * R.normal(0, .08)
    cut = 60 - R.integers(0, 4); x, y = x[:cut], y[:cut]   # people rarely close it exactly
    k = 255 / max(np.ptp(x), np.ptp(y)) * 28 / 304 * 8
    x, y = (x - (x.max() + x.min()) / 2) * k + 112, (y - (y.max() + y.min()) / 2) * k + 112
    im = Image.new("L", (224, 224)); ImageDraw.Draw(im).line(list(zip(x, y)), 255, 12, "curve")
    return np.asarray(im.resize((28, 28), Image.BOX)).reshape(784)
def load(c):
    if c == "heart": return np.stack([heart() for _ in range(9500)])
    raw = np.fromfile(f"data/{c}.npy", np.uint8)
    head = 10 + int.from_bytes(raw[8:10].tobytes(), "little")   # the files are cut short, so np.load refuses them
    n = (len(raw) - head) // 784
    x = raw[head:head + n * 784].reshape(n, 784)
    return np.unique(x, axis=0)[np.random.permutation(len(np.unique(x, axis=0)))]   # no drawing can be in two splits
tr, va, te = [], [], []
for i, c in enumerate(C):
    x = load(c); te.append((x[:0 if c == "heart" else 1000], i)); va.append((x[1000:1500], i)); tr.append((x[1500:10000], i))
def pack(s):
    return (torch.tensor(np.concatenate([x for x, _ in s])).reshape(-1, 1, 28, 28), torch.tensor(np.concatenate([np.full(len(x), i) for x, i in s])))
tr, va, te = pack(tr), pack(va), pack(te)
D = "mps" if torch.backends.mps.is_available() else "cpu"
net = nn.Sequential(nn.Conv2d(1, 16, 5, padding=2), nn.ReLU(), nn.MaxPool2d(2), nn.Conv2d(16, 32, 5, padding=2), nn.ReLU(), nn.MaxPool2d(2),
    nn.Conv2d(32, 64, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), nn.Flatten(), nn.Dropout(.25), nn.Linear(64 * 9, 160), nn.ReLU(), nn.Dropout(.2), nn.Linear(160, len(C))).to(D)
def aug(x):
    n = len(x); a = torch.randn(n, device=D) * .16; s = 1 + torch.randn(n, device=D) * .08; sh = torch.randn(n, device=D) * .1
    th = torch.stack([torch.stack([a.cos() * s, -a.sin() * s + sh, torch.randn(n, device=D) * .05], 1), torch.stack([a.sin() * s, a.cos() * s, torch.randn(n, device=D) * .05], 1)], 1)
    x = F.grid_sample(x, F.affine_grid(th, x.shape, align_corners=False), align_corners=False)
    return (x * (1 + torch.rand(n, 1, 1, 1, device=D) * .5)).clamp(0, 1)
EP, BS = 22, 512
opt = torch.optim.AdamW(net.parameters(), 2e-3, weight_decay=1e-2); N = len(tr[0])
sch = torch.optim.lr_scheduler.OneCycleLR(opt, 4e-3, total_steps=EP * (N // BS))
def probs(x):
    net.eval()
    with torch.no_grad(): return torch.cat([net(b.to(D).float() / 255).softmax(1).cpu() for b in x.split(2000)])
for e in range(EP):
    net.train(); p = torch.randperm(N)
    for k in range(N // BS):
        i = p[k * BS:(k + 1) * BS]; l = F.cross_entropy(net(aug(tr[0][i].to(D).float() / 255)), tr[1][i].to(D), label_smoothing=.03)
        opt.zero_grad(); l.backward(); opt.step(); sch.step()
    if e % 4 == 3: print(e, round((probs(va[0]).argmax(1) == va[1]).float().mean().item(), 4), flush=True)
P = [p.detach().cpu() for p in net.parameters()]; out, meta = b"", []
for p in P:                                    # int8 weights, biases kept as float32 in the json
    if p.dim() > 1:
        s = p.abs().max().item() / 127; q = (p / s).round().to(torch.int8); out += q.numpy().tobytes()
        meta.append({"shape": list(p.shape), "scale": s}); p.data = q.float() * s
    else: meta[-1]["bias"] = [round(v, 6) for v in p.tolist()]
with torch.no_grad():
    for a, b in zip(net.parameters(), P): a.copy_(b.to(D))
p = probs(te[0]); ok = p.argmax(1) == te[1]; acc = ok.float().mean().item()
print("test", round(acc, 4), "n", len(ok), {c: round(ok[te[1] == i].float().mean().item(), 3) for i, c in enumerate(C)})
for t in (.4, .5, .6, .7, .8): m = p.max(1).values > t; print(t, "answers", round(m.float().mean().item(), 3), "right", round(ok[m].float().mean().item(), 4))
conf = [[0] * len(C) for _ in C]
for a, b in zip(te[1].tolist(), p.argmax(1).tolist()): conf[a][b] += 1
open("doodle.bin", "wb").write(out)
json.dump({"classes": C, "layers": meta, "test": len(ok), "right": int(ok.sum()), "confusion": conf}, open("doodle.json", "w"))
json.dump({"x": te[0][::2950].flatten(1).tolist(), "y": te[1][::2950].tolist(), "p": p[::2950].tolist()}, open("check.json", "w"))
print("params", sum(q.numel() for q in P), "bytes", len(out))
