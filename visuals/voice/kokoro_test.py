"""Voice audition: the same text in several Kokoro voices.
python3 -I kokoro_test.py <text file> <out dir> voice1 voice2 ...  -> <out dir>/<NN>_<voice>.mp3 and timings"""
import sys, time, pathlib, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); from normalize import normalize

HERE = pathlib.Path(__file__).resolve().parent
txt, out = pathlib.Path(sys.argv[1]).read_text(), pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
paras = [normalize(p.strip()) for p in txt.split('\n\n') if p.strip()]
k = Kokoro(str(HERE / 'models/kokoro-v1.0.onnx'), str(HERE / 'models/voices-v1.0.bin'))
SPEED = 0.95  # a touch slower than default: measured documentary pace
START = int(__import__('os').environ.get('START', '1'))
for n, voice in enumerate(sys.argv[3:], START):
    t0 = time.time(); parts = []
    lang = 'en-gb' if voice.startswith('b') else 'en-us'
    for p in paras:
        style = np.mean([k.get_voice_style(v) for v in voice.split('+')], axis=0) if '+' in voice else voice  # 'a+b' = equal blend
        a, sr = k.create(p, voice=style, speed=SPEED, lang=lang)
        parts += [a, np.zeros(int(sr * .75), dtype=a.dtype)]   # paragraph pause
    a = np.concatenate([np.zeros(int(sr * .3), dtype=parts[0].dtype)] + parts)
    raw = out / f"{voice.replace('+', '_')}.wav"; sf.write(raw, a, sr)
    # finishing pass (same as the production plan): rumble cut, gentle compression, 48 kHz, -16 LUFS
    mp3 = out / f"{n:02d}_{voice.replace('+', '_')}.mp3"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-af',
                    'highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=15:release=200,aresample=48000,loudnorm=I=-16:TP=-1.5:LRA=9',
                    '-ar', '48000', '-b:a', '192k', str(mp3)], check=True)
    raw.unlink()
    el = time.time() - t0; dur = len(a) / sr
    print(f'{voice}: {dur:.1f}s of audio in {el:.1f}s ({dur / el:.1f}x real time)', flush=True)
