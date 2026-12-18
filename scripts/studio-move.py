"""Studio slide: one continuous camera move from the empty set to the product set.

The two stills share one camera: `empty-set.jpg` is the clean plate of `products.jpg`
(same framing, same light, half the resolution). That lets us rebuild the shot as a
2.5D studio and move a virtual camera sideways through it:

  * wall + floor are one plate. A sideways move shears it the way a real slider does:
    the wall drifts slowly, the floor rushes faster the closer it is to the lens.
  * the standing products (desk calendar + boxed calendar) are cut out with a
    difference matte against the clean plate and move rigidly at the speed of the
    floor they stand on, so they slide across the wall behind them (parallax).
  * flat things (notebook, lavender, petals, shadows) stay painted on the floor.
  * the empty set sits to the right of the product set in the same studio; the gap
    between the two copies of the plate is filled row by row, so the crease and the
    light pools carry through.

Usage: python3 scripts/studio-move.py [--fmt 9x16|4x5] [--out out/studio-move.mp4]
"""

import argparse
import os
import subprocess

import cv2
import numpy as np
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "public", "studio")

# ---------------------------------------------------------------- set geometry
W, H = 1792, 2400            # product still (source px)
CREASE = 1036                # wall/floor line
K_WALL_TOP = 0.08            # wall top moves 8% faster than the crease (camera tilted down)
K_FLOOR = 0.60               # bottom edge of the still moves 60% faster than the crease
STAND_ROW = 1560             # where the calendar + box meet the floor
TRAVEL = 2200                # camera travel, in wall px (empty set -> product set)
CREASE_B_RIGHT = 1035        # the crease is not quite level: row at the product set's right edge
CREASE_A_LEFT = 1057         # ...and at the empty set's left edge (the two meet across the gap)

FPS = 30
DUR = 8.5


def k_row(y):
    """Relative image speed of a plate row for a sideways camera move (1 at the crease)."""
    y = np.asarray(y, np.float32)
    wall = 1.0 + K_WALL_TOP * (CREASE - y) / CREASE
    floor = 1.0 + K_FLOOR * (y - CREASE) / (H - CREASE)
    return np.where(y < CREASE, wall, floor).astype(np.float32)


K_STAND = float(k_row(STAND_ROW))


# ---------------------------------------------------------------- helpers
def blur(x, s):
    sx, sy = (s, s) if np.isscalar(s) else s
    return cv2.GaussianBlur(x, (0, 0), sigmaX=sx, sigmaY=sy)


def push_pull(img, known, levels=9):
    """Smoothly fill unknown pixels from known ones (mask-weighted pyramid)."""
    img = img * known[..., None]
    w = known.astype(np.float32)
    pyr = [(img, w)]
    for _ in range(levels):
        i, m = pyr[-1]
        if min(i.shape[:2]) < 4:
            break
        pyr.append((cv2.pyrDown(i), cv2.pyrDown(m)))
    i, m = pyr[-1]
    fill = i / np.maximum(m, 1e-6)[..., None]
    for i, m in reversed(pyr[:-1]):
        up = cv2.resize(fill, (i.shape[1], i.shape[0]), interpolation=cv2.INTER_LINEAR)
        mm = np.clip(m * 4, 0, 1)[..., None]
        fill = (i / np.maximum(m, 1e-6)[..., None]) * mm + up * (1 - mm)
    return fill


def harmonic_fill(img, known, scale=4):
    """Fill unknown pixels with a smooth membrane (Laplace solution) between the known ones.
    Solved coarse-to-fine at 1/16 and 1/4 resolution, then upsampled: the gaps here are
    plain studio paper, so only the low frequencies matter."""
    h, w = known.shape
    levels = []
    for f in (scale * 4, scale):
        sz = (max(2, w // f), max(2, h // f))
        kn = cv2.resize(known, sz, interpolation=cv2.INTER_AREA)
        val = cv2.resize(img * known[..., None], sz, interpolation=cv2.INTER_AREA) / np.maximum(kn, 1e-6)[..., None]
        levels.append((val, kn > 0.98))
    sol = None
    for (val, kn), iters in zip(levels, (2500, 500)):
        init = push_pull(val, kn.astype(np.float32)) if sol is None else cv2.resize(
            sol, (val.shape[1], val.shape[0]), interpolation=cv2.INTER_LINEAR)
        u = np.where(kn[..., None], val, init)
        free = ~kn
        for _ in range(iters):
            p = np.pad(u, ((1, 1), (1, 1), (0, 0)), mode="edge")
            avg = 0.25 * (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:])
            u[free] = avg[free]
        sol = u
    return cv2.resize(sol, (w, h), interpolation=cv2.INTER_CUBIC)


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def bezier_ease(x1, y1, x2, y2):
    """CSS-style cubic-bezier easing."""
    ts = np.linspace(0, 1, 4001)
    bx = 3 * (1 - ts) ** 2 * ts * x1 + 3 * (1 - ts) * ts**2 * x2 + ts**3
    by = 3 * (1 - ts) ** 2 * ts * y1 + 3 * (1 - ts) * ts**2 * y2 + ts**3
    return lambda p: np.interp(np.clip(p, 0, 1), bx, by)


# ---------------------------------------------------------------- build the set
def build_layers():
    prod = cv2.imread(os.path.join(SRC, "products.jpg")).astype(np.float32)
    empty = cv2.imread(os.path.join(SRC, "empty-set.jpg"))
    assert prod.shape[:2] == (H, W), prod.shape
    empty_up = cv2.resize(empty, (W, H), interpolation=cv2.INTER_LANCZOS4).astype(np.float32)

    # 1) register the clean plate to the product still (it is ~3 px off)
    g = lambda x: blur(cv2.cvtColor(x.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32), 6)
    gp, ge = g(prod), g(empty_up)
    rough = (np.abs(gp - ge) > 8).astype(np.uint8)
    valid = (cv2.dilate(rough, np.ones((41, 41), np.uint8)) == 0).astype(np.uint8)
    warp = np.eye(2, 3, dtype=np.float32)
    _, warp = cv2.findTransformECC(
        cv2.resize(gp, None, fx=0.5, fy=0.5), cv2.resize(ge, None, fx=0.5, fy=0.5), warp,
        cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-6),
        cv2.resize(valid, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_NEAREST), 5)
    warp[:, 2] *= 2
    plate = cv2.warpAffine(empty_up, warp, (W, H), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP,
                           borderMode=cv2.BORDER_REFLECT)

    # 2) match the plate's light to the product still (low-frequency offset field)
    diff = np.abs(blur(prod, 3) - blur(plate, 3)).max(2)
    bgzone = ~ndi.binary_dilation(diff > 8, iterations=30)
    offset = push_pull(blur(prod - plate, 12), bgzone.astype(np.float32))
    plate_b = np.clip(plate + blur(offset, 40), 0, 255)

    # 3) matte for the standing products
    P, Q = blur(prod, 1.0), blur(plate_b, 4) + 1
    r = P / Q
    rm = r.mean(2)
    shadow = ((r.max(2) - r.min(2)) < 0.22 * np.maximum(rm, 0.2)) & (rm < 1.08)
    d = np.abs(P - blur(plate_b, 1.0)).max(2)
    obj = ndi.binary_opening((d > 45), iterations=1)
    lab, n = ndi.label(obj)
    seed = lab == lab[1100, 600]                      # desk calendar + leaning box blob
    roi = ndi.binary_dilation(seed, iterations=6)
    cal = ndi.binary_opening(roi & (d > 40) & ~shadow, iterations=2)
    lab, n = ndi.label(cal)
    sz = ndi.sum(cal, lab, range(1, n + 1))
    cal = np.isin(lab, 1 + np.where(sz > 20000)[0])
    holes = ndi.binary_fill_holes(cal) & ~cal
    hl, hn = ndi.label(holes)
    hs = ndi.sum(holes, hl, range(1, hn + 1))
    cal = ndi.binary_closing(cal | np.isin(hl, 1 + np.where(hs < 12000)[0]), iterations=2)
    xx = np.arange(W)[None, :].repeat(H, 0)
    cal &= xx < 1066
    lab, n = ndi.label(cal)
    cal = lab == (1 + np.argmax(ndi.sum(cal, lab, range(1, n + 1))))
    # the box: deep reds read as "shadow" to the ratio test, so segment it by colour
    Bc, Gc, Rc = [blur(prod[..., i], 1.0) for i in range(3)]
    poly = np.zeros((H, W), np.uint8)
    cv2.fillPoly(poly, [np.array([[956, 889], [1412, 667], [1711, 1309], [1259, 1522]], np.int32)], 1)
    box = ndi.binary_dilation(poly > 0, iterations=40) & (((Rc - Bc) > 22) | ((Rc + Gc + Bc) / 3 > 115))
    box = ndi.binary_opening(box, iterations=2)
    lab, n = ndi.label(box)
    box = ndi.binary_fill_holes(lab == (1 + np.argmax(ndi.sum(box, lab, range(1, n + 1))))) & (xx >= 1060)
    stand = cal | box

    inner = ndi.binary_dilation(stand, iterations=5)
    alpha = blur(ndi.binary_dilation(stand, iterations=7).astype(np.float32), 1.2)
    alpha[inner] = 1.0
    stand_rgba = np.dstack([prod, alpha])

    # 4) floor layer of the product set: product still with the standing pieces removed. The
    #    hidden floor is the clean plate darkened by the shadow around it (membrane fill), so
    #    the parallax reveals shadowed floor, not a bright hole
    shade = harmonic_fill(prod - plate_b, (~inner).astype(np.float32), scale=2)
    floor_b = np.where(inner[..., None], np.clip(plate_b + shade, 0, 255), prod)

    return prod, empty_up, plate_b, floor_b, stand_rgba


def extend_stems(floor_b, pano, y0, length=270):
    """Lavender stems leave the product still on its right edge. Grow them on (gently bowed,
    tapering, snipped end) so the camera never reveals a stem chopped by the image border."""
    f = blur(floor_b, 0.8)
    green = np.clip((f[..., 1] - 0.5 * (f[..., 0] + f[..., 2]) - 2.0) / 12.0, 0, 1)   # BGR
    rows = np.where(green[:, W - 14:W - 2].max(1) > 0.5)[0]
    if rows.size == 0:
        return
    rng = np.random.default_rng(3)
    for gidx in np.split(rows, np.where(np.diff(rows) > 3)[0] + 1):
        if gidx.size < 2:
            continue
        # centre line over the last 90 columns, tracked from the edge inwards
        yc_edge = float(np.average(gidx, weights=green[gidx, W - 8]+1e-3))
        xs, ys = [], []
        yc = yc_edge
        for c in range(W - 4, W - 94, -1):
            lo, hi = int(yc) - 6, int(yc) + 7
            col = green[lo:hi, c]
            if col.max() < 0.4:
                break
            yc = lo + float(np.average(np.arange(col.size), weights=col ** 2))
            xs.append(c)
            ys.append(yc)
        if len(xs) < 20:
            continue
        slope, icpt = np.polyfit(xs, ys, 1)
        # cross-section of the stem a few px inside the edge (colour + coverage)
        x_s = W - 6
        y_s = slope * x_s + icpt
        offs = np.arange(-6, 7)
        prof = np.stack([floor_b[int(round(y_s + o)), x_s - 2:x_s + 2].mean(0) for o in offs])
        cov = np.stack([green[int(round(y_s + o)), x_s - 2:x_s + 2].mean() for o in offs])
        cov = np.clip(cov / max(cov.max(), 1e-3), 0, 1) ** 1.2
        bow = rng.uniform(-3.0, 3.0)
        shade = 1 + 0.06 * np.convolve(rng.normal(0, 1, length + 40), np.ones(40) / 40, "same")[:length]
        for i in range(length):
            u = W + i
            t = i / length
            taper = 1.0 - smoothstep(0.9, 1.0, t)
            width = 1.0 - 0.3 * t
            y_c = slope * u + icpt + bow * 4 * t * (1 - t) - bow * 0  # slight bow
            for j, o in enumerate(offs):
                aa = cov[j] * taper
                if aa <= 0.02:
                    continue
                yy = y_c + o * width
                yi = int(np.floor(yy))
                fy = yy - yi
                col = prof[j] * shade[i]
                for yk, wk in ((yi, 1 - fy), (yi + 1, fy)):
                    pr = yk - y0
                    if 0 <= pr < pano.shape[0] and u < pano.shape[1]:
                        pano[pr, u] = pano[pr, u] * (1 - aa * wk) + col * aa * wk
            # a faint contact shadow a few px below the stem
            for dy, sa in ((3, 0.10), (4, 0.08), (5, 0.05)):
                pr = int(round(y_c + 2 * width + dy)) - y0
                if 0 <= pr < pano.shape[0] and u < pano.shape[1]:
                    pano[pr, u] *= 1 - sa * taper


def build_pano(floor_b, floor_b_clean, empty_up, y_top, y_bot):
    """Wide studio plate in 'slide space': row y of the plate is shown at screen x = u - c*k(y).
    Product set at u in [0, W); empty set at u in [TRAVEL*k(y), TRAVEL*k(y) + W)."""
    rows = np.arange(y_top, y_bot)
    k = k_row(rows)
    width = int(np.ceil(TRAVEL * k.max())) + W + 8
    R = rows.size
    r0, r1 = -y_top, -y_top + H
    pano = np.zeros((R, width, 3), np.float32)
    known = np.zeros((R, width), np.float32)

    pano[r0:r1, :W] = floor_b
    known[r0:r1, :W] = 1
    for i in range(H):
        rr = r0 + i
        off = TRAVEL * k[rr]
        o = int(np.floor(off))
        f = off - o
        row = empty_up[i]
        pano[rr, o + 1:o + W] = row[1:] * (1 - f) + row[:-1] * f
        known[rr, o + 1:o + W] = 1

    # light profile of the set: B's right edge and A's left edge, morphed across the gap so the
    # wall/floor crease runs on as one line (it sits 22 px lower on A's left than on B's right)
    def edge_profile(img, crease):
        p = img.mean(1)
        # only the broad light: blur wall and floor separately so the crease stays crisp, and
        # the window-light patches are left to the membrane fill (else they smear into bars)
        ci = int(round(crease))
        p = np.concatenate([blur(p[:ci][:, None, :], (0.1, 60))[:, 0], blur(p[ci:][:, None, :], (0.1, 60))[:, 0]])
        p = np.concatenate([np.repeat(p[:1], r0, 0), p, np.repeat(p[-1:], R - r1, 0)])
        fall = np.ones(R, np.float32)
        fall[:r0] = 1 - 0.18 * (np.arange(r0)[::-1] + 1) / max(1, r0)      # wall darkens upward
        fall[r1:] = 1 - 0.10 * (np.arange(R - r1) + 1) / max(1, R - r1)    # floor edge falls off
        return (p * fall[:, None]).astype(np.float32)

    prof_b = edge_profile(floor_b_clean[:, W - 200:W], CREASE_B_RIGHT)
    prof_a = edge_profile(empty_up[:, 0:200], CREASE_A_LEFT)
    yy = rows.astype(np.float32)[:, None]
    uu = np.arange(width, dtype=np.float32)[None, :]
    t = np.clip((uu - W) / np.maximum(TRAVEL * k[:, None] - W, 1.0), 0, 1)
    t = t * t * (3 - 2 * t)
    yc = CREASE_B_RIGHT + (CREASE_A_LEFT - CREASE_B_RIGHT) * t
    yb = (yy - (yc - CREASE_B_RIGHT)).ravel()
    ya = (yy - (yc - CREASE_A_LEFT)).ravel()
    prof = np.empty((R, width, 3), np.float32)
    for ch in range(3):
        pb = np.interp(yb, rows, prof_b[:, ch]).reshape(R, width)
        pa = np.interp(ya, rows, prof_a[:, ch]).reshape(R, width)
        prof[..., ch] = pb * (1 - t) + pa * t
    del yb, ya, t, yc

    resid = pano - prof
    fill = harmonic_fill(resid, known)
    rng = np.random.default_rng(7)
    tex = blur(rng.normal(0, 1, (R, width)).astype(np.float32), 1.1) * 4.2
    synth = (prof + fill) + tex[..., None]
    w = known * np.clip(2 * blur(known, 2.0) - 1, 0, 1)                # ~3 px blend into the fill
    w[r0:r1, :W] = 1.0                                                  # product set stays exact
    pano = pano * w[..., None] + synth * (1 - w[..., None])
    extend_stems(floor_b, pano, y_top)
    return pano, rows


# ---------------------------------------------------------------- camera
def camera(t):
    """(c, zoom, cx, cy) at time t. c = camera offset in wall px: TRAVEL = empty set, 0 = products.

    The slide opens as a slow creep across the empty set (~1 s), peaks around 2.3 s, brings the
    products fully into frame by ~4.2 s and lands softly at ~5.6 s; a slow push-in overlaps the
    landing so the shot never dead-stops.
    """
    slide = bezier_ease(0.5, 0.0, 0.3, 1.0)
    c = TRAVEL * (1 - slide(t / 5.8))
    push = bezier_ease(0.4, 0.0, 0.3, 1.0)((t - 4.0) / (DUR - 4.0))
    zoom = 1.0 + 0.065 * push
    return float(c), float(zoom), float(W / 2 + 46 * push), float(H / 2 + 50 * push)


FORMATS = {"9x16": (1080, 1920), "4x5": (1080, 1350)}


def render(fmt, out, stills=None):
    ow, oh = FORMATS[fmt]
    frame_h = W * oh / ow                 # frame height in source px at zoom 1
    cy = H / 2                            # frame centre at zoom 1 (the push drifts it a little)
    y_top = int(np.floor(cy - frame_h / 2)) - 6
    y_bot = int(np.ceil(cy + frame_h / 2)) + 6
    y_top, y_bot = min(y_top, -2), max(y_bot, H + 2)
    print("building layers ...", flush=True)
    prod, empty_up, plate_b, floor_b, stand = build_layers()
    pano, rows = build_pano(floor_b, plate_b, empty_up, y_top, y_bot)
    print("pano", pano.shape, "k_stand", round(K_STAND, 3), flush=True)

    S = W / ow
    X, Y = np.meshgrid(np.arange(ow, dtype=np.float32), np.arange(oh, dtype=np.float32))
    rng = np.random.default_rng(11)
    vig = 1 - 0.22 * smoothstep(0.55, 1.25, np.hypot((X - ow / 2) / (ow / 2), (Y - oh / 2) / (oh / 2) * 0.85))

    def sample(t):
        c, z, cx, cy = camera(t)
        sx = cx + (X - ow / 2) * S / z
        sy = cy + (Y - oh / 2) * S / z
        ky = k_row(sy)
        bgf = cv2.remap(pano, sx + c * ky, sy - y_top, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        fg = cv2.remap(stand, sx + c * K_STAND, sy, cv2.INTER_CUBIC,
                       borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
        a = np.clip(fg[..., 3:4], 0, 1)
        return fg[..., :3] * a + bgf * (1 - a)

    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    if stills:
        for t in stills:
            img = sample(t) * vig[..., None]
            cv2.imwrite(f"{out}-t{t:04.2f}.png", np.clip(img, 0, 255).astype(np.uint8))
            print("still", t, camera(t), flush=True)
        return
    ff = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgr24",
         "-s", f"{ow}x{oh}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow",
         "-crf", "15", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out],
        stdin=subprocess.PIPE)

    n = int(round(DUR * FPS))
    k_screen_max = float(k_row(cy + frame_h / 2))
    for f in range(n):
        t = f / FPS
        # 180-degree shutter: integrate over half a frame, enough samples for smooth streaks
        c0 = camera(t - 0.25 / FPS)[0]
        c1 = camera(t + 0.25 / FPS)[0]
        streak = abs(c1 - c0) * k_screen_max / S
        ns = int(np.clip(np.ceil(streak / 0.9), 1, 40))
        acc = np.zeros((oh, ow, 3), np.float32)
        for s in range(ns):
            ts = t + ((s + 0.5) / ns - 0.5) * 0.5 / FPS if ns > 1 else t
            acc += sample(ts)
        img = acc / ns
        img *= vig[..., None]
        grain = blur(rng.normal(0, 1, (oh, ow)).astype(np.float32), 0.7) * 3.0
        img += grain[..., None]
        ff.stdin.write(np.clip(img + 0.5, 0, 255).astype(np.uint8).tobytes())
        if f % 15 == 0:
            print(f"frame {f}/{n}  c={c0:.0f}  samples={ns}", flush=True)
    ff.stdin.close()
    ff.wait()
    print("wrote", out)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--fmt", default="9x16", choices=list(FORMATS))
    ap.add_argument("--out", default=None)
    ap.add_argument("--stills", default=None, help="comma-separated times: dump stills instead of video")
    args = ap.parse_args()
    out = args.out or os.path.join(ROOT, "out", f"studio-move-{args.fmt}.mp4")
    stills = [float(x) for x in args.stills.split(",")] if args.stills else None
    render(args.fmt, out, stills)
