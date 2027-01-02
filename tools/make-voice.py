"""Merekam semua kalimat permainan dengan suara Piper (dijalankan di komputer, bukan di dalam permainan).

  pip install "sherpa-onnx<2" num2words numpy     (perlu juga ffmpeg dan node)
  Unduh dari https://github.com/k2-fsa/sherpa-onnx/releases:
    tts-models: vits-piper-id_ID-news_tts-medium, vits-piper-en_US-kristin-medium
    asr-models: sherpa-onnx-whisper-base
  python tools/make-voice.py FOLDER_MODEL id|en ular-tangga|pupfight|jet-bocil [POLA]

Hanya kalimat yang belum ada rekamannya yang direkam. Kalimat yang cocok dengan POLA (regex) direkam ulang.

Setiap kalimat direkam beberapa kali. Pengenal ucapan mendengarkan hasilnya dan yang paling jelas dipakai.
"""
import difflib, glob, json, multiprocessing, os, re, subprocess, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICES = {'id': ('id_ID-news_tts', 0.88), 'en': ('en_US-kristin', 0.88)}
# Ejaan khusus supaya diucapkan dengan benar. Tanda | berarti jeda singkat.
LETTERS = dict(zip('ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'a be ce de e ef ge ha i je ka el em en o pe ki er es te u fe we eks ye zet'.split()))
SAY = {'id': {f'huruf {a}': f'huruf | {b}' for a, b in LETTERS.items()}, 'en': {}}
TAKES = int(os.environ.get('TAKES', 4))
SPEEDS = [1, 0.9, 1.08, 0.82]  # dicoba bergantian


def setup(models, lang):
    global tts, asr, LANG
    import sherpa_onnx as so
    LANG = lang
    d = f'{models}/{VOICES[lang][0]}/'
    vits = so.OfflineTtsVitsModelConfig(model=glob.glob(d + '*.onnx')[0], tokens=d + 'tokens.txt', data_dir=d + 'espeak-ng-data', noise_scale=0.5, noise_scale_w=0.6)
    tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(vits=vits, num_threads=1)))
    w = f'{models}/wh/base-'
    asr = so.OfflineRecognizer.from_whisper(encoder=w + 'encoder.int8.onnx', decoder=w + 'decoder.int8.onnx', tokens=w + 'tokens.txt', language=lang, task='transcribe', num_threads=1)


def plain(text):
    from num2words import num2words
    text = re.sub(r'\d+', lambda m: ' ' + num2words(int(m[0]), lang=LANG) + ' ', text.lower())
    return ' '.join(re.sub(r"[^a-z ]", ' ', text).split())


def hear(x, rate):
    x = np.concatenate([np.zeros(rate // 4), x, np.zeros(rate // 2)])
    x = np.interp(np.arange(0, len(x), rate / 16000), np.arange(len(x)), x).astype('float32')
    s = asr.create_stream()
    s.accept_waveform(16000, x)
    asr.decode_stream(s)
    return s.result.text


def record(text):
    say = text
    for a, b in SAY[LANG].items():
        say = re.sub(rf'\b{a}\b', b, say, flags=re.I)
    if not re.search(r'[.!?]$', say):
        say += '.'
    best = None
    for take in range(TAKES):
        parts = []
        for part in say.split('|'):
            part = part.strip()
            made = tts.generate(part[0].upper() + part[1:], sid=0, speed=VOICES[LANG][1] * SPEEDS[take % 4])
            x, rate = np.array(made.samples, 'float32'), made.sample_rate
            loud = np.flatnonzero(np.abs(x) > 0.02 * np.abs(x).max())
            parts += [x[max(0, loud[0] - rate // 50):loud[-1] + rate // 12], np.zeros(rate // 8, 'float32')]
        x = np.concatenate(parts[:-1])
        x = np.clip(x * min(0.13 / np.sqrt(np.mean(x ** 2)), 0.95 / np.abs(x).max()), -1, 1)
        heard = hear(x, rate)
        score = difflib.SequenceMatcher(None, plain(say).replace(' ', ''), plain(heard).replace(' ', '')).ratio()
        if best is None or score > best[0]:
            best = (score, heard.strip(), x, rate)
        if score > 0.99:
            break
    score, heard, x, rate = best
    mp3 = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-id3v2_version', '0', '-write_xing', '0', '-b:a', '40k', '-f', 'mp3', '-'], input=x.astype('float32').tobytes(), capture_output=True, check=True).stdout
    return text, mp3, score, heard


if __name__ == '__main__':
    models, lang, game = os.path.abspath(sys.argv[1]), sys.argv[2], sys.argv[3]
    lines = json.loads(subprocess.run(['node', f'{ROOT}/tools/voice-lines.mjs'], capture_output=True, check=True).stdout)[game][lang]
    out = f'{ROOT}/{game}/voice/{lang}'
    clips = {}
    if os.path.exists(out + '.json'):
        old = open(out + '.bin', 'rb').read()
        clips = {t: old[a:a + n] for t, (a, n) in json.load(open(out + '.json')).items() if t in lines}
    again = re.compile(sys.argv[4]) if len(sys.argv) > 4 else None
    todo = [t for t in lines if t not in clips or (again and again.search(t))]
    with multiprocessing.get_context('spawn').Pool(int(os.environ.get('JOBS', 4)), setup, (models, lang)) as pool:
        made = pool.map(record, todo, chunksize=4)
    index, blob = {}, b''
    clips.update({text: mp3 for text, mp3, _, _ in made})
    for text in lines:
        mp3 = clips[text]
        index[text] = [len(blob), len(mp3)]
        blob += mp3
    os.makedirs(f'{ROOT}/{game}/voice', exist_ok=True)
    open(out + '.bin', 'wb').write(blob)
    json.dump(index, open(out + '.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f'{lang}: {len(made)} kalimat, {len(blob) / 1e6:.1f} MB, rata-rata {np.mean([m[2] for m in made] or [1]):.3f}')
    for text, _, score, heard in sorted(made, key=lambda m: m[2]):
        if score < 0.9:
            print(f'{score:.2f}  {text}  ->  {heard}')
