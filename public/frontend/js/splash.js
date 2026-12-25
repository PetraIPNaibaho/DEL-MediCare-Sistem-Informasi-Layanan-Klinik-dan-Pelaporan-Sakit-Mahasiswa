/**
 * DEL-MediCare - Cinematic Intro Splash Screen Controller
 * 
 * Alur Animasi:
 * 1. Tahap 1 (Teks Merenggang): Layar bersih, teks "DEL-MediCare" fade-in dengan letter-spacing lebar.
 * 2. Tahap 2 (Menyatu ke Dalam Kartu/Kotak): Letter-spacing merapat, kartu gradasi biru IT Del muncul,
 *    warna teks berubah putih, dan muncul tagline:
 *    "LAYANAN KESEHATAN & PENJEMPUTAN MEDIS KAMPUS IT DEL"
 * 3. Tahap 3 (Zoom Penuh & Transisi ke Halaman Login): Kartu scale-up zoom-in memenuhi layar,
 *    lalu memudar halus (fade-out) menampilkan "Portal Masuk Terpadu".
 * 
 * Fitur Tambahan:
 * - Tombol "Lewati / Skip" di pojok kanan bawah.
 * - Tombol Putar Ulang (Replay) di halaman portal login.
 * - Responsif untuk layar HP maupun desktop.
 */

window.DELMedicareSplash = {
  timers: [],
  hasCompleted: false,
  isPlaying: false,

  init() {
    const splashEl = document.getElementById('del-splash-screen');
    if (!splashEl) return;

    // Failsafe: Jika pengguna sudah terautentikasi dan berada di dalam dashboard,
    // langsung lewati agar tidak memperlambat produktivitas kerja dokter/mahasiswa/driver
    const token = localStorage.getItem('medicare_token');
    const user = localStorage.getItem('medicare_user');
    if (token && user) {
      splashEl.style.display = 'none';
      this.hasCompleted = true;
      return;
    }

    // Jika belum login (masuk ke Portal Masuk Terpadu), mainkan animasi intro sinematik
    this.play();
  },

  clearTimers() {
    this.timers.forEach(t => clearTimeout(t));
    this.timers = [];
  },

  play() {
    const splashEl = document.getElementById('del-splash-screen');
    if (!splashEl) return;

    this.clearTimers();
    this.hasCompleted = false;
    this.isPlaying = true;

    // Reset elemen ke kondisi awal (Tahap 1: Teks Merenggang)
    splashEl.style.display = 'flex';
    splashEl.style.pointerEvents = 'auto';
    splashEl.classList.remove('stage-2', 'stage-3', 'stage-fade-out', 'splash-skip-fade');
    splashEl.classList.add('stage-1');

    // Tahap 2: Menyatu ke Dalam Kartu/Kotak (di detik ~1.05s)
    const t2 = setTimeout(() => {
      splashEl.classList.remove('stage-1');
      splashEl.classList.add('stage-2');
    }, 1050);
    this.timers.push(t2);

    // Tahap 3: Zoom Penuh (di detik ~2.35s)
    const t3 = setTimeout(() => {
      splashEl.classList.add('stage-3');
    }, 2350);
    this.timers.push(t3);

    // Transisi Fade-Out ke Halaman Portal Masuk Terpadu (di detik ~2.90s)
    const tFade = setTimeout(() => {
      splashEl.classList.add('stage-fade-out');
    }, 2900);
    this.timers.push(tFade);

    // Selesai & Nonaktifkan Overlay (di detik ~3.35s)
    const tDone = setTimeout(() => {
      splashEl.style.display = 'none';
      splashEl.classList.remove('stage-1', 'stage-2', 'stage-3', 'stage-fade-out', 'splash-skip-fade');
      this.hasCompleted = true;
      this.isPlaying = false;
    }, 3350);
    this.timers.push(tDone);
  },

  skip() {
    if (this.hasCompleted) return;
    this.clearTimers();
    const splashEl = document.getElementById('del-splash-screen');
    if (!splashEl) return;

    splashEl.classList.add('splash-skip-fade');
    setTimeout(() => {
      splashEl.style.display = 'none';
      splashEl.classList.remove('stage-1', 'stage-2', 'stage-3', 'stage-fade-out', 'splash-skip-fade');
      this.hasCompleted = true;
      this.isPlaying = false;
    }, 180);
  },

  replay() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.play();
  }
};

// Eksekusi otomatis saat dokumen dimuat
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.DELMedicareSplash.init();
  });
} else {
  window.DELMedicareSplash.init();
}
