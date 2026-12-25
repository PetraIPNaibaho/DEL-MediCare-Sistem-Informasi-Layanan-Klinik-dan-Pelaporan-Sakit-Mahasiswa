/**
 * DEL-MediCare — Unified eCourse IT Del Card-Grid Overview & Kontak/Lokasi Modal
 * Clean academic visual language (#35539E / #2B468B / #F4F6F9) for all 5 roles.
 */

const ECourseUI = {
  filterCategory: 'ALL',
  searchQuery: '',

  getCardsForRole(role, meta = {}) {
    const m = meta || {};

    if (role === Config.ROLES.MAHASISWA) {
      return [
        {
          id: 'mhs-lapor',
          category: 'Layanan Klinik',
          banner: 'ecourse-banner-mint',
          icon: 'heart-pulse',
          badge: m.hasActive ? 'Antrean Aktif' : 'Siaga 24 Jam',
          title: 'Lapor Sakit & Antrean Klinik',
          subtitle: 'Form Pendaftaran Antrean Klinik • Pilih datang mandiri atau dijemput armada asrama',
          actionLabel: 'Buka Formulir',
          onclick: 'window.MahasiswaView.openRequestModal()'
        },
        {
          id: 'mhs-riwayat',
          category: 'Rekam Medis',
          banner: 'ecourse-banner-lavender',
          icon: 'clipboard-list',
          badge: `${m.historyCount ?? 0} Kunjungan`,
          title: 'Riwayat Pemeriksaan & Resep',
          subtitle: 'Riwayat Medis Mahasiswa • Catatan diagnosa & riwayat pengobatan klinik',
          actionLabel: 'Buka Riwayat Medis',
          onclick: "window.App.switchTab('history')"
        },
        {
          id: 'mhs-esurat',
          category: 'Dokumen Digital',
          banner: 'ecourse-banner-amber',
          icon: 'file-badge',
          badge: `${m.letterCount ?? 0} e-Surat`,
          title: 'e-Surat Keterangan Sakit',
          subtitle: 'e-Surat Sakit Digital • Tersinkron otomatis ke Dosen & Pembina Asrama',
          actionLabel: 'Buka e-Surat Sakit',
          onclick: "window.App.switchTab('letters')"
        }
      ];
    }

    if (role === Config.ROLES.DRIVER) {
      return [
        {
          id: 'drv-batch',
          category: 'Operasional',
          banner: 'ecourse-banner-mint',
          icon: 'layers',
          badge: `${m.waitingCount ?? 0} Menunggu`,
          title: 'Antrean Penjemputan Aktif (Batching)',
          subtitle: 'Dispatch Transportasi • Terima batch penjemputan mahasiswa sakit',
          actionLabel: 'Buka Batch Queue',
          onclick: "window.App.switchTab('batches')"
        },
        {
          id: 'drv-rute',
          category: 'Operasional',
          banner: 'ecourse-banner-sky',
          icon: 'navigation',
          badge: m.hasActiveBatch ? 'Trip Berjalan' : 'Standby',
          title: 'Peta Rute Asrama → Klinik',
          subtitle: 'Active Pickup • Konfirmasi penjemputan & tiba di Klinik Pratama',
          actionLabel: 'Lihat Trip Aktif',
          onclick: "window.App.switchTab('trip')"
        },
        {
          id: 'drv-armada',
          category: 'Armada',
          banner: 'ecourse-banner-lavender',
          icon: 'truck',
          badge: `${m.fleetCount ?? 4} Armada`,
          title: 'Status Ketersediaan Armada',
          subtitle: 'Koordinator Driver & Unit Shuttle • Cek status & jadwal jaga',
          actionLabel: 'Lihat Armada',
          onclick: "window.App.switchTab('batches')"
        },
        {
          id: 'drv-riwayat',
          category: 'Arsip',
          banner: 'ecourse-banner-amber',
          icon: 'history',
          badge: `${m.completedToday ?? 0} Selesai`,
          title: 'Riwayat Pengantaran & Pengembalian',
          subtitle: 'Trip Log & Return Manager • Rekap penjemputan dan kepulangan ke asrama',
          actionLabel: 'Buka Trip Log',
          onclick: "window.App.switchTab('history')"
        },
        {
          id: 'drv-kontak',
          category: 'Koordinasi',
          banner: 'ecourse-banner-rose',
          icon: 'phone-call',
          badge: 'Posko 24 Jam',
          title: 'Kontak Keasramaan & Klinik',
          subtitle: 'Hotline Posko Klinik Pratama, Keasramaan & Peta Lokasi Kampus',
          actionLabel: 'Buka Kontak',
          onclick: 'window.App.openContactModal()'
        }
      ];
    }

    if (role === Config.ROLES.KLINIK) {
      return [
        {
          id: 'kln-antrean',
          category: 'Pelayanan Medis',
          banner: 'ecourse-banner-mint',
          icon: 'users',
          badge: `${m.queueCount ?? 0} Pasien`,
          title: 'Antrean Pasien Hari Ini',
          subtitle: 'Patient Queue • Panggil pasien dengan chime & pantau status triase',
          actionLabel: 'Buka Antrean',
          onclick: "window.App.switchTab('queue')"
        },
        {
          id: 'kln-diagnosa',
          category: 'Pelayanan Medis',
          banner: 'ecourse-banner-sky',
          icon: 'stethoscope',
          badge: `${m.inExamCount ?? 0} Diperiksa`,
          title: 'Input Diagnosa & Rekam Medis',
          subtitle: 'Pemeriksaan Klinis • Catat hasil pemeriksaan, resep & status rawat',
          actionLabel: 'Mulai Periksa',
          onclick: "window.App.switchTab('queue')"
        },
        {
          id: 'kln-esurat',
          category: 'Dokumen Digital',
          banner: 'ecourse-banner-lavender',
          icon: 'file-check',
          badge: `${m.lettersToday ?? 0} Terbit`,
          title: 'Penerbitan e-Surat Sakit Digital',
          subtitle: 'Tanda Tangan Digital Dokter • Terhubung otomatis ke Dosen & Asrama',
          actionLabel: 'Kelola e-Surat',
          onclick: "window.App.switchTab('letters')"
        },
        {
          id: 'kln-vault',
          category: 'Farmasi & Arsip',
          banner: 'ecourse-banner-amber',
          icon: 'archive',
          badge: 'Medical Vault',
          title: 'Manajemen Stok Obat & Arsip Medis',
          subtitle: 'Rekap Kunjungan & Obat • Pencarian cepat riwayat klinis mahasiswa',
          actionLabel: 'Buka Medical Vault',
          onclick: "window.App.switchTab('history')"
        },
        {
          id: 'kln-koordinasi',
          category: 'Koordinasi',
          banner: 'ecourse-banner-rose',
          icon: 'phone-call',
          badge: 'Siaga Kampus',
          title: 'Koordinasi Driver & Asrama',
          subtitle: 'Kontak Cepat Ambulans, Pembina Asrama & Lokasi Klinik Pratama',
          actionLabel: 'Buka Kontak',
          onclick: 'window.App.openContactModal()'
        }
      ];
    }

    if (role === Config.ROLES.KEASRAMAAN) {
      return [
        {
          id: 'asr-monitor',
          category: 'Monitoring',
          banner: 'ecourse-banner-mint',
          icon: 'building-2',
          badge: `${m.sickCount ?? 0} Mahasiswa`,
          title: 'Monitoring Mahasiswa Sakit per Asrama',
          subtitle: 'Dormitory Health Matrix • Pantau sebaran kondisi kesehatan tiap asrama',
          actionLabel: 'Lihat Matriks',
          onclick: "window.App.switchTab('students')"
        },
        {
          id: 'asr-validasi',
          category: 'Verifikasi',
          banner: 'ecourse-banner-rose',
          icon: 'check-square',
          badge: `${m.unverifiedCount ?? 0} Menunggu`,
          title: 'Validasi Izin Sakit Asrama',
          subtitle: 'Verifikasi Pembina • Konfirmasi e-Surat izin istirahat mahasiswa asrama',
          actionLabel: 'Validasi Izin',
          onclick: "window.App.switchTab('verifications')"
        },
        {
          id: 'asr-jemput',
          category: 'Transportasi',
          banner: 'ecourse-banner-sky',
          icon: 'ambulance',
          badge: 'Real-Time',
          title: 'Status Penjemputan ke Klinik',
          subtitle: 'Koordinasi Armada • Pantau jadwal penjemputan dari asrama ke poliklinik',
          actionLabel: 'Pantau Status',
          onclick: "window.App.switchTab('students')"
        },
        {
          id: 'asr-pulang',
          category: 'Notifikasi',
          banner: 'ecourse-banner-amber',
          icon: 'bell-ring',
          badge: `${m.notifCount ?? 0} Log`,
          title: 'Notifikasi Kepulangan Pasien',
          subtitle: 'Update Klinik & Driver • Informasi mahasiswa kembali beristirahat di asrama',
          actionLabel: 'Lihat Notifikasi',
          onclick: 'window.Notifications.toggleDropdown()'
        },
        {
          id: 'asr-kontak',
          category: 'Koordinasi',
          banner: 'ecourse-banner-lavender',
          icon: 'phone-call',
          badge: '24 Jam',
          title: 'Kontak Klinik Pratama',
          subtitle: 'Telepon, WhatsApp Darurat Klinik & Koordinator Transportasi IT Del',
          actionLabel: 'Hubungi Klinik',
          onclick: 'window.App.openContactModal()'
        }
      ];
    }

    // Default: DOSEN
    return [
      {
        id: 'dsn-izin',
        category: 'Akademik',
        banner: 'ecourse-banner-mint',
        icon: 'clipboard-list',
        badge: `${m.absentTodayCount ?? 0} Hari Ini`,
        title: 'Daftar Mahasiswa Izin Sakit (Terverifikasi e-Surat)',
        subtitle: 'Presensi Perkuliahan • Sinkron otomatis dari Klinik Pratama IT Del',
        actionLabel: 'Buka Daftar Izin',
        onclick: "window.App.switchTab('absent')"
      },
      {
        id: 'dsn-verify',
        category: 'Verifikasi',
        banner: 'ecourse-banner-lavender',
        icon: 'shield-check',
        badge: 'QR / Kode Unik',
        title: 'Verifikasi Keaslian e-Surat Sakit',
        subtitle: 'Validasi Dokumen Digital • Cek tanda tangan digital dokter klinik',
        actionLabel: 'Cek e-Surat',
        onclick: 'window.App.showPublicVerifyPrompt()'
      },
      {
        id: 'dsn-rekap',
        category: 'Laporan',
        banner: 'ecourse-banner-amber',
        icon: 'download',
        badge: 'SiAkad & CSV',
        title: 'Rekap Kehadiran Kesehatan Kelas',
        subtitle: 'Sinkronisasi & Ekspor • Unduh rekap izin sakit mata kuliah (CSV)',
        actionLabel: 'Ekspor Rekap',
        onclick: 'window.DosenView.exportAcademicData()'
      },
      {
        id: 'dsn-kontak',
        category: 'Koordinasi',
        banner: 'ecourse-banner-rose',
        icon: 'phone-call',
        badge: 'Klinik IT Del',
        title: 'Kontak Klinik Pratama',
        subtitle: 'Konfirmasi Medis & Lokasi • Hubungi Klinik Pratama Yayasan Del',
        actionLabel: 'Buka Kontak',
        onclick: 'window.App.openContactModal()'
      }
    ];
  },

  renderRoleOverview(role, meta = {}) {
    const cards = this.getCardsForRole(role, meta);
    const categories = ['ALL', ...Array.from(new Set(cards.map(c => c.category)))];
    const roleLabel = window.Auth ? Auth.getRoleDisplayName(role) : role;

    if (this._lastRole !== role) {
      this._lastRole = role;
      this.filterCategory = 'ALL';
      this.searchQuery = '';
    }
    this._lastCards = cards;

    const q = (this.searchQuery || '').toLowerCase().trim();
    const cat = categories.includes(this.filterCategory) ? this.filterCategory : 'ALL';
    const visibleCards = cards.filter(card => {
      if (cat !== 'ALL' && card.category !== cat) return false;
      if (q) {
        const hay = `${card.title} ${card.subtitle} ${card.category} ${card.badge}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const escapedQuery = String(this.searchQuery || '').replace(/"/g, '&quot;');

    return `
      <section class="ecourse-surface p-5 sm:p-6 space-y-5" id="ecourse-overview-section">
        <div class="pb-1">
          <h2 class="text-lg sm:text-xl font-bold text-[#1E293B] tracking-tight">Layanan &amp; Ringkasan Aktivitas</h2>
          <p class="text-xs text-[#64748B] mt-0.5">Portal Akademik Kesehatan DEL-MediCare &bull; Peran aktif: <span class="font-semibold text-[#35539E]">${roleLabel}</span></p>
        </div>

        <!-- eCourse-Style Search & Filter Toolbar -->
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div class="relative shrink-0">
            <select id="ecourse-filter-select" onchange="window.ECourseUI.setCategory(this.value)"
                    class="w-full sm:w-40 h-9 pl-3 pr-8 text-xs font-medium text-[#1E293B] bg-white border border-[#CBD5E1] rounded-md focus:outline-none focus:border-[#35539E] focus:ring-2 focus:ring-[#35539E]/15 transition cursor-pointer">
              ${categories.map(c => `<option value="${c}" ${c === cat ? 'selected' : ''}>${c === 'ALL' ? 'All' : c}</option>`).join('')}
            </select>
          </div>

          <div class="relative flex-1">
            <i data-lucide="search" class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"></i>
            <input type="text" id="ecourse-search-input" value="${escapedQuery}" oninput="window.ECourseUI.setSearch(this.value)"
                   placeholder="Search modul layanan, riwayat, e-surat, atau kontak..."
                   class="w-full h-9 pl-8 pr-3 text-xs text-[#1E293B] placeholder-slate-400 bg-white border border-[#CBD5E1] rounded-md focus:outline-none focus:border-[#35539E] focus:ring-2 focus:ring-[#35539E]/15 transition">
          </div>
        </div>

        <!-- 3-Column Responsive Geometric Pastel Card Grid -->
        <div id="ecourse-cards-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${this.renderCardsHtml(visibleCards)}
        </div>
      </section>
    `;
  },

  renderCardsHtml(cards) {
    if (!cards || cards.length === 0) {
      return `
        <div class="col-span-full py-10 text-center border border-dashed border-slate-200 rounded-lg bg-[#F4F6F9]/60">
          <p class="text-xs font-medium text-[#64748B]">Tidak ada modul layanan yang cocok dengan pencarian Anda.</p>
        </div>
      `;
    }

    return cards.map(card => `
      <article onclick="${card.onclick}" class="group cursor-pointer rounded-lg border border-[#E2E8F0] bg-white overflow-hidden shadow-2xs hover:shadow-md hover:border-[#BDD0EF] transition flex flex-col">
        <!-- Geometric Pastel Banner Header (h-28) -->
        <div class="ecourse-card-banner ${card.banner} h-28 p-3.5 flex items-start justify-between">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/90 backdrop-blur-xs text-[#1E293B] text-[11px] font-semibold shadow-2xs">
            <i data-lucide="${card.icon}" class="w-3.5 h-3.5 text-[#35539E]"></i>
            <span>${card.badge}</span>
          </span>
          <span class="px-2 py-0.5 rounded bg-slate-900/20 text-white text-[10px] font-medium backdrop-blur-xs">
            ${card.category}
          </span>
        </div>

        <!-- Crisp White Module Content Body -->
        <div class="p-4 flex-1 flex flex-col justify-between gap-3">
          <div>
            <h3 class="text-sm font-semibold text-[#35539E] group-hover:text-[#2B468B] group-hover:underline leading-snug">
              ${card.title}
            </h3>
            <p class="text-xs text-[#64748B] mt-1 leading-relaxed">
              ${card.subtitle}
            </p>
          </div>

          <div class="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span class="font-medium text-[#35539E] group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
              <span>${card.actionLabel}</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </span>
            <i data-lucide="more-vertical" class="w-4 h-4 text-slate-400 group-hover:text-[#35539E] transition"></i>
          </div>
        </div>
      </article>
    `).join('');
  },

  applyFilters() {
    const grid = document.getElementById('ecourse-cards-grid');
    if (!grid || !Array.isArray(this._lastCards)) return;

    const q = (this.searchQuery || '').toLowerCase().trim();
    const cat = this.filterCategory || 'ALL';

    const filtered = this._lastCards.filter(card => {
      if (cat !== 'ALL' && card.category !== cat) return false;
      if (q) {
        const hay = `${card.title} ${card.subtitle} ${card.category} ${card.badge}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    grid.innerHTML = this.renderCardsHtml(filtered);
    if (window.lucide) window.lucide.createIcons({ root: grid });
  },

  setCategory(cat) {
    this.filterCategory = cat;
    this.applyFilters();
  },

  setSearch(val) {
    this.searchQuery = val;
    this.applyFilters();
  },

  /**
   * Dedicated Kontak & Lokasi Klinik Pratama IT Del Modal
   */
  renderContactModalContent() {
    return `
      <!-- Header -->
      <div class="px-6 py-4 bg-[#35539E] text-white flex items-center justify-between shrink-0">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-lg bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
            <i data-lucide="phone-call" class="w-5 h-5 text-white"></i>
          </div>
          <div>
            <h3 class="text-base font-bold leading-tight">Kontak &amp; Lokasi Klinik Pratama IT Del</h3>
            <p class="text-[11px] text-blue-100/90">Layanan Darurat Medis, Ambulans Kampus &amp; Lokasi Poliklinik</p>
          </div>
        </div>
        <button type="button" onclick="window.App.closeModal()" class="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition" title="Tutup">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <!-- Scrollable Body -->
      <div class="p-5 sm:p-6 space-y-5 overflow-y-auto bg-[#F4F6F9]">

        <!-- Direct Emergency & Clinic Contacts Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <!-- Klinik Pratama Yayasan Del -->
          <div class="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-3 shadow-2xs">
            <div class="flex items-start justify-between gap-2">
              <div>
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EEF2FB] text-[#35539E] text-[10px] font-semibold uppercase tracking-wide">Klinik Utama</span>
                <h4 class="text-sm font-bold text-[#1E293B] mt-1.5">Klinik Pratama Yayasan Del</h4>
                <p class="text-xs text-[#64748B] mt-0.5">Poliklinik Kampus &amp; Layanan Darurat 24 Jam</p>
              </div>
              <div class="w-9 h-9 rounded-lg bg-[#EEF2FB] text-[#35539E] flex items-center justify-center shrink-0">
                <i data-lucide="stethoscope" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="text-xs font-mono text-[#1E293B] bg-[#F4F6F9] px-3 py-2 rounded border border-[#E2E8F0]">
              Telp: (0632) 331234 &bull; HP: 0812-3456-7890
            </div>
            <div class="grid grid-cols-2 gap-2">
              <a href="https://wa.me/6281234567890?text=Halo%20Klinik%20Pratama%20Yayasan%20Del%2C%20saya%20membutuhkan%20bantuan%20layanan%20medis%20di%20kampus%20IT%20Del." target="_blank" rel="noopener noreferrer"
                 class="px-3 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition">
                <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
                <span>WhatsApp</span>
              </a>
              <a href="tel:+62632331234"
                 class="px-3 py-2 rounded-md bg-[#35539E] hover:bg-[#2B468B] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition">
                <i data-lucide="phone" class="w-3.5 h-3.5"></i>
                <span>Telepon</span>
              </a>
            </div>
          </div>

          <!-- Koordinator Driver Ambulans Kampus -->
          <div class="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-3 shadow-2xs">
            <div class="flex items-start justify-between gap-2">
              <div>
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold uppercase tracking-wide">Armada Medis</span>
                <h4 class="text-sm font-bold text-[#1E293B] mt-1.5">Koordinator Driver Ambulans</h4>
                <p class="text-xs text-[#64748B] mt-0.5">Pak Hendra Putra &bull; Penjemputan Asrama ↔ Klinik</p>
              </div>
              <div class="w-9 h-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                <i data-lucide="ambulance" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="text-xs font-mono text-[#1E293B] bg-[#F4F6F9] px-3 py-2 rounded border border-[#E2E8F0]">
              Hotline Driver: 0812-3456-7890 (Siaga 24 Jam)
            </div>
            <div class="grid grid-cols-2 gap-2">
              <a href="https://wa.me/6281234567890?text=Halo%20Koordinator%20Driver%20IT%20Del%2C%20mohon%20bantuan%20penjemputan%20medis%20ke%20Klinik%20Pratama." target="_blank" rel="noopener noreferrer"
                 class="px-3 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition">
                <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
                <span>WhatsApp</span>
              </a>
              <a href="tel:081234567890"
                 class="px-3 py-2 rounded-md bg-[#35539E] hover:bg-[#2B468B] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition">
                <i data-lucide="phone" class="w-3.5 h-3.5"></i>
                <span>Telepon</span>
              </a>
            </div>
          </div>
        </div>

        <!-- Operational Hours & Campus Address -->
        <div class="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-3 shadow-2xs">
          <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div class="space-y-1">
              <h4 class="text-sm font-bold text-[#1E293B] flex items-center gap-2">
                <i data-lucide="map-pin" class="w-4 h-4 text-[#35539E]"></i>
                <span>Lokasi Kampus &amp; Klinik Pratama IT Del</span>
              </h4>
              <p class="text-xs text-[#64748B] leading-relaxed">
                Jl. Sisingamangaraja, Sitoluama, Kec. Laguboti, Kab. Toba, Sumatera Utara 22381
              </p>
            </div>
            <a href="https://www.google.com/maps/search/?api=1&query=Institut+Teknologi+Del+Sitoluama+Laguboti+Toba" target="_blank" rel="noopener noreferrer"
               class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#35539E] hover:bg-[#2B468B] text-white text-xs font-semibold shrink-0 transition">
              <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
              <span>Buka di Google Maps</span>
            </a>
          </div>

          <!-- Embedded Interactive Map -->
          <div class="w-full h-56 rounded-lg overflow-hidden border border-[#E2E8F0] bg-slate-100">
            <iframe
              title="Peta Lokasi Institut Teknologi Del & Klinik Pratama"
              src="https://www.google.com/maps?q=Institut+Teknologi+Del+Sitoluama+Laguboti+Toba+Sumatera+Utara&output=embed"
              class="w-full h-full border-0"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade">
            </iframe>
          </div>

          <!-- Jam Operasional -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
            <div class="p-2.5 rounded-md bg-[#F4F6F9] border border-[#E2E8F0]">
              <div class="text-[10px] font-semibold uppercase tracking-wide text-[#64748B]">Poliklinik Umum</div>
              <div class="font-semibold text-[#1E293B] mt-0.5">Senin &ndash; Sabtu, 08.00 &ndash; 17.00 WIB</div>
            </div>
            <div class="p-2.5 rounded-md bg-[#F4F6F9] border border-[#E2E8F0]">
              <div class="text-[10px] font-semibold uppercase tracking-wide text-[#64748B]">UGD &amp; Piket Perawat</div>
              <div class="font-semibold text-[#1E293B] mt-0.5">Siaga 24 Jam (Setiap Hari)</div>
            </div>
            <div class="p-2.5 rounded-md bg-[#F4F6F9] border border-[#E2E8F0]">
              <div class="text-[10px] font-semibold uppercase tracking-wide text-[#64748B]">Situs Resmi Kampus</div>
              <a href="https://www.del.ac.id" target="_blank" rel="noopener noreferrer" class="font-semibold text-[#35539E] hover:underline mt-0.5 inline-block">www.del.ac.id</a>
            </div>
          </div>
        </div>

      </div>
    `;
  }
};

window.ECourseUI = ECourseUI;
