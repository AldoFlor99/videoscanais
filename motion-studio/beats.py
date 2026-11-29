# python beats.py musica.wav > beats.json
# Mede a música para a animação sincronizar com ela.
import sys, json
import numpy as np
import librosa

y, sr = librosa.load(sys.argv[1], sr=None, mono=True)
tempo, frames = librosa.beat.beat_track(y=y, sr=sr, units="frames")
beats = librosa.frames_to_time(frames, sr=sr).round(3).tolist()

env = librosa.onset.onset_strength(y=y, sr=sr)
peaks = librosa.util.peak_pick(env, pre_max=3, post_max=3, pre_avg=3, post_avg=5, delta=0.5, wait=10)

json.dump({
    "bpm": float(np.atleast_1d(tempo)[0]),
    "beats": beats,                 # mudanças de estado
    "downbeats": beats[::4],        # momentos grandes
    "hits": librosa.frames_to_time(peaks, sr=sr).round(3).tolist(),  # efeitos sonoros
}, sys.stdout, indent=1)
