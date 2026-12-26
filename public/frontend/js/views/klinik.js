/**
 * DEL-MediCare - Pihak Klinik / Tenaga Medis View
 * Modern Clean Medical Teal UI (Plus Jakarta Sans, Lucide Icons, #0D9488, #F4F8FA)
 * Features: Live Triage Queue, 2-Step Exam & e-Surat Issuance Modals,
 * Filterable Queue Table, e-Surat Archive, and Printable Letter Preview.
 */

const KlinikView = {
  currentTab: 'dashboard',
  navBadges: { queue: 0, letters: 0 },
  queueStatusFilter: 'ALL',
  queueSearchQuery: '',
  queueItems: [],
  queueById: {},
  lettersById: {},
  pendingLetterDrafts: {},
  doctorNotesCache: {},

  DRAFT_STORAGE_KEY: 'medicare_klinik_drafts',

  escapeAttr(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  loadDrafts() {
    try {
      const raw = sessionStorage.getItem(this.DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          this.pendingLetterDrafts = parsed;
        }
      }
    } catch (e) {}
    return this.pendingLetterDrafts;
  },

  saveDraft(reqId, draft) {
    this.loadDrafts();
    this.pendingLetterDrafts[String(reqId)] = {
      ...draft,
      updated_at: Date.now()
    };
    try {
      sessionStorage.setItem(this.DRAFT_STORAGE_KEY, JSON.stringify(this.pendingLetterDrafts));
    } catch (e) {}
  },

  getDraft(reqId) {
    this.loadDrafts();
    return this.pendingLetterDrafts[String(reqId)] || null;
  },

  clearDraft(reqId) {
    this.loadDrafts();
    delete this.pendingLetterDrafts[String(reqId)];
    try {
      sessionStorage.setItem(this.DRAFT_STORAGE_KEY, JSON.stringify(this.pendingLetterDrafts));
    } catch (e) {}
  },

  playChimeAlert() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(587.33, now);
      gain1.gain.setValueAtTime(0.22, now);
      gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.3);

      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880, now + 0.18);
      gain2.gain.setValueAtTime(0.28, now + 0.18);
      gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.65);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.18);
      osc2.stop(now + 0.65);
    } catch (e) {
      console.warn('Audio synthesis note:', e);
    }
  },

  syncBadges(queueCount, lettersCount) {
    this.navBadges = {
      queue: Number(queueCount || 0),
      letters: Number(lettersCount || 0)
    };
    if (window.App && typeof window.App.updateNavBadges === 'function') {
      window.App.updateNavBadges(this.navBadges);
    }
  },

  getTodayDateStr() {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  },

  addDaysToDateStr(dateStr, daysToAdd) {
    const parts = String(dateStr || this.getTodayDateStr()).split('-').map(n => parseInt(n, 10));
    if (parts.length !== 3 || parts.some(Number.isNaN)) return this.getTodayDateStr();
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    d.setDate(d.getDate() + Number(daysToAdd || 0));
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  },

  formatIndoDate(dateStr) {
    const parts = String(dateStr || '').split('-').map(n => parseInt(n, 10));
    if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr || '-';
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    return `${parts[2]} ${months[parts[1] - 1] || ''} ${parts[0]}`;
  },

  normalizeQueueStatus(status = '') {
    const st = String(status || '').toUpperCase();
    if (st === 'IN_EXAMINATION') return 'IN_EXAMINATION';
    if (['EXAM_COMPLETED', 'SICK_CONFIRMED', 'E_SICK_LETTER_ISSUED', 'RETURN_PENDING', 'RETURNED', 'COMPLETED'].includes(st)) {
      return 'COMPLETED';
    }
    return 'WAITING';
  },

  getTriageLabel(keluhan = '') {
    const text = String(keluhan || '').toLowerCase();
    const isPriority = ['pingsan', 'sesak', 'kejang', 'pendarahan', 'tinggi', 'darurat', 'hebat', 'nyeri dada'].some(k => text.includes(k));
    if (isPriority) {
      return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
        <span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
        Prioritas
      </span>`;
    }
    return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-[#0D9488] border border-teal-200/80">
      <span class="w-1.5 h-1.5 rounded-full bg-teal-500"></span>
      Reguler
    </span>`;
  },

  getArrivalBadge(item) {
    const isArmada = item?.needs_pickup !== false;
    if (isArmada) {
      return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200/80">
        <i data-lucide="ambulance" class="w-3 h-3"></i>
        Armada Asrama
      </span>`;
    }
    return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
      <i data-lucide="user-check" class="w-3 h-3"></i>
      Mandiri
    </span>`;
  },

  getStatusPill(item) {
    const group = this.normalizeQueueStatus(item?.status);
    if (group === 'IN_EXAMINATION') {
      return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
        <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
        Sedang Diperiksa
      </span>`;
    }
    if (group === 'COMPLETED') {
      return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <i data-lucide="check-circle-2" class="w-3 h-3"></i>
        Selesai
      </span>`;
    }
    return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200">
      <span class="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
      Menunggu
    </span>`;
  },

  async render(container, tab = 'dashboard', isSilent = false) {
    this.currentTab = tab;
    this.loadDrafts();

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
      } else if (tab === 'queue') {
        await this.renderQueue(container);
      } else if (tab === 'letters') {
        await this.renderLetters(container);
      } else {
        await this.renderDashboard(container);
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
          <h3 class="text-base font-bold text-slate-900">Gagal Memuat Data Layanan Klinik</h3>
          <p class="text-xs text-slate-600 mt-1 mb-5">${this.escapeAttr(err.message)}</p>
          <button type="button" onclick="window.KlinikView.render(document.getElementById('app-view'), '${tab}')" class="px-5 py-2.5 bg-teal-600 text-white rounded-xl text-xs font-bold hover:bg-teal-700 transition">Coba Lagi</button>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons({ root: container });
    }
  },

  getNavItems() {
    return [
      { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
      { id: 'queue', label: 'Antrean Pasien', icon: 'users', badge: this.navBadges.queue },
      { id: 'letters', label: 'e-Surat Sakit', icon: 'file-badge-2', badge: this.navBadges.letters }
    ];
  },

  /**
   * Dashboard Klinik — Header, 3 KPI Cards, Asymmetric 2:1 Grid
   */
  async renderDashboard(container) {
    const [res, letRes] = await Promise.all([
      Api.get('/klinik/dashboard'),
      Api.get('/klinik/letters').catch(() => ({ data: [] }))
    ]);
    const data = res.data || {};
    const stats = data.stats || {};
    const queue = data.antrean_pemeriksaan || [];
    const letters = letRes.data || [];
    const recentLetters = letters.slice(0, 4);
    const doctor = Auth.getUser() || {};

    queue.forEach(p => { this.queueById[String(p.id)] = p; });
    letters.forEach(l => { this.lettersById[String(l.id)] = l; });

    const inExamList = queue.filter(p => (p.status || '').toUpperCase() === 'IN_EXAMINATION');
    const waitingCount = queue.filter(p => (p.status || '').toUpperCase() !== 'IN_EXAMINATION').length;
    const inExamCount = Number(stats.sedang_diperiksa ?? inExamList.length);
    const lettersTodayCount = Number(stats.surat_diterbitkan_hari_ini || 0);

    this.syncBadges(queue.length, letters.length);

    container.innerHTML = `
      <div class="view-section space-y-6 sm:space-y-8">

        <!-- 1. HEADER POLIKLINIK -->
        <section class="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/70 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
          <div class="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-teal-50/70 pointer-events-none"></div>
          <div class="relative z-10 space-y-1.5">
            <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Poliklinik &amp; Triase Pasien</h1>
            <p class="text-sm text-slate-500 max-w-2xl">
              ${this.escapeAttr(doctor.name || 'Tenaga Medis')} &mdash; Kelola antrean pasien, pemanggilan ruang periksa, dan penerbitan e-Surat Sakit digital.
            </p>
          </div>
          <button type="button" onclick="window.App.switchTab('queue')" class="relative z-10 inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold rounded-xl shadow-sm transition shrink-0 self-start sm:self-auto">
            <i data-lucide="users" class="w-4 h-4"></i>
            <span>Buka Antrean</span>
          </button>
        </section>

        <!-- 2. 3 KARTU RINGKASAN KPI -->
        <section class="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">

          <!-- KPI 1: Menunggu Periksa -->
          <div onclick="window.App.switchTab('queue')" class="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-soft hover:shadow-card-hover hover:border-teal-200 transition-all duration-200 group cursor-pointer">
            <div class="flex items-start justify-between mb-3">
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Menunggu Periksa</span>
              <div class="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <i data-lucide="clock" class="w-5 h-5"></i>
              </div>
            </div>
            <div class="text-2xl font-extrabold text-slate-900 mb-1">${waitingCount} Pasien</div>
            <p class="text-xs font-medium text-slate-500">Siap dipanggil ke ruang pemeriksaan</p>
          </div>

          <!-- KPI 2: Sedang Diperiksa -->
          <div onclick="window.App.switchTab('queue')" class="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-soft hover:shadow-card-hover hover:border-teal-200 transition-all duration-200 group cursor-pointer">
            <div class="flex items-start justify-between mb-3">
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Sedang Diperiksa</span>
              <div class="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <i data-lucide="activity" class="w-5 h-5"></i>
              </div>
            </div>
            <div class="text-2xl font-extrabold text-slate-900 mb-1">${inExamCount} Pasien</div>
            <p class="text-xs font-medium text-slate-500">Berada di ruang periksa dokter</p>
          </div>

          <!-- KPI 3: e-Surat Terbit Hari Ini -->
          <div onclick="window.App.switchTab('letters')" class="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-soft hover:shadow-card-hover hover:border-teal-200 transition-all duration-200 group cursor-pointer">
            <div class="flex items-start justify-between mb-3">
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">e-Surat Terbit Hari Ini</span>
              <div class="w-10 h-10 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center group-hover:scale-105 transition-transform">
                <i data-lucide="file-check-2" class="w-5 h-5"></i>
              </div>
            </div>
            <div class="text-2xl font-extrabold text-slate-900 mb-1">${lettersTodayCount} Surat</div>
            <p class="text-xs font-medium text-slate-500">Surat keterangan sakit resmi diterbitkan</p>
          </div>

        </section>

        <!-- 3. KONTEN UTAMA (GRID 3 KOLOM ASIMETRIS 2:1) -->
        <section class="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

          <!-- Kiri (2 Kolom): Antrean Pasien Aktif -->
          <div class="lg:col-span-2 bg-white rounded-3xl border border-slate-200/70 shadow-soft overflow-hidden">
            <div class="px-6 py-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center shrink-0">
                  <i data-lucide="stethoscope" class="w-5 h-5"></i>
                </div>
                <div>
                  <h2 class="font-bold text-slate-900 text-base sm:text-lg leading-tight">Antrean Pasien Aktif (${queue.length})</h2>
                  <p class="text-xs text-slate-500 mt-0.5">Panggil pasien ke ruang periksa atau catat diagnosa dan resep.</p>
                </div>
              </div>
              <button type="button" onclick="window.App.switchTab('queue')" class="shrink-0 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#0D9488] bg-teal-50 hover:bg-teal-100 transition-colors">
                Kelola Semua
              </button>
            </div>

            <div class="p-6 space-y-3">
              ${queue.length === 0 ? `
                <div class="py-10 px-4 text-center flex flex-col items-center justify-center">
                  <div class="w-20 h-20 rounded-full bg-teal-50/80 border border-teal-100 flex items-center justify-center text-[#0D9488] mb-5">
                    <i data-lucide="user-check" class="w-10 h-10 stroke-[1.75]"></i>
                  </div>
                  <h3 class="text-base sm:text-lg font-bold text-slate-900 mb-1.5">Ruang tunggu kosong.</h3>
                  <p class="text-sm text-slate-500 max-w-md leading-relaxed">
                    Pasien baru akan muncul otomatis saat mendaftar atau tiba bersama armada.
                  </p>
                </div>
              ` : queue.map(p => {
                const isInExam = (p.status || '').toUpperCase() === 'IN_EXAMINATION';
                const pNama = p.nama || p.student?.name || 'Mahasiswa';
                const pNim = p.nim || p.student?.identifier || '-';
                const pKeluhan = p.keluhan || '-';
                const pCode = p.nomor_antrean_label || (`#${String(p.nomor_antrean || '').padStart(2, '0')}`);

                return `
                  <div class="p-4 rounded-2xl border ${isInExam ? 'bg-amber-50/50 border-amber-200' : 'bg-slate-50/70 border-slate-200/80'} flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div class="flex items-start gap-3.5 min-w-0">
                      <span class="px-3 py-2 rounded-xl bg-white border ${isInExam ? 'border-amber-200 text-amber-700' : 'border-slate-200 text-[#0D9488]'} font-mono font-extrabold text-xs shrink-0 shadow-xs">
                        ${this.escapeAttr(pCode)}
                      </span>
                      <div class="space-y-1.5 min-w-0">
                        <div class="flex flex-wrap items-center gap-2">
                          <span class="text-sm font-bold text-slate-900">${this.escapeAttr(pNama)}</span>
                          <span class="text-xs font-mono text-slate-500">${this.escapeAttr(pNim)}</span>
                          ${this.getTriageLabel(pKeluhan)}
                          ${this.getArrivalBadge(p)}
                        </div>
                        <p class="text-xs text-slate-600 leading-relaxed">
                          Keluhan: <span class="text-slate-800 italic font-medium">"${this.escapeAttr(pKeluhan)}"</span>
                        </p>
                      </div>
                    </div>

                    <div class="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                      ${isInExam ? `
                        <button type="button" onclick="window.KlinikView.openExamModalById(${p.id})" class="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-sm transition inline-flex items-center gap-1.5">
                          <i data-lucide="clipboard-pen" class="w-3.5 h-3.5"></i>
                          <span>Catat Diagnosa / Selesai</span>
                        </button>
                      ` : `
                        <button type="button" onclick="window.KlinikView.startExamWithChimeById(${p.id})" class="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-sm transition inline-flex items-center gap-1.5">
                          <i data-lucide="volume-2" class="w-3.5 h-3.5"></i>
                          <span>Panggil</span>
                        </button>
                      `}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Kanan (1 Kolom): Penerbitan e-Surat Sakit -->
          <aside class="lg:col-span-1 bg-white rounded-3xl border border-slate-200/70 shadow-soft p-6 space-y-5">
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <div class="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                  <i data-lucide="file-badge-2" class="w-5 h-5"></i>
                </div>
                <div>
                  <h2 class="font-bold text-slate-900 text-base leading-tight">Penerbitan e-Surat Sakit</h2>
                  <p class="text-[11px] text-slate-500 mt-0.5">Surat resmi terverifikasi digital.</p>
                </div>
              </div>
              <button type="button" onclick="window.App.switchTab('letters')" class="shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0D9488] bg-teal-50 hover:bg-teal-100 transition-colors">
                Arsip Surat
              </button>
            </div>

            <!-- Sub-bagian 1: Siap Diterbitkan -->
            <div class="space-y-2.5">
              <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">Siap Diterbitkan (${inExamList.length})</span>
              ${inExamList.length === 0 ? `
                <div class="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-500 leading-relaxed">
                  Panggil pasien dari daftar antrean untuk mulai menerbitkan e-Surat Sakit digital.
                </div>
              ` : inExamList.map(p => {
                const pNama = p.nama || p.student?.name || 'Mahasiswa';
                const pNim = p.nim || p.student?.identifier || '-';
                const draft = this.getDraft(p.id);
                return `
                  <div class="p-3.5 rounded-2xl bg-teal-50/60 border border-teal-100 flex items-center justify-between gap-3">
                    <div class="min-w-0">
                      <div class="text-xs font-bold text-slate-900 truncate">${this.escapeAttr(pNama)}</div>
                      <div class="text-[11px] font-mono text-slate-500">${this.escapeAttr(pNim)}</div>
                      ${draft ? `<span class="inline-block mt-1 px-2 py-0.5 rounded-full bg-teal-600/10 text-[#0D9488] text-[10px] font-bold">Direkomendasikan</span>` : ''}
                    </div>
                    <button type="button" onclick="window.KlinikView.openIssueLetterModal(${p.id})" class="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-bold rounded-xl shrink-0 transition shadow-sm">
                      Terbitkan e-Surat
                    </button>
                  </div>
                `;
              }).join('')}
            </div>

            <!-- Sub-bagian 2: Terbaru Diterbitkan -->
            <div class="pt-4 border-t border-slate-100 space-y-2.5">
              <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">Terbaru Diterbitkan</span>
              ${recentLetters.length === 0 ? `
                <p class="text-xs text-slate-500 py-2">Belum ada e-Surat yang diterbitkan hari ini.</p>
              ` : recentLetters.map(l => `
                <button type="button" onclick="window.KlinikView.openLetterPreviewById(${l.id})" class="w-full text-left p-3.5 rounded-2xl border border-slate-200/80 hover:border-teal-200 bg-slate-50/60 hover:bg-teal-50/40 transition">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-xs font-bold text-slate-900 truncate">${this.escapeAttr(l.nama || l.student?.name || 'Mahasiswa')}</span>
                    <span class="text-[10px] font-mono font-bold text-[#0D9488] shrink-0">${this.escapeAttr(l.nomor || 'e-Surat')}</span>
                  </div>
                  <div class="text-[11px] text-slate-500 mt-0.5 truncate">${this.escapeAttr(l.keterangan || l.diagnosis || 'Izin Istirahat')}</div>
                  <div class="text-[10px] text-slate-400 mt-1">${this.escapeAttr(l.tanggal_terbit || '-')}</div>
                </button>
              `).join('')}
            </div>
          </aside>

        </section>

      </div>
    `;

    if (window.lucide) window.lucide.createIcons({ root: container });
  },

  startExamWithChimeById(reqId) {
    const p = this.queueById[String(reqId)];
    if (!p) return;
    const nama = p.nama || p.student?.name || 'Mahasiswa';
    const antrean = p.nomor_antrean_label || (`#${String(p.nomor_antrean || '').padStart(2, '0')}`);
    this.startExamWithChime(reqId, nama, antrean);
  },

  startExamWithChime(reqId, nama, antrean) {
    this.playChimeAlert();
    Api.toast(`Memanggil ${antrean}: ${nama} ke ruang pemeriksaan.`, 'info');
    this.startExam(reqId);
  },

  async startExam(reqId) {
    try {
      await Api.post(`/klinik/requests/${reqId}/start-exam`);
      await this.render(document.getElementById('app-view'), this.currentTab, true);
    } catch (e) {
      Api.toast(e.message, 'error');
    }
  },

  /**
   * Tab: Antrean Pasien — Filter Status + Pencarian + Tabel Lengkap
   */
  async renderQueue(container) {
    const res = await Api.get('/klinik/queue');
    const items = res.data || [];
    this.queueItems = items;
    items.forEach(p => { this.queueById[String(p.id)] = p; });

    const activeCount = items.filter(p => this.normalizeQueueStatus(p.status) !== 'COMPLETED').length;
    this.syncBadges(activeCount, this.navBadges.letters);

    const filters = [
      { id: 'ALL', label: 'Semua' },
      { id: 'WAITING', label: 'Menunggu' },
      { id: 'IN_EXAMINATION', label: 'Sedang Diperiksa' },
      { id: 'COMPLETED', label: 'Selesai' }
    ];

    container.innerHTML = `
      <div class="view-section space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-2xl font-extrabold text-slate-900">Antrean Pasien</h2>
            <p class="text-sm text-slate-500 mt-1">Kelola seluruh pasien hari ini berdasarkan status pemeriksaan dan triase.</p>
          </div>
          <button type="button" onclick="window.KlinikView.render(document.getElementById('app-view'), 'queue')" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-teal-50 text-slate-700 hover:text-[#0D9488] rounded-xl text-xs font-bold border border-slate-200 transition shadow-sm self-start sm:self-auto">
            <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
            <span>Segarkan Antrean</span>
          </button>
        </div>

        <!-- Toolbar Filter & Search -->
        <div class="bg-white rounded-3xl border border-slate-200/70 shadow-soft p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-1.5" id="klinik-status-filters">
            ${filters.map(f => {
              const active = this.queueStatusFilter === f.id;
              return `
                <button type="button" onclick="window.KlinikView.setQueueStatusFilter('${f.id}')" class="px-3.5 py-2 rounded-xl text-xs font-semibold transition ${active ? 'bg-teal-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-teal-50 hover:text-[#0D9488]'}">
                  ${f.label}
                </button>
              `;
            }).join('')}
          </div>

          <div class="relative w-full lg:w-80">
            <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <i data-lucide="search" class="w-4 h-4"></i>
            </span>
            <input type="text" id="klinik-queue-search" value="${this.escapeAttr(this.queueSearchQuery)}" oninput="window.KlinikView.setQueueSearchQuery(this.value)" placeholder="Cari nama, NIM, atau nomor antrean..." class="w-full text-xs sm:text-sm pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600 transition">
          </div>
        </div>

        <!-- Tabel Antrean Pasien -->
        <div class="bg-white rounded-3xl border border-slate-200/70 overflow-hidden shadow-soft">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs divide-y divide-slate-100">
              <thead class="bg-slate-50/80 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th class="py-3.5 px-5">Nomor Antrean</th>
                  <th class="py-3.5 px-4">Mahasiswa / NIM</th>
                  <th class="py-3.5 px-4">Keluhan</th>
                  <th class="py-3.5 px-4">Triase &amp; Kedatangan</th>
                  <th class="py-3.5 px-4">Status</th>
                  <th class="py-3.5 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody id="klinik-queue-tbody" class="divide-y divide-slate-100 text-slate-700">
                ${this.renderQueueRowsHtml()}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons({ root: container });
  },

  renderQueueRowsHtml() {
    const filter = this.queueStatusFilter || 'ALL';
    const q = (this.queueSearchQuery || '').trim().toLowerCase();

    const filtered = (this.queueItems || []).filter(p => {
      const group = this.normalizeQueueStatus(p.status);
      if (filter !== 'ALL' && group !== filter) return false;
      if (q) {
        const hay = `${p.nama || p.student?.name || ''} ${p.nim || p.student?.identifier || ''} ${p.nomor_antrean_label || ''} ${p.nomor_antrean || ''} ${p.kode || ''}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });

    if (filtered.length === 0) {
      return `
        <tr>
          <td colspan="6" class="py-12 text-center text-slate-400 text-sm">
            Tidak ada data pasien yang sesuai dengan filter atau pencarian.
          </td>
        </tr>
      `;
    }

    return filtered.map(p => {
      const group = this.normalizeQueueStatus(p.status);
      const pNama = p.nama || p.student?.name || 'Mahasiswa';
      const pNim = p.nim || p.student?.identifier || '-';
      const pCode = p.nomor_antrean_label || (`#${String(p.nomor_antrean || '').padStart(2, '0')}`);
      const pKeluhan = p.keluhan || '-';

      return `
        <tr class="hover:bg-slate-50/70 transition">
          <td class="py-3.5 px-5 whitespace-nowrap">
            <span class="px-2.5 py-1 rounded-lg bg-teal-50 text-[#0D9488] border border-teal-200/80 font-mono font-bold text-xs">
              ${this.escapeAttr(pCode)}
            </span>
          </td>
          <td class="py-3.5 px-4">
            <div class="font-bold text-slate-900">${this.escapeAttr(pNama)}</div>
            <div class="text-[11px] font-mono text-slate-500">${this.escapeAttr(pNim)}</div>
          </td>
          <td class="py-3.5 px-4 max-w-xs truncate italic text-slate-600" title="${this.escapeAttr(pKeluhan)}">
            "${this.escapeAttr(pKeluhan)}"
          </td>
          <td class="py-3.5 px-4">
            <div class="flex flex-wrap items-center gap-1.5">
              ${this.getTriageLabel(pKeluhan)}
              ${this.getArrivalBadge(p)}
            </div>
          </td>
          <td class="py-3.5 px-4 whitespace-nowrap">
            ${this.getStatusPill(p)}
          </td>
          <td class="py-3.5 px-5 text-right whitespace-nowrap">
            <div class="inline-flex items-center gap-1.5 justify-end">
              ${group === 'WAITING' ? `
                <button type="button" onclick="window.KlinikView.startExamWithChimeById(${p.id})" class="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl transition inline-flex items-center gap-1.5 shadow-sm">
                  <i data-lucide="volume-2" class="w-3.5 h-3.5"></i>
                  <span>Panggil</span>
                </button>
              ` : group === 'IN_EXAMINATION' ? `
                <button type="button" onclick="window.KlinikView.openExamModalById(${p.id})" class="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl transition inline-flex items-center gap-1.5 shadow-sm">
                  <i data-lucide="clipboard-pen" class="w-3.5 h-3.5"></i>
                  <span>Catat Diagnosa / Selesai</span>
                </button>
                <button type="button" onclick="window.KlinikView.openIssueLetterModal(${p.id})" class="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-[#0D9488] border border-teal-200 text-xs font-bold rounded-xl transition">
                  Terbitkan e-Surat
                </button>
              ` : `
                <span class="text-xs font-semibold text-emerald-700">Selesai</span>
              `}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  setQueueStatusFilter(filter) {
    this.queueStatusFilter = filter;
    const filtersWrap = document.getElementById('klinik-status-filters');
    if (filtersWrap) {
      const filters = [
        { id: 'ALL', label: 'Semua' },
        { id: 'WAITING', label: 'Menunggu' },
        { id: 'IN_EXAMINATION', label: 'Sedang Diperiksa' },
        { id: 'COMPLETED', label: 'Selesai' }
      ];
      filtersWrap.innerHTML = filters.map(f => {
        const active = this.queueStatusFilter === f.id;
        return `
          <button type="button" onclick="window.KlinikView.setQueueStatusFilter('${f.id}')" class="px-3.5 py-2 rounded-xl text-xs font-semibold transition ${active ? 'bg-teal-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-teal-50 hover:text-[#0D9488]'}">
            ${f.label}
          </button>
        `;
      }).join('');
    }
    const tbody = document.getElementById('klinik-queue-tbody');
    if (tbody) {
      tbody.innerHTML = this.renderQueueRowsHtml();
      if (window.lucide) window.lucide.createIcons({ root: tbody });
    }
  },

  setQueueSearchQuery(val) {
    this.queueSearchQuery = val || '';
    const tbody = document.getElementById('klinik-queue-tbody');
    if (tbody) {
      tbody.innerHTML = this.renderQueueRowsHtml();
      if (window.lucide) window.lucide.createIcons({ root: tbody });
    }
  },

  /**
   * Tab: Arsip e-Surat Sakit
   */
  async renderLetters(container) {
    const res = await Api.get('/klinik/letters');
    const letters = res.data || [];
    letters.forEach(l => { this.lettersById[String(l.id)] = l; });
    this.syncBadges(this.navBadges.queue, letters.length);

    container.innerHTML = `
      <div class="view-section space-y-6">
        <div>
          <h2 class="text-2xl font-extrabold text-slate-900">Arsip e-Surat Sakit</h2>
          <p class="text-sm text-slate-500 mt-1">Daftar surat keterangan sakit resmi digital yang diterbitkan oleh Klinik Pratama Yayasan Del.</p>
        </div>

        <div class="bg-white rounded-3xl border border-slate-200/70 overflow-hidden shadow-soft">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs divide-y divide-slate-100">
              <thead class="bg-slate-50/80 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th class="py-3.5 px-5">Kode Verifikasi</th>
                  <th class="py-3.5 px-4">Mahasiswa</th>
                  <th class="py-3.5 px-4">Diagnosa</th>
                  <th class="py-3.5 px-4">Durasi</th>
                  <th class="py-3.5 px-4">Tanggal Terbit</th>
                  <th class="py-3.5 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                ${letters.length === 0 ? `
                  <tr>
                    <td colspan="6" class="py-12 text-center text-slate-400 text-sm">Belum ada e-Surat Sakit yang diterbitkan.</td>
                  </tr>
                ` : letters.map(l => `
                  <tr class="hover:bg-slate-50/70 transition">
                    <td class="py-3.5 px-5 font-mono font-bold text-[#0D9488] whitespace-nowrap">${this.escapeAttr(l.nomor || '-')}</td>
                    <td class="py-3.5 px-4">
                      <div class="font-bold text-slate-900">${this.escapeAttr(l.nama || l.student?.name || '-')}</div>
                      <div class="text-[11px] font-mono text-slate-500">${this.escapeAttr(l.nim || l.student?.identifier || '-')}</div>
                    </td>
                    <td class="py-3.5 px-4 italic text-slate-600 max-w-xs truncate" title="${this.escapeAttr(l.keterangan || l.diagnosis || '-')}">
                      ${this.escapeAttr(l.keterangan || l.diagnosis || '-')}
                    </td>
                    <td class="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">${l.lama_hari || 1} Hari</td>
                    <td class="py-3.5 px-4 text-slate-600 whitespace-nowrap">${this.escapeAttr(l.tanggal_terbit || '-')}</td>
                    <td class="py-3.5 px-5 text-right whitespace-nowrap">
                      <button type="button" onclick="window.KlinikView.openLetterPreviewById(${l.id})" class="px-3.5 py-1.5 bg-teal-50 hover:bg-teal-600 text-[#0D9488] hover:text-white border border-teal-200 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5">
                        <i data-lucide="eye" class="w-3.5 h-3.5"></i>
                        <span>Lihat Pratinjau</span>
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons({ root: container });
  },

  /**
   * MODAL 1: Pemeriksaan & Diagnosa
   */
  openExamModalById(reqId) {
    const p = this.queueById[String(reqId)];
    if (!p) return;
    this.openExamModal(
      p.id,
      p.nama || p.student?.name || 'Mahasiswa',
      p.nim || p.student?.identifier || '-',
      p.keluhan || '-'
    );
  },

  openExamModal(reqId, nama, nim, keluhan) {
    const modalBox = document.getElementById('modal-box');
    const backdrop = document.getElementById('modal-backdrop');
    const draft = this.getDraft(reqId);

    modalBox.className = 'bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200/80 overflow-hidden animate-scale-up flex flex-col max-h-[92vh]';

    modalBox.innerHTML = `
      <!-- Header -->
      <div class="px-6 py-5 bg-gradient-to-r from-teal-600 to-emerald-600 text-white flex items-center justify-between shrink-0">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
            <i data-lucide="clipboard-pen" class="w-5 h-5"></i>
          </div>
          <div>
            <h3 class="font-bold text-base">Pemeriksaan &amp; Diagnosa</h3>
            <p class="text-xs text-teal-50/90">${this.escapeAttr(nama)} | NIM: ${this.escapeAttr(nim)}</p>
          </div>
        </div>
        <button type="button" onclick="window.App.closeModal()" class="p-1.5 rounded-lg hover:bg-white/20 transition-colors" aria-label="Tutup">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <form onsubmit="window.KlinikView.submitExamStep1(event, ${reqId})" class="p-6 space-y-5 overflow-y-auto bg-white">

        <div class="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 text-xs">
          <span class="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Keluhan Pasien</span>
          <p class="text-slate-800 italic font-medium mt-0.5">"${this.escapeAttr(keluhan)}"</p>
        </div>

        <!-- Diagnosa Medis -->
        <div class="space-y-2">
          <label for="exam-diagnosis" class="block text-xs font-bold uppercase tracking-wider text-slate-500">
            Diagnosa Medis <span class="text-rose-500">*</span>
          </label>
          <div class="flex flex-wrap gap-1.5">
            <button type="button" onclick="window.KlinikView.setDiagnosisTemplate('ISPA (Infeksi Saluran Pernapasan Akut)')" class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-50 hover:bg-teal-50 hover:text-[#0D9488] text-slate-600 border border-slate-200 transition">+ ISPA</button>
            <button type="button" onclick="window.KlinikView.setDiagnosisTemplate('Gastritis Akut / Dispepsia')" class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-50 hover:bg-teal-50 hover:text-[#0D9488] text-slate-600 border border-slate-200 transition">+ Gastritis</button>
            <button type="button" onclick="window.KlinikView.setDiagnosisTemplate('Febris / Demam Akut')" class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-50 hover:bg-teal-50 hover:text-[#0D9488] text-slate-600 border border-slate-200 transition">+ Demam</button>
            <button type="button" onclick="window.KlinikView.setDiagnosisTemplate('Cephalea / Migrain')" class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-50 hover:bg-teal-50 hover:text-[#0D9488] text-slate-600 border border-slate-200 transition">+ Migrain</button>
          </div>
          <input type="text" id="exam-diagnosis" required value="${this.escapeAttr(draft?.diagnosis || '')}" placeholder="Contoh: ISPA ringan disertai demam..." class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600">
        </div>

        <!-- Resep Obat / Tindakan -->
        <div class="space-y-1.5">
          <label for="exam-resep" class="block text-xs font-bold uppercase tracking-wider text-slate-500">
            Resep Obat / Tindakan
          </label>
          <textarea id="exam-resep" rows="3" placeholder="Contoh: Paracetamol 500mg 3x1, Vitamin C 1x1, istirahat cukup..." class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600 resize-none">${this.escapeAttr(draft?.resep || '')}</textarea>
        </div>

        <!-- Checkbox Rekomendasikan e-Surat Sakit -->
        <label class="flex items-start gap-3 p-4 rounded-2xl border border-teal-200 bg-teal-50/60 cursor-pointer">
          <input type="checkbox" id="exam-recommend-letter" checked class="mt-0.5 w-4 h-4 rounded border-teal-300 text-teal-600 focus:ring-teal-500">
          <div>
            <span class="block text-xs font-bold text-slate-900">Rekomendasikan e-Surat Sakit</span>
            <span class="block text-[11px] text-slate-600 mt-0.5">Bila dicentang, Anda akan melanjutkan ke formulir penerbitan e-Surat Sakit digital. Bila tidak, pemeriksaan langsung diselesaikan.</span>
          </div>
        </label>

        <!-- Action Buttons -->
        <div class="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
          <button type="button" onclick="window.App.closeModal()" class="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors">
            Batal
          </button>
          <button type="submit" id="submit-exam-step1-btn" class="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-bold hover:bg-teal-700 active:scale-[0.98] transition-all shadow-sm">
            <i data-lucide="check-circle-2" class="w-4 h-4"></i>
            <span>Simpan Pemeriksaan</span>
          </button>
        </div>
      </form>
    `;

    backdrop.classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons({ root: modalBox });
  },

  setDiagnosisTemplate(val) {
    const input = document.getElementById('exam-diagnosis');
    if (input) {
      input.value = val;
      input.focus();
    }
  },

  async submitExamStep1(e, reqId) {
    e.preventDefault();
    const diagnosis = document.getElementById('exam-diagnosis')?.value?.trim() || '';
    const resep = document.getElementById('exam-resep')?.value?.trim() || '';
    const recommendLetter = !!document.getElementById('exam-recommend-letter')?.checked;
    const p = this.queueById[String(reqId)] || {};

    if (!diagnosis) {
      Api.toast('Diagnosa medis wajib diisi.', 'error');
      return;
    }

    if (recommendLetter) {
      this.saveDraft(reqId, {
        diagnosis,
        resep,
        nama: p.nama || p.student?.name || 'Mahasiswa',
        nim: p.nim || p.student?.identifier || '-',
        keluhan: p.keluhan || '-'
      });
      this.openIssueLetterModal(reqId);
      return;
    }

    const btn = document.getElementById('submit-exam-step1-btn');
    const originalHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div><span>Menyimpan...</span>`;

    try {
      await Api.post(`/klinik/requests/${reqId}/complete-exam`, {
        diagnosis,
        catatan_medis: resep || null,
        is_sick: false
      });
      this.clearDraft(reqId);
      Api.toast('Pemeriksaan selesai disimpan tanpa e-Surat Sakit.', 'success');
      window.App.closeModal();
      await this.render(document.getElementById('app-view'), this.currentTab);
    } catch (err) {
      Api.toast(err.message || 'Gagal menyelesaikan pemeriksaan.', 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = originalHtml;
      if (window.lucide) window.lucide.createIcons({ root: btn });
    }
  },

  /**
   * MODAL 2: Terbitkan e-Surat Sakit
   */
  openIssueLetterModal(reqId) {
    const modalBox = document.getElementById('modal-box');
    const backdrop = document.getElementById('modal-backdrop');
    const draft = this.getDraft(reqId);
    const p = this.queueById[String(reqId)] || {};
    const nama = draft?.nama || p.nama || p.student?.name || 'Mahasiswa';
    const nim = draft?.nim || p.nim || p.student?.identifier || '-';
    const defaultDiagnosis = draft?.diagnosis || '';
    const today = this.getTodayDateStr();
    const defaultDuration = 2;

    modalBox.className = 'bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200/80 overflow-hidden animate-scale-up flex flex-col max-h-[92vh]';

    modalBox.innerHTML = `
      <!-- Header -->
      <div class="px-6 py-5 bg-gradient-to-r from-teal-600 to-emerald-600 text-white flex items-center justify-between shrink-0">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
            <i data-lucide="file-badge-2" class="w-5 h-5"></i>
          </div>
          <div>
            <h3 class="font-bold text-base">Terbitkan e-Surat Sakit</h3>
            <p class="text-xs text-teal-50/90">${this.escapeAttr(nama)} | NIM: ${this.escapeAttr(nim)}</p>
          </div>
        </div>
        <button type="button" onclick="window.App.closeModal()" class="p-1.5 rounded-lg hover:bg-white/20 transition-colors" aria-label="Tutup">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <form onsubmit="window.KlinikView.submitIssueLetter(event, ${reqId})" class="p-6 space-y-5 overflow-y-auto bg-white">

        <!-- Diagnosa Medis -->
        <div class="space-y-1.5">
          <label for="letter-diagnosis" class="block text-xs font-bold uppercase tracking-wider text-slate-500">
            Diagnosa Medis <span class="text-rose-500">*</span>
          </label>
          <input type="text" id="letter-diagnosis" required value="${this.escapeAttr(defaultDiagnosis)}" placeholder="Tuliskan diagnosa medis..." class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600">
        </div>

        <!-- Durasi & Tanggal Mulai -->
        <div class="space-y-3">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-[11px] font-semibold text-slate-500 mr-1">Pilih Cepat:</span>
            ${[1, 2, 3].map(d => `
              <button type="button" onclick="window.KlinikView.setLetterDuration(${d})" class="px-3 py-1 rounded-full text-[11px] font-bold bg-teal-50 text-[#0D9488] border border-teal-200 hover:bg-teal-600 hover:text-white transition">
                ${d} Hari
              </button>
            `).join('')}
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="letter-duration" class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Lama Istirahat (Hari) <span class="text-rose-500">*</span>
              </label>
              <input type="number" id="letter-duration" min="1" max="7" value="${defaultDuration}" required oninput="window.KlinikView.updateLetterDatePreview()" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600">
            </div>
            <div>
              <label for="letter-start" class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Tanggal Mulai <span class="text-rose-500">*</span>
              </label>
              <input type="date" id="letter-start" value="${today}" required oninput="window.KlinikView.updateLetterDatePreview()" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600">
            </div>
          </div>

          <div id="letter-date-preview" class="p-3 rounded-xl bg-teal-50/70 border border-teal-100 text-xs text-teal-800 font-medium">
            Periode istirahat: <strong>${this.formatIndoDate(today)}</strong> s.d <strong>${this.formatIndoDate(this.addDaysToDateStr(today, defaultDuration - 1))}</strong> (${defaultDuration} Hari)
          </div>
        </div>

        <!-- Catatan Dokter (Opsional) -->
        <div class="space-y-1.5">
          <label for="letter-doctor-notes" class="block text-xs font-bold uppercase tracking-wider text-slate-500">
            Catatan Dokter (Opsional)
          </label>
          <textarea id="letter-doctor-notes" rows="3" placeholder="Contoh: Harap istirahat penuh di asrama dan kontrol kembali bila demam tidak turun..." class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600 resize-none"></textarea>
        </div>

        <!-- Action Buttons -->
        <div class="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
          <button type="button" onclick="window.App.closeModal()" class="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors">
            Batal
          </button>
          <button type="submit" id="submit-issue-letter-btn" class="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-bold hover:bg-teal-700 active:scale-[0.98] transition-all shadow-sm">
            <i data-lucide="file-check-2" class="w-4 h-4"></i>
            <span>Terbitkan e-Surat</span>
          </button>
        </div>
      </form>
    `;

    backdrop.classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons({ root: modalBox });
  },

  setLetterDuration(days) {
    const input = document.getElementById('letter-duration');
    if (input) {
      input.value = String(days);
      this.updateLetterDatePreview();
    }
  },

  updateLetterDatePreview() {
    const duration = Math.max(1, parseInt(document.getElementById('letter-duration')?.value || '1', 10));
    const startStr = document.getElementById('letter-start')?.value || this.getTodayDateStr();
    const endStr = this.addDaysToDateStr(startStr, duration - 1);
    const preview = document.getElementById('letter-date-preview');
    if (preview) {
      preview.innerHTML = `Periode istirahat: <strong>${this.formatIndoDate(startStr)}</strong> s.d <strong>${this.formatIndoDate(endStr)}</strong> (${duration} Hari)`;
    }
  },

  async submitIssueLetter(e, reqId) {
    e.preventDefault();
    const diagnosis = document.getElementById('letter-diagnosis')?.value?.trim() || '';
    const duration = Math.max(1, parseInt(document.getElementById('letter-duration')?.value || '1', 10));
    const mulaiIzin = document.getElementById('letter-start')?.value || this.getTodayDateStr();
    const selesaiIzin = this.addDaysToDateStr(mulaiIzin, duration - 1);
    const catatanDokter = document.getElementById('letter-doctor-notes')?.value?.trim() || '';
    const draft = this.getDraft(reqId);

    const combinedNotes = [
      draft?.resep ? `Resep / Tindakan: ${draft.resep}` : '',
      catatanDokter ? `Catatan Dokter: ${catatanDokter}` : ''
    ].filter(Boolean).join('\n');

    const btn = document.getElementById('submit-issue-letter-btn');
    const originalHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div><span>Menerbitkan...</span>`;

    try {
      const res = await Api.post(`/klinik/requests/${reqId}/complete-exam`, {
        diagnosis,
        catatan_medis: combinedNotes || null,
        is_sick: true,
        mulai_izin: mulaiIzin,
        selesai_izin: selesaiIzin
      });

      this.clearDraft(reqId);
      const issuedLetter = res.surat || null;
      if (issuedLetter) {
        if (catatanDokter) this.doctorNotesCache[String(issuedLetter.id)] = catatanDokter;
        this.lettersById[String(issuedLetter.id)] = issuedLetter;
      }

      Api.toast('e-Surat Sakit resmi berhasil diterbitkan!', 'success');
      await this.render(document.getElementById('app-view'), this.currentTab, true);

      if (issuedLetter) {
        this.openLetterPreviewModal(issuedLetter);
      } else {
        window.App.closeModal();
      }
    } catch (err) {
      Api.toast(err.message || 'Gagal menerbitkan e-Surat Sakit.', 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = originalHtml;
      if (window.lucide) window.lucide.createIcons({ root: btn });
    }
  },

  /**
   * MODAL 3: Pratinjau e-Surat Sakit (Kop Surat Resmi + Cetak / Simpan PDF)
   */
  async openLetterPreviewById(id) {
    let letter = this.lettersById[String(id)];
    if (!letter) {
      try {
        const res = await Api.get(`/klinik/letters/${id}`);
        letter = res.data;
        if (letter) this.lettersById[String(letter.id)] = letter;
      } catch (e) {
        Api.toast(e.message || 'Gagal memuat detail e-Surat.', 'error');
        return;
      }
    }
    if (letter) {
      this.openLetterPreviewModal(letter);
    }
  },

  openLetterPreviewModal(letter) {
    const modalBox = document.getElementById('modal-box');
    const backdrop = document.getElementById('modal-backdrop');
    const doctorNote = this.doctorNotesCache[String(letter.id)] || letter.catatan_dokter || '';
    const durasiHari = letter.lama_hari || 1;
    const doctorName = letter.dokter || Auth.getUser()?.name || 'dr. Maria Sihotang';

    modalBox.className = 'bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-scale-up border border-slate-200/80';

    modalBox.innerHTML = `
      <!-- Top Bar -->
      <div class="px-6 py-4 bg-gradient-to-r from-teal-600 to-emerald-600 text-white flex items-center justify-between shrink-0">
        <div class="flex items-center gap-2.5">
          <i data-lucide="file-badge-2" class="w-5 h-5"></i>
          <span class="text-sm font-bold">Pratinjau e-Surat Sakit Digital</span>
        </div>
        <button type="button" onclick="window.App.closeModal()" class="p-1.5 rounded-lg hover:bg-white/20 transition-colors" aria-label="Tutup">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <!-- Printable Area -->
      <div class="p-6 sm:p-8 overflow-y-auto bg-white" id="printable-surat">
        <!-- Kop Surat Resmi -->
        <div class="border-b-2 border-slate-900 pb-4 mb-6 flex items-center gap-4">
          <div class="w-14 h-14 rounded-2xl bg-teal-50 border border-teal-200 p-1.5 flex items-center justify-center shrink-0">
            <img src="${window.YAYASAN_DEL_LOGO || '/images/logo-del.png'}" alt="Logo IT Del" class="max-h-full max-w-full object-contain">
          </div>
          <div class="flex-1">
            <p class="text-[11px] font-bold uppercase tracking-wide text-slate-500">Institut Teknologi Del &bull; Layanan Kesehatan Kampus</p>
            <h2 class="text-base sm:text-lg font-extrabold text-teal-900 tracking-tight">KLINIK PRATAMA YAYASAN DEL</h2>
            <p class="text-[11px] text-slate-500">Jl. Sisingamangaraja, Sitoluama, Laguboti, Toba, Sumatera Utara 22381</p>
          </div>
        </div>

        <!-- Judul & Kode Verifikasi -->
        <div class="text-center mb-6">
          <h3 class="text-sm sm:text-base font-extrabold uppercase tracking-widest text-slate-900 underline underline-offset-4">SURAT KETERANGAN SAKIT</h3>
          <p class="text-xs font-mono font-bold text-[#0D9488] mt-1.5">Kode Verifikasi: ${this.escapeAttr(letter.nomor || '-')}</p>
        </div>

        <!-- Isi Surat -->
        <div class="text-xs sm:text-sm text-slate-800 space-y-4 leading-relaxed">
          <p>Yang bertanda tangan di bawah ini, Dokter Pemeriksa pada Klinik Pratama Yayasan Del, menerangkan dengan sebenarnya bahwa:</p>

          <div class="grid grid-cols-3 gap-2.5 p-4 bg-slate-50 rounded-2xl border border-slate-200/70 text-xs sm:text-sm">
            <div class="text-slate-500 font-medium">Nama Lengkap</div>
            <div class="col-span-2 font-bold text-slate-900">: ${this.escapeAttr(letter.nama || letter.student?.name || '-')}</div>

            <div class="text-slate-500 font-medium">NIM</div>
            <div class="col-span-2 font-mono font-bold text-slate-900">: ${this.escapeAttr(letter.nim || letter.student?.identifier || '-')}</div>

            <div class="text-slate-500 font-medium">Asrama</div>
            <div class="col-span-2 text-slate-900">: ${this.escapeAttr(letter.asrama || letter.student?.asrama || '-')}</div>

            <div class="text-slate-500 font-medium">Diagnosa</div>
            <div class="col-span-2 font-semibold text-teal-800">: ${this.escapeAttr(letter.keterangan || letter.diagnosis || '-')}</div>

            <div class="text-slate-500 font-medium">Durasi Istirahat</div>
            <div class="col-span-2 font-bold text-slate-900">: ${durasiHari} Hari (${this.escapeAttr(letter.mulai_izin_label || this.formatIndoDate(letter.mulai_izin))} s.d ${this.escapeAttr(letter.selesai_izin_label || this.formatIndoDate(letter.selesai_izin))})</div>
          </div>

          <p>
            Berdasarkan hasil pemeriksaan klinis, yang bersangkutan memerlukan istirahat medis selama
            <strong>${durasiHari} hari</strong> terhitung mulai tanggal
            <strong>${this.escapeAttr(letter.mulai_izin_label || this.formatIndoDate(letter.mulai_izin))}</strong>
            sampai dengan
            <strong>${this.escapeAttr(letter.selesai_izin_label || this.formatIndoDate(letter.selesai_izin))}</strong>.
          </p>

          ${doctorNote ? `
            <div class="p-3.5 rounded-xl bg-teal-50/60 border border-teal-100 text-xs text-slate-700">
              <span class="font-bold text-teal-900 block mb-0.5">Catatan Dokter:</span>
              <span>${this.escapeAttr(doctorNote)}</span>
            </div>
          ` : ''}

          <p>Demikian surat keterangan ini diterbitkan untuk dipergunakan sebagaimana mestinya bagi keperluan izin perkuliahan dan keasramaan.</p>
        </div>

        <!-- Tanda Tangan & Stempel Digital -->
        <div class="mt-8 flex justify-end">
          <div class="text-center w-60 text-xs">
            <p class="text-slate-500">Sitoluama, ${this.escapeAttr(letter.tanggal_terbit || this.formatIndoDate(this.getTodayDateStr()))}</p>
            <p class="text-slate-700 font-semibold mt-1">Dokter Pemeriksa,</p>
            <div class="h-16 flex items-center justify-center my-1">
              <span class="doctor-stamp">DEL-MEDICARE VERIFIED</span>
            </div>
            <p class="font-bold text-slate-900 underline">${this.escapeAttr(doctorName)}</p>
            <p class="text-[11px] text-slate-500">Klinik Pratama Yayasan Del</p>
          </div>
        </div>
      </div>

      <!-- Footer Modal -->
      <div class="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div class="text-xs text-slate-600 inline-flex items-center gap-1.5">
          <i data-lucide="shield-check" class="w-4 h-4 text-[#0D9488]"></i>
          <span>Terverifikasi Resmi Klinik Pratama Yayasan Del</span>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" onclick="window.App.closeModal()" class="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/70 transition">
            Tutup
          </button>
          <button type="button" onclick="window.print()" class="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-sm transition inline-flex items-center gap-1.5">
            <i data-lucide="printer" class="w-3.5 h-3.5"></i>
            <span>Cetak / Simpan PDF</span>
          </button>
        </div>
      </div>
    `;

    backdrop.classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons({ root: modalBox });
  }
};

window.KlinikView = KlinikView;
