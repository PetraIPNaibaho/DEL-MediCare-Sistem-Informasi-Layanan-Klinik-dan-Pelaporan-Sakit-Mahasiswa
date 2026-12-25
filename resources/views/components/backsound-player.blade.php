@php
/*
|--------------------------------------------------------------------------
| DEL-MediCare Headless Ambient Backsound Player Component (No Floating UI)
|--------------------------------------------------------------------------
| Memutar public/audio/backsound.mp3 secara otomatis di latar belakang tanpa
| tombol floating apa pun di layar, dengan fallback Web Audio API otomatis.
*/
$bgmPath = public_path('audio/backsound.mp3');
$bgmVersion = @is_file($bgmPath) ? (string) @filemtime($bgmPath) : '20261206b';
$bgmRelativeUrl = '/audio/backsound.mp3?v=' . $bgmVersion;
$bgmAssetUrl = asset('audio/backsound.mp3') . '?v=' . $bgmVersion;
@endphp

<!-- DEL-MediCare Headless Ambient Background Music -->
<audio id="dmc-bgm" src="{{ $bgmAssetUrl }}" loop preload="auto" playsinline hidden>
  <source src="{{ $bgmAssetUrl }}" type="audio/mpeg">
  @if ($bgmAssetUrl !== $bgmRelativeUrl)
    <source src="{{ $bgmRelativeUrl }}" type="audio/mpeg">
  @endif
</audio>

<script>
(function () {
  if (window.__DMC_BGM_INIT__) return;
  window.__DMC_BGM_INIT__ = true;

  const audio = document.getElementById('dmc-bgm');
  if (!audio) return;

  const TARGET_VOLUME = 0.35;
  const SYNTH_GAIN = 0.12;
  const UNLOCK_EVENTS = ['pointerdown', 'click', 'touchstart', 'keydown'];

  audio.volume = TARGET_VOLUME;
  audio.loop = true;
  audio.muted = false;

  let isPlaying = false;
  let isStarting = false;
  let useSynthFallback = false;
  let audioCtx = null;
  let masterGain = null;
  let lowpassFilter = null;
  let synthTimer = null;
  let chordIndex = 0;

  function removeUnlockListeners() {
    UNLOCK_EVENTS.forEach((evt) => {
      document.removeEventListener(evt, onFirstGesture);
    });
  }

  function ensureSynthGraph() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    if (!audioCtx) {
      audioCtx = new AudioCtx();
      lowpassFilter = audioCtx.createBiquadFilter();
      lowpassFilter.type = 'lowpass';
      lowpassFilter.frequency.setValueAtTime(1400, audioCtx.currentTime);
      lowpassFilter.Q.setValueAtTime(0.7, audioCtx.currentTime);

      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(SYNTH_GAIN, audioCtx.currentTime);

      lowpassFilter.connect(masterGain);
      masterGain.connect(audioCtx.destination);
    }
    return true;
  }

  async function startAmbientFallback() {
    if (!ensureSynthGraph()) return;

    try {
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }
    } catch (e) {}

    if (!audioCtx || audioCtx.state !== 'running') {
      isPlaying = false;
      return;
    }

    if (synthTimer) {
      isPlaying = true;
      removeUnlockListeners();
      return;
    }

    const progression = [
      { pad: [174.61, 261.63, 329.63, 440.00], pluck: [349.23, 440.00, 523.25, 659.25] },
      { pad: [130.81, 261.63, 329.63, 493.88], pluck: [329.63, 392.00, 493.88, 523.25] },
      { pad: [110.00, 220.00, 261.63, 392.00], pluck: [329.63, 392.00, 440.00, 523.25] },
      { pad: [196.00, 246.94, 293.66, 392.00], pluck: [293.66, 329.63, 392.00, 493.88] }
    ];

    const playBar = () => {
      if (!audioCtx || audioCtx.state !== 'running' || !lowpassFilter) return;
      const now = audioCtx.currentTime;
      const chord = progression[chordIndex % progression.length];
      chordIndex++;

      chord.pad.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.42 : 0.22, now + 0.65);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.85);
        osc.connect(gain);
        gain.connect(lowpassFilter);
        osc.start(now);
        osc.stop(now + 4.0);
      });

      chord.pluck.forEach((freq, idx) => {
        const startAt = now + idx * 0.45;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, startAt);
        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.linearRampToValueAtTime(0.32, startAt + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 1.45);
        osc.connect(gain);
        gain.connect(lowpassFilter);
        osc.start(startAt);
        osc.stop(startAt + 1.55);
      });
    };

    playBar();
    synthTimer = setInterval(playBar, 3900);
    isPlaying = true;
    removeUnlockListeners();
  }

  async function tryPlay(fromUserGesture) {
    if (isPlaying || isStarting) return;
    isStarting = true;
    try {
      if (useSynthFallback) {
        await startAmbientFallback();
        return;
      }
      audio.muted = false;
      audio.volume = TARGET_VOLUME;
      if (audio.readyState === 0 && audio.networkState !== HTMLMediaElement.NETWORK_LOADING) {
        audio.load();
      }
      await audio.play();
      isPlaying = true;
      removeUnlockListeners();
    } catch (err) {
      const mediaBroken =
        audio.error ||
        (typeof HTMLMediaElement !== 'undefined' &&
          audio.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) ||
        (err && err.name === 'NotSupportedError');

      if (mediaBroken || (fromUserGesture && err && err.name !== 'AbortError')) {
        useSynthFallback = true;
        await startAmbientFallback();
      }
    } finally {
      isStarting = false;
    }
  }

  function onFirstGesture() {
    if (!isPlaying && !isStarting) {
      tryPlay(true);
    }
  }

  audio.addEventListener('error', () => {
    useSynthFallback = true;
    startAmbientFallback();
  });

  audio.addEventListener('play', () => {
    if (!useSynthFallback) {
      isPlaying = true;
      removeUnlockListeners();
    }
  });

  UNLOCK_EVENTS.forEach((evt) => {
    document.addEventListener(evt, onFirstGesture, { passive: true });
  });

  tryPlay(false);
})();
</script>
