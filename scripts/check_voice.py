#!/usr/bin/env python3
"""Find English clips that are mispronounced, garbled, cut off or off-level.

  python check_voice.py PROJECT                   check new or changed clips, print only suspects
  python check_voice.py PROJECT --recheck         forget the cache and check everything
  python check_voice.py PROJECT --selftest        clips against deliberately wrong text
  python check_voice.py PROJECT --pair F.mp3 TEXT check any clip against any text
  python check_voice.py PROJECT --no-whisper      phoneme and sound checks only: faster, but misses most one-sound errors in single words

Reads the project only; cache and models stay beside this script (CHECK_VOICE_HOME to move them).
Everything runs on this machine; the network is used once, to download the two models.
Needs: ffmpeg, node, the project's node_modules (tsx), and
  pip install torch==2.4.1 --index-url https://download.pytorch.org/whl/cpu
  pip install "transformers==4.46.3" "faster-whisper==1.1.0" "numpy<2" espeakng-loader phonemizer-fork praat-parselmouth
Exit code: 0 nothing found, 1 suspects printed, 2 could not run.
"""
import argparse, hashlib, json, os, re, subprocess, sys, time, warnings
from pathlib import Path

warnings.filterwarnings('ignore')
HOME = Path(os.environ.get('CHECK_VOICE_HOME', Path.home() / '.cache/puppy-check-voice'))
os.environ.setdefault('HF_HOME', str(HOME / 'hf'))
os.environ.setdefault('TRANSFORMERS_VERBOSITY', 'error')
import numpy as np
import torch

VERSION = '1'
SR = 16000
PHONEME_MODEL = 'facebook/wav2vec2-lv-60-espeak-cv-ft'
THREADS = min(6, os.cpu_count() or 4)

DUMP = """
const P = process.argv[2];
(async () => {
  const { allSpeech } = await import(P + '/src/content/speech.ts');
  const { audioName } = await import(P + '/src/lib/audio-name.ts');
  const { STATIONS } = await import(P + '/src/content/stations.ts');
  const st = (t) => STATIONS.filter((s) => JSON.stringify(s).includes(JSON.stringify(t))).map((s) => s.id);
  console.log(JSON.stringify(allSpeech().en.map((t) => ({ text: t, file: audioName('en', t), stations: st(t) }))));
})();
"""

# British phoneme -> symbols the multilingual model may write for it
CLASSES = {'iː': 'iː i iːː', 'ɪ': 'ɪ ᵻ', 'ɛ': 'ɛ e', 'a': 'æ a', 'ʌ': 'ʌ ɐ', 'ə': 'ə ɐ ɚ ʌ', 'ɑː': 'ɑː ɑːɹ aː ɑ',
           'ɒ': 'ɒ ɔ ɑ ɑː', 'ɔː': 'ɔː oː ɔːɹ oːɹ o', 'ʊ': 'ʊ', 'uː': 'uː ʉ u', 'ɜː': 'ɜː ɜ ɚ øː', 'əʊ': 'əʊ oʊ', 'eɪ': 'eɪ',
           'aɪ': 'aɪ əɪ', 'ɔɪ': 'ɔɪ oɪ', 'aʊ': 'aʊ', 'iə': 'iə ɪɹ ɪ i iː', 'eə': 'eə ɛɹ ɛ ɛː eː', 'ʊə': 'ʊə ʊɹ ʊ uː', 't': 't ɾ',
           **{p: p for p in 'p b d k ɡ f v θ ð s z ʃ ʒ tʃ dʒ m n ŋ l ɹ w j h'.split()}}
SPLIT = {'əl': ['ə', 'l'], 'n̩': ['ə', 'n'], 'aɪə': ['aɪ', 'ə'], 'aʊə': ['aʊ', 'ə'], 'i': ['iː'], 'ɐ': ['ə'], 'e': ['ɛ']}
INDEX = {p: i + 1 for i, p in enumerate(CLASSES)}
# Where the espeak reference is not what a British speaker says in these lines
FIX_REF = {'s ɪ s ə z': 's ɪ z ə z', 'ɛ k s k j uː s': 'ɛ k s k j uː z', 'm ɛ d s ə n': 'm ɛ d ɪ s ə n',
           'm j uː z iə m': 'm j uː z iː ə m', 'd ɪ d n t': 'd ɪ d ə n t', 'b a θ ɹ uː m': 'b ɑː θ ɹ uː m', 'k a s ə l': 'k ɑː s ə l',
           'f a s t': 'f ɑː s t', 'f a s t ə': 'f ɑː s t ə', 'ɡ l a s ɪ z': 'ɡ l ɑː s ɪ z', 'l a s t': 'l ɑː s t', 'm ɪ k a n ɪ k': 'm ə k a n ɪ k',
           'p ʌ p ɪ z': 'p ʌ p iː z', 'ɛ v ɹ ɪ': 'ɛ v ɹ iː', 'ɛ n ɪ θ ɪ ŋ': 'ɛ n iː θ ɪ ŋ', 'ð eɪ ə': 'ð eə', 'ð eɪ ə ɹ': 'ð eə ɹ',
           'ɡ ɹ a n d p ɑː ɹ': 'ɡ ɹ a m p ɑː ɹ', 'ɡ ɹ a n d p ɑː': 'ɡ ɹ a m p ɑː'}
# Words with a normal weak form: only a consonant or full-vowel error counts
WEAK = set('a an the and are at as be been but can could did do does for from had has have he her him his i me must of or our she should '
           'some than that them then there they they\'re to us was we were what what\'s would you your you\'re one wasn\'t because'.split())
SOFT = {'ə', 'ʌ', 'ɪ', 'iə', 'ʊ', '-', 'iː', 'eə', 'ɜː', 'a'}
# F1/F2 centre of each vowel in this voice (median over 1,276 clips) and allowed log spread
NORM = {'ɛ': (782, 1920), 'ɪ': (495, 2192), 'iː': (376, 2545), 'a': (887, 1681), 'ʌ': (807, 1518), 'ɒ': (701, 1243), 'ɔː': (509, 1071),
        'ɑː': (799, 1448), 'ɜː': (674, 1576), 'eɪ': (667, 2103), 'əʊ': (713, 1618), 'aɪ': (900, 1457), 'aʊ': (974, 1668), 'eə': (715, 1847)}


def sh(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, **kw)


def load_texts(project):
    f = HOME / 'dump_texts.ts'
    f.write_text(DUMP)
    r = sh([str(project / 'node_modules/.bin/tsx'), str(f), str(project)], text=True)
    if r.returncode:
        sys.exit('cannot read the lesson texts:\n' + r.stderr[-800:])
    return json.loads(r.stdout)


def decode(path):
    r = sh(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'])
    return np.frombuffer(r.stdout, '<i2').astype('f4') / 32768


# ---------- sound ----------
def acoustics(a, text):
    if len(a) < SR * .15 or np.abs(a).max() < .01:
        return ['empty or silent clip'], {}
    n = len(a) // 160
    rms = np.sqrt((a[:n * 160].reshape(-1, 160) ** 2).mean(1)) + 1e-6
    db = 20 * np.log10(rms)
    peak = db.max()
    voiced = np.where(db > peak - 28)[0]
    lead, trail = voiced[0] * .01, (n - 1 - voiced[-1]) * .01
    # a click in the last two frames is not speech
    body = np.where(db[:-3] > peak - 28)[0]
    trail = (n - 1 - body[-1]) * .01 if len(body) else trail
    speech = (voiced[-1] - voiced[0] + 1) * .01
    level = 10 * np.log10((10 ** (db[db > peak - 25] / 10)).mean())
    letters = len(re.sub(r'[^A-Za-z]', '', text))
    rate = letters / max(speech, .05)
    out = []
    if trail < .03: out.append('speech runs to the very end of the file, may be cut off')
    if lead > .6: out.append('%.1f s of silence before the speech' % lead)
    if trail > .9: out.append('%.1f s of silence after the speech' % trail)
    if (np.abs(a) > .995).sum() > 5: out.append('clipping')
    if not -24 < level < -12: out.append('level %.1f dB, the others are -18 +/- 3' % level)
    if len(text.split()) > 2 and not 4 < rate < 22: out.append('%.0f letters per second, too %s' % (rate, 'fast' if rate >= 22 else 'slow'))
    gap = run = 0
    for i in range(voiced[0], voiced[-1]):
        run = run + 1 if db[i] < peak - 45 else 0
        gap = max(gap, run)
    if gap > 90: out.append('%.1f s hole inside the clip' % (gap * .01))
    return out, dict(lead=lead, trail=trail, level=level, speech=speech)


# ---------- phonemes ----------
class Phonemes:
    def __init__(self):
        import espeakng_loader
        from huggingface_hub import hf_hub_download
        from phonemizer.backend import EspeakBackend
        from phonemizer.backend.espeak.wrapper import EspeakWrapper
        from phonemizer.separator import Separator
        from transformers import Wav2Vec2ForCTC
        EspeakWrapper.set_library(espeakng_loader.get_library_path())
        EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
        self.espeak = EspeakBackend('en-gb', with_stress=False, language_switch='remove-flags')
        self.sep = Separator(phone=' ', word=' | ', syllable='')
        self.vocab = json.load(open(hf_hub_download(PHONEME_MODEL, 'vocab.json')))
        self.names = {v: k for k, v in self.vocab.items()}
        self.model = Wav2Vec2ForCTC.from_pretrained(PHONEME_MODEL).eval()

    def reference(self, text):
        """[(spoken word, [phonemes])]; espeak may join short words, then the joined text is shown."""
        line = self.espeak.phonemize([text], separator=self.sep, strip=False)[0]
        groups = [' '.join(g.split()) for g in line.split('|') if g.strip()]
        words = re.findall(r"[^\s,.!?;:…]+", text)
        out = []
        for k, g in enumerate(groups):
            word = words[k] if len(words) == len(groups) else '/' + g.replace(' ', '') + '/'
            g = FIX_REF.get(g, g)
            if word.lower() == 'close' and len(groups) > 1: g = 'k l əʊ z'
            if word.lower() == 'use': g = 'j uː z'
            out.append((word, [q for p in g.split() for q in SPLIT.get(p, [p])]))
        return out

    def logits(self, a):
        x = np.concatenate([np.zeros(3200, 'f4'), a, np.zeros(4800, 'f4')])
        x = (x - x.mean()) / (x.std() + 1e-7)
        with torch.inference_mode():
            return torch.log_softmax(self.model(torch.tensor(x)[None]).logits[0], -1)

    def heard(self, raw):
        out, last = [], None
        for k in raw.argmax(1).tolist():
            if k != last and k > 3: out.append(self.names[k])
            last = k
        return ' '.join(out)

    def merge(self, raw):
        v = self.vocab
        cols = [torch.logsumexp(raw[:, [v[t] for t in ('<pad>', '<s>', '</s>', '<unk>')]], 1)]
        for p in CLASSES:
            cols.append(torch.logsumexp(raw[:, [v[t] for t in CLASSES[p].split() if t in v]], 1))
        return torch.stack(cols, 1)

    @staticmethod
    def score(lp, seqs):
        T, n = lp.shape[0], len(seqs)
        lens = torch.tensor([len(s) for s in seqs])
        y = torch.zeros(n, int(lens.max()), dtype=torch.long)
        for k, s in enumerate(seqs): y[k, :len(s)] = torch.tensor(s)
        return -torch.nn.functional.ctc_loss(lp[:, None].expand(T, n, lp.shape[1]), y, torch.full((n,), T), lens, blank=0, reduction='none')

    def rivals(self, lp, ref):
        """How much better the clip fits when one phoneme is swapped, dropped or added."""
        flat = [(p, w) for w, ps in ref for p in ps if p in INDEX]
        ids = [INDEX[p] for p, _ in flat]
        if len(ids) * 1.2 > lp.shape[0]: return -99., [(99., flat[0][1], '', 'clip far too short for the text', 0)]
        seqs, meta = [ids], []
        for i, (p, w) in enumerate(flat):
            for q in CLASSES:
                if q != p: seqs.append(ids[:i] + [INDEX[q]] + ids[i + 1:]); meta.append((w, p, q, i))
            if len(ids) > 1: seqs.append(ids[:i] + ids[i + 1:]); meta.append((w, p, '-', i))
        for i in range(len(flat) + 1):
            for q in CLASSES: seqs.append(ids[:i] + [INDEX[q]] + ids[i:]); meta.append((flat[min(i, len(flat) - 1)][1], '+', q, i))
        s = self.score(lp, seqs).numpy()
        return float(s[0]) / len(ids), sorted(((float(s[k + 1] - s[0]),) + m for k, m in enumerate(meta)), reverse=True)

    @staticmethod
    def when(lp, ids, i):
        """Time in seconds of phoneme i, by best alignment."""
        lp = lp.numpy(); T = len(lp); S = [0]
        for k in ids: S += [k, 0]
        D = np.full((T, len(S)), -1e9); B = np.zeros((T, len(S)), int)
        D[0, 0], D[0, 1] = lp[0, 0], lp[0, S[1]]
        for t in range(1, T):
            for s in range(len(S)):
                prev = [s] + ([s - 1] if s else []) + ([s - 2] if s > 1 and S[s] and S[s] != S[s - 2] else [])
                b = max(prev, key=lambda q: D[t - 1, q])
                D[t, s], B[t, s] = D[t - 1, b] + lp[t, S[s]], b
        s = len(S) - 1 if D[-1, -1] > D[-1, -2] else len(S) - 2
        frames = []
        for t in range(T - 1, -1, -1):
            if s == 2 * i + 1: frames.append(t)
            s = B[t, s]
        return float(np.mean(frames)) * .02 - .2 + .0125 if frames else None


def formants(a, t):
    import parselmouth
    f = parselmouth.Sound(a.astype('f8'), SR).to_formant_burg(maximum_formant=5500)
    v = np.array([(f.get_value_at_time(1, t + d), f.get_value_at_time(2, t + d)) for d in (-.01, 0, .01, .02, .03)])
    return None if np.isnan(v).all() else np.nanmedian(v, 0)


def tolerated(word, want, got):
    w = word.lower().strip("'\"")
    if (w in WEAK or w.startswith('/')) and (got in SOFT or want in 'ə') and want not in 'pbtdkɡfvszʃθðmnŋlɹw': return True
    if w in WEAK and want in ('t', 'd', 'z', 'ð', 'v') and got in ('-', 'dʒ', 't', 's'): return True
    if {want, got} in ({'t', 'd'}, {'ə', 'ɪ'}, {'ə', 'ʌ'}, {'ʊ', 'uː'}, {'ʊ', 'ə'}, {'ə', 'a'}, {'ɒ', 'ɔː'}, {'ɒ', 'ɑː'}, {'eə', 'ɛ'}, {'iə', 'iː'}, {'ʌ', 'a'}, {'ʌ', 'ɑː'}): return True
    if want == 'ə' and got in ('ɛ', 'eə', 'iə', '-', 'ɜː'): return True
    if want in 'ltdsɹ' and got == '-': return True  # dark l, linking r, one long consonant across two words
    if want == '+' and got in ('ə', 'ɹ', 'j', 'w', 'ʊə', 'ɪ', 'ɜː'): return True
    if w.startswith('opposite') and (want, got) == ('z', 's'): return True
    return False


# ---------- words ----------
NUM = dict(zip('0 1 2 3 4 5 6 7 8 9 10 20'.split(), 'zero one two three four five six seven eight nine ten twenty'.split()))
EQUAL = dict(color='colour', favorite='favourite', okay='ok', mom='mum', grey='gray', tee='t', tv='tv', goodbye='goodbye', bye='bye', ann='anna', lucie='lucy', dolls='dolls')
CONTR = {"'s": ' is', "'re": ' are', "'m": ' am', "'ve": ' have', "'d": ' would', "n't": ' not', "'ll": ' will'}
HOMO = [set(s.split()) for s in ('see sea c', 'son sun', 'ate eight', 'two to too', 'four for', 'one won', 'eye i', 'pear pair pare', 'red read', 'blue blew',
        'by buy bye', 'their there theyre', 'hour our are', 'right write', 'wear where', 'bean been', 'meet meat', 'hair hare', 'here hear', 'know no', 'whos whose',
        'your youre', 'its it', 'plane plain', 'flower flour', 'road rode', 'knows nose', 'tail tale', 'week weak', 'a uh', 'read reed', 'scent sent', 'close clothes', 'zoo zu', 'jeans genes', 'shoe shoo shu', 'mustnt must')]


def norm(t):
    t = re.sub(r'£\s*(\d+)', r'\1 pounds', t.lower()).replace('’', "'").replace('é', 'e')
    t = re.sub(r"\bcan't\b", 'can not', t).replace("won't", 'will not').replace("let's", 'lets')
    for k, v in CONTR.items(): t = re.sub(k + r'\b', v, t)
    t = re.sub(r'\d+', lambda m: NUM.get(m[0], m[0]), t)
    t = re.sub(r'[^a-z ]', ' ', t)
    return ''.join(EQUAL.get(w, w) for w in t.split())


def same_words(a, b):
    if norm(a) == norm(b): return True
    x, y = re.findall(r"[a-z']+", a.lower()), re.findall(r"[a-z']+", re.sub(r'\d+', lambda m: NUM.get(m[0], m[0]), b.lower()))
    return len(x) == len(y) and all(p == q or norm(p) == norm(q) or any(p.replace("'", '') in s and q.replace("'", '') in s for s in HOMO) for p, q in zip(x, y))


class Whisper:
    def __init__(self, name):
        from faster_whisper import WhisperModel
        self.m = WhisperModel(name, device='cpu', compute_type='int8', cpu_threads=THREADS)

    def __call__(self, a):
        a = np.concatenate([np.zeros(4800, 'f4'), a, np.zeros(8000, 'f4')])
        seg, _ = self.m.transcribe(a, language='en', beam_size=5, temperature=0, condition_on_previous_text=False, without_timestamps=True)
        return ' '.join(s.text.strip() for s in seg)


class Checker:
    def __init__(self, whisper=True):
        torch.set_num_threads(THREADS)
        self.ph, self.use_whisper, self.w = Phonemes(), whisper, {}

    def hear(self, name, a):
        if name not in self.w: self.w[name] = Whisper(name)
        return self.w[name](a)

    def check(self, path, text):
        a = decode(path)
        notes, _ = acoustics(a, text)
        if notes and notes[0].startswith('empty'): return dict(level='HIGH', notes=notes, heard='')
        ref = self.ph.reference(text)
        raw = self.ph.logits(a)
        lp = self.ph.merge(raw)
        fit, rivals = self.ph.rivals(lp, ref)
        single = len(ref) == 1
        rivals = [r for r in rivals if not tolerated(*r[1:4])]
        margin, word, want, got, pos = rivals[0] if rivals else (0, '', '', '', 0)
        evidence, vowel_off = [], False
        if margin > 1 and want in NORM:
            t = self.ph.when(lp, [INDEX[p] for _, ps in ref for p in ps if p in INDEX], pos)
            f = formants(a, t) if t else None
            if f is not None:
                off = np.log(f / np.array(NORM[want]))
                vowel_off = abs(off[0]) > .33 or abs(off[1]) > .26
                evidence.append('vowel at %.2f s F1/F2 %d/%d Hz, this voice normally %d/%d' % (t, *f, *NORM[want]))
        said = self.hear('small.en', a) if self.use_whisper else None
        words_ok = said is None or same_words(text, said)
        if not words_ok:
            again = self.hear('medium.en', a)
            words_ok = same_words(text, again)
            evidence.append('words heard: "%s"%s' % (said, '' if again == said else ' / larger model: "%s"' % again))
        strong, some = (7.5, 3.0) if single else (3.5, 2.0)
        level = None
        if margin >= strong and (vowel_off or not words_ok) or fit < -4: level = 'HIGH'
        elif not words_ok and (margin >= some or fit < -2.5): level = 'HIGH'
        elif margin >= strong or (margin >= some and vowel_off) or not words_ok: level = 'REVIEW'
        if level and margin > 1:
            what = {'+': 'extra /%s/' % got, '-': ''}.get(want) or ('/%s/ missing' % want if got == '-' else '/%s/ sounds like /%s/' % (want, got))
            notes.insert(0, 'in "%s": %s (margin %.1f)' % (word, what, margin))
        if notes and not level: level = 'SOUND'
        return dict(level=level, notes=notes + evidence if level else [], heard=self.ph.heard(raw), margin=round(margin, 1), fit=round(fit, 2),
                    want=want, got=got, word=word, said=said, words_ok=words_ok, vowel_off=bool(vowel_off))


SELFTEST = [('big', 'bag'), ('big', 'pig'), ('pear', 'bear'), ('hat', 'hot'), ('bed', 'bad'), ('mouse', 'mouth'), ('three', 'tree'), ('foot', 'food'), ('coat', 'goat'),
            ('chair', 'share'), ('sad', 'sand'), ('sing', 'sink'), ('park', 'bark'), ('train', 'rain'), ('It\'s a boat.', "It's a boot."), ("It's a cat.", "It's a cut."),
            ("I like chips.", 'I like ships.'), ('She is wearing a hat.', 'He is wearing a hat.'), ("I can see a duck.", 'I can see a dog.'), ("I can't find my shoes.", 'I can find my shoes.'),
            ('He watches TV.', 'He washes TV.'), ('Where were you yesterday?', 'Where are you yesterday?'), ('How many books are there?', 'How many boots are there?'),
            ('There are three books on the chair.', 'There are three books under the chair.'), ("I'd like a ruler, please.", 'I like a ruler, please.')]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('project', type=Path)
    ap.add_argument('--recheck', action='store_true')
    ap.add_argument('--selftest', action='store_true')
    ap.add_argument('--no-whisper', action='store_true')
    ap.add_argument('--pair', nargs=2, action='append', metavar=('FILE', 'TEXT'))
    ap.add_argument('--only', help='regular expression on the text')
    o = ap.parse_args()
    project = o.project.resolve()
    audio = project / 'public/audio'
    if not audio.is_dir(): sys.exit(2)
    if o.pair:
        c = Checker(not o.no_whisper)
        for f, t in o.pair: print(t, '|', f, '->', json.dumps(c.check(f, t), ensure_ascii=False))
        return
    texts = load_texts(project)
    if o.selftest:
        c, byt, hit, n = Checker(not o.no_whisper), {x['text']: x['file'] for x in texts}, 0, 0
        for right, wrong in SELFTEST:
            if right not in byt: print('(clip not in project) ' + right); continue
            r = c.check(audio / byt[right], wrong); n += 1
            hit += r['level'] in ('HIGH', 'REVIEW')
            print('%-7s clip "%s" against "%s": %s' % (r['level'] or 'MISSED', right, wrong, '; '.join(r['notes'])[:170]))
        print('caught %d of %d' % (hit, n)); return
    cache_file = HOME / 'check_voice_cache.json'
    cache = {} if not cache_file.exists() else json.loads(cache_file.read_text())
    mode, c, t0, new, found = 'fast' if o.no_whisper else 'full', None, time.time(), 0, []
    for k, x in enumerate(texts):
        if o.only and not re.search(o.only, x['text']): continue
        f = audio / x['file']
        if not f.exists():
            found.append((x, dict(level='HIGH', notes=['file is missing']))); continue
        key = hashlib.sha1(f.read_bytes() + x['text'].encode() + (VERSION + mode).encode()).hexdigest()
        if key not in cache or o.recheck:
            c = c or Checker(not o.no_whisper)
            cache[key] = c.check(f, x['text']); new += 1
            if new % 50 == 0:
                cache_file.write_text(json.dumps(cache, ensure_ascii=False))
                print('  %d/%d, %.0f s' % (k + 1, len(texts), time.time() - t0), file=sys.stderr)
        if cache[key]['level']: found.append((x, cache[key]))
    cache_file.write_text(json.dumps(cache, ensure_ascii=False))
    for lvl in ('HIGH', 'REVIEW', 'SOUND'):
        for x, r in sorted((i for i in found if i[1]['level'] == lvl), key=lambda i: -i[1].get('margin', 0)):
            print('%-6s %-44s [%s] %s\n       %s\n       heard: %s' % (lvl, x['text'], ', '.join(x['stations'][:2]), x['file'], '; '.join(r['notes']), r.get('heard', '')))
    # the same word is usually said the same wrong way elsewhere, sometimes below the threshold
    listed = {x['text'] for x, _ in found}
    for w in sorted({r['word'].lower().rstrip('s') for _, r in found if len(r.get('word', '')) > 4 and "'" not in r['word'] and r['level'] in ('HIGH', 'REVIEW') and r.get('margin', 0) > 2 and '/' not in r['word']}):
        more = [x['text'] for x in texts if re.search(r'\b%ss?\b' % re.escape(w), x['text'].lower()) and x['text'] not in listed]
        if more: print('ALSO   same word "%s", listen to: %s' % (w, ' | '.join(more[:8])))
    print('%d clips, %d checked now, %d suspects, %.0f s' % (len(texts), new, len(found), time.time() - t0), file=sys.stderr)
    sys.exit(1 if found else 0)


if __name__ == '__main__':
    main()
