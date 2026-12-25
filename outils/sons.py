"""Bande sonore propre à « La Place du pauvre », entièrement synthétisée (aucun échantillon externe,
aucun son repris des autres jeux). Identité : la porcelaine et les couverts, le bois, le vent de montagne, la voix."""
import numpy as np, os, subprocess, wave
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'snd')
r = np.random.default_rng(1969)
T = lambda d: np.arange(int(d * SR)) / SR
sin = lambda f, t, p=0: np.sin(2 * np.pi * f * t + p)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def bp(x, a, b, o=2):
    if a and b: return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x, axis=0)
    return sosfilt(butter(o, b or a, 'low' if b else 'high', fs=SR, output='sos'), x, axis=0)
def nrm(x, p=1.): return x / (np.abs(x).max() + 1e-9) * p
def bruit(d): return r.normal(size=int(d * SR))
def env(d, a, k): t = T(d); return np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) * k)
def cloche_env(d, c, l): return np.exp(-((T(d) - c) / l) ** 2)
def put(b, x, t, g=1.):
    i = max(0, int(t * SR)); n = min(len(x), len(b) - i)
    if n > 0: b[i:i + n] += x[:n] * g
def zeros(d): return np.zeros(int(d * SR))
def st(x, p=.5): return np.stack([x * np.cos(p * 1.5708), x * np.sin(p * 1.5708)], 1) * 1.2
def rev(x, d=2.0, mix=.35, sombre=3200):
    x = x if x.ndim == 2 else np.stack([x, x], 1)
    x = np.concatenate([x, np.zeros((int(d * SR), 2))])
    t = T(d); out = x * (1 - mix)
    for c in (0, 1):
        h = bp(bruit(d) * np.exp(-t * 6 / d), 90, sombre, 1); h /= np.sqrt((h ** 2).sum())
        out[:, c] += fftconvolve(x[:, c], h)[:len(x)] * mix
    return out
def save(n, x, p=.9, br=None, fo=.02):
    x = nrm(x, p); k = int(fo * SR)
    if k: x[-k:] = (x[-k:].T * np.linspace(1, 0, k)).T
    ch = 1 if x.ndim == 1 else 2; f = f'/tmp/lpp_{n}.wav'
    with wave.open(f, 'wb') as w:
        w.setnchannels(ch); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f, '-b:a', br or ('80k' if ch == 1 else '128k'), f'{OUT}/{n}.mp3'], check=True)
    os.remove(f)

# --- briques -------------------------------------------------------------
def modes(d, liste, contact=0., a=900, b=7000):
    """Objet frappé : (fréquence, amortissement, force) pour chaque mode, plus le choc lui-même."""
    t = T(d); x = zeros(d)
    for f, k, g in liste: x += g * sin(f * (1 + r.uniform(-.004, .004)), t, r.uniform(0, 6)) * np.exp(-t * k)
    if contact: x += contact * bp(bruit(d), a, b) * np.exp(-t * 220)
    return x * np.minimum(1, t / .0008)
def porcelaine(f=1900, d=1.2, k=5.): return modes(d, [(f, k, 1), (f * 2.32, k * 1.7, .55), (f * 4.25, k * 3, .3), (f * 6.6, k * 5, .12)], .35)
def verre(f=1250, d=3., k=1.3): return modes(d, [(f, k, 1), (f * 1.003, k, .8), (f * 2.76, k * 2.4, .25), (f * 5.4, k * 4, .08)], .2)
def bois(f=190, d=.5, k=18.): return modes(d, [(f, k, 1), (f * 1.71, k * 1.5, .6), (f * 2.94, k * 2.2, .35), (f * 4.6, k * 4, .15)], .5, 200, 2600)

def voix(d, f0, formes, souffle=.1, rauque=0.):
    """Source glottale (dents de scie à hauteur variable) filtrée par des formants."""
    n = int(d * SR); f = np.broadcast_to(f0, (n,)).astype(float) if np.ndim(f0) else np.full(n, float(f0))
    f = f * (1 + .012 * bp(r.normal(size=n), None, 12) * 6 + rauque * bp(r.normal(size=n), None, 45) * 4)
    ph = np.cumsum(f) / SR; src = 2 * (ph % 1) - 1
    src = src * (1 + rauque * np.sign(sin(.5, ph))) + souffle * r.normal(size=n) * 1.5
    return nrm(sum(g * bp(src, max(40, fc - bw / 2), fc + bw / 2) for fc, bw, g in formes))

def circ(n, gain):  # bruit périodique : la boucle n'a pas de couture
    F = np.fft.rfft(r.normal(size=n)); f = np.fft.rfftfreq(n, 1 / SR)
    return nrm(np.fft.irfft(F * gain(f), n))
bande = lambda a, b, p=4: (lambda f: 1 / np.sqrt(1 + (a / np.maximum(f, 1)) ** p) / np.sqrt(1 + (f / b) ** p))
def houle(n, k, profondeur):  # modulation lente, elle aussi périodique
    t = np.arange(n) / n; x = sum(sin(int(q), t, r.uniform(0, 6)) / (i + 1) for i, q in enumerate(k))
    return 1 + profondeur * x / 2
def tenu(n, f): return round(f * n / SR) * SR / n  # fréquence à nombre entier de cycles
def archet(n, f, h=9, vib=.004, vf=5.):
    t = np.arange(n) / SR; f = tenu(n, f); v = vib * f / tenu(n, vf) * sin(tenu(n, vf), t)
    return sum(np.sin(2 * np.pi * k * f * t + k * v + k * k) / k ** 1.15 for k in range(1, h))

# --- ambiances en boucle ---------------------------------------------------
def nappes():
    n = SR * 30
    # bourdon de vielle : quinte grave frottée, qui respire
    L = archet(n, 73.4) * houle(n, (2, 5), .5) + .7 * archet(n, 110) * houle(n, (3, 7), .6)
    R = archet(n, 73.9) * houle(n, (3, 4), .5) + .7 * archet(n, 109.4) * houle(n, (2, 9), .6)
    vent = circ(n, bande(180, 700)) * houle(n, (3, 11), .9)
    save('drone1', np.stack([nrm(L) + .6 * vent, nrm(R) + .6 * np.roll(vent, SR * 3)], 1), .7, '112k', 0)
    # tension : grappe serrée de cordes aiguës
    x = sum(archet(n, f, 5, .006, 6.3) * houle(n, (i + 2, i + 9), .8) for i, f in enumerate((311, 329.6, 349, 466)))
    y = sum(archet(n, f, 5, .006, 5.7) * houle(n, (i + 3, i + 8), .8) for i, f in enumerate((312, 330.5, 348, 494)))
    save('drone2', bp(np.stack([x, y], 1), 200, 3800), .65, '112k', 0)

def poursuite():
    bpm = 168; pas = 60 / bpm / 2; N = 32; n = int(round(N * pas * SR)); x = zeros(n / SR + 1)
    casserole = lambda f: modes(.5, [(f, 14, 1), (f * 1.53, 18, .7), (f * 2.41, 25, .5), (f * 3.9, 40, .2)], .6, 500, 5000)
    for i in range(N):
        m = [50, 50, 51, 50, 50, 56, 55, 51][i % 8] + (12 if i >= 24 and i % 2 else 0)
        d = T(pas * .9); note = sum(sin(hz(m) * k, d, k) / k for k in range(1, 12)) * np.minimum(1, d / .012) * np.exp(-d * 9)
        put(x, note, i * pas, 1.0)
        if i % 4 == 0: put(x, modes(.5, [(58, 9, 1), (92, 14, .6)], .3, 80, 900), i * pas, 2.4)
        if i % 8 in (3, 6): put(x, casserole(720 if i % 8 == 3 else 540), i * pas, .9)
    y = x[:n].copy(); y[:len(x) - n] += x[n:]
    y = y + .25 * circ(n, bande(1800, 6000)) * houle(n, (16, 32), .9)
    save('poursuite', np.stack([y, np.roll(y, 300)], 1), .85, '128k', 0)

def vent_fente():  # « courant » : le vent qui siffle sous les portes
    n = SR * 8; t = np.arange(n) / SR
    x = .9 * circ(n, bande(140, 520)) * houle(n, (2, 5), .8)
    for f, k in ((610, (1, 3)), (880, (2, 7))): x += .35 * circ(n, lambda q: np.exp(-((q - f) / 18) ** 2)) * np.maximum(0, houle(n, k, 1.6))
    save('courant', x, .55, '64k', 0)

def feu():
    n = SR * 9; x = np.stack([circ(n, bande(60, 380)) * .25, circ(n, bande(60, 380)) * .25], 1)
    for _ in range(260):
        g = r.uniform(.001, .009); c = bp(bruit(g), r.uniform(900, 2500), r.uniform(4000, 9000)) * np.exp(-T(g) * 400)
        i = r.integers(0, n - len(c)); p = r.random(); a = r.random() ** 3
        x[i:i + len(c)] += st(c, p) * a * 1.4
    save('feu', x, .75, '112k', 0)

def respiration():  # « respire » : la joueuse retient son souffle, cachée
    d = 8.; x = zeros(d)
    for k in range(4):
        for dec, dur, a, b, g in ((0, .75, 900, 3200, .55), (1.0, .85, 350, 1600, 1.0)):
            q = bp(bruit(dur), a, b) * np.sin(np.pi * T(dur) / dur) ** 1.6
            q *= 1 + .5 * sin(r.uniform(9, 13), T(dur)) * (dec > 0)  # tremblement à l'expiration
            put(x, q, k * 2.0 + dec, g)
    save('respire', x, .6, '64k', 0)

def tic():  # « tictac » : balancier lent d'une comtoise
    x = zeros(4.)
    for i in range(4): put(x, bois(430 if i % 2 else 320, .18, 45), i * 1.0 + .05, 1 if i % 2 == 0 else .7)
    save('tictac', x, .6, '64k', 0)

def etoffe():  # « velours » : la nappe qui traîne sur le plancher
    n = SR * 20; x = circ(n, bande(250, 2400)) * np.maximum(0, houle(n, (13, 29, 47), 1.7))
    y = circ(n, bande(250, 2400)) * np.maximum(0, houle(n, (11, 31, 43), 1.7))
    save('velours', np.stack([x, y], 1), .6, '96k', 0)

def aube():  # carillon calme, mélodie originale
    pas = .8; air = [62, 69, 67, 66, 62, 64, 66, 0, 67, 74, 73, 69, 67, 66, 64, 0, 62, 66, 69, 74, 71, 69, 66, 0, 64, 67, 66, 64, 62, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    n = int(len(air) * pas * SR); x = zeros(n / SR + 6)
    for i, m in enumerate(air):
        if not m: continue
        put(x, modes(4., [(hz(m + 12), 1.1, 1), (hz(m + 12) * 2.01, 2.2, .3), (hz(m + 12) * 3.02, 4, .1)]), i * pas, .5)
        if i % 8 == 0: put(x, modes(6., [(hz(50), .6, 1), (hz(57), .8, .6)]), i * pas, .35)
    y = x[:n].copy(); y[:len(x) - n] += x[n:]
    save('aube', np.stack([y, np.roll(y, 900)], 1), .7, '128k', 0)

# --- la Convive --------------------------------------------------------------
def signature():
    """Son arrivée : le bord d'un verre qui chante, puis trois coups de fourchette sur une assiette."""
    d = 4.2; x = zeros(d); t = T(d)
    chant = (sin(932, t) + .7 * sin(938.5, t) + .3 * sin(2210, t)) * np.minimum(1, t / 1.4) ** 2 * np.exp(-np.maximum(0, t - 1.6) * 1.6)
    x += .35 * chant
    for i, q in enumerate((1.5, 2.12, 2.62)): put(x, porcelaine(2350 - 90 * i, 1.4, 4.2), q, .8 + .25 * i)
    racle = bp(bruit(.7), 2600, 6000) * cloche_env(.7, .35, .2) * (1 + sin(63, T(.7)))
    put(x, racle, 3.05, .3)
    save('arrivee', rev(x, 2.6, .45, 6000), .85)

def couverts():  # vaisselle qui frémit (remplace les anciens grelots)
    for v in range(4):
        x = zeros(2.4)
        for _ in range(9 + v * 2):
            f = r.choice((2100, 2650, 3150, 3900)) * r.uniform(.96, 1.04)
            put(x, porcelaine(f, .5, 13), abs(r.normal(.3, .22)), r.uniform(.2, 1))
        save(f'couverts{v + 1}', rev(x, 1.1, .3, 7000), .7)

def pas_elle():  # pieds nus, lourds, puis le bas de la nappe qui suit
    for v in range(3):
        x = zeros(1.5)
        put(x, modes(.6, [(52 + 6 * v, 9, 1), (101 + 9 * v, 16, .5)]), .02, 1.3)
        claque = bp(bruit(.09), 250, 1500) * np.exp(-T(.09) * 55); put(x, claque, .02, .9)
        put(x, bois(128 + 14 * v, .5, 13), .05, .5)
        grince = voix(.34, np.linspace(210 + 30 * v, 150, int(.34 * SR)), [(700, 260, 1), (1500, 300, .5)], .02, .25) * np.sin(np.pi * T(.34) / .34)
        put(x, grince, .12, .16)
        traine = bp(bruit(.8), 300, 2600) * cloche_env(.8, .35, .2); put(x, traine, .35, .3)
        save(f'pas_lui{v + 1}', rev(x, 1.3, .3), .95)

def souffle():  # une gorge sèche qui cherche l'air : claquements de langue et râle aspiré
    for v in range(3):
        d = 3.6 + .4 * v; x = zeros(d)
        asp = voix(1.5, np.linspace(61 + 5 * v, 78 + 5 * v, int(1.5 * SR)), [(520, 180, 1), (1180, 240, .7), (2600, 500, .3)], .6, .5) * np.sin(np.pi * T(1.5) / 1.5) ** .8
        put(x, asp, .1, .8)
        for _ in range(3 + v):
            put(x, modes(.06, [(r.uniform(500, 900), 90, 1), (r.uniform(1800, 2600), 140, .4)], .6), r.uniform(1.7, 2.4), r.uniform(.3, .7))
        exp = voix(1.3, np.linspace(92, 55, int(1.3 * SR)), [(380, 150, 1), (900, 200, .5)], .9, .3) * np.sin(np.pi * T(1.3) / 1.3) ** 1.5
        put(x, exp, 2.1 + .2 * v, .55)
        save(f'souffle_lui{v + 1}', rev(x, 1.2, .25), .8)

def cri():
    """Le sursaut : une voix de femme affamée qui monte et se brise, de la vaisselle qui éclate, un coup sourd."""
    d = 3.2; n = int(d * SR); t = T(d)
    f = np.interp(t, [0, .09, .5, 1.3, 2.2, d], [310, 870, 1010, 930, 420, 180])
    haut = voix(d, f, [(1050, 320, 1), (1750, 420, .9), (3100, 700, .7), (4300, 900, .35)], .35, .55)
    bas = voix(d, f * .247, [(430, 200, 1), (820, 260, .8), (2300, 500, .3)], .25, .9)
    x = np.tanh(2.6 * (haut + .75 * bas)) * np.minimum(1, t / .015) * np.interp(t, [0, 1.6, 2.4, d], [1, .9, .4, 0])
    for _ in range(26): put(x, porcelaine(r.uniform(1400, 5200), .7, r.uniform(9, 20)), abs(r.normal(0, .09)), r.uniform(.25, .8))
    put(x, modes(1.5, [(38, 3, 1), (57, 4, .7), (91, 7, .4)], 1.2, 60, 4000), 0, 1.4)
    save('cri', rev(np.tanh(x * 1.2), 1.8, .22, 6500), .98, '160k')
    # deux ponctuations : table renversée, puis accord de cordes frottées trop fort
    x = zeros(2.5); put(x, modes(2., [(44, 3, 1), (73, 5, .6)], 1.5, 60, 2500), 0, 1.5)
    for q in range(7): put(x, bois(r.uniform(110, 330), .6, 10), r.uniform(0, .35), r.uniform(.4, 1))
    for q in range(14): put(x, porcelaine(r.uniform(1300, 4500), .9, 8), r.uniform(.02, .55), r.uniform(.15, .5))
    save('choc1', rev(x, 2.6, .35), .97)
    d = 3.; t = T(d); x = sum(sum(sin(f * k, t + .0006 * sin(7 + i, t), k * i) / k for k in range(1, 9)) for i, f in enumerate((155.6, 164.8, 220, 233, 622)))
    x = x * np.minimum(1, t / .02) * np.exp(-t * 1.3) * (1 + .35 * sin(11, t)); put(x, verre(1975, 2.5, 1.6), 0, 2.5)
    save('choc2', rev(x, 2.6, .4, 5000), .92)
    q = voix(.55, np.linspace(260, 430, int(.55 * SR)), [(800, 400, 1), (1500, 500, .7), (2800, 900, .4)], 2.2) * env(.55, .03, 6)
    save('sursaute', q, .75)  # le hoquet de la joueuse

def elle_divers():
    x = zeros(3.)
    for q, dur in ((.05, .22), (.38, .18), (.66, .55), (1.7, .9)):
        s = bp(bruit(dur), 500, 3600) * np.sin(np.pi * T(dur) / dur) ** .7 * (1 + .6 * sin(31, T(dur)))
        put(x, s, q, .8); put(x, voix(dur, 72, [(600, 200, 1), (1400, 300, .5)], .3, .6) * np.sin(np.pi * T(dur) / dur), q, .25)
    save('renifle', rev(x, .9, .2), .75)
    x = zeros(2.)  # la tête qui pivote : bois vert qu'on tord
    for i in range(34):
        q = (i / 34) ** .7 * 1.5; put(x, modes(.05, [(r.uniform(300, 700), 120, 1), (r.uniform(1500, 3200), 200, .5)], .7), q + r.uniform(0, .02), r.uniform(.3, 1))
    put(x, verre(1480, 1.6, 2.5), .1, .12)
    save('tourne_tete', rev(x, 1.2, .25), .8)
    for v in range(3):  # ongles dans le bois
        d = 6.; x = zeros(d)
        for _ in range(3):
            dur = r.uniform(.8, 1.7); f = r.uniform(34, 60)
            s = bp(bruit(dur), 700 + 250 * v, 3800) * np.maximum(0, sin(f, T(dur) + .002 * sin(3, T(dur)))) ** 3 * np.sin(np.pi * T(dur) / dur)
            put(x, s, r.uniform(0, d - dur - .4), 1); put(x, bois(95 + 20 * v, .4, 14), r.uniform(0, 4), .3)
        save(f'racle{v + 1}', rev(x, 1.6, .35), .75)

# --- la maison, l'église, le village -----------------------------------------
def portes():
    x = zeros(5.4)  # trois coups : phalanges sur du chêne épais
    for i, q in enumerate((.02, .87, 1.72)):
        put(x, modes(1.2, [(86, 9, 1), (143, 12, .8), (262, 20, .45), (511, 40, .2)], .9, 150, 1800), q, 1 + .12 * i)
        put(x, porcelaine(3300, .4, 16), q + .09, .03)  # la vaisselle du buffet répond
    save('coups', rev(x, 2.0, .3, 2400), .95)
    d = 3.; t = T(d)
    f = np.interp(t, [0, .6, 1.3, 2.1, d], [46, 88, 61, 134, 92])
    g = voix(d, f, [(640, 130, 1), (1210, 180, .8), (2480, 300, .5)], .03, .35) * np.interp(t, [0, .15, 1.2, 1.5, 2.6, d], [0, 1, .25, .9, .7, 0])
    put(g, bois(150, .3, 25), 2.65, .5)
    save('porte_grince', rev(g, 1.1, .25), .7)
    x = zeros(1.6); put(x, modes(1.4, [(62, 6, 1), (118, 9, .7), (231, 15, .4)], 1.4, 100, 3000), .02)
    put(x, modes(.4, [(1730, 22, 1), (2870, 30, .5)], .4), .1, .25); save('porte_claque', rev(x, 1.8, .35), .95)
    x = zeros(1.1)  # loquet qui résiste
    for q in (.02, .2, .52): put(x, modes(.3, [(940, 35, 1), (2140, 50, .6)], .5), q, .7); put(x, bois(170, .3, 30), q + .015, .6)
    save('porte_fermee', rev(x, .8, .2), .75)
    x = zeros(1.); put(x, modes(.4, [(1320, 26, 1), (3050, 45, .5)], .8), .02); put(x, modes(.5, [(410, 18, 1), (1090, 26, .6)], .8), .34)
    save('verrou', rev(x, .7, .2), .75)
    d = 4.5; t = T(d)
    f = np.interp(t, [0, 1.2, 2.4, d], [190, 240, 175, 150])
    x = voix(d, f * .5, [(880, 90, 1), (1630, 120, .7), (3050, 260, .4)], .02, .5) * np.interp(t, [0, .2, 1.8, 2.2, 3.6, d], [0, .8, .3, 1, .5, 0])
    put(x, modes(1., [(196, 6, 1), (523, 8, .7), (1244, 12, .4)], 1), 3.4, 1)
    save('grille', rev(x, 2.0, .35), .75)

def clocher():
    d = 7.5; t = T(d); x = zeros(d + 1)
    fonte = [(196, .42, .7), (391, .55, 1), (466, .7, .75), (587, .9, .35), (784, 1.1, .5), (1175, 1.9, .25), (1661, 3, .15)]
    for q, g in ((0, 1), (1.9, .85), (3.8, .7)):
        coup = modes(5.5, fonte + [(f * 1.006, k, a * .7) for f, k, a in fonte], .5, 300, 3000)
        put(x, coup, q, g)
    save('cloche', rev(x, 3.0, .4, 4500), .92, '128k')
    x = zeros(6.5)  # la pendule sonne
    for i in range(4): put(x, modes(3., [(523.3, 1.7, 1), (525.1, 1.7, .8), (1318, 3, .4), (2093, 5, .15)], .25, 800, 4000), i * 1.25)
    save('horloge', rev(x, 1.5, .25, 5000), .75)

def chocs_doux():
    x = zeros(3.); put(x, modes(2.6, [(41, 2.2, 1), (62, 3, .5), (83, 4.5, .25)], .25, 40, 500), .01)
    put(x, verre(311, 2.6, 2.2), .02, .12); save('sourd', rev(x, 2.4, .35, 900), .95)
    for v in range(3):
        x = zeros(1.4); base = r.uniform(200, 380)
        for i in range(4 + v * 2): put(x, bois(base * r.uniform(.8, 1.5), .25, r.uniform(30, 60)), abs(r.normal(.25, .18)), r.uniform(.3, 1))
        save(f'craque{v + 1}', rev(x, 1.4, .35), .65)
        x = zeros(1.6)  # neige ou plâtre qui tombe du conduit
        x += bp(bruit(1.6), 300, 2200) * cloche_env(1.6, .35, .25)
        for _ in range(30): put(x, modes(.08, [(r.uniform(150, 600), 70, 1)], .8, 200, 2000), r.uniform(.2, 1.3), r.uniform(.1, .4))
        save(f'suie{v + 1}', rev(x, 1.2, .25), .7)

def objets():
    def frotte(d, a, b, k=6, a0=.01): return bp(bruit(d), a, b) * env(d, a0, k)
    x = zeros(.5); put(x, modes(.2, [(1150, 60, 1), (2900, 90, .5)], .6), .02); save('clic', x[:int(.14 * SR)], .5)
    x = zeros(1.); put(x, frotte(.25, 2000, 8000, 14), .02); put(x, frotte(.8, 500, 3500, 4, .1), .2, .6); save('allumette', x, .7)
    x = zeros(.9)
    for q in (.02, .2, .41): put(x, frotte(.3, 1500, 7500, 12, .03), q, r.uniform(.5, 1))
    save('papier', x, .6)
    x = zeros(.55); put(x, frotte(.18, 700, 3000, 18), .01, .7); put(x, porcelaine(2800, .4, 18), .12, .35); save('prend', x, .65)
    x = zeros(1.)
    for q, f in ((.02, 4100), (.14, 3550), (.23, 4600), (.33, 3550)): put(x, porcelaine(f, .5, 11), q, 1 - q)
    save('monnaie', x, .65)
    x = zeros(1.); put(x, modes(.3, [(760, 40, 1), (1990, 70, .4)], .8), .03); put(x, bois(260, .3, 30), .12, .5); save('bouton', x, .6)
    x = zeros(1.); put(x, frotte(.4, 3000, 9000, 5), 0, .5); put(x, modes(.9, [(2600, 6, 1), (4100, 9, .5)]), .05, .5); save('etincelle', x, .6)
    x = zeros(1.1); put(x, frotte(.9, 200, 1700, 3, .25), 0); put(x, frotte(.5, 900, 3500, 7, .1), .35, .4); save('drap', x, .7)
    d = 4.5; x = zeros(d)  # le mécanisme des poids, dans le clocher
    for i in range(22): put(x, bois(350 + 6 * i, .2, 40), .1 + i * .15, .5); put(x, modes(.15, [(1450, 60, 1)], .5), .17 + i * .15, .25)
    put(x, modes(1., [(58, 6, 1), (137, 9, .5)], 1), 3.45, 1.4); save('levier', rev(x, 1.6, .25), .8)

def pas():
    def pose(n, v, x): save(f'{n}{v + 1}', x, .8)
    for v in range(4):
        d = .34; t = T(d)
        x = zeros(d); put(x, bois(112 + 17 * v, .3, 26), .004); put(x, bp(bruit(.05), 1200, 4200) * np.exp(-T(.05) * 90), .002, .12)
        if v % 2: put(x, voix(.14, 250 - 20 * v, [(900, 300, 1)], .05, .4) * np.sin(np.pi * T(.14) / .14), .08, .08)
        pose('pas_bois', v, x)
        x = zeros(.27); put(x, bp(bruit(.2), 1500 + 150 * v, 6500) * env(.2, .002, 34), .003, .8)
        put(x, modes(.2, [(165 + 12 * v, 45, 1)]), .004, .7); put(x, bp(bruit(.08), 500, 2000) * env(.08, .01, 40), .09, .35)
        pose('pas_pierre', v, x)
        x = bp(bruit(d), 90, 750 + 60 * v) * env(d, .03, 17); put(x, modes(.2, [(84 + 5 * v, 30, 1)]), .01, .6); pose('pas_moquette', v, x)
        x = zeros(.29); put(x, modes(.2, [(205 + 20 * v, 55, 1), (610, 80, .3)], .4, 600, 3000), .003)
        put(x, bp(bruit(.1), 2500, 5000) * env(.1, .02, 30), .08, .18); pose('pas_lino', v, x)
    for v in range(3):
        x = zeros(1.4); put(x, modes(1.2, [(233 + 31 * v, 7, 1), (617 + 40 * v, 11, .5), (1403, 18, .25)], .6), .005)
        save(f'pas_metal{v + 1}', x, .7)

def coeur():
    d = .8; x = zeros(d)
    put(x, modes(.4, [(41, 15, 1), (67, 22, .5)]), .01); put(x, modes(.4, [(52, 20, 1), (86, 28, .4)]), .27, .65)
    save('coeur', bp(x, None, 190), .95)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for f in (nappes, poursuite, vent_fente, feu, respiration, tic, etoffe, aube, signature, couverts, pas_elle, souffle, cri,
              elle_divers, portes, clocher, chocs_doux, objets, pas, coeur):
        f(); print(f.__name__, flush=True)
