@php
/*
|--------------------------------------------------------------------------
| KONFIGURASI GAMBAR, AUDIO & ASET PORTAL DEL-MEDICARE
|--------------------------------------------------------------------------
| Tempat untuk menambahkan atau mengganti aset visual & audio web:
| 1. $bgKlinik       : Foto gedung Klinik Pratama Yayasan Del & armada shuttle
|                      (Default file: public/images/bg-klinik-del.jpg)
| 2. $logoDel        : Logo resmi Yayasan Del / Institut Teknologi Del
|                      (Default file: public/images/logo-del.png)
| 3. $logoKlinikDel  : Logo resmi Klinik Pratama IT Del
|                      (Default file: public/images/logo-klinik-del.png)
| 4. $backsoundAudio : File musik latar (backsound) ambient aplikasi web
|                      (Default file: public/audio/backsound.mp3 — ganti path ini
|                      atau timpa file public/audio/backsound.mp3 untuk mengganti audio)
|--------------------------------------------------------------------------
*/
$bgKlinik          = asset('images/bg-klinik-del.jpg');
$logoDel           = asset('images/logo-del.png');
$logoKlinikDel     = asset('images/logo-klinik-del.png');
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="csrf-token" content="{{ csrf_token() }}">
  <title>DEL-MediCare — Sistem Informasi Layanan Klinik IT Del</title>
  <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🏥</text></svg>">
  
  <!-- Google Fonts: Plus Jakarta Sans & Inter -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">

  <!-- Tailwind CSS CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
            mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace']
          },
          colors: {
            med: {
              bg: '#F4F8FA',
              teal: '#0D9488',
              tealDark: '#0F766E',
              tealSoft: '#CCFBF1',
              skySoft: '#E0F2FE',
              navy: '#0F172A',
              slate: '#64748B'
            },
            primary: {
              50: '#eef2fb',
              100: '#dce5f7',
              200: '#bdd0ef',
              300: '#93b2e4',
              400: '#648dd6',
              500: '#3A66B7',
              600: '#35539E',
              700: '#2B468B',
              800: '#243B73',
              900: '#1E315E',
              950: '#152242'
            },
            del: {
              indigo: '#3B2F7E',
              royal: '#35539E',
              royalDark: '#2B468B',
              sky: '#3A66B7',
              canvas: '#F4F8FA',
              green: '#059669',
              forest: '#064e3b',
              mint: '#10b981',
              blue: '#35539E',
              dark: '#0F172A',
              gold: '#F2A900',
              teal: '#0D9488'
            },
            medical: {
              green: '#059669',
              emerald: '#10b981',
              mint: '#34d399',
              soft: '#F4F8FA',
              charcoal: '#0F172A',
              coral: '#f43f5e'
            }
          },
          boxShadow: {
            'soft': '0 4px 20px -2px rgba(15, 23, 42, 0.04), 0 2px 6px -1px rgba(15, 23, 42, 0.02)',
            'card-hover': '0 10px 28px -4px rgba(13, 148, 136, 0.08), 0 4px 10px -2px rgba(15, 23, 42, 0.03)',
            'teal-glow': '0 8px 24px -4px rgba(13, 148, 136, 0.35)'
          }
        }
      }
    }
  </script>
  
  <!-- Lucide Icons -->
  <script src="https://unpkg.com/lucide@latest"></script>
  <link rel="stylesheet" href="/frontend/css/style.css">

  <!-- Injeksi Otomatis Endpoint API & Konfigurasi Aset Gambar Portal Masuk -->
  <script>
    window.LARAVEL_API_URL = "/api";
    window.DEL_MEDICARE_USER = @json(auth()->user());
    window.YAYASAN_DEL_LOGO = "{{ $logoDel }}";
    window.KLINIK_DEL_LOGO = "{{ $logoKlinikDel }}";
    window.PORTAL_ASSETS = {
      bgKlinik: "{{ $bgKlinik }}",
      logoDel: "{{ $logoDel }}",
      logoKlinikDel: "{{ $logoKlinikDel }}"
    };
  </script>
</head>
<body class="bg-[#F4F8FA] text-[#0F172A] min-h-screen flex flex-col font-sans antialiased overflow-x-hidden relative selection:bg-teal-100 selection:text-teal-900">

  <!-- ========================================================================= -->
  <!-- CINEMATIC INTRO SPLASH SCREEN (DEL-MediCare Preloader)                    -->
  <!-- ========================================================================= -->
  <div id="del-splash-screen" class="stage-1" aria-label="Intro Splash Screen DEL-MediCare">
    <!-- Ambient Aura & Grid Background (Tahap 1: Latar Bersih Putih / Mint Halus) -->
    <div class="splash-ambient-bg"></div>
    <div class="splash-grid-overlay"></div>

    <!-- Center Morphing Card Anchor -->
    <div id="splash-card-wrapper">
      <div id="splash-card" class="splash-card">
        
        <!-- Shimmer light sweep -->
        <div class="splash-card-shimmer"></div>

        <!-- Institutional Del Logo Watermark -->
        <div class="splash-watermark absolute -right-6 -bottom-6 w-36 h-36 pointer-events-none">
          <img src="/frontend/images/yayasan-del.png" alt="Del Watermark" class="w-full h-full object-contain filter brightness-0 invert">
        </div>

        <!-- Small Institutional Badge (Muncul di Tahap 2) -->
        <div id="splash-badge" class="splash-badge flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white/95 text-[10px] sm:text-[11px] font-bold tracking-wider mb-2.5 sm:mb-3">
          <span class="w-2 h-2 rounded-full bg-sky-300"></span>
          <span>MARTUHAN &middot; MARROHA &middot; MARBISUK</span>
        </div>

        <!-- Judul DEL-MediCare (Tahap 1: Merenggang, Tahap 2: Merapat & Berubah Putih) -->
        <div id="splash-title" class="splash-title text-3xl sm:text-5xl md:text-6xl font-extrabold select-none">
          <span class="splash-del">DEL</span><span class="splash-dash">-</span><span class="splash-medicare">MediCare</span>
        </div>

        <!-- Tagline & Medical Line (Muncul di Tahap 2) -->
        <div id="splash-tagline-wrapper" class="splash-tagline-wrapper flex flex-col items-center mt-3 sm:mt-4">
          <div class="w-28 sm:w-44 h-[1.5px] bg-gradient-to-r from-transparent via-sky-300 to-transparent mb-2.5 opacity-80"></div>
          <p id="splash-tagline" class="text-[9px] sm:text-xs md:text-sm font-bold tracking-[0.16em] sm:tracking-[0.22em] uppercase text-blue-100 text-center max-w-xs sm:max-w-md px-2 leading-relaxed">
            INSTITUT TEKNOLOGI DEL &bull; LAYANAN KLINIK PRATAMA KAMPUS
          </p>
        </div>

      </div>
    </div>

    <!-- Tombol Lewati / Skip (Pojok Kanan Bawah) -->
    <button type="button" id="splash-skip-btn" onclick="window.DELMedicareSplash.skip()" class="splash-skip-btn group" title="Lewati animasi dan langsung ke Portal Masuk">
      <span>Lewati</span>
      <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 group-hover:text-emerald-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
      </svg>
    </button>
  </div>

  <!-- Toast Notification Container (Bottom-Right so it never overlaps header/logo) -->
  <div id="toast-container" class="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)] sm:w-full pointer-events-none"></div>

  <!-- Global Sticky Top Navbar (Solid White, Anti-Flicker — Hidden on Login Screen) -->
  <header id="global-header" class="sticky top-0 z-40 bg-white border-b border-slate-200 hidden">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16 gap-2 sm:gap-4">

        <!-- Left: Logo & Brand -->
        <a href="#" onclick="window.App.navigateHome(event)" class="flex items-center gap-2.5 sm:gap-3 shrink-0 group min-w-0" title="DEL-MediCare — Institut Teknologi Del">
          <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-teal-600 to-emerald-500 flex items-center justify-center shadow-sm text-white shrink-0 relative overflow-hidden">
            <svg class="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              <path d="M12 8v8"/>
              <path d="M8 12h8"/>
            </svg>
          </div>
          <div class="leading-tight min-w-0">
            <span class="block font-bold text-slate-900 tracking-tight text-sm sm:text-lg whitespace-nowrap">DEL-MediCare</span>
            <p class="text-[10px] sm:text-[11px] font-medium text-slate-500 tracking-wide whitespace-nowrap">Institut Teknologi Del</p>
          </div>
        </a>

        <!-- Center: Desktop Pill Navigation Links (STRICTLY lg and above) -->
        <nav id="role-nav" class="hidden lg:flex items-center gap-1 bg-slate-100/70 p-1 rounded-xl border border-slate-200/50 overflow-x-auto no-scrollbar" aria-label="Navigasi Utama">
          <!-- Dynamically injected per role -->
        </nav>

        <!-- Right: Notification Bell, Divider, User Profile Chip & Mobile Menu Toggle -->
        <div class="flex items-center gap-1.5 sm:gap-3 shrink-0">

          <!-- Notification Bell -->
          <div id="notif-wrapper" class="relative hidden">
            <button type="button" id="notif-bell-btn" onclick="window.Notifications.toggleDropdown()" class="relative min-w-[40px] min-h-[40px] p-2 rounded-xl text-slate-500 hover:text-[#0D9488] hover:bg-teal-50/80 transition-colors flex items-center justify-center" title="Notifikasi Klinik & Penjemputan" aria-label="Notifikasi">
              <i data-lucide="bell" class="w-5 h-5"></i>
              <span id="notif-badge" class="hidden absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-teal-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">0</span>
            </button>

            <!-- Popover Notifikasi -->
            <div id="notif-dropdown" class="hidden absolute right-0 mt-2 w-[min(20rem,calc(100vw-2rem))] sm:w-96 bg-white text-[#0F172A] rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden">
              <div class="px-4 py-3 bg-white border-b border-slate-100 flex items-center justify-between">
                <span class="font-bold text-sm text-[#0F172A]">Notifikasi</span>
                <div class="flex items-center gap-2.5 text-slate-400">
                  <button type="button" onclick="window.Notifications.markAllRead()" class="hover:text-[#0D9488] transition flex items-center gap-1 text-xs font-medium" title="Tandai semua sudah dibaca">
                    <i data-lucide="check" class="w-4 h-4"></i>
                  </button>
                  <button type="button" onclick="window.Notifications.toggleDropdown()" class="hover:text-slate-700 transition" title="Tutup">
                    <i data-lucide="x" class="w-4 h-4"></i>
                  </button>
                </div>
              </div>
              <div id="notif-list" class="max-h-80 overflow-y-auto divide-y divide-slate-100 text-xs">
                <div class="p-4 text-center text-slate-400">Memuat notifikasi...</div>
              </div>
              <div class="px-4 py-2.5 bg-slate-50 border-t border-slate-100 text-center">
                <button type="button" onclick="window.Notifications.markAllRead()" class="text-xs font-semibold text-[#0D9488] hover:underline">Tandai semua dibaca</button>
              </div>
            </div>
          </div>

          <!-- Divider -->
          <div class="hidden sm:block h-7 w-px bg-slate-200"></div>

          <!-- User Profile Chip & Dropdown -->
          <div id="auth-section" class="relative">
            <!-- Injected via Auth.renderHeader() -->
          </div>

          <!-- Mobile Navigation Toggle (< lg) -->
          <button type="button" id="mobile-menu-btn" onclick="window.App.toggleMobileMenu()" class="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 transition-colors" aria-label="Buka Menu Navigasi" title="Menu Navigasi">
            <i data-lucide="menu" id="mobile-menu-icon" class="w-5 h-5"></i>
          </button>

        </div>
      </div>

      <!-- Mobile Navigation Dropdown (< lg) -->
      <div id="mobile-role-nav-wrapper" class="lg:hidden hidden pb-4 pt-2 border-t border-slate-100 bg-white">
        <div class="space-y-2.5">
          <!-- Mobile User Identity Strip -->
          <div id="mobile-user-badge" class="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-900 mb-2">
            <!-- Injected via Auth.renderHeader() -->
          </div>
          <!-- Mobile Navigation Links -->
          <nav id="mobile-role-nav" class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm font-medium">
            <!-- Dynamically injected per role -->
          </nav>
        </div>
      </div>
    </div>
  </header>

  <!-- Main Application Content Area (Full Screen Responsive) -->
  <main id="main-content" class="flex-1 w-full p-0">
    <div id="app-view" class="w-full">
      <!-- Active View is mounted here dynamically -->
      <div class="flex items-center justify-center min-h-[400px]">
        <div class="flex flex-col items-center gap-3">
          <div class="w-10 h-10 border-4 border-[#0D9488] border-t-transparent rounded-full animate-spin"></div>
          <p class="text-sm text-[#64748B]">Memuat DEL-MediCare...</p>
        </div>
      </div>
    </div>
  </main>

  <!-- Footer (Solid White, Hidden on Login Screen, Shown when Authenticated, Left-Aligned) -->
  <footer id="global-footer" class="mt-auto border-t border-slate-200 bg-white hidden">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 text-left">
      <p class="text-xs sm:text-sm font-medium text-slate-500 leading-relaxed">
        &copy; 2026 Institut Teknologi Del &mdash; <span class="text-slate-700 font-semibold">DEL-MediCare</span> | Klinik Pratama Yayasan Del
      </p>
    </div>
  </footer>

  <!-- MODAL CONTAINER (For Forms, Popups, Details, etc.) -->
  <div id="modal-backdrop" class="fixed inset-0 bg-slate-900/50 z-50 hidden flex items-center justify-center p-3 sm:p-4">
    <div id="modal-box" class="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-scale-up border border-slate-200/80">
      <!-- Modal Content Dynamic -->
    </div>
  </div>

  <!-- API CONFIG MODAL -->
  <div id="api-config-modal" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 hidden flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-scale-up">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-bold text-slate-900 flex items-center gap-2">
          <i data-lucide="server" class="w-5 h-5 text-blue-600"></i>
          Konfigurasi Endpoint API
        </h3>
        <button onclick="window.App.closeApiConfigModal()" class="text-slate-400 hover:text-slate-600">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>
      <p class="text-xs text-slate-600 mb-4">
        Saat ini aplikasi berjalan dalam satu server terpadu. Endpoint API terhubung secara otomatis:
      </p>
      <div class="space-y-3">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">API Base URL Aktif:</label>
          <input type="text" id="input-api-url" class="w-full text-xs font-mono px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" value="{{ url('/api') }}">
        </div>
      </div>
      <div class="mt-6 flex justify-end gap-2">
        <button type="button" onclick="window.App.closeApiConfigModal()" class="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg">Tutup</button>
        <button type="button" onclick="window.App.saveApiUrl()" class="px-4 py-2 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm">Simpan</button>
      </div>
    </div>
  </div>

  <!-- Scripts -->
  <script src="/frontend/js/config.js"></script>
  <script src="/frontend/js/api.js"></script>
  <script src="/frontend/js/splash.js"></script>
  <script src="/frontend/js/ecourse-ui.js"></script>
  <script src="/frontend/js/auth.js"></script>
  <script src="/frontend/js/notifications.js"></script>
  <script src="/frontend/js/pickup-chat.js"></script>
  <script src="/frontend/js/views/mahasiswa.js"></script>
  <script src="/frontend/js/views/driver.js"></script>
  <script src="/frontend/js/views/klinik.js"></script>
  <script src="/frontend/js/views/keasramaan.js"></script>
  <script src="/frontend/js/views/dosen.js"></script>
  <script src="/frontend/js/views/public-verify.js"></script>
  <script src="/frontend/js/app.js"></script>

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

    window.__DMC_BGM_PLAY__ = function () {
      if (!isPlaying && !isStarting) {
        tryPlay(true);
      }
    };

    tryPlay(false);
  })();
  </script>

</body>
</html>
