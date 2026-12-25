/**
 * DEL-MediCare - Ambient Background Audio Player (M4A/MP3 + Built-in Web Audio Synth Fallback)
 * - Memutar audio lokal Anda (/audio/backsound.m4a atau /audio/backsound.mp3) pada volume 25% (0.25)
 * - Auto-unlock pada interaksi pertama (click / touchstart / keydown) jika diblokir autoplay browser
 * - Otomatis beralih ke Built-in Calm Ambient Synthesizer (Web Audio API) bila file audio gagal/kosong
 * - Menyimpan preferensi mute/unmute di localStorage ('site_backsound_muted')
 */

(function () {
  const STORAGE_KEY = 'site_backsound_muted';
  const DEFAULT_VOLUME = 0.25;

  const Backsound = {
    audio: null,
    toggleBtn: null,
    iconPlaying: null,
    iconWaiting: null,
    iconMuted: null,
    labelEl: null,
    isMuted: false,
    isPlaying: false,
    useSynthFallback: false,
    synthCtx: null,
    synthTimer: null,
    unlockBound: false,

    init() {
      this.audio = document.getElementById('site-backsound-audio');
      this.toggleBtn = document.getElementById('site-backsound-toggle');
      this.iconPlaying = document.getElementById('backsound-icon-playing');
      this.iconWaiting = document.getElementById('backsound-icon-waiting');
      this.iconMuted = document.getElementById('backsound-icon-muted');
      this.labelEl = document.getElementById('backsound-label');

      if (!this.audio || !this.toggleBtn) return;

      this.audio.volume = DEFAULT_VOLUME;
      this.audio.loop = true;

      try {
        this.isMuted = localStorage.getItem(STORAGE_KEY) === 'true';
      } catch (e) {
        this.isMuted = false;
      }

      // Sinkronisasi UI saat elemen audio mulai / berhenti
      this.audio.addEventListener('play', () => {
        this.isPlaying = true;
        this.updateUI();
      });
      this.audio.addEventListener('pause', () => {
        if (!this.useSynthFallback) {
          this.isPlaying = false;
          this.updateUI();
        }
      });

      // Fallback otomatis jika semua <source> audio gagal dimuat (404 / format tidak didukung)
      this.audio.addEventListener('error', () => {
        this.useSynthFallback = true;
        if (!this.isMuted) {
          this.startAmbientSynth();
        }
      }, true);

      // Tombol toggle manual
      this.toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggle();
      });

      // Pasang listener interaksi pertama untuk membuka blokir autoplay browser
      this.attachUnlockListeners();

      // Coba putar otomatis saat halaman terbuka
      if (this.isMuted) {
        this.audio.muted = true;
        this.isPlaying = false;
        this.updateUI();
      } else {
        this.tryPlay();
      }
    },

    // Built-in Calm Ambient Chord Synthesizer (Cmaj7 -> Am7 -> Fmaj7 -> G6)
    startAmbientSynth() {
      if (this.synthTimer) {
        this.isPlaying = true;
        this.updateUI();
        return;
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      try {
        if (!this.synthCtx) this.synthCtx = new AudioCtx();
        if (this.synthCtx.state === 'suspended') {
          this.synthCtx.resume().catch(() => {});
        }
        // Jika browser masih memblokir AudioContext sebelum interaksi, tunggu klik pertama
        if (this.synthCtx.state === 'suspended') {
          this.isPlaying = false;
          this.updateUI();
          return;
        }
      } catch (e) {
        return;
      }

      const chords = [
        [261.63, 329.63, 392.00, 493.88], // Cmaj7
        [220.00, 261.63, 329.63, 392.00], // Am7
        [174.61, 220.00, 261.63, 329.63], // Fmaj7
        [196.00, 246.94, 293.66, 329.63]  // G6
      ];
      let step = 0;

      const playChord = () => {
        if (this.isMuted || !this.synthCtx) return;
        const now = this.synthCtx.currentTime;
        const notes = chords[step % chords.length];
        step++;

        notes.forEach((freq) => {
          const osc = this.synthCtx.createOscillator();
          const gain = this.synthCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);

          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(0.018, now + 1.2);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);

          osc.connect(gain);
          gain.connect(this.synthCtx.destination);
          osc.start(now);
          osc.stop(now + 4.0);
        });
      };

      playChord();
      this.synthTimer = setInterval(playChord, 4000);
      this.isPlaying = true;
      this.removeUnlockListeners();
      this.updateUI();
    },

    stopAmbientSynth() {
      if (this.synthTimer) {
        clearInterval(this.synthTimer);
        this.synthTimer = null;
      }
    },

    async tryPlay() {
      if (this.isMuted || !this.audio) {
        this.updateUI();
        return;
      }

      if (this.useSynthFallback) {
        this.startAmbientSynth();
        return;
      }

      try {
        this.audio.muted = false;
        this.audio.volume = DEFAULT_VOLUME;
        await this.audio.play();
        this.isPlaying = true;
        this.removeUnlockListeners();
        this.updateUI();
      } catch (err) {
        // Jika error karena source gagal/format tidak didukung -> aktifkan synthesizer bawaan
        const noSource =
          this.audio.error ||
          (typeof HTMLMediaElement !== 'undefined' &&
            this.audio.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) ||
          (err && err.name === 'NotSupportedError');

        if (noSource) {
          this.useSynthFallback = true;
          this.startAmbientSynth();
        } else {
          // Diblokir kebijakan autoplay browser (NotAllowedError) -> tunggu klik/sentuhan pertama
          this.isPlaying = false;
          this.attachUnlockListeners();
          this.updateUI();
        }
      }
    },

    handleFirstInteraction(e) {
      if (this.toggleBtn && e && e.target && this.toggleBtn.contains(e.target)) {
        return;
      }
      if (!this.isMuted && !this.isPlaying) {
        this.tryPlay();
      }
      if (this.isPlaying || this.isMuted) {
        this.removeUnlockListeners();
      }
    },

    attachUnlockListeners() {
      if (this.unlockBound) return;
      this.unlockBound = true;
      this._boundUnlock = this.handleFirstInteraction.bind(this);
      ['click', 'touchstart', 'keydown'].forEach((evt) => {
        document.addEventListener(evt, this._boundUnlock, { passive: true });
      });
    },

    removeUnlockListeners() {
      if (!this.unlockBound || !this._boundUnlock) return;
      this.unlockBound = false;
      ['click', 'touchstart', 'keydown'].forEach((evt) => {
        document.removeEventListener(evt, this._boundUnlock);
      });
    },

    toggle() {
      if (!this.audio) return;

      // Jika sedang menunggu interaksi (belum muted & belum berbunyi), klik tombol langsung menyalakan!
      if (!this.isMuted && !this.isPlaying) {
        this.tryPlay();
        return;
      }

      this.isMuted = !this.isMuted;
      try {
        localStorage.setItem(STORAGE_KEY, this.isMuted ? 'true' : 'false');
      } catch (e) {}

      if (this.isMuted) {
        this.audio.pause();
        this.audio.muted = true;
        this.stopAmbientSynth();
        this.isPlaying = false;
        this.removeUnlockListeners();
        this.updateUI();
      } else {
        this.tryPlay();
      }
    },

    updateUI() {
      if (!this.toggleBtn) return;

      const showPlaying = !this.isMuted && this.isPlaying;
      const showWaiting = !this.isMuted && !this.isPlaying;
      const showMuted = this.isMuted;

      if (this.iconPlaying) {
        this.iconPlaying.classList.toggle('hidden', !showPlaying);
        this.iconPlaying.classList.toggle('inline-flex', showPlaying);
      }
      if (this.iconWaiting) {
        this.iconWaiting.classList.toggle('hidden', !showWaiting);
        this.iconWaiting.classList.toggle('inline-flex', showWaiting);
      }
      if (this.iconMuted) {
        this.iconMuted.classList.toggle('hidden', !showMuted);
        this.iconMuted.classList.toggle('inline-flex', showMuted);
      }

      if (this.labelEl) {
        if (showPlaying) {
          this.labelEl.textContent = 'Backsound: Aktif';
        } else if (showWaiting) {
          this.labelEl.textContent = 'Klik untuk Bunyikan';
        } else {
          this.labelEl.textContent = 'Backsound: Mati';
        }
      }

      this.toggleBtn.setAttribute('aria-pressed', showPlaying ? 'true' : 'false');
      this.toggleBtn.setAttribute(
        'title',
        showPlaying ? 'Klik untuk mematikan backsound' : 'Klik untuk mengaktifkan backsound'
      );

      this.toggleBtn.classList.remove('border-emerald-200', 'text-emerald-800', 'border-amber-200', 'text-amber-800', 'border-slate-200', 'text-slate-700');
      if (showPlaying) {
        this.toggleBtn.classList.add('border-emerald-200', 'text-emerald-800');
      } else if (showWaiting) {
        this.toggleBtn.classList.add('border-amber-200', 'text-amber-800');
      } else {
        this.toggleBtn.classList.add('border-slate-200', 'text-slate-700');
      }
    }
  };

  window.DELBacksound = Backsound;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Backsound.init());
  } else {
    Backsound.init();
  }
})();
