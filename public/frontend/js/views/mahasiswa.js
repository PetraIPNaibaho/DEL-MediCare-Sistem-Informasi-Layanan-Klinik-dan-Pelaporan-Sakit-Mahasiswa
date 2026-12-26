/**
 * DEL-MediCare - Mahasiswa View
 * Unified Soft Healthcare Mint-Emerald & Slate Daylight UI
 * Features: Antre Klinik (Jemput / Datang Mandiri), Single Status Terkini Card,
 * Koordinator Driver & Keasramaan Emergency Modal, Room Chat Penjemputan, & Bottom Live Tracking.
 */

const MahasiswaView = {
  currentTab: 'dashboard',
  _countdownTimer: null,

  getDailyQueueStorageKey() {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `medicare_last_queue_${yyyy}-${mm}-${dd}`;
  },

  getLastQueueNumber() {
    try {
      const val = parseInt(localStorage.getItem(this.getDailyQueueStorageKey()) || '0', 10);
      return Number.isFinite(val) && val > 0 ? val : 0;
    } catch (e) {
      return 0;
    }
  },

  recordQueueNumber(num) {
    const parsed = parseInt(num, 10);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    try {
      const nextMax = Math.max(this.getLastQueueNumber(), parsed);
      localStorage.setItem(this.getDailyQueueStorageKey(), String(nextMax));
    } catch (e) {}
  },

  SYMPTOM_CHIPS: [
    'Demam tinggi',
    'Pusing / sakit kepala',
    'Mual / maag',
    'Batuk / flu',
    'Lemas / pucat',
    'Cedera ringan'
  ],

  PICKUP_LOCATIONS: [
    'Asrama Putra Blok A',
    'Asrama Putra Blok B',
    'Asrama Putri Silo',
    'Asrama Putri Kapernaum',
    'Asrama Putri Ruth',
    'Asrama Antiokhia',
    'Asrama Rusunawa',
    'Asrama Nazareth',
    'Asrama Betania',
    'Lainnya'
  ],

  async render(container, tab = 'dashboard', isSilent = false, extraParam = null) {
    this.currentTab = tab;
    if (this._countdownTimer) {
      clearInterval(this._countdownTimer);
      this._countdownTimer = null;
    }
    if (!isSilent) {
      container.innerHTML = `
        <div class="flex items-center justify-center min-h-[300px]">
          <div class="w-8 h-8 border-4 border-[#0D9488] border-t-transparent rounded-full animate-spin"></div>
        </div>
      `;
    }

    try {
      if (tab === 'dashboard') {
        await this.renderDashboard(container);
      } else if (tab === 'active') {
        await this.renderActiveStatus(container, extraParam);
      } else if (tab === 'history') {
        await this.renderHistory(container);
      } else if (tab === 'letters') {
        await this.renderLetters(container);
      } else if (tab === 'kontak') {
        this.renderKontak(container);
      }
    } catch (err) {
      if (!window.Auth?.isLoggedIn() || err.message === 'Unauthorized') {
        return;
      }
      container.innerHTML = `
        <div class="bg-white border border-rose-200 rounded-3xl p-8 text-center max-w-lg mx-auto shadow-soft">
          <div class="w-14 h-14 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-3">
            <i data-lucide="alert-circle" class="w-7 h-7"></i>
          </div>
          <h3 class="text-base font-bold text-slate-900">Gagal Memuat Data Mahasiswa</h3>
          <p class="text-xs text-slate-600 mt-1 mb-5">${err.message}</p>
          <button onclick="window.MahasiswaView.render(document.getElementById('app-view'), '${tab}')" class="px-5 py-2.5 bg-teal-600 text-white rounded-xl text-xs font-bold hover:bg-teal-700 transition">Coba Lagi</button>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons({ root: container });
    }
  },

  getNavItems() {
    return [
      { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
      { id: 'active', label: 'Antrean & Pelacakan', icon: 'activity' },
      { id: 'history', label: 'Riwayat Medis', icon: 'file-clock' },
      { id: 'letters', label: 'e-Surat Sakit', icon: 'file-badge-2' },
      { id: 'kontak', label: 'Kontak', icon: 'phone-call' }
    ];
  },

  /**
   * Helper: Deskripsi Status Terkini Real-Time yang ramah & jelas (Item #13)
   */
  getUnifiedStatusHeadline(active) {
    if (!active) return null;
    const st = (active.status || '').toUpperCase();
    const needsPickup = active.needs_pickup !== false;
    const loc = active.pickup_location || active.lokasi || 'Lokasi Anda';

    if (!needsPickup) {
      if (st === 'IN_EXAMINATION') {
        return {
          badge: 'Sedang Diperiksa Dokter',
          title: 'Anda Sedang Menjalani Pemeriksaan di Poliklinik',
          subtitle: `Antrean ${active.nomor_antrean_label || ''} (${active.kode}) sedang ditangani tim medis Klinik Pratama IT Del.`
        };
      }
      if (['EXAM_COMPLETED', 'SICK_CONFIRMED', 'E_SICK_LETTER_ISSUED'].includes(st)) {
        return {
          badge: 'Pemeriksaan Selesai',
          title: 'Pemeriksaan Klinik Selesai — Cek Hasil & e-Surat',
          subtitle: 'Pemeriksaan Anda telah selesai. Apabila diterbitkan e-Surat Sakit, dokumen tersedia pada tab e-Surat Sakit.'
        };
      }
      return {
        badge: 'Datang Mandiri ke Klinik',
        title: 'Terdaftar di Antrean Klinik — Silakan Menuju Poliklinik',
        subtitle: `Nomor antrean Anda ${active.nomor_antrean_label || ''} (${active.kode}). Tidak memerlukan penjemputan armada — silakan langsung ke Poliklinik IT Del.`
      };
    }

    // Mode Perlu Dijemput (needs_pickup = true)
    if (st === 'WAITING' || st === 'BATCHED') {
      return {
        badge: 'Menunggu Konfirmasi Driver',
        title: `Menunggu Konfirmasi Driver — Titik Jemput: ${loc}`,
        subtitle: `Permintaan ${active.kode} telah masuk sistem penjadwalan armada. Driver siaga akan segera mengonfirmasi penjemputan Anda.`
      };
    }
    if (st === 'DRIVER_ACCEPTED' || st === 'DRIVER_ON_THE_WAY') {
      return {
        badge: 'Driver Menuju Lokasi',
        title: `Driver Menuju Lokasi ${loc}`,
        subtitle: `Driver ${active.batch?.driver || 'Armada Shuttle IT Del'} sedang dalam perjalanan. Gunakan Pesan Penjemputan untuk konfirmasi titik jemput.`
      };
    }
    if (st === 'PICKED_UP') {
      return {
        badge: 'Dalam Perjalanan ke Klinik',
        title: 'Anda Telah Dijemput & Menuju Poliklinik IT Del',
        subtitle: `Armada bersama ${active.batch?.driver || 'Driver IT Del'} sedang mengantar Anda ke Klinik Pratama Yayasan Del.`
      };
    }
    if (st === 'AT_CLINIC' || st === 'WAITING_EXAM') {
      return {
        badge: 'Tiba di Klinik',
        title: 'Tiba di Klinik — Menunggu Panggilan Dokter',
        subtitle: `Anda sudah tiba di Poliklinik IT Del dengan nomor antrean ${active.nomor_antrean_label || ''}. Harap menunggu panggilan periksa.`
      };
    }
    if (st === 'IN_EXAMINATION') {
      return {
        badge: 'Sedang Diperiksa',
        title: 'Sedang Diperiksa di Ruang Dokter Klinik',
        subtitle: 'Dokter sedang mencatat diagnosis dan menerbitkan e-Surat Sakit apabila diperlukan.'
      };
    }
    return {
      badge: active.status_label || 'Diproses',
      title: `Status Terkini: ${active.status_label || active.status}`,
      subtitle: `Antrean ${active.kode} sedang diproses oleh tim DEL-MediCare.`
    };
  },

  /**
   * Dashboard Utama Mahasiswa — Modern Clean Medical Teal (Plus Jakarta Sans)
   */
  renderDashboardProgressSteps(active) {
    const needsPickup = active.needs_pickup !== false;
    const st = (active.status || '').toUpperCase();
    let stepIndex = 1; // 0 = Laporan Masuk done, 1 = Menunggu Panggilan/Armada active, 2 = Pemeriksaan active/done
    let examDone = false;

    if (st === 'IN_EXAMINATION') {
      stepIndex = 2;
    } else if (['EXAM_COMPLETED', 'SICK_CONFIRMED', 'E_SICK_LETTER_ISSUED', 'RETURN_PENDING', 'RETURNED', 'COMPLETED'].includes(st)) {
      stepIndex = 3;
      examDone = true;
    } else {
      stepIndex = 1;
    }

    const step2Label = needsPickup
      ? (st === 'DRIVER_ON_THE_WAY' || st === 'DRIVER_ACCEPTED'
          ? 'Driver Menuju Lokasi'
          : st === 'PICKED_UP'
            ? 'Menuju Poliklinik'
            : st === 'AT_CLINIC' || st === 'WAITING_EXAM'
              ? 'Tiba di Klinik'
              : 'Menunggu Armada')
      : 'Menunggu Panggilan';

    const step2State = stepIndex > 1 ? 'done' : 'active';
    const step3State = examDone ? 'done' : (stepIndex === 2 ? 'active' : 'pending');

    return `
      <div class="grid grid-cols-3 gap-2 pt-2">
        <div class="text-center">
          <div class="w-8 h-8 mx-auto rounded-full bg-teal-600 text-white flex items-center justify-center text-xs font-bold mb-1.5">
            <i data-lucide="check" class="w-4 h-4"></i>
          </div>
          <p class="text-xs font-bold text-slate-800">Laporan Masuk</p>
          <p class="text-[11px] text-teal-600 font-medium">Selesai</p>
        </div>
        <div class="text-center ${step2State === 'pending' ? 'opacity-50' : ''}">
          <div class="w-8 h-8 mx-auto rounded-full ${step2State === 'done'
            ? 'bg-teal-600 text-white'
            : 'bg-amber-100 text-amber-700 border-2 border-amber-400'} flex items-center justify-center text-xs font-bold mb-1.5">
            ${step2State === 'done' ? '<i data-lucide="check" class="w-4 h-4"></i>' : '2'}
          </div>
          <p class="text-xs font-bold text-slate-800">${step2Label}</p>
          <p class="text-[11px] ${step2State === 'done' ? 'text-teal-600' : 'text-amber-600'} font-medium">${step2State === 'done' ? 'Selesai' : 'Proses'}</p>
        </div>
        <div class="text-center ${step3State === 'pending' ? 'opacity-50' : ''}">
          <div class="w-8 h-8 mx-auto rounded-full ${step3State === 'done'
            ? 'bg-teal-600 text-white'
            : step3State === 'active'
              ? 'bg-teal-50 text-teal-700 border-2 border-teal-500'
              : 'bg-slate-100 text-slate-500'} flex items-center justify-center text-xs font-bold mb-1.5">
            ${step3State === 'done' ? '<i data-lucide="check" class="w-4 h-4"></i>' : '3'}
          </div>
          <p class="text-xs font-semibold ${step3State === 'pending' ? 'text-slate-600' : 'text-slate-800 font-bold'}">Pemeriksaan</p>
          <p class="text-[11px] ${step3State === 'done' ? 'text-teal-600 font-medium' : step3State === 'active' ? 'text-teal-600 font-medium' : 'text-slate-500'}">${step3State === 'done' ? 'Selesai' : step3State === 'active' ? 'Berlangsung' : 'Berikutnya'}</p>
        </div>
      </div>
    `;
  },

  async renderDashboard(container) {
    const res = await Api.get('/mahasiswa/dashboard');
    const data = res.data;
    const stats = data.stats || {};
    const active = data.request_aktif;
    if (active?.nomor_antrean) {
      this.recordQueueNumber(active.nomor_antrean);
    }
    const user = data.user || Auth.getUser() || {};
    const statusInfo = active ? this.getUnifiedStatusHeadline(active) : null;
    const needsPickup = active ? active.needs_pickup !== false : false;
    const totalVisits = stats.riwayat_layanan ?? stats.total_kunjungan ?? 0;

    let latestLetter = null;
    try {
      const letRes = await Api.get('/mahasiswa/letters');
      if (letRes && letRes.data && letRes.data.length > 0) {
        latestLetter = letRes.data[0];
      }
    } catch (e) {}

    const pickupMetricValue = !active
      ? '-'
      : (!needsPickup
          ? 'Mandiri'
          : (stats.estimasi_jemput
              ? `${stats.estimasi_jemput}`
              : (active.batch?.driver ? '~8 Menit' : 'Menunggu')));

    const pickupMetricSub = !active
      ? 'Tidak ada penjemputan aktif'
      : (!needsPickup
          ? 'Langsung ke Poliklinik'
          : (active.batch?.driver || 'Menunggu driver'));

    container.innerHTML = `
      <div class="view-section space-y-6 sm:space-y-8">

        <!-- 1. HERO GREETING & PRIMARY ACTION BANNER (2-Column 7/5 Split) -->
        <section class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">

          <!-- Left: Greeting Card -->
          <div class="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/70 shadow-soft flex flex-col justify-center relative overflow-hidden">
            <div class="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-teal-50/70 pointer-events-none"></div>
            <div class="absolute -right-4 bottom-0 w-28 h-28 rounded-full bg-sky-50/80 pointer-events-none"></div>

            <div class="relative z-10">
              <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-50 border border-sky-100 text-sky-800 text-xs font-semibold mb-4">
                <i data-lucide="graduation-cap" class="w-3.5 h-3.5 text-sky-600"></i>
                <span>${user.asrama || 'Kampus IT Del'}</span>
                <span class="text-sky-300">|</span>
                <span class="font-bold tracking-wide font-mono">NIM: ${user.identifier || user.username || '-'}</span>
              </div>

              <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-2.5">
                Halo, ${user.name || 'Mahasiswa'}
              </h1>

              <p class="text-slate-500 text-sm sm:text-base leading-relaxed max-w-xl">
                Pilih menu layanan di atas untuk mendaftar antrean pemeriksaan, mengajukan penjemputan, atau melihat e-Surat Sakit.
              </p>
            </div>
          </div>

          <!-- Right: Featured Medical Action Card (Teal Gradient) -->
          <div class="lg:col-span-5 rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-teal-600 via-teal-700 to-emerald-700 text-white shadow-teal-glow flex flex-col justify-between relative overflow-hidden">
            <svg class="absolute right-0 bottom-0 w-44 h-44 text-white/5 -mr-6 -mb-6 pointer-events-none" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 10h-5V5c0-.55-.45-1-1-1h-2c-.55 0-1 .45-1 1v5H5c-.55 0-1 .45-1 1v2c0 .55.45 1 1 1h5v5c0 .55.45 1 1 1h2c.55 0 1-.45 1-1v-5h5c.55 0 1-.45 1-1v-2c0-.55-.45-1-1-1z"/>
            </svg>

            <div class="relative z-10">
              <h2 class="text-xl sm:text-2xl font-bold tracking-tight mb-2">
                Lapor Sakit &amp; Antrean Klinik
              </h2>
              <p class="text-teal-50/90 text-sm leading-relaxed mb-6">
                Daftar antrean pemeriksaan mandiri atau ajukan penjemputan dari asrama.
              </p>
            </div>

            <div class="relative z-10">
              <button type="button" onclick="window.MahasiswaView.openRequestModal()" class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-teal-700 font-bold text-sm hover:bg-teal-50 active:scale-[0.98] transition-all shadow-md">
                <i data-lucide="file-plus-2" class="w-4 h-4"></i>
                <span>Buka Formulir</span>
              </button>
            </div>
          </div>

        </section>

        <!-- 2. 4-COLUMN QUICK STATUS METRICS GRID -->
        <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">

          <!-- Card 1: Nomor Antrean -->
          <div class="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-soft hover:shadow-card-hover transition-all duration-200 group">
            <div class="flex items-start justify-between mb-3">
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Nomor Antrean</span>
              <div class="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <i data-lucide="ticket" class="w-5 h-5"></i>
              </div>
            </div>
            <div class="text-2xl font-extrabold text-slate-900 mb-1 font-mono">${stats.nomor_antrean || '-'}</div>
            <p class="text-xs font-medium text-slate-500">${active ? 'Antrean aktif hari ini' : 'Belum ada antrean aktif'}</p>
          </div>

          <!-- Card 2: Status Penjemputan -->
          <div class="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-soft hover:shadow-card-hover transition-all duration-200 group">
            <div class="flex items-start justify-between mb-3">
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Status Penjemputan</span>
              <div class="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <i data-lucide="ambulance" class="w-5 h-5"></i>
              </div>
            </div>
            <div class="text-2xl font-extrabold text-slate-900 mb-1 truncate">${pickupMetricValue}</div>
            <p class="text-xs font-medium text-slate-500 truncate">${pickupMetricSub}</p>
          </div>

          <!-- Card 3: Status Layanan -->
          <div class="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-soft hover:shadow-card-hover transition-all duration-200 group">
            <div class="flex items-start justify-between mb-3">
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Status Layanan</span>
              <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <i data-lucide="heart-pulse" class="w-5 h-5"></i>
              </div>
            </div>
            ${active ? `
              <div class="text-lg font-extrabold text-slate-900 mb-1 truncate leading-snug">${stats.status_label || active.status_label || 'Aktif'}</div>
              <p class="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                <span>Sedang berlangsung</span>
              </p>
            ` : `
              <div class="mb-1.5">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-sm font-bold">
                  <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                  Sehat / Siaga
                </span>
              </div>
              <p class="text-xs font-medium text-slate-500">Tidak ada kunjungan aktif</p>
            `}
          </div>

          <!-- Card 4: Total Kunjungan -->
          <div onclick="window.App.switchTab('history')" class="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-soft hover:shadow-card-hover hover:border-teal-200 transition-all duration-200 group cursor-pointer">
            <div class="flex items-start justify-between mb-3">
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Kunjungan</span>
              <div class="w-10 h-10 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center group-hover:scale-105 transition-transform">
                <i data-lucide="stethoscope" class="w-5 h-5"></i>
              </div>
            </div>
            <div class="text-2xl font-extrabold text-slate-900 mb-1">${totalVisits} Kali</div>
            <p class="text-xs font-medium text-slate-500">Pemeriksaan di Klinik Pratama IT Del</p>
          </div>

        </section>

        <!-- 3. MAIN CONTENT GRID (2-Column Asymmetric 7/5 Layout) -->
        <section class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          <!-- Left Column (7 cols): Status Penanganan Medis -->
          <div class="lg:col-span-7 bg-white rounded-3xl border border-slate-200/70 shadow-soft overflow-hidden">
            <div class="px-6 py-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center">
                  <i data-lucide="clipboard-pulse" class="w-5 h-5"></i>
                </div>
                <h3 class="font-bold text-slate-900 text-base sm:text-lg">Status Penanganan Medis</h3>
              </div>
              ${active && statusInfo ? `
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-semibold">
                  <span class="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
                  ${statusInfo.badge}
                </span>
              ` : `
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
                  Tidak Ada Proses Aktif
                </span>
              `}
            </div>

            ${!active ? `
              <!-- Clean Empty State -->
              <div class="p-8 sm:p-12 text-center flex flex-col items-center justify-center">
                <div class="w-20 h-20 rounded-full bg-teal-50/80 border border-teal-100 flex items-center justify-center text-[#0D9488] mb-5">
                  <i data-lucide="shield-check" class="w-10 h-10 stroke-[1.75]"></i>
                </div>
                <h4 class="text-base sm:text-lg font-bold text-slate-900 mb-2">
                  Tidak ada proses aktif saat ini.
                </h4>
                <p class="text-sm text-slate-500 max-w-md leading-relaxed mb-6">
                  Pilih menu <span class="font-semibold text-slate-700">Lapor Sakit &amp; Antrean Klinik</span> apabila membutuhkan pemeriksaan atau penjemputan armada.
                </p>
                <button type="button" onclick="window.MahasiswaView.openRequestModal()" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-teal-200 bg-teal-50/60 text-teal-700 font-semibold text-sm hover:bg-teal-100/70 transition-colors">
                  <i data-lucide="plus-circle" class="w-4 h-4"></i>
                  <span>Buat Laporan Sakit</span>
                </button>
              </div>
            ` : `
              <!-- Active Process State with 3-Stage Progress -->
              <div class="p-6 sm:p-8 space-y-5">
                <div class="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-teal-50/60 border border-teal-100">
                  <div class="min-w-0 flex-1">
                    <p class="text-xs font-semibold text-teal-700 uppercase tracking-wider mb-1">
                      Laporan Aktif &bull; ${active.kode}
                    </p>
                    <p class="font-bold text-slate-900 text-base">${needsPickup ? 'Penjemputan Asrama' : 'Pemeriksaan Mandiri'}</p>
                    <p class="text-xs text-slate-600 mt-0.5 leading-relaxed">${statusInfo?.subtitle || 'Keluhan tercatat pada sistem Klinik Pratama IT Del'}</p>
                  </div>
                  <div class="text-right shrink-0">
                    <span class="text-xs text-slate-500 block">Nomor Antrean</span>
                    <span class="text-2xl font-extrabold text-teal-700 font-mono">${active.nomor_antrean_label || '#' + active.nomor_antrean}</span>
                  </div>
                </div>

                <!-- Compact Contextual Info Strip -->
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Mode Layanan</span>
                    <span class="font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
                      <i data-lucide="${needsPickup ? 'ambulance' : 'user-check'}" class="w-3.5 h-3.5 text-[#0D9488]"></i>
                      ${needsPickup ? 'Penjemputan Asrama' : 'Pemeriksaan Mandiri'}
                    </span>
                  </div>
                  <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">${needsPickup ? 'Titik Jemput' : 'Tujuan'}</span>
                    <span class="font-bold text-slate-900 mt-0.5 block truncate">${needsPickup ? (active.pickup_location || active.lokasi) : 'Poliklinik Pratama IT Del'}</span>
                  </div>
                  <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">${needsPickup ? 'Driver & Estimasi' : 'Keluhan'}</span>
                    <span class="font-bold text-slate-900 mt-0.5 block truncate">
                      ${needsPickup
                        ? `${active.batch?.driver || 'Menunggu Driver'} ${stats.estimasi_jemput ? '| ' + stats.estimasi_jemput : ''}`
                        : `"${active.keluhan}"`}
                    </span>
                  </div>
                </div>

                <!-- 3-Stage Progress Steps -->
                ${this.renderDashboardProgressSteps(active)}

                <div class="flex flex-wrap items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                  ${needsPickup ? `
                    <button type="button" onclick="window.PickupChat.open(${active.id}, '${active.kode} • ${(active.pickup_location || active.lokasi || '').replace(/'/g, "\\'")}')" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-teal-200 bg-teal-50/70 text-teal-800 text-xs font-bold hover:bg-teal-100 transition-colors">
                      <i data-lucide="message-square-text" class="w-3.5 h-3.5"></i>
                      <span>Pesan ke Driver</span>
                    </button>
                  ` : ''}
                  ${active.can_cancel ? `
                    <button type="button" onclick="window.MahasiswaView.cancelRequest(${active.id}, '${active.kode}')" class="text-xs font-semibold text-slate-500 hover:text-rose-600 px-3 py-2 rounded-xl hover:bg-rose-50 transition-colors">
                      Batalkan Pendaftaran
                    </button>
                  ` : ''}
                  <button type="button" onclick="window.App.switchTab('active')" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 transition-colors shadow-sm">
                    <i data-lucide="activity" class="w-3.5 h-3.5"></i>
                    <span>Lihat Pelacakan</span>
                  </button>
                </div>
              </div>
            `}
          </div>

          <!-- Right Column (5 cols): e-Surat Sakit Digital -->
          <div class="lg:col-span-5 bg-white rounded-3xl border border-slate-200/70 shadow-soft p-6 flex flex-col justify-between">
            <div>
              <div class="flex items-start justify-between gap-3 mb-2">
                <div class="flex items-center gap-2.5">
                  <div class="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                    <i data-lucide="file-badge-2" class="w-5 h-5"></i>
                  </div>
                  <h3 class="font-bold text-slate-900 text-base sm:text-lg leading-tight">e-Surat Sakit Digital</h3>
                </div>
                <button type="button" onclick="window.App.switchTab('letters')" class="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0D9488] bg-teal-50 hover:bg-teal-100 transition-colors">
                  Arsip Surat
                </button>
              </div>

              <div class="mb-5 pl-0 sm:pl-11">
                <p class="text-xs font-bold text-slate-700 mb-1">e-Surat Sakit Resmi Terverifikasi</p>
                <p class="text-xs text-slate-500 leading-relaxed">
                  Diterbitkan oleh dokter Klinik Pratama IT Del dengan kode verifikasi digital.
                </p>
              </div>
            </div>

            ${latestLetter ? `
              <div class="rounded-2xl bg-slate-50/80 border border-slate-200/80 p-5 space-y-3.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-xs font-mono font-bold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-lg border border-teal-200/80">
                    ${latestLetter.nomor}
                  </span>
                  <div id="letter-countdown-badge" class="inline-flex items-center">
                    <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white text-slate-600 border border-slate-200 flex items-center gap-1.5">
                      <i data-lucide="hourglass" class="w-3 h-3 animate-spin"></i>
                      <span>Menghitung...</span>
                    </span>
                  </div>
                </div>

                <div>
                  <h4 class="text-sm font-bold text-slate-900">${latestLetter.keterangan || latestLetter.diagnosis || 'Izin Istirahat Medis'}</h4>
                  <p class="text-xs text-slate-600 mt-1 leading-relaxed">
                    Dokter: <strong class="text-slate-900">${latestLetter.dokter || 'dr. Maria Sihotang'}</strong><br>
                    Periode: <span class="font-mono text-teal-700 font-bold">${latestLetter.mulai_izin} s.d ${latestLetter.selesai_izin}</span>
                  </p>
                </div>

                <div class="flex flex-wrap items-center gap-2 pt-1">
                  <button type="button" onclick="window.MahasiswaView.showLetterDetail(${latestLetter.id})" class="flex-1 py-2 px-3 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm">
                    <i data-lucide="file-text" class="w-3.5 h-3.5"></i>
                    <span>Buka PDF</span>
                  </button>
                  <button type="button" onclick="window.MahasiswaView.shareToWhatsApp('${latestLetter.nomor}', '${(latestLetter.nama || user.name || '').replace(/'/g, "\\'")}', '${latestLetter.mulai_izin}', '${latestLetter.selesai_izin}')" class="py-2 px-3 bg-white hover:bg-teal-50 text-teal-800 border border-teal-200 font-bold text-xs rounded-xl transition flex items-center gap-1.5">
                    <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
                    <span>WhatsApp</span>
                  </button>
                  <button type="button" onclick="window.MahasiswaView.shareLetter(${latestLetter.id})" class="p-2 bg-white hover:bg-slate-100 text-slate-700 rounded-xl transition border border-slate-200" title="Salin Tautan Verifikasi Publik">
                    <i data-lucide="share-2" class="w-3.5 h-3.5"></i>
                  </button>
                </div>
              </div>
            ` : `
              <!-- Inner Empty-State Card -->
              <div class="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-7 text-center flex flex-col items-center justify-center">
                <div class="w-14 h-14 rounded-2xl bg-white border border-slate-200/70 shadow-sm flex items-center justify-center text-slate-400 mb-4">
                  <i data-lucide="file-text" class="w-7 h-7 stroke-[1.75]"></i>
                </div>
                <p class="text-sm font-bold text-slate-800 mb-1.5">
                  Belum ada e-Surat Sakit yang diterbitkan.
                </p>
                <p class="text-xs text-slate-500 leading-relaxed max-w-xs">
                  Surat akan muncul otomatis setelah pemeriksaan selesai.
                </p>
              </div>
            `}
          </div>

        </section>

      </div>
    `;

    if (window.lucide) window.lucide.createIcons({ root: container });

    if (latestLetter) {
      this.startLetterCountdown(latestLetter);
    }
  },

  /**
   * Dynamic Stepper: Full 7-stage pickup + clinic flow when needs_pickup = true,
   * or clean 3-stage direct clinic queue flow when needs_pickup = false.
   */
  renderProgressStepper(active) {
    const needsPickup = active.needs_pickup !== false;
    const currentStatus = (active.status || '').toUpperCase();

    if (!needsPickup) {
      const DIRECT_STAGES = [
        { key: 'WAITING_EXAM', label: 'Terdaftar Antrean', desc: 'Menuju Poliklinik', tooltip: 'Anda sudah masuk antrean pemeriksaan Klinik Pratama IT Del.' },
        { key: 'IN_EXAMINATION', label: 'Sedang Diperiksa', desc: 'Ruang Dokter', tooltip: 'Dokter sedang melakukan pemeriksaan klinis.' },
        { key: 'E_SICK_LETTER_ISSUED', label: 'Selesai / e-Surat', desc: 'Hasil Terbit', tooltip: 'Pemeriksaan selesai dan e-Surat Sakit terbit jika diperlukan.' }
      ];
      const mapIdx = {
        WAITING: 0,
        AT_CLINIC: 0,
        WAITING_EXAM: 0,
        IN_EXAMINATION: 1,
        EXAM_COMPLETED: 2,
        SICK_CONFIRMED: 2,
        E_SICK_LETTER_ISSUED: 2,
        COMPLETED: 2
      };
      const activeIdx = mapIdx[currentStatus] ?? 0;

      return `
        <div class="overflow-x-auto pb-2 pt-1">
          <div class="flex items-center justify-between min-w-[460px] max-w-2xl mx-auto relative px-4">
            ${DIRECT_STAGES.map((stage, idx) => {
              const isDone = idx < activeIdx;
              const isCurrent = idx === activeIdx;
              const circleBg = isDone
                ? 'bg-teal-600 text-white shadow-sm'
                : isCurrent
                  ? 'bg-teal-600 text-white ring-4 ring-teal-100 font-extrabold'
                  : 'bg-slate-200 text-slate-500';
              const lineBg = isDone ? 'bg-teal-500' : 'bg-slate-200';

              return `
                <div class="flex-1 flex flex-col items-center relative text-center px-2" title="${stage.tooltip}">
                  ${idx < DIRECT_STAGES.length - 1 ? `<div class="stepper-connector ${lineBg}"></div>` : ''}
                  <div class="w-10 h-10 rounded-full ${circleBg} flex items-center justify-center text-xs font-bold z-10 mb-2 transition">
                    ${isDone ? '<i data-lucide="check" class="w-4 h-4"></i>' : idx + 1}
                  </div>
                  <span class="text-xs font-bold ${isCurrent ? 'text-teal-800' : isDone ? 'text-slate-900' : 'text-slate-400'}">${stage.label}</span>
                  <span class="text-[11px] text-slate-500 mt-0.5">${stage.desc}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    const SEVEN_STAGES = [
      { key: 'WAITING', label: 'Menunggu Driver', desc: 'Konfirmasi Penugasan', tooltip: 'Permintaan telah masuk sistem antrean penjemputan.' },
      { key: 'BATCHED', label: 'Armada Ditugaskan', desc: 'Penugasan Shuttle', tooltip: 'Masuk rombongan jemput armada klinik.' },
      { key: 'DRIVER_ON_THE_WAY', label: 'Driver Menuju Lokasi', desc: 'Menuju Titik Jemput', tooltip: 'Driver sedang dalam perjalanan menuju titik jemput Anda.' },
      { key: 'PICKED_UP', label: 'Dijemput', desc: 'Menuju Klinik', tooltip: 'Mahasiswa telah naik armada menuju klinik.' },
      { key: 'AT_CLINIC', label: 'Tiba di Klinik', desc: 'Antrean Periksa', tooltip: 'Sudah tiba di Poliklinik IT Del.' },
      { key: 'IN_EXAMINATION', label: 'Diperiksa', desc: 'Ruang Dokter', tooltip: 'Sedang menjalani pemeriksaan oleh dokter.' },
      { key: 'E_SICK_LETTER_ISSUED', label: 'Selesai / e-Surat', desc: 'Hasil Terbit', tooltip: 'Pemeriksaan selesai dan surat terbit apabila perlu istirahat.' }
    ];

    const statusToIndex = {
      WAITING: 0,
      BATCHED: 1,
      DRIVER_ACCEPTED: 1,
      DRIVER_ON_THE_WAY: 2,
      PICKED_UP: 3,
      AT_CLINIC: 4,
      WAITING_EXAM: 4,
      IN_EXAMINATION: 5,
      EXAM_COMPLETED: 6,
      SICK_CONFIRMED: 6,
      E_SICK_LETTER_ISSUED: 6,
      RETURN_PENDING: 6,
      RETURNED: 6,
      COMPLETED: 6
    };

    const activeIdx = statusToIndex[currentStatus] ?? 0;

    return `
      <div class="overflow-x-auto pb-3 pt-1">
        <div class="flex items-center justify-between min-w-[740px] relative px-2">
          ${SEVEN_STAGES.map((stage, idx) => {
            const isDone = idx < activeIdx;
            const isCurrent = idx === activeIdx;
            const circleBg = isDone
              ? 'bg-teal-600 text-white shadow-sm'
              : isCurrent
                ? 'bg-teal-600 text-white ring-4 ring-teal-100 font-extrabold'
                : 'bg-slate-200 text-slate-500';
            const lineBg = isDone ? 'bg-teal-500' : 'bg-slate-200';

            return `
              <div class="flex-1 flex flex-col items-center relative text-center px-1" title="${stage.tooltip}">
                ${idx < SEVEN_STAGES.length - 1 ? `<div class="stepper-connector ${lineBg}"></div>` : ''}
                <div class="w-9 h-9 rounded-full ${circleBg} flex items-center justify-center text-xs font-bold z-10 mb-2 transition">
                  ${isDone ? '<i data-lucide="check" class="w-4 h-4"></i>' : idx + 1}
                </div>
                <span class="text-xs font-bold ${isCurrent ? 'text-teal-800' : isDone ? 'text-slate-900' : 'text-slate-400'} leading-tight">
                  ${stage.label}
                </span>
                <span class="text-[10px] text-slate-500 mt-0.5">${stage.desc}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  startLetterCountdown(letter) {
    if (this._countdownTimer) {
      clearInterval(this._countdownTimer);
      this._countdownTimer = null;
    }

    const badgeContainer = document.getElementById('letter-countdown-badge');
    if (!badgeContainer || !letter) return;

    let endDate;
    if (letter.selesai_izin_iso) {
      endDate = new Date(letter.selesai_izin_iso);
    } else if (letter.selesai_izin) {
      const parts = String(letter.selesai_izin).split('-');
      if (parts.length === 3) {
        endDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10), 23, 59, 59, 999);
      } else {
        endDate = new Date(letter.selesai_izin);
        endDate.setHours(23, 59, 59, 999);
      }
    } else {
      return;
    }

    let startDate;
    if (letter.mulai_izin_iso) {
      startDate = new Date(letter.mulai_izin_iso);
    } else if (letter.mulai_izin) {
      const parts = String(letter.mulai_izin).split('-');
      if (parts.length === 3) {
        startDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10), 0, 0, 0, 0);
      } else {
        startDate = new Date(letter.mulai_izin);
        startDate.setHours(0, 0, 0, 0);
      }
    }

    const serverTime = letter.server_time_iso ? new Date(letter.server_time_iso).getTime() : Date.now();
    const timeOffset = serverTime - Date.now();

    const updateTimer = () => {
      const currentContainer = document.getElementById('letter-countdown-badge');
      if (!currentContainer) {
        if (this._countdownTimer) {
          clearInterval(this._countdownTimer);
          this._countdownTimer = null;
        }
        return;
      }

      const now = new Date(Date.now() + timeOffset);
      const pad = (n) => String(n).padStart(2, '0');

      if (startDate && now < startDate) {
        const totalSec = Math.max(0, Math.floor((startDate.getTime() - now.getTime()) / 1000));
        const days = Math.floor(totalSec / 86400);
        const hours = Math.floor((totalSec % 86400) / 3600);
        const minutes = Math.floor((totalSec % 3600) / 60);
        const seconds = totalSec % 60;
        const cd = days > 0 ? `${days} Hari ${pad(hours)}:${pad(minutes)}:${pad(seconds)}` : `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
        currentContainer.innerHTML = `
          <span class="px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-800 border border-teal-200 flex items-center gap-1.5">
            <i data-lucide="calendar-clock" class="w-3.5 h-3.5 text-teal-600"></i>
            <span>Terjadwal &bull; Dimulai dlm: <span class="font-mono">${cd}</span></span>
          </span>
        `;
        if (window.lucide) window.lucide.createIcons({ root: currentContainer });
        return;
      }

      const diffMs = endDate.getTime() - now.getTime();
      if (diffMs > 0) {
        const totalSec = Math.floor(diffMs / 1000);
        const days = Math.floor(totalSec / 86400);
        const hours = Math.floor((totalSec % 86400) / 3600);
        const minutes = Math.floor((totalSec % 3600) / 60);
        const seconds = totalSec % 60;
        const cd = days > 0 ? `${days} Hari ${pad(hours)}:${pad(minutes)}:${pad(seconds)}` : `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
        currentContainer.innerHTML = `
          <span class="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Masa Istirahat Aktif &bull; Sisa: <span class="font-mono">${cd}</span></span>
          </span>
        `;
        if (window.lucide) window.lucide.createIcons({ root: currentContainer });
      } else {
        currentContainer.innerHTML = `
          <span class="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-1.5">
            <i data-lucide="clock" class="w-3.5 h-3.5 text-slate-500"></i>
            <span>Masa Izin Telah Berakhir</span>
          </span>
        `;
        if (window.lucide) window.lucide.createIcons({ root: currentContainer });
        if (this._countdownTimer) {
          clearInterval(this._countdownTimer);
          this._countdownTimer = null;
        }
      }
    };

    updateTimer();
    this._countdownTimer = setInterval(updateTimer, 1000);
  },

  shareToWhatsApp(nomor, nama, mulai, selesai) {
    const text = encodeURIComponent(
      `Halo Bapak/Ibu Dosen & Keasramaan, saya ${nama} menginformasikan bahwa saya berhalangan hadir karena sakit dan telah diperiksa oleh Dokter Klinik IT Del.\n\n` +
      `No. e-Surat Sakit: ${nomor}\n` +
      `Periode Izin: ${mulai} s.d ${selesai}\n\n` +
      `Surat dapat dicek keasliannya melalui portal DEL-MediCare.`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  },

  /**
   * Tab: Tracking & Antrean (Clean Daylight, NO dark bottom emergency banner, includes Cancel & Room Chat)
   */
  async renderActiveStatus(container, selectedId = null) {
    const url = selectedId ? `/mahasiswa/requests/active?id=${selectedId}` : '/mahasiswa/requests/active';
    const res = await Api.get(url);
    const active = res.data;
    const allActive = res.semua_aktif || (active ? [active] : []);

    if (!active && allActive.length === 0) {
      container.innerHTML = `
        <div class="view-section space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 class="text-2xl font-extrabold text-slate-900">Antrean &amp; Pelacakan</h2>
              <p class="text-sm text-slate-500 mt-1">Pantau nomor antrean klinik dan posisi armada penjemputan asrama secara langsung.</p>
            </div>
            <button type="button" onclick="window.MahasiswaView.openRequestModal()" class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 text-white font-semibold text-sm hover:bg-teal-700 transition-colors shadow-sm">
              <i data-lucide="plus" class="w-4 h-4"></i>
              <span>Daftar Antrean Baru</span>
            </button>
          </div>

          <div class="bg-white rounded-3xl border border-slate-200/70 shadow-soft p-8 sm:p-12 text-center">
            <div class="w-20 h-20 mx-auto rounded-full bg-sky-50 text-sky-600 flex items-center justify-center mb-5">
              <i data-lucide="radar" class="w-10 h-10"></i>
            </div>
            <h3 class="text-lg font-bold text-slate-900 mb-2">Belum Ada Pelacakan Aktif</h3>
            <p class="text-sm text-slate-500 max-w-md mx-auto mb-6">
              Saat Anda mendaftar antrean pemeriksaan mandiri atau meminta penjemputan asrama, status dan estimasi waktu akan tampil di halaman ini.
            </p>
            <button type="button" onclick="window.App.switchTab('dashboard')" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors">
              Kembali ke Dashboard
            </button>
          </div>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons({ root: container });
      return;
    }

    const needsPickup = active.needs_pickup !== false;
    const statusInfo = this.getUnifiedStatusHeadline(active);

    container.innerHTML = `
      <div class="view-section max-w-5xl mx-auto space-y-6">

        ${allActive.length > 1 ? `
          <div class="bg-white border border-slate-200/70 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-soft">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs font-bold text-slate-600 uppercase px-1">Antrean Aktif (${allActive.length}):</span>
              ${allActive.map(req => {
                const isSelected = active && req.id === active.id;
                return `
                  <button type="button" onclick="window.MahasiswaView.renderActiveStatus(document.getElementById('app-view'), ${req.id})"
                    class="px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${isSelected ? 'bg-teal-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-800'}">
                    <span>${req.nomor_antrean_label || '#' + req.nomor_antrean}</span>
                    <span class="text-[10px] opacity-90">(${req.status_label || req.status})</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Header -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2">
              <span class="text-xs font-mono font-bold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-lg border border-teal-200">${active.kode}</span>
              ${Config.getStatusBadge(active.status)}
            </div>
            <h2 class="text-2xl font-extrabold text-slate-900 mt-1.5">Antrean &amp; Pelacakan</h2>
            <p class="text-sm text-slate-500 mt-0.5">${statusInfo?.title || ''}</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${needsPickup ? `
              <button type="button" onclick="window.PickupChat.open(${active.id}, '${active.kode} • ${(active.pickup_location || active.lokasi || '').replace(/'/g, "\\'")}')" class="px-4 h-10 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5">
                <i data-lucide="message-square-text" class="w-4 h-4"></i>
                <span>Pesan Penjemputan</span>
              </button>
            ` : ''}
            ${active.can_cancel ? `
              <button type="button" onclick="window.MahasiswaView.cancelRequest(${active.id}, '${active.kode}')" class="px-3.5 h-10 bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold rounded-xl transition flex items-center gap-1.5">
                <i data-lucide="x-circle" class="w-4 h-4"></i>
                <span>Batalkan Pendaftaran</span>
              </button>
            ` : ''}
            <button type="button" onclick="window.MahasiswaView.renderActiveStatus(document.getElementById('app-view'), ${active.id})" class="px-3.5 h-10 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
              <span>Segarkan</span>
            </button>
          </div>
        </div>

        <!-- Stepper -->
        <div class="bg-white rounded-3xl border border-slate-200/70 shadow-soft p-6 sm:p-8 space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-base font-bold text-slate-900">
              ${needsPickup ? 'Progres Penjemputan & Pemeriksaan Klinik' : 'Progres Antrean Pemeriksaan Mandiri'}
            </h3>
            <span class="text-xs font-bold text-teal-800 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
              ${active.status_label || active.status}
            </span>
          </div>
          ${this.renderProgressStepper(active)}
        </div>

        <!-- Detail Informasi -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div class="bg-white rounded-3xl border border-slate-200/70 p-6 space-y-3 shadow-soft">
            <h4 class="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <i data-lucide="${needsPickup ? 'ambulance' : 'building-2'}" class="w-4 h-4 text-[#0D9488]"></i>
              ${needsPickup ? 'Informasi Armada & Driver' : 'Informasi Antrean Poliklinik'}
            </h4>
            <div class="bg-slate-50/80 p-4 rounded-2xl border border-slate-100 text-xs space-y-2.5">
              <div class="flex justify-between">
                <span class="text-slate-500">Mode Kedatangan:</span>
                <span class="font-bold text-teal-700">${needsPickup ? 'Penjemputan Asrama' : 'Pemeriksaan Mandiri'}</span>
              </div>
              ${needsPickup ? `
                <div class="flex justify-between">
                  <span class="text-slate-500">Batch Penjemputan:</span>
                  <span class="font-bold text-slate-900">${active.batch?.label || 'Menunggu Konfirmasi'}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-slate-500">Driver Penjemput:</span>
                  <span class="font-bold text-slate-900">${active.batch?.driver || 'Menunggu Penugasan'}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-slate-500">Estimasi Tiba:</span>
                  <span class="font-bold text-teal-700">${active.batch?.estimasi_tiba ? active.batch.estimasi_tiba + ' WIB' : '~8 Menit'}</span>
                </div>
              ` : `
                <div class="flex justify-between">
                  <span class="text-slate-500">Lokasi Poliklinik:</span>
                  <span class="font-bold text-slate-900">Klinik Pratama Yayasan Del</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-slate-500">Instruksi:</span>
                  <span class="font-semibold text-teal-700">Langsung menuju ruang tunggu klinik</span>
                </div>
              `}
            </div>
          </div>

          <div class="bg-white rounded-3xl border border-slate-200/70 p-6 space-y-3 shadow-soft">
            <h4 class="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <i data-lucide="map-pin" class="w-4 h-4 text-[#0D9488]"></i> Lokasi &amp; Keluhan
            </h4>
            <div class="bg-slate-50/80 p-4 rounded-2xl border border-slate-100 text-xs space-y-2.5">
              <div class="flex justify-between gap-2">
                <span class="text-slate-500 shrink-0">${needsPickup ? 'Titik Jemput:' : 'Status Lokasi:'}</span>
                <span class="font-bold text-slate-900 text-right">${active.pickup_location || active.lokasi}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Nomor Antrean Klinik:</span>
                <span class="font-bold text-teal-700 font-mono">${active.nomor_antrean_label || '#' + active.nomor_antrean}</span>
              </div>
              <div class="pt-2 border-t border-slate-200/70">
                <span class="text-slate-500 block text-[10px] font-bold uppercase">Keluhan:</span>
                <p class="text-slate-800 italic font-medium mt-0.5">"${active.keluhan}"</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    `;

    if (window.lucide) window.lucide.createIcons({ root: container });
  },

  async renderHistory(container) {
    const res = await Api.get('/mahasiswa/requests');
    const items = res.data || [];

    container.innerHTML = `
      <div class="view-section space-y-6">
        <div>
          <h2 class="text-2xl font-extrabold text-slate-900">Riwayat Medis</h2>
          <p class="text-sm text-slate-500 mt-1">Catatan pemeriksaan dan rekam medis mahasiswa di Klinik Pratama IT Del.</p>
        </div>

        ${items.length === 0 ? `
          <div class="bg-white rounded-3xl border border-slate-200/70 shadow-soft p-8 sm:p-12 text-center">
            <div class="w-20 h-20 mx-auto rounded-full bg-teal-50 text-[#0D9488] flex items-center justify-center mb-5">
              <i data-lucide="folder-heart" class="w-10 h-10"></i>
            </div>
            <h3 class="text-lg font-bold text-slate-900 mb-2">Riwayat Medis Kosong</h3>
            <p class="text-sm text-slate-500 max-w-md mx-auto">
              Anda tercatat memiliki <span class="font-semibold text-slate-700">0 Kali</span> kunjungan. Riwayat pemeriksaan, diagnosa, dan resep obat akan tersimpan rapi di sini.
            </p>
          </div>
        ` : `
          <div class="bg-white rounded-3xl border border-slate-200/70 overflow-hidden shadow-soft">
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs divide-y divide-slate-100">
                <thead class="bg-slate-50/80 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th class="py-3.5 px-5">Kode / Antrean</th>
                    <th class="py-3.5 px-4">Tanggal &amp; Waktu</th>
                    <th class="py-3.5 px-4">Mode / Titik Jemput</th>
                    <th class="py-3.5 px-4">Keluhan</th>
                    <th class="py-3.5 px-4">Status</th>
                    <th class="py-3.5 px-5 text-right">Surat Sakit</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-slate-700">
                  ${items.map(r => `
                    <tr class="hover:bg-slate-50/70 transition">
                      <td class="py-3.5 px-5">
                        <div class="font-mono font-bold text-slate-900">${r.kode}</div>
                        <div class="text-[10px] text-teal-700 font-bold font-mono">${r.nomor_antrean_label || '#' + r.nomor_antrean}</div>
                      </td>
                      <td class="py-3.5 px-4 text-slate-600">
                        <div>${r.tanggal}</div>
                        <div class="text-[10px] text-slate-400">${r.waktu} WIB</div>
                      </td>
                      <td class="py-3.5 px-4 font-medium text-slate-800">
                        <span class="inline-flex items-center gap-1.5">
                          <i data-lucide="${r.needs_pickup === false ? 'user-check' : 'ambulance'}" class="w-3.5 h-3.5 text-[#0D9488] shrink-0"></i>
                          <span>${r.pickup_location || r.lokasi}</span>
                        </span>
                      </td>
                      <td class="py-3.5 px-4 max-w-xs truncate text-slate-600" title="${r.keluhan}">"${r.keluhan}"</td>
                      <td class="py-3.5 px-4">${Config.getStatusBadge(r.status)}</td>
                      <td class="py-3.5 px-5 text-right">
                        ${r.surat ? `
                          <button type="button" onclick="window.MahasiswaView.openLetterByNomor('${r.surat}')" class="px-2.5 py-1 bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-600 hover:text-white rounded-lg text-[11px] font-semibold transition inline-flex items-center gap-1 font-mono">
                            <i data-lucide="file-text" class="w-3 h-3"></i>
                            <span>${r.surat}</span>
                          </button>
                        ` : '<span class="text-slate-400 text-[10px]">-</span>'}
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `}
      </div>
    `;

    if (window.lucide) window.lucide.createIcons({ root: container });
  },

  async renderLetters(container) {
    const res = await Api.get('/mahasiswa/letters');
    const letters = res.data || [];

    container.innerHTML = `
      <div class="view-section space-y-6">
        <div>
          <h2 class="text-2xl font-extrabold text-slate-900">Arsip e-Surat Sakit</h2>
          <p class="text-sm text-slate-500 mt-1">Dokumen keterangan sakit resmi terverifikasi oleh dokter Klinik Pratama IT Del.</p>
        </div>

        ${letters.length === 0 ? `
          <div class="bg-white rounded-3xl border border-slate-200/70 shadow-soft p-8 sm:p-12 text-center">
            <div class="w-20 h-20 mx-auto rounded-full bg-sky-50 text-sky-600 flex items-center justify-center mb-5">
              <i data-lucide="file-badge-2" class="w-10 h-10"></i>
            </div>
            <h3 class="text-lg font-bold text-slate-900 mb-2">Belum ada e-Surat Sakit yang diterbitkan</h3>
            <p class="text-sm text-slate-500 max-w-md mx-auto">
              e-Surat Sakit dilengkapi dengan kode verifikasi digital sehingga dapat langsung digunakan untuk keperluan izin akademik maupun keasramaan.
            </p>
          </div>
        ` : `
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            ${letters.map(l => `
              <div class="bg-white rounded-3xl border border-slate-200/70 p-6 shadow-soft hover:shadow-card-hover transition space-y-4">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <span class="text-[11px] font-mono font-bold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-lg border border-teal-200/80">${l.nomor}</span>
                    <h3 class="text-base font-bold text-slate-900 mt-1.5">Surat Keterangan Sakit</h3>
                    <div class="text-xs text-slate-500">Diterbitkan: ${l.issued_at || l.tanggal_terbit || '-'}</div>
                  </div>
                  <span class="px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${(l.is_active || l.aktif) ? 'bg-teal-50 text-teal-800 border border-teal-200 flex items-center gap-1' : 'bg-slate-100 text-slate-600 border border-slate-200'}">
                    ${(l.is_active || l.aktif) ? '<span class="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse"></span> Sedang Aktif' : 'Selesai Izin'}
                  </span>
                </div>

                <div class="bg-slate-50/80 p-4 rounded-2xl text-xs space-y-2 border border-slate-100">
                  <div class="flex justify-between">
                    <span class="text-slate-500">Dokter Pemeriksa:</span>
                    <span class="font-semibold text-slate-900">${l.dokter || 'dr. Maria Sihotang'}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-slate-500">Lama Istirahat:</span>
                    <span class="font-bold text-teal-700">${l.lama_hari || 1} Hari</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-slate-500">Periode:</span>
                    <span class="font-medium text-slate-800">${l.mulai_izin} s.d ${l.selesai_izin}</span>
                  </div>
                  <div class="pt-2 border-t border-slate-200/60">
                    <span class="text-slate-400 text-[10px] block font-bold uppercase">Diagnosis Ringkas:</span>
                    <span class="font-medium text-slate-700 italic">"${l.keterangan || l.diagnosis || 'Izin Sakit'}"</span>
                  </div>
                </div>

                <div class="flex items-center gap-2 pt-1">
                  <button type="button" onclick="window.MahasiswaView.showLetterDetail(${l.id})" class="flex-1 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm">
                    <i data-lucide="eye" class="w-3.5 h-3.5"></i>
                    <span>Lihat Surat &amp; PDF</span>
                  </button>
                  <button type="button" onclick="window.MahasiswaView.shareLetter(${l.id})" class="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition flex items-center gap-1" title="Bagikan tautan publik">
                    <i data-lucide="share-2" class="w-3.5 h-3.5"></i>
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;

    if (window.lucide) window.lucide.createIcons({ root: container });
  },

  renderKontak(container) {
    container.innerHTML = `
      <div class="view-section space-y-6">
        <div>
          <h2 class="text-2xl font-extrabold text-slate-900">Kontak Klinik Pratama</h2>
          <p class="text-sm text-slate-500 mt-1">Hubungi layanan darurat atau informasi umum Klinik Pratama Yayasan Del.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div class="bg-white rounded-3xl p-6 border border-slate-200/70 shadow-soft hover:shadow-card-hover transition-all flex flex-col justify-between gap-4">
            <div>
              <div class="w-11 h-11 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center mb-4">
                <i data-lucide="phone-call" class="w-5 h-5"></i>
              </div>
              <h3 class="font-bold text-slate-900 mb-1">Hotline Klinik Pratama</h3>
              <p class="text-xs text-slate-500 mb-3">Untuk kondisi darurat medis dan permintaan penjemputan asrama.</p>
              <p class="text-sm font-bold text-[#0D9488] font-mono">(0632) 331234 — Ext. 119</p>
            </div>
            <div class="flex items-center gap-2 pt-2 border-t border-slate-100">
              <a href="tel:081234567890" class="flex-1 py-2 px-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold text-center transition inline-flex items-center justify-center gap-1.5">
                <i data-lucide="phone" class="w-3.5 h-3.5"></i>
                <span>Telepon</span>
              </a>
              <a href="https://wa.me/6281234567890?text=${encodeURIComponent('Halo Klinik Pratama IT Del, saya mahasiswa membutuhkan bantuan layanan medis.')}" target="_blank" rel="noopener noreferrer" class="flex-1 py-2 px-3 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-bold text-center transition inline-flex items-center justify-center gap-1.5">
                <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          <div class="bg-white rounded-3xl p-6 border border-slate-200/70 shadow-soft hover:shadow-card-hover transition-all flex flex-col justify-between gap-4">
            <div>
              <div class="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center mb-4">
                <i data-lucide="map-pin" class="w-5 h-5"></i>
              </div>
              <h3 class="font-bold text-slate-900 mb-1">Lokasi Klinik</h3>
              <p class="text-xs text-slate-500 mb-3">Area Kampus Institut Teknologi Del, Sitoluama, Laguboti.</p>
              <p class="text-sm font-semibold text-slate-700">Gedung Klinik Pratama Yayasan Del</p>
            </div>
            <div class="pt-2 border-t border-slate-100">
              <a href="https://www.google.com/maps/search/?api=1&query=Institut+Teknologi+Del+Sitoluama+Laguboti" target="_blank" rel="noopener noreferrer" class="w-full py-2 px-3 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-xs font-bold transition inline-flex items-center justify-center gap-1.5">
                <i data-lucide="navigation" class="w-3.5 h-3.5"></i>
                <span>Buka Google Maps</span>
              </a>
            </div>
          </div>

          <div class="bg-white rounded-3xl p-6 border border-slate-200/70 shadow-soft hover:shadow-card-hover transition-all flex flex-col justify-between gap-4">
            <div>
              <div class="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                <i data-lucide="clock" class="w-5 h-5"></i>
              </div>
              <h3 class="font-bold text-slate-900 mb-1">Jam Operasional</h3>
              <p class="text-xs text-slate-500 mb-3">Poliklinik Umum &amp; Konsultasi Mahasiswa.</p>
              <p class="text-sm font-semibold text-slate-700">Senin – Sabtu, 08:00 – 20:00 WIB</p>
            </div>
            <div class="pt-2 border-t border-slate-100 text-xs text-slate-500">
              Layanan penjemputan armada darurat siaga 24 jam melalui formulir lapor sakit.
            </div>
          </div>
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons({ root: container });
  },

  /**
   * Emergency Modal focused ONLY on Koordinator Driver Siaga & Keasramaan / Warden Asrama (Items #8 & #10)
   */
  openEmergencyContactsModal() {
    const modalBox = document.getElementById('modal-box');
    const backdrop = document.getElementById('modal-backdrop');
    modalBox.className = 'bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-scale-up border border-slate-200/80';

    modalBox.innerHTML = `
      <div class="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-emerald-50/70">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <i data-lucide="phone-call" class="w-5 h-5"></i>
          </div>
          <div>
            <h3 class="text-base sm:text-lg font-extrabold text-slate-900">Panggilan Darurat — Koordinator Driver &amp; Keasramaan</h3>
            <p class="text-xs text-slate-600">Kontak cepat siaga 24 jam untuk koordinasi penjemputan dan pendampingan asrama</p>
          </div>
        </div>
        <button type="button" onclick="window.App.closeModal()" class="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-white transition">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <div class="p-5 sm:p-6 space-y-3.5 max-h-[75vh] overflow-y-auto bg-white">

        <!-- Kontak 1: Koordinator Driver Siaga -->
        <div class="p-4 rounded-2xl bg-emerald-50/40 border border-emerald-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <i data-lucide="ambulance" class="w-5 h-5"></i>
            </div>
            <div>
              <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Prioritas Penjemputan</span>
              <div class="text-sm font-extrabold text-slate-900">Koordinator Driver Siaga</div>
              <div class="text-xs text-emerald-700 font-mono font-bold">0812-3456-7890</div>
              <div class="text-[11px] text-slate-500">Pak Hendra Putra &bull; Koordinator Armada Shuttle IT Del</div>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <a href="tel:081234567890" class="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-2xs transition">
              <i data-lucide="phone-call" class="w-3.5 h-3.5"></i>
              <span>Telepon</span>
            </a>
            <a href="https://wa.me/6281234567890?text=${encodeURIComponent('Halo Pak Koordinator Driver IT Del, saya membutuhkan bantuan penjemputan medis darurat.')}" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2 bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold rounded-xl flex items-center gap-1.5 transition">
              <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        <!-- Kontak 2: Keasramaan / Warden Asrama -->
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <i data-lucide="home" class="w-5 h-5"></i>
            </div>
            <div>
              <span class="text-[10px] font-bold uppercase tracking-wider text-teal-700">Pendampingan Asrama</span>
              <div class="text-sm font-extrabold text-slate-900">Pihak Keasramaan</div>
              <div class="text-xs text-teal-700 font-mono font-bold">0813-9876-5432</div>
              <div class="text-[11px] text-slate-500">Bpk. Kristian Sihombing &bull; Pengurus Keasramaan IT Del</div>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <a href="tel:081398765432" class="px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-2xs transition">
              <i data-lucide="phone-call" class="w-3.5 h-3.5"></i>
              <span>Telepon</span>
            </a>
            <a href="https://wa.me/6281398765432?text=${encodeURIComponent('Halo Pihak Keasramaan IT Del, saya sedang sakit dan membutuhkan bantuan pendampingan di asrama.')}" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2 bg-white hover:bg-teal-50 text-teal-800 border border-teal-200 text-xs font-bold rounded-xl flex items-center gap-1.5 transition">
              <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        <div class="pt-2 flex justify-end">
          <button type="button" onclick="window.App.closeModal()" class="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition">Tutup</button>
        </div>
      </div>
    `;

    backdrop.classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons({ root: modalBox });
  },

  /**
   * Form Pendaftaran Antrean Klinik ("Antre Klinik") — Items #5 & #6
   * 1. Keluhan yang Dirasakan (symptom chips + textarea)
   * 2. Pilihan Penjemputan: Datang Mandiri (false) vs Perlu Dijemput Armada (true)
   * 3. Conditional Lokasi Penjemputan dropdown (hanya muncul jika Perlu Dijemput) + free-text saat "Lainnya"
   */
  openRequestModal(defaultNeedsPickup = false) {
    const modalBox = document.getElementById('modal-box');
    const backdrop = document.getElementById('modal-backdrop');
    const user = Auth.getUser() || {};

    modalBox.className = 'bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200/80 overflow-hidden animate-scale-up flex flex-col max-h-[92vh]';

    modalBox.innerHTML = `
      <!-- Modal Header -->
      <div class="px-6 py-5 bg-gradient-to-r from-teal-600 to-emerald-600 text-white flex items-center justify-between shrink-0">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
            <i data-lucide="file-plus-2" class="w-5 h-5"></i>
          </div>
          <div>
            <h3 class="font-bold text-base">Lapor Sakit &amp; Antrean Klinik</h3>
            <p class="text-xs text-teal-50/90">${user.name || 'Mahasiswa'}${user.identifier ? ` | NIM: ${user.identifier}` : ''}</p>
          </div>
        </div>
        <button type="button" onclick="window.App.closeModal()" class="p-1.5 rounded-lg hover:bg-white/20 transition-colors" aria-label="Tutup">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <form onsubmit="window.MahasiswaView.submitRequest(event)" class="p-6 space-y-5 overflow-y-auto bg-white">

        <!-- 1. Pilihan Jenis Layanan (Radio Cards) -->
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">Pilih Jenis Layanan</label>
          <input type="hidden" id="req-needs-pickup" value="false">

          <div class="grid grid-cols-2 gap-3">
            <!-- Option A: Pemeriksaan Mandiri (Default) -->
            <button type="button" id="opt-pickup-no" onclick="window.MahasiswaView.selectPickupChoice(false)" class="p-3.5 rounded-2xl border-2 border-teal-600 bg-teal-50/70 transition-all text-center flex flex-col items-center gap-1">
              <i data-lucide="user-check" class="w-5 h-5 text-teal-600"></i>
              <span class="block text-xs font-bold text-slate-800">Pemeriksaan Mandiri</span>
              <span class="block text-[10px] text-slate-500">Datang ke klinik</span>
              <span id="badge-pickup-no" class="mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-600 text-white">Dipilih</span>
            </button>

            <!-- Option B: Penjemputan Asrama -->
            <button type="button" id="opt-pickup-yes" onclick="window.MahasiswaView.selectPickupChoice(true)" class="p-3.5 rounded-2xl border-2 border-slate-200 bg-white hover:border-teal-300 hover:bg-teal-50/30 transition-all text-center flex flex-col items-center gap-1">
              <i data-lucide="ambulance" class="w-5 h-5 text-slate-500"></i>
              <span class="block text-xs font-bold text-slate-800">Penjemputan Asrama</span>
              <span class="block text-[10px] text-slate-500">Layanan armada klinik</span>
              <span id="badge-pickup-yes" class="mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500">Pilih</span>
            </button>
          </div>
        </div>

        <!-- 2. Conditional Dropdown Lokasi Asrama (Hanya muncul saat Penjemputan Asrama) -->
        <div id="req-pickup-location-wrapper" class="hidden space-y-3">
          <div>
            <label for="req-pickup-location" class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Lokasi Asrama <span class="text-rose-500">*</span></label>
            <select id="req-pickup-location" onchange="window.MahasiswaView.handlePickupLocationChange(this.value)" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600">
              <option value="">-- Pilih lokasi asrama --</option>
              ${this.PICKUP_LOCATIONS.map(loc => `<option value="${loc}">${loc}</option>`).join('')}
            </select>
          </div>

          <!-- Conditional Free-Text when "Lainnya" is chosen -->
          <div id="req-pickup-custom-wrapper" class="hidden space-y-1.5">
            <label for="req-pickup-location-custom" class="block text-xs font-bold text-slate-600">
              Tuliskan Lokasi Spesifik Anda <span class="text-rose-500">*</span>
            </label>
            <input type="text" id="req-pickup-location-custom" class="w-full text-sm px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600 focus:outline-none" placeholder="Contoh: Depan Laboratorium FITE, Gazebo Danau, Kamar 204...">
          </div>
        </div>

        <!-- 3. Keluhan Kesehatan -->
        <div class="space-y-2">
          <label for="req-keluhan" class="block text-xs font-bold uppercase tracking-wider text-slate-500">Keluhan Kesehatan <span class="text-rose-500">*</span></label>
          <div class="flex flex-wrap gap-1.5">
            ${this.SYMPTOM_CHIPS.map(sym => `
              <button type="button" onclick="window.MahasiswaView.toggleSymptomChip(this, '${sym}')" class="px-3 py-1 rounded-full text-[11px] font-semibold bg-slate-50 text-slate-600 border border-slate-200 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 transition">
                + ${sym}
              </button>
            `).join('')}
          </div>
          <textarea id="req-keluhan" rows="3" required placeholder="Contoh: Demam sejak semalam, pusing, dan batuk ringan..." class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600 resize-none"></textarea>
        </div>

        <!-- Action Buttons -->
        <div class="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
          <button type="button" onclick="window.App.closeModal()" class="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors">
            Batal
          </button>
          <button type="submit" id="submit-req-btn" class="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-bold hover:bg-teal-700 active:scale-[0.98] transition-all shadow-sm">
            <i data-lucide="send" class="w-4 h-4"></i>
            <span id="submit-req-label">Kirim Laporan</span>
          </button>
        </div>

      </form>
    `;

    backdrop.classList.remove('hidden');
    if (defaultNeedsPickup) {
      this.selectPickupChoice(true);
    }
    if (window.lucide) window.lucide.createIcons({ root: modalBox });
  },

  toggleSymptomChip(btn, symptomText) {
    const textarea = document.getElementById('req-keluhan');
    if (!textarea) return;
    const current = textarea.value.trim();
    const isActive = btn.getAttribute('data-selected') === 'true';

    if (isActive) {
      btn.setAttribute('data-selected', 'false');
      btn.className = 'px-3 py-1 rounded-full text-[11px] font-semibold bg-slate-50 text-slate-600 border border-slate-200 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 transition';
      const cleaned = current.split(',').map(s => s.trim()).filter(s => s && s.toLowerCase() !== symptomText.toLowerCase()).join(', ');
      textarea.value = cleaned;
    } else {
      btn.setAttribute('data-selected', 'true');
      btn.className = 'px-3 py-1 rounded-full text-[11px] font-bold bg-teal-600 text-white border border-teal-600 transition';
      textarea.value = current ? `${current}, ${symptomText}` : symptomText;
    }
  },

  selectPickupChoice(needsPickup) {
    const hidden = document.getElementById('req-needs-pickup');
    const optNo = document.getElementById('opt-pickup-no');
    const optYes = document.getElementById('opt-pickup-yes');
    const badgeNo = document.getElementById('badge-pickup-no');
    const badgeYes = document.getElementById('badge-pickup-yes');
    const locWrap = document.getElementById('req-pickup-location-wrapper');
    const locSelect = document.getElementById('req-pickup-location');
    const submitLabel = document.getElementById('submit-req-label');

    if (hidden) hidden.value = needsPickup ? 'true' : 'false';

    if (needsPickup) {
      if (optYes) {
        optYes.className = 'p-3.5 rounded-2xl border-2 border-teal-600 bg-teal-50/70 transition-all text-center flex flex-col items-center gap-1';
        const ic = optYes.querySelector('svg, i');
        if (ic) ic.setAttribute('class', 'w-5 h-5 text-teal-600');
      }
      if (optNo) {
        optNo.className = 'p-3.5 rounded-2xl border-2 border-slate-200 bg-white hover:border-teal-300 hover:bg-teal-50/30 transition-all text-center flex flex-col items-center gap-1';
        const ic = optNo.querySelector('svg, i');
        if (ic) ic.setAttribute('class', 'w-5 h-5 text-slate-500');
      }
      if (badgeYes) { badgeYes.className = 'mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-600 text-white'; badgeYes.textContent = 'Dipilih'; }
      if (badgeNo) { badgeNo.className = 'mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500'; badgeNo.textContent = 'Pilih'; }
      if (locWrap) locWrap.classList.remove('hidden');
      if (locSelect) locSelect.required = true;
      if (submitLabel) submitLabel.textContent = 'Kirim Laporan';
    } else {
      if (optNo) {
        optNo.className = 'p-3.5 rounded-2xl border-2 border-teal-600 bg-teal-50/70 transition-all text-center flex flex-col items-center gap-1';
        const ic = optNo.querySelector('svg, i');
        if (ic) ic.setAttribute('class', 'w-5 h-5 text-teal-600');
      }
      if (optYes) {
        optYes.className = 'p-3.5 rounded-2xl border-2 border-slate-200 bg-white hover:border-teal-300 hover:bg-teal-50/30 transition-all text-center flex flex-col items-center gap-1';
        const ic = optYes.querySelector('svg, i');
        if (ic) ic.setAttribute('class', 'w-5 h-5 text-slate-500');
      }
      if (badgeNo) { badgeNo.className = 'mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-600 text-white'; badgeNo.textContent = 'Dipilih'; }
      if (badgeYes) { badgeYes.className = 'mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500'; badgeYes.textContent = 'Pilih'; }
      if (locWrap) locWrap.classList.add('hidden');
      if (locSelect) locSelect.required = false;
      const customInput = document.getElementById('req-pickup-location-custom');
      if (customInput) customInput.required = false;
      if (submitLabel) submitLabel.textContent = 'Kirim Laporan';
    }
  },

  handlePickupLocationChange(val) {
    const customWrap = document.getElementById('req-pickup-custom-wrapper');
    const customInput = document.getElementById('req-pickup-location-custom');
    if (!customWrap || !customInput) return;

    if (val === 'Lainnya') {
      customWrap.classList.remove('hidden');
      customInput.required = true;
      customInput.focus();
    } else {
      customWrap.classList.add('hidden');
      customInput.required = false;
      customInput.value = '';
    }
  },

  async submitRequest(e) {
    e.preventDefault();
    const keluhan = document.getElementById('req-keluhan')?.value?.trim() || '';
    const needsPickup = document.getElementById('req-needs-pickup')?.value === 'true';
    const pickupLocation = document.getElementById('req-pickup-location')?.value || '';
    const pickupLocationCustom = document.getElementById('req-pickup-location-custom')?.value?.trim() || '';

    if (needsPickup && !pickupLocation) {
      Api.toast('Silakan pilih titik lokasi penjemputan terlebih dahulu.', 'error');
      return;
    }
    if (needsPickup && pickupLocation === 'Lainnya' && !pickupLocationCustom) {
      Api.toast('Silakan tuliskan lokasi penjemputan spesifik Anda.', 'error');
      return;
    }

    const btn = document.getElementById('submit-req-btn');
    const originalHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div><span>Mendaftarkan...</span>`;

    try {
      const payload = {
        keluhan,
        needs_pickup: needsPickup,
        pickup_location: needsPickup ? pickupLocation : null,
        pickup_location_custom: needsPickup && pickupLocation === 'Lainnya' ? pickupLocationCustom : null,
        last_queue_number: this.getLastQueueNumber()
      };

      const res = await Api.post('/mahasiswa/requests', payload);
      if (res.data?.nomor_antrean) {
        this.recordQueueNumber(res.data.nomor_antrean);
      }
      Api.toast(
        res.message || (needsPickup ? 'Pendaftaran & permintaan penjemputan berhasil dikirim!' : 'Anda berhasil terdaftar di antrean klinik!'),
        'success'
      );
      window.App.closeModal();
      window.App.switchTab('dashboard');
    } catch (err) {
      Api.toast(err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = originalHtml;
      if (window.lucide) window.lucide.createIcons({ root: btn });
    }
  },

  async cancelRequest(id, kode = '') {
    if (!confirm(`Batalkan pendaftaran antrean ${kode}?`)) return;
    const codeMatch = String(kode || '').match(/(\d+)/);
    if (codeMatch) {
      this.recordQueueNumber(codeMatch[1]);
    }
    try {
      const res = await Api.post(`/mahasiswa/requests/${id}/cancel`);
      if (res.data?.nomor_antrean) {
        this.recordQueueNumber(res.data.nomor_antrean);
      }
      Api.toast(res.message || 'Pendaftaran berhasil dibatalkan.', 'info');
      await this.render(document.getElementById('app-view'), this.currentTab);
    } catch (err) {
      Api.toast(err.message || 'Gagal membatalkan pendaftaran.', 'error');
    }
  },

  viewSpecificRequest(id) {
    window.App.switchTab('active');
    setTimeout(() => {
      this.renderActiveStatus(document.getElementById('app-view'), id);
    }, 60);
  },

  async showLetterDetail(id) {
    try {
      const res = await Api.get(`/mahasiswa/letters/${id}`);
      this.displayLetterModal(res.data);
    } catch (e) {
      Api.toast(e.message, 'error');
    }
  },

  async openLetterByNomor(nomor) {
    try {
      const res = await Api.get('/mahasiswa/letters');
      const letter = res.data.find(l => l.nomor === nomor);
      if (letter) {
        this.showLetterDetail(letter.id);
      } else {
        Api.toast('Surat tidak ditemukan.', 'error');
      }
    } catch (e) {
      Api.toast(e.message, 'error');
    }
  },

  displayLetterModal(letter) {
    const modalBox = document.getElementById('modal-box');
    const backdrop = document.getElementById('modal-backdrop');
    modalBox.className = 'bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-scale-up border border-slate-200/80';

    modalBox.innerHTML = `
      <div class="p-4 bg-gradient-to-r from-teal-600 to-emerald-600 text-white flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="flex items-center gap-2">
            <i data-lucide="file-check" class="w-5 h-5 text-emerald-200"></i>
            <span class="text-xs font-bold uppercase tracking-wider">Surat Keterangan Sakit Digital &bull; IT Del</span>
          </div>
          ${(letter.is_active || letter.aktif) ? `
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/15 text-white border border-white/25 flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse"></span>
              Masa Istirahat Aktif
            </span>
          ` : `
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-emerald-100 border border-white/20">
              Selesai Izin
            </span>
          `}
        </div>
        <div class="flex items-center gap-2">
          <button type="button" onclick="window.print()" class="px-2.5 py-1 bg-white/15 hover:bg-white/25 text-white rounded-lg text-xs flex items-center gap-1 transition">
            <i data-lucide="printer" class="w-3.5 h-3.5"></i>
            <span>Cetak</span>
          </button>
          <button type="button" onclick="window.App.closeModal()" class="text-white/80 hover:text-white transition">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>
      </div>

      <div class="p-8 overflow-y-auto max-h-[75vh] bg-white" id="printable-surat">
        <div class="border-b-2 border-slate-900 pb-4 mb-6 flex items-center gap-4">
          <div class="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 p-1.5 flex items-center justify-center shrink-0">
            <img src="${window.YAYASAN_DEL_LOGO || '/images/logo-del.png'}" alt="Logo IT Del" class="max-h-full max-w-full object-contain">
          </div>
          <div class="flex-1">
            <h2 class="text-xs font-bold uppercase tracking-wide text-slate-600">Institut Teknologi Del &bull; Layanan Kesehatan Kampus</h2>
            <h1 class="text-base font-black text-emerald-900 tracking-tight">KLINIK PRATAMA YAYASAN DEL</h1>
            <p class="text-[10px] text-slate-500">Jl. Sisingamangaraja, Sitoluama, Laguboti, Toba, Sumatera Utara 22381</p>
          </div>
        </div>

        <div class="text-center mb-6">
          <h3 class="text-sm font-bold uppercase tracking-widest text-slate-900 underline underline-offset-4">SURAT KETERANGAN SAKIT</h3>
          <p class="text-xs font-mono font-semibold text-slate-600 mt-1">Nomor: ${letter.nomor}</p>
        </div>

        <div class="text-xs text-slate-800 space-y-3 leading-relaxed">
          <p>Yang bertanda tangan di bawah ini, Dokter Pemeriksa pada Klinik Pratama Institut Teknologi Del, menerangkan bahwa:</p>

          <div class="grid grid-cols-3 gap-2 pl-4 py-3 bg-slate-50 rounded-2xl border border-slate-100 font-medium">
            <div class="text-slate-500">Nama Lengkap</div>
            <div class="col-span-2 text-slate-900 font-bold">: ${letter.nama || letter.student?.name || '-'}</div>

            <div class="text-slate-500">NIM</div>
            <div class="col-span-2 text-slate-900 font-mono font-bold">: ${letter.nim || letter.student?.identifier || '-'}</div>

            <div class="text-slate-500">Asrama</div>
            <div class="col-span-2 text-slate-900">: ${letter.asrama || letter.student?.asrama || '-'}</div>

            <div class="text-slate-500">Diagnosis / Gejala</div>
            <div class="col-span-2 text-emerald-800 font-semibold">: ${letter.keterangan || letter.diagnosis || '-'}</div>
          </div>

          <p>
            Berdasarkan hasil pemeriksaan fisik klinis, yang bersangkutan memerlukan istirahat selama
            <strong class="text-slate-900">${letter.lama_hari || 1} (${letter.lama_hari || 1}) hari</strong> terhitung mulai tanggal
            <strong class="text-slate-900">${letter.mulai_izin}</strong> sampai dengan <strong class="text-slate-900">${letter.selesai_izin}</strong>.
          </p>

          <p>Demikian surat keterangan ini diberikan agar dapat dipergunakan sebagaimana mestinya untuk keperluan izin perkuliahan dan asrama.</p>
        </div>

        <div class="mt-8 flex justify-end">
          <div class="text-center w-56 text-xs">
            <p class="text-[11px] text-slate-500">Sitoluama, ${letter.issued_at || letter.tanggal_terbit || '-'}</p>
            <p class="text-slate-700 font-semibold mt-1">Dokter Pemeriksa,</p>
            <div class="h-16 flex items-center justify-center my-1 relative">
              <span class="doctor-stamp">DEL-MEDICARE VERIFIED</span>
            </div>
            <p class="font-bold text-slate-900 underline">${letter.dokter || 'dr. Maria Sihotang'}</p>
            <p class="text-[10px] text-slate-500">SIP: 446/KLN-DEL/2026</p>
          </div>
        </div>
      </div>

      <div class="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-xs">
        <div class="text-[11px] text-slate-600 flex items-center gap-1.5">
          <i data-lucide="shield-check" class="w-4 h-4 text-emerald-600"></i>
          <span>Status: <strong class="text-emerald-700">Terverifikasi Resmi Klinik IT Del</strong></span>
        </div>
        <button type="button" onclick="window.MahasiswaView.shareLetter(${letter.id})" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-2xs transition">
          <i data-lucide="share-2" class="w-3.5 h-3.5"></i>
          <span>Bagikan Tautan Publik (7 Hari)</span>
        </button>
      </div>
    `;

    backdrop.classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons({ root: modalBox });
  },

  async shareLetter(id) {
    try {
      const res = await Api.post(`/mahasiswa/letters/${id}/share`);
      const url = res.data?.url;
      if (url) {
        navigator.clipboard.writeText(url);
        Api.toast('Tautan verifikasi publik e-Surat disalin ke clipboard!', 'success');
      }
    } catch (e) {
      Api.toast(e.message, 'error');
    }
  }
};

window.MahasiswaView = MahasiswaView;
