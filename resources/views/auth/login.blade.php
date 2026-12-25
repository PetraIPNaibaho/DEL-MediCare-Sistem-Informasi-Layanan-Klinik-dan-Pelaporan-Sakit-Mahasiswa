@php
/*
|--------------------------------------------------------------------------
| KONFIGURASI GAMBAR & ASET PORTAL MASUK DEL-MEDICARE
|--------------------------------------------------------------------------
| Anda dapat dengan mudah mengubah atau mengganti lokasi file gambar di sini:
| 1. $bgKlinik     : Foto gedung Klinik Pratama Yayasan Del & armada ambulans/shuttle
|                    (Default file: public/images/bg-klinik-del.jpg)
| 2. $logoDel      : Logo resmi Yayasan Del / Institut Teknologi Del
|                    (Default file: public/images/logo-del.png)
| 3. $logoKlinikDel: Logo resmi Klinik Pratama IT Del
|                    (Default file: public/images/logo-klinik-del.png)
|--------------------------------------------------------------------------
*/
$bgKlinik      = asset('images/bg-klinik-del.jpg');
$logoDel       = asset('images/logo-del.png');
$logoKlinikDel = asset('images/logo-klinik-del.png');
@endphp

<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="csrf-token" content="{{ csrf_token() }}">
  <title>Portal Masuk Terpadu — DEL-MediCare (IT Del & Klinik Pratama)</title>
  <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🏥</text></svg>">
  
  <!-- Google Fonts: Inter -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet">

  <!-- Tailwind CSS CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  
  <!-- Lucide Icons -->
  <script src="https://unpkg.com/lucide@latest"></script>

  <style>
    body {
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
    }
    .ecourse-login-gradient {
      background: linear-gradient(150deg, #3B2F7E 0%, #344496 48%, #3A66B7 100%);
    }
  </style>
</head>
<body class="bg-white text-[#1E293B] min-h-screen flex flex-col font-sans antialiased overflow-x-hidden relative selection:bg-[#DCE5F7] selection:text-[#1E315E]">

  <!-- Container Split-Screen (50:50 Ratio — eCourse IT Del Style) -->
  <div class="min-h-screen w-full flex flex-col lg:flex-row relative">

    <!-- ================================================================= -->
    <!-- LEFT PANEL (50%): Deep Violet-Indigo to Royal Blue Academic Hero  -->
    <!-- ================================================================= -->
    <div class="ecourse-login-gradient relative w-full lg:w-1/2 min-h-[340px] sm:min-h-[400px] lg:min-h-screen flex items-center justify-center px-8 py-14 sm:px-14 lg:px-16 xl:px-24 overflow-hidden text-white">
      <div class="relative z-10 w-full max-w-md space-y-5">
        <p class="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-blue-100/85">
          MARTUHAN &middot; MARROHA &middot; MARBISUK
        </p>

        <div class="space-y-1.5">
          <h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            DEL-MediCare
          </h1>
          <p class="text-lg sm:text-xl font-semibold text-white/95">
            Institut Teknologi Del
          </p>
        </div>

        <p class="text-sm sm:text-[15px] text-blue-100/90 leading-relaxed max-w-md">
          Sistem Informasi Layanan Klinik Pratama &amp; Pelaporan Sakit Mahasiswa kampus IT Del di Laguboti, Toba &mdash; Sumatera Utara.
        </p>

        <div class="pt-2">
          <a href="https://www.del.ac.id" target="_blank" rel="noopener noreferrer"
             class="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-[#2B468B] font-semibold text-xs sm:text-sm shadow-sm transition">
            <span>Situs resmi IT Del</span>
          </a>
        </div>
      </div>
    </div>

    <!-- ================================================================= -->
    <!-- RIGHT PANEL (50%): Clean White Centered Login Form                -->
    <!-- ================================================================= -->
    <div class="relative w-full lg:w-1/2 min-h-[calc(100vh-340px)] lg:min-h-screen flex flex-col justify-between bg-white px-6 py-10 sm:px-12 lg:px-16">
      <div class="w-full max-w-[420px] mx-auto my-auto space-y-6">

        <!-- Institutional Header: Logo del + Institut Teknologi Del -->
        <div class="flex items-center justify-center gap-3 pb-1">
          <div class="h-12 w-12 shrink-0 flex items-center justify-center">
            <img src="{{ $logoDel }}" alt="Logo Institut Teknologi Del" class="max-h-full max-w-full object-contain" onerror="this.src='/frontend/images/yayasan-del.png'">
          </div>
          <div class="text-left leading-tight">
            <div class="text-lg sm:text-xl font-bold text-[#1E293B] tracking-tight">Institut Teknologi Del</div>
            <div class="text-xs font-medium text-[#64748B]">MarTuhan, Marroha, Marbisuk</div>
          </div>
        </div>

        <!-- Welcome Heading -->
        <div class="space-y-1">
          <h2 class="text-2xl sm:text-[26px] font-bold text-[#2B2660] tracking-tight">Welcome back</h2>
          <p class="text-xs sm:text-sm text-[#64748B]">Log in to DEL-MediCare Institut Teknologi Del</p>
        </div>

        <!-- Role Selector: 5 Horizontal Tabs -->
        <div class="space-y-1.5">
          <label class="block text-xs font-medium text-[#64748B]">Peran Pengguna</label>
          <div class="grid grid-cols-5 gap-1.5" id="role-selector-group">
            <button type="button" onclick="selectRole('mahasiswa')" class="role-btn px-1.5 py-2 rounded-md border-2 border-[#35539E] bg-[#EEF2FB] text-[#35539E] font-semibold text-[11px] sm:text-xs transition flex flex-col items-center justify-center gap-1 min-w-0" data-role="mahasiswa">
              <i data-lucide="graduation-cap" class="w-3.5 h-3.5 text-[#35539E] shrink-0"></i>
              <span class="truncate">Mahasiswa</span>
            </button>
            <button type="button" onclick="selectRole('driver')" class="role-btn px-1.5 py-2 rounded-md border border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#93B2E4] hover:text-[#35539E] font-medium text-[11px] sm:text-xs transition flex flex-col items-center justify-center gap-1 min-w-0" data-role="driver">
              <i data-lucide="car" class="w-3.5 h-3.5 text-slate-400 shrink-0"></i>
              <span class="truncate">Driver</span>
            </button>
            <button type="button" onclick="selectRole('klinik')" class="role-btn px-1.5 py-2 rounded-md border border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#93B2E4] hover:text-[#35539E] font-medium text-[11px] sm:text-xs transition flex flex-col items-center justify-center gap-1 min-w-0" data-role="klinik">
              <i data-lucide="stethoscope" class="w-3.5 h-3.5 text-slate-400 shrink-0"></i>
              <span class="truncate">Klinik</span>
            </button>
            <button type="button" onclick="selectRole('keasramaan')" class="role-btn px-1.5 py-2 rounded-md border border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#93B2E4] hover:text-[#35539E] font-medium text-[11px] sm:text-xs transition flex flex-col items-center justify-center gap-1 min-w-0" data-role="keasramaan">
              <i data-lucide="home" class="w-3.5 h-3.5 text-slate-400 shrink-0"></i>
              <span class="truncate">Asrama</span>
            </button>
            <button type="button" onclick="selectRole('dosen')" class="role-btn px-1.5 py-2 rounded-md border border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#93B2E4] hover:text-[#35539E] font-medium text-[11px] sm:text-xs transition flex flex-col items-center justify-center gap-1 min-w-0" data-role="dosen">
              <i data-lucide="book-open" class="w-3.5 h-3.5 text-slate-400 shrink-0"></i>
              <span class="truncate">Dosen</span>
            </button>
          </div>
          <input type="hidden" id="login-role" name="role" value="mahasiswa">
        </div>

        <!-- Login Form Inputs -->
        <form method="POST" action="/login" class="space-y-4">
          @csrf
          <div class="space-y-1.5">
            <label id="username-label" for="login-username" class="block text-xs sm:text-sm font-medium text-[#1E293B]">Username atau NIM</label>
            <input type="text" id="login-username" name="username" required class="w-full text-sm px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-md text-[#1E293B] placeholder-slate-400 focus:border-[#35539E] focus:ring-2 focus:ring-[#35539E]/20 focus:outline-none transition" placeholder="Masukkan username atau NIM...">
          </div>

          <div class="space-y-1.5">
            <label for="login-password" class="block text-xs sm:text-sm font-medium text-[#1E293B]">Password</label>
            <div class="relative">
              <input type="password" id="login-password" name="password" required class="w-full text-sm pl-3.5 pr-10 py-2.5 bg-white border border-[#CBD5E1] rounded-md text-[#1E293B] placeholder-slate-400 focus:border-[#35539E] focus:ring-2 focus:ring-[#35539E]/20 focus:outline-none transition" placeholder="Enter your password">
              <button type="button" onclick="togglePasswordVisibility()" class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-[#35539E] transition" title="Tampilkan sandi">
                <i data-lucide="eye" id="password-toggle-icon" class="w-4 h-4"></i>
              </button>
            </div>
          </div>

          <div class="pt-1">
            <button type="submit" id="login-submit-btn" class="w-full h-11 bg-[#35539E] hover:bg-[#2B468B] active:bg-[#243B73] text-white font-semibold text-sm rounded-md shadow-xs transition flex items-center justify-center gap-2">
              <span>Log in</span>
            </button>
          </div>
        </form>

      </div>

      <!-- Bottom Footer Notice -->
      <div class="text-center text-[11px] text-slate-400 pt-6">
        <p>&copy; 2026 Institut Teknologi Del &bull; Klinik Pratama Yayasan Del</p>
      </div>
    </div>

  </div>

  <script>
    function selectRole(role) {
      const inputRole = document.getElementById('login-role');
      if (inputRole) inputRole.value = role;

      const buttons = document.querySelectorAll('#role-selector-group .role-btn');
      buttons.forEach(btn => {
        const isSelected = btn.getAttribute('data-role') === role;
        const icon = btn.querySelector('svg, i');

        if (isSelected) {
          btn.className = 'role-btn px-1.5 py-2 rounded-md border-2 border-[#35539E] bg-[#EEF2FB] text-[#35539E] font-semibold text-[11px] sm:text-xs transition flex flex-col items-center justify-center gap-1 min-w-0';
          if (icon) icon.setAttribute('class', 'w-3.5 h-3.5 text-[#35539E] shrink-0');
        } else {
          btn.className = 'role-btn px-1.5 py-2 rounded-md border border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#93B2E4] hover:text-[#35539E] font-medium text-[11px] sm:text-xs transition flex flex-col items-center justify-center gap-1 min-w-0';
          if (icon) icon.setAttribute('class', 'w-3.5 h-3.5 text-slate-400 shrink-0');
        }
      });

      const usernameLabel = document.getElementById('username-label');
      const userInput = document.getElementById('login-username');
      const passInput = document.getElementById('login-password');

      if (usernameLabel && userInput) {
        if (role === 'mahasiswa') {
          usernameLabel.textContent = 'Username Mahasiswa / NIM:';
          userInput.placeholder = 'Masukkan username atau NIM...';
        } else if (role === 'driver') {
          usernameLabel.textContent = 'Username Driver / ID Transportasi:';
          userInput.placeholder = 'Masukkan ID driver atau nama...';
        } else if (role === 'klinik') {
          usernameLabel.textContent = 'Username Tenaga Medis / Dokter:';
          userInput.placeholder = 'Masukkan ID dokter / perawat...';
        } else if (role === 'keasramaan') {
          usernameLabel.textContent = 'Username Pembina Asrama / ID:';
          userInput.placeholder = 'Masukkan akun keasramaan...';
        } else if (role === 'dosen') {
          usernameLabel.textContent = 'Username Dosen Pengampu / NIDN:';
          userInput.placeholder = 'Masukkan NIDN atau username...';
        }
      }

      if (userInput) userInput.value = '';
      if (passInput) passInput.value = '';

      if (window.lucide) lucide.createIcons();
    }

    function togglePasswordVisibility() {
      const input = document.getElementById('login-password');
      const icon = document.getElementById('password-toggle-icon');
      if (!input || !icon) return;

      if (input.type === 'password') {
        input.type = 'text';
        icon.setAttribute('data-lucide', 'eye-off');
      } else {
        input.type = 'password';
        icon.setAttribute('data-lucide', 'eye');
      }
      if (window.lucide) lucide.createIcons({ root: input.parentElement });
    }

    document.addEventListener('DOMContentLoaded', () => {
      if (window.lucide) lucide.createIcons();
    });
  </script>

  <!-- DEL-MediCare Headless Ambient Background Music (No Floating Button UI) -->
  <audio id="dmc-bgm" src="{{ asset('audio/backsound.mp3') }}?v=20261206b" loop preload="auto" playsinline hidden>
    <source src="{{ asset('audio/backsound.mp3') }}?v=20261206b" type="audio/mpeg">
    <source src="/audio/backsound.mp3?v=20261206b" type="audio/mpeg">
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

</body>
</html>
