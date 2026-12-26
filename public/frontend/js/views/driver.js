/**
 * DEL-MediCare - Driver / Operasional Armada Medis View
 * Modern Clean Medical Teal UI (Plus Jakarta Sans, Lucide Icons, #0D9488, #F4F8FA)
 * Features: Staged Batch Pickup Control, Passenger Checklist & Room Chat,
 * Return-to-Dormitory Queue, Capacity Progress Bar, and Trip History.
 */

const DriverView = {
  currentTab: 'dashboard',
  navBadges: { batches: 0, return: 0 },

  PICKED_STATUSES: [
    'PICKED_UP',
    'AT_CLINIC',
    'WAITING_EXAM',
    'IN_EXAMINATION',
    'EXAM_COMPLETED',
    'SICK_CONFIRMED',
    'E_SICK_LETTER_ISSUED',
    'RETURN_PENDING',
    'RETURNED',
    'COMPLETED'
  ],

  isMemberPicked(req) {
    return this.PICKED_STATUSES.includes((req?.status || '').toUpperCase());
  },

  getBatchUiStatus(batch, pickedCount = 0, totalMembers = 0) {
    const status = (batch?.status || '').toUpperCase();
    const allPicked = totalMembers > 0 && pickedCount === totalMembers;

    if (['ACCEPTED', 'DRIVER_ACCEPTED', 'ASSIGNED'].includes(status)) {
      return {
        label: 'Menunggu Keberangkatan',
        badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
        dotClass: 'bg-sky-500'
      };
    }

    if (['ON_TRIP', 'IN_TRANSIT'].includes(status)) {
      if (allPicked) {
        return {
          label: 'Semua Naik Armada',
          badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          dotClass: 'bg-emerald-500 animate-pulse'
        };
      }
      return {
        label: 'Menjemput Mahasiswa',
        badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
        dotClass: 'bg-amber-500 animate-pulse'
      };
    }

    if (status === 'AT_CLINIC') {
      return {
        label: 'Tiba di Klinik Pratama',
        badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
        dotClass: 'bg-teal-500'
      };
    }

    if (status === 'RETURNING') {
      return {
        label: 'Mengantar Pulang',
        badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
        dotClass: 'bg-sky-500 animate-pulse'
      };
    }

    if (status === 'COMPLETED') {
      return {
        label: 'Selesai',
        badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        dotClass: 'bg-emerald-500'
      };
    }

    return {
      label: batch?.status_label || 'Menunggu Driver',
      badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
      dotClass: 'bg-slate-400'
    };
  },

  syncBadges(batchCount, returnCount) {
    this.navBadges = {
      batches: Number(batchCount || 0),
      return: Number(returnCount || 0)
    };
    if (window.App && typeof window.App.updateNavBadges === 'function') {
      window.App.updateNavBadges(this.navBadges);
    }
  },

  async render(container, tab = 'dashboard', isSilent = false, extraParam = null) {
    this.currentTab = tab;
    document.body.classList.remove('driver-night-mode');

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
      } else if (tab === 'batches') {
        await this.renderBatches(container);
      } else if (tab === 'trip') {
        await this.renderTrip(container, extraParam);
      } else if (tab === 'return') {
        await this.renderReturnTrip(container);
      } else if (tab === 'history') {
        await this.renderHistory(container);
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
          <h3 class="text-base font-bold text-slate-900">Gagal Memuat Data Operasional Driver</h3>
          <p class="text-xs text-slate-600 mt-1 mb-5">${err.message}</p>
          <button type="button" onclick="window.DriverView.render(document.getElementById('app-view'), '${tab}')" class="px-5 py-2.5 bg-teal-600 text-white rounded-xl text-xs font-bold hover:bg-teal-700 transition">Coba Lagi</button>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons({ root: container });
    }
  },

  getNavItems() {
    return [
      { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
      { id: 'batches', label: 'Antrean Batch', icon: 'layers', badge: this.navBadges.batches },
      { id: 'return', label: 'Pengembalian', icon: 'rotate-ccw', badge: this.navBadges.return },
      { id: 'history', label: 'Riwayat Perjalanan', icon: 'history' }
    ];
  },

  /**
   * Dashboard Driver — Operational Header, 4 KPI Cards, Asymmetric 7/5 Grid
   */
  async renderDashboard(container) {
    const res = await Api.get('/driver/dashboard');
    const data = res.data || {};
    const stats = data.stats || {};
    const activeBatch = data.batch_aktif || null;
    const activeMembers = activeBatch ? (activeBatch.anggota || activeBatch.requests || []) : [];
    const capacity = activeBatch?.kapasitas || stats.kapasitas || 5;
    const pickedCount = activeMembers.filter(r => this.isMemberPicked(r)).length;
    const unpickedMembers = activeMembers.filter(r => !this.isMemberPicked(r));
    const allPicked = activeMembers.length > 0 && pickedCount === activeMembers.length;

    let pendingBatches = [];
    let returnBatch = null;
    let returnStudents = [];
    let returnTriggerActive = false;

    try {
      const [bRes, retRes] = await Promise.all([
        Api.get('/driver/batches').catch(() => ({ data: [] })),
        Api.get('/driver/return-trip').catch(() => ({ data: null }))
      ]);
      pendingBatches = (bRes.data || []).filter(b =>
        ['PENDING', 'OPEN'].includes((b.status || '').toUpperCase()) && !b.driver_id
      );
      if (retRes && retRes.data) {
        returnBatch = retRes.data.batch || null;
        returnStudents = retRes.data.siap_dipulangkan || [];
        returnTriggerActive = !!retRes.data.trigger_aktif;
      }
    } catch (e) {}

    const batchBadgeCount = (Number(stats.batch_aktif || 0)) + pendingBatches.length;
    this.syncBadges(batchBadgeCount, returnStudents.length);

    const batchStatus = (activeBatch?.status || '').toUpperCase();
    const isAccepted = ['ACCEPTED', 'DRIVER_ACCEPTED', 'ASSIGNED'].includes(batchStatus);
    const isOnTrip = ['ON_TRIP', 'IN_TRANSIT'].includes(batchStatus);
    const isAtClinic = batchStatus === 'AT_CLINIC';
    const isReturning = batchStatus === 'RETURNING';
    const batchUi = activeBatch ? this.getBatchUiStatus(activeBatch, pickedCount, activeMembers.length) : null;
    const progressPct = Math.min(100, Math.round((pickedCount / Math.max(1, capacity)) * 100));

    const returnBatchStatus = (returnBatch?.status || '').toUpperCase();
    const isReturnAtClinic = returnBatchStatus === 'AT_CLINIC';
    const isReturnInProgress = returnBatchStatus === 'RETURNING';

    container.innerHTML = `
      <div class="view-section space-y-6 sm:space-y-8">

        <!-- 1. COMPACT OPERATIONAL HEADER -->
        <section class="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/70 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
          <div class="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-teal-50/70 pointer-events-none"></div>
          <div class="relative z-10 space-y-1.5">
            <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              ${activeBatch ? `Operasional Armada Medis &mdash; ${activeBatch.label}` : 'Operasional Armada Medis'}
            </h1>
            <p class="text-sm text-slate-500 max-w-2xl">
              Pantau penjemputan aktif, konfirmasi kedatangan di klinik, dan antrean kepulangan ke asrama.
            </p>
          </div>
          <div class="relative z-10 shrink-0">
            <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold border ${activeBatch ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}">
              <span class="w-2 h-2 rounded-full ${activeBatch ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}"></span>
              ${activeBatch ? 'Bertugas' : 'Siaga'}
            </span>
          </div>
        </section>

        <!-- 2. 4-COLUMN KPI SUMMARY CARDS -->
        <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">

          <!-- Card 1: Batch Aktif -->
          <div class="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-soft hover:shadow-card-hover transition-all duration-200 group">
            <div class="flex items-start justify-between mb-3">
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Batch Aktif</span>
              <div class="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <i data-lucide="layers" class="w-5 h-5"></i>
              </div>
            </div>
            <div class="text-2xl font-extrabold text-slate-900 mb-1 ${activeBatch ? 'font-mono' : ''}">${activeBatch ? activeBatch.label : 'Standby'}</div>
            <p class="text-xs font-medium text-slate-500">${activeBatch && batchUi ? batchUi.label : 'Armada dalam status siaga'}</p>
          </div>

          <!-- Card 2: Terjemput -->
          <div class="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-soft hover:shadow-card-hover transition-all duration-200 group">
            <div class="flex items-start justify-between mb-3">
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Terjemput</span>
              <div class="w-10 h-10 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center group-hover:scale-105 transition-transform">
                <i data-lucide="users" class="w-5 h-5"></i>
              </div>
            </div>
            <div class="text-2xl font-extrabold text-slate-900 mb-1 font-mono">${pickedCount} / ${capacity}</div>
            <p class="text-xs font-medium text-slate-500">Kapasitas maks. ${capacity} mahasiswa per batch</p>
          </div>

          <!-- Card 3: Siap Pulang -->
          <div onclick="window.App.switchTab('return')" class="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-soft hover:shadow-card-hover hover:border-teal-200 transition-all duration-200 group cursor-pointer">
            <div class="flex items-start justify-between mb-3">
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Siap Pulang</span>
              <div class="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <i data-lucide="home" class="w-5 h-5"></i>
              </div>
            </div>
            <div class="text-2xl font-extrabold text-slate-900 mb-1">${returnStudents.length} Mahasiswa</div>
            <p class="text-xs font-medium text-slate-500">${returnStudents.length > 0 ? 'Menunggu diantar ke asrama' : 'Belum ada pasien siap pulang'}</p>
          </div>

          <!-- Card 4: Selesai Hari Ini -->
          <div onclick="window.App.switchTab('history')" class="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-soft hover:shadow-card-hover hover:border-teal-200 transition-all duration-200 group cursor-pointer">
            <div class="flex items-start justify-between mb-3">
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Selesai Hari Ini</span>
              <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <i data-lucide="check-circle-2" class="w-5 h-5"></i>
              </div>
            </div>
            <div class="text-2xl font-extrabold text-slate-900 mb-1">${stats.trip_hari_ini || 0} Perjalanan</div>
            <p class="text-xs font-medium text-slate-500">Total perjalanan tercatat hari ini</p>
          </div>

        </section>

        <!-- 3. ASYMMETRIC 2-COLUMN MAIN CONTENT GRID (7/5 Split) -->
        <section class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          <!-- LEFT COLUMN (7 Cols): Antrean Penjemputan Aktif -->
          <div class="lg:col-span-7 bg-white rounded-3xl border border-slate-200/70 shadow-soft overflow-hidden">
            <div class="px-6 py-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center shrink-0">
                  <i data-lucide="ambulance" class="w-5 h-5"></i>
                </div>
                <div>
                  <h2 class="font-bold text-slate-900 text-base sm:text-lg leading-tight">Antrean Penjemputan Aktif</h2>
                  <p class="text-xs text-slate-500 mt-0.5">Kelola keberangkatan, konfirmasi penumpang naik, dan tiba di klinik.</p>
                </div>
              </div>
              <button type="button" onclick="window.App.switchTab('batches')" class="shrink-0 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#0D9488] bg-teal-50 hover:bg-teal-100 transition-colors">
                Lihat Semua Batch
              </button>
            </div>

            <div class="p-6 space-y-5">
              ${activeBatch ? `
                <!-- Active Batch Status & Staged Action Control Bar -->
                <div class="p-5 rounded-2xl bg-teal-50/60 border border-teal-100 space-y-4">
                  <div class="flex flex-wrap items-start justify-between gap-3">
                    <div class="space-y-1.5">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="px-2.5 py-0.5 rounded-lg bg-teal-600 text-white text-xs font-mono font-bold">${activeBatch.label}</span>
                        <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${batchUi.badgeClass}">
                          <span class="w-1.5 h-1.5 rounded-full ${batchUi.dotClass}"></span>
                          ${batchUi.label}
                        </span>
                      </div>
                      <p class="text-xs text-slate-600">
                        ${pickedCount} dari ${activeMembers.length} mahasiswa sudah naik armada (kapasitas maks. ${capacity} penumpang).
                      </p>
                    </div>

                    <div class="flex flex-wrap items-center gap-2 shrink-0">
                      ${isAccepted ? `
                        <button type="button" onclick="window.DriverView.startBatch(${activeBatch.id})" class="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-sm transition inline-flex items-center gap-1.5">
                          <i data-lucide="play" class="w-3.5 h-3.5"></i>
                          <span>Mulai Penjemputan</span>
                        </button>
                      ` : isOnTrip && unpickedMembers.length > 0 ? `
                        <button type="button" onclick='window.DriverView.pickupAllStudents(${JSON.stringify(unpickedMembers.map(m => m.id))})' class="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-sm transition inline-flex items-center gap-1.5">
                          <i data-lucide="users" class="w-3.5 h-3.5"></i>
                          <span>Konfirmasi Semua Naik</span>
                        </button>
                      ` : isOnTrip && allPicked ? `
                        <button type="button" onclick="window.DriverView.arriveClinic(${activeBatch.id})" class="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition inline-flex items-center gap-1.5">
                          <i data-lucide="flag" class="w-3.5 h-3.5"></i>
                          <span>Tiba di Klinik Pratama</span>
                        </button>
                      ` : isAtClinic ? `
                        <button type="button" onclick="window.App.switchTab('return')" class="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-sm transition inline-flex items-center gap-1.5">
                          <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
                          <span>Buka Pengembalian</span>
                        </button>
                      ` : isReturning ? `
                        <button type="button" onclick="window.DriverView.completeReturnTrip(${activeBatch.id})" class="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition inline-flex items-center gap-1.5">
                          <i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i>
                          <span>Selesai</span>
                        </button>
                      ` : ''}
                    </div>
                  </div>

                  <!-- Capacity Progress Bar -->
                  <div class="space-y-1.5">
                    <div class="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                      <span>Progres Penjemputan Armada</span>
                      <span class="font-mono text-teal-700">${pickedCount} / ${capacity} (${progressPct}%)</span>
                    </div>
                    <div class="w-full h-2.5 bg-white rounded-full overflow-hidden border border-teal-100">
                      <div class="h-full bg-gradient-to-r from-teal-500 to-emerald-500 rounded-full transition-all duration-300" style="width: ${progressPct}%"></div>
                    </div>
                  </div>
                </div>

                <!-- Passenger List -->
                <div class="space-y-3">
                  ${activeMembers.map((r, idx) => {
                    const isPicked = this.isMemberPicked(r);
                    const sName = r.nama || r.student?.name || 'Mahasiswa';
                    const sNim = r.nim || r.student?.identifier || '-';
                    const sLoc = r.pickup_location || r.lokasi || '-';
                    const sKeluhan = r.keluhan || '-';

                    return `
                      <div class="p-4 rounded-2xl border ${isPicked ? 'bg-emerald-50/50 border-emerald-200' : 'bg-slate-50/70 border-slate-200/80'} flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div class="space-y-1 min-w-0">
                          <div class="flex flex-wrap items-center gap-2">
                            <span class="w-6 h-6 rounded-lg ${isPicked ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-[#0D9488]'} font-mono font-bold text-[11px] flex items-center justify-center shrink-0">
                              ${idx + 1}
                            </span>
                            <span class="text-sm font-bold text-slate-900 truncate">${sName}</span>
                            <span class="text-xs font-mono text-slate-500">(${sNim})</span>
                          </div>
                          <div class="text-xs text-slate-600 flex items-center gap-1.5">
                            <i data-lucide="map-pin" class="w-3.5 h-3.5 text-[#0D9488] shrink-0"></i>
                            <span class="truncate font-medium">${sLoc}</span>
                          </div>
                          <p class="text-[11px] text-slate-500 italic truncate">"${sKeluhan}"</p>
                        </div>

                        <div class="flex flex-wrap items-center gap-2 shrink-0">
                          <button type="button" onclick="window.PickupChat.open(${r.id}, '${sName.replace(/'/g, "\\'")} • ${sLoc.replace(/'/g, "\\'")}')" class="px-3 py-2 bg-white hover:bg-teal-50 text-[#0D9488] border border-teal-200 text-xs font-semibold rounded-xl transition inline-flex items-center gap-1.5">
                            <i data-lucide="message-square-text" class="w-3.5 h-3.5"></i>
                            <span>Chat</span>
                          </button>

                          ${isPicked ? `
                            <span class="px-3 py-2 bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold rounded-xl inline-flex items-center gap-1.5">
                              <i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i>
                              <span>Sudah Naik</span>
                            </span>
                          ` : isOnTrip ? `
                            <button type="button" onclick="window.DriverView.pickupStudent(${r.id})" class="px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-sm transition inline-flex items-center gap-1.5">
                              <i data-lucide="check" class="w-3.5 h-3.5"></i>
                              <span>Konfirmasi Mahasiswa Naik</span>
                            </button>
                          ` : `
                            <span class="px-3 py-2 bg-slate-100 text-slate-600 border border-slate-200 text-xs font-semibold rounded-xl">
                              Menunggu Berangkat
                            </span>
                          `}
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              ` : pendingBatches.length > 0 ? `
                <!-- Pending Batches Ready to Accept -->
                <div class="space-y-3">
                  ${pendingBatches.slice(0, 4).map(b => {
                    const members = b.anggota || b.requests || [];
                    const bCap = b.kapasitas || 5;
                    const bPct = Math.min(100, Math.round((members.length / Math.max(1, bCap)) * 100));
                    return `
                      <div class="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 space-y-3">
                        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div class="space-y-1 min-w-0">
                            <div class="flex flex-wrap items-center gap-2">
                              <span class="px-2.5 py-0.5 rounded-lg bg-teal-50 text-[#0D9488] border border-teal-200 text-xs font-mono font-bold">${b.label}</span>
                              <span class="text-xs font-semibold text-slate-700">${members.length} / ${bCap} Mahasiswa</span>
                            </div>
                            <p class="text-xs text-slate-500 truncate">
                              ${members.map(m => m.pickup_location || m.lokasi).filter(Boolean).slice(0, 2).join(' | ') || 'Area Asrama Kampus IT Del'}
                            </p>
                          </div>
                          <button type="button" onclick="window.DriverView.acceptBatch(${b.id})" class="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-sm transition shrink-0">
                            Ambil Batch
                          </button>
                        </div>
                        <div class="w-full h-1.5 bg-white rounded-full overflow-hidden border border-slate-200/70">
                          <div class="h-full bg-teal-500 rounded-full" style="width: ${bPct}%"></div>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              ` : `
                <!-- Clean Empty State -->
                <div class="py-10 px-4 text-center flex flex-col items-center justify-center">
                  <div class="w-20 h-20 rounded-full bg-teal-50/80 border border-teal-100 flex items-center justify-center text-[#0D9488] mb-5">
                    <i data-lucide="shield-check" class="w-10 h-10 stroke-[1.75]"></i>
                  </div>
                  <h3 class="text-base sm:text-lg font-bold text-slate-900 mb-1.5">
                    Tidak ada batch penjemputan aktif.
                  </h3>
                  <p class="text-sm text-slate-500 max-w-md leading-relaxed">
                    Armada dalam status siaga. Permintaan penjemputan baru akan tampil otomatis saat mahasiswa mengajukan penjemputan dari asrama.
                  </p>
                </div>
              `}
            </div>
          </div>

          <!-- RIGHT COLUMN (5 Cols): Antrean Kepulangan ke Asrama -->
          <div class="lg:col-span-5 bg-white rounded-3xl border border-slate-200/70 shadow-soft p-6 flex flex-col justify-between gap-5">
            <div>
              <div class="flex items-start justify-between gap-3 mb-4">
                <div class="flex items-center gap-2.5">
                  <div class="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                    <i data-lucide="home" class="w-5 h-5"></i>
                  </div>
                  <div>
                    <h2 class="font-bold text-slate-900 text-base sm:text-lg leading-tight">Antrean Kepulangan ke Asrama</h2>
                    <p class="text-xs text-slate-500 mt-0.5">Pasien selesai pemeriksaan yang menunggu diantar pulang.</p>
                  </div>
                </div>
                <button type="button" onclick="window.App.switchTab('return')" class="shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0D9488] bg-teal-50 hover:bg-teal-100 transition-colors">
                  Lihat Detail
                </button>
              </div>

              ${returnStudents.length === 0 ? `
                <div class="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-7 text-center flex flex-col items-center justify-center">
                  <div class="w-14 h-14 rounded-2xl bg-white border border-slate-200/70 shadow-sm flex items-center justify-center text-slate-400 mb-4">
                    <i data-lucide="rotate-ccw" class="w-7 h-7 stroke-[1.75]"></i>
                  </div>
                  <p class="text-sm font-bold text-slate-800 mb-1">
                    Belum ada pasien selesai periksa yang menunggu diantar pulang.
                  </p>
                  <p class="text-xs text-slate-500 leading-relaxed max-w-xs">
                    Daftar kepulangan muncul otomatis setelah dokter menyelesaikan pemeriksaan di klinik.
                  </p>
                </div>
              ` : `
                <div class="space-y-2.5">
                  ${returnStudents.slice(0, 5).map(s => {
                    const sName = s.nama || s.student?.name || 'Mahasiswa';
                    const sNim = s.nim || s.student?.identifier || '-';
                    const sDest = s.asrama || s.pickup_location || s.lokasi || 'Asrama IT Del';
                    return `
                      <div class="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/70 flex items-center justify-between gap-3">
                        <div class="min-w-0">
                          <div class="text-sm font-bold text-slate-900 truncate">${sName}</div>
                          <div class="text-[11px] font-mono text-slate-500">${sNim}</div>
                          <div class="text-xs text-teal-700 font-medium flex items-center gap-1 mt-0.5 truncate">
                            <i data-lucide="map-pin" class="w-3 h-3 shrink-0"></i>
                            <span class="truncate">${sDest}</span>
                          </div>
                        </div>
                        <span class="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold shrink-0">
                          ${isReturnInProgress ? 'Dalam Pengantaran' : 'Siap Pulang'}
                        </span>
                      </div>
                    `;
                  }).join('')}
                </div>
              `}
            </div>

            ${returnBatch && returnStudents.length > 0 ? `
              <div class="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                ${isReturnAtClinic ? `
                  <button type="button" onclick="window.DriverView.startReturnTrip(${returnBatch.id})" ${!returnTriggerActive ? 'disabled' : ''} class="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition inline-flex items-center justify-center gap-1.5 shadow-sm ${returnTriggerActive ? 'bg-teal-600 hover:bg-teal-700 text-white' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}">
                    <i data-lucide="play" class="w-3.5 h-3.5"></i>
                    <span>Antar Pulang ke Asrama</span>
                  </button>
                ` : isReturnInProgress ? `
                  <button type="button" onclick="window.DriverView.completeReturnTrip(${returnBatch.id})" class="flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition inline-flex items-center justify-center gap-1.5 shadow-sm">
                    <i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i>
                    <span>Selesai</span>
                  </button>
                ` : ''}
              </div>
            ` : ''}
          </div>

        </section>

      </div>
    `;

    if (window.lucide) window.lucide.createIcons({ root: container });
  },

  /**
   * Tab: Antrean Batch (Capacity Progress Bar & Batch Details — No Fleet Roster)
   */
  async renderBatches(container) {
    const res = await Api.get('/driver/batches');
    const batches = res.data || [];
    const currentUser = Auth.getUser();
    this.syncBadges(batches.length, this.navBadges.return);

    const primaryBatch = batches[0] || null;
    const primaryMembers = primaryBatch ? (primaryBatch.anggota || primaryBatch.requests || []) : [];
    const primaryCap = primaryBatch?.kapasitas || 5;
    const primaryPct = Math.min(100, Math.round((primaryMembers.length / Math.max(1, primaryCap)) * 100));

    container.innerHTML = `
      <div class="view-section space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-2xl font-extrabold text-slate-900">Antrean Batch Penjemputan</h2>
            <p class="text-sm text-slate-500 mt-1">Pilih batch penjemputan asrama dan pantau kapasitas armada (maksimal 5 penumpang per batch).</p>
          </div>
          <button type="button" onclick="window.DriverView.render(document.getElementById('app-view'), 'batches')" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-teal-50 text-slate-700 hover:text-[#0D9488] rounded-xl text-xs font-bold border border-slate-200 transition shadow-sm self-start sm:self-auto">
            <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
            <span>Segarkan Antrean</span>
          </button>
        </div>

        <!-- Capacity Progress Overview Card -->
        <div class="bg-white rounded-3xl border border-slate-200/70 shadow-soft p-6 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center">
                <i data-lucide="users" class="w-5 h-5"></i>
              </div>
              <div>
                <h3 class="text-sm font-bold text-slate-900">Kapasitas Armada Per Batch</h3>
                <p class="text-xs text-slate-500">
                  ${primaryBatch ? `Batch prioritas: ${primaryBatch.label}` : 'Tidak ada batch aktif saat ini (0 / 5 terisi).'}
                </p>
              </div>
            </div>
            <span class="px-3 py-1 rounded-full bg-teal-50 text-[#0D9488] border border-teal-200/70 text-xs font-mono font-bold">
              ${primaryMembers.length} / ${primaryCap} Penumpang
            </span>
          </div>
          <div class="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-teal-500 to-emerald-500 rounded-full transition-all duration-300" style="width: ${primaryPct}%"></div>
          </div>
          <div class="flex items-center justify-between text-[11px] text-slate-500 font-medium">
            <span>0 Penumpang</span>
            <span>Maksimal 5 penumpang per batch</span>
          </div>
        </div>

        ${batches.length === 0 ? `
          <div class="bg-white rounded-3xl border border-slate-200/70 shadow-soft p-10 sm:p-12 text-center space-y-3">
            <div class="w-20 h-20 rounded-full bg-teal-50/80 border border-teal-100 text-[#0D9488] flex items-center justify-center mx-auto">
              <i data-lucide="check-circle-2" class="w-10 h-10 stroke-[1.75]"></i>
            </div>
            <h3 class="text-lg font-bold text-slate-900">Semua Batch Selesai Ditangani</h3>
            <p class="text-sm text-slate-500 max-w-md mx-auto">Tidak ada batch penjemputan baru yang menunggu saat ini.</p>
          </div>
        ` : `
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            ${batches.map(b => {
              const bStatus = (b.status || '').toUpperCase();
              const isMine = (b.driver_id && b.driver_id === currentUser?.id) || (b.driver && b.driver === currentUser?.name);
              const isPending = (bStatus === 'PENDING' || bStatus === 'OPEN') && !b.driver_id;
              const isAccepted = ['ACCEPTED', 'DRIVER_ACCEPTED', 'ASSIGNED'].includes(bStatus);
              const members = b.anggota || b.requests || [];
              const cap = b.kapasitas || 5;
              const pct = Math.min(100, Math.round((members.length / Math.max(1, cap)) * 100));
              const pickedCount = members.filter(m => this.isMemberPicked(m)).length;
              const ui = this.getBatchUiStatus(b, pickedCount, members.length);

              return `
                <div class="bg-white rounded-3xl border ${isMine ? 'border-teal-400 ring-1 ring-teal-200' : 'border-slate-200/70'} p-6 space-y-4 shadow-soft flex flex-col justify-between">
                  <div class="space-y-4">
                    <div class="flex items-start justify-between gap-3">
                      <div>
                        <span class="text-xs font-mono font-bold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-lg border border-teal-200">${b.label}</span>
                        <h3 class="text-base font-extrabold text-slate-900 mt-1.5">${ui.label}</h3>
                      </div>
                      <span class="px-3 py-1 rounded-full text-[11px] font-bold border shrink-0 ${isMine ? 'bg-teal-600 text-white border-teal-600' : 'bg-teal-50 text-teal-800 border-teal-200'}">
                        ${isMine ? 'Tugas Anda' : 'Siap Diambil'}
                      </span>
                    </div>

                    <div class="space-y-1.5">
                      <div class="flex items-center justify-between text-xs text-slate-600 font-medium">
                        <span>Kapasitas Terisi</span>
                        <span class="font-mono font-bold text-slate-900">${members.length} / ${cap} Mahasiswa</span>
                      </div>
                      <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div class="h-full bg-gradient-to-r from-teal-500 to-emerald-500 rounded-full" style="width: ${pct}%"></div>
                      </div>
                    </div>

                    <div class="bg-slate-50/80 p-4 rounded-2xl space-y-2.5 text-xs border border-slate-100">
                      <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Daftar Penumpang &amp; Titik Jemput</span>
                      ${members.map(m => `
                        <div class="flex justify-between items-start gap-2 border-b border-slate-200/60 pb-2 last:border-0 last:pb-0">
                          <div class="min-w-0">
                            <strong class="text-slate-900">${m.nama || m.student?.name || 'Mahasiswa'}</strong>
                            <span class="text-slate-500 font-mono text-[10px]">(${m.nim || m.student?.identifier || '-'})</span>
                            <div class="text-[11px] text-slate-500 italic truncate">"${m.keluhan || '-'}"</div>
                          </div>
                          <span class="text-teal-700 font-semibold flex items-center gap-1 shrink-0 text-[11px]">
                            <i data-lucide="map-pin" class="w-3.5 h-3.5"></i>
                            <span>${m.pickup_location || m.lokasi || '-'}</span>
                          </span>
                        </div>
                      `).join('')}
                    </div>
                  </div>

                  <div class="pt-1 flex flex-wrap gap-2">
                    ${isPending ? `
                      <button type="button" onclick="window.DriverView.acceptBatch(${b.id})" class="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm transition inline-flex items-center justify-center gap-2">
                        <i data-lucide="check" class="w-4 h-4"></i>
                        <span>Ambil Tugas Penjemputan</span>
                      </button>
                    ` : isMine && isAccepted ? `
                      <button type="button" onclick="window.DriverView.startBatch(${b.id})" class="flex-1 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-sm transition inline-flex items-center justify-center gap-1.5">
                        <i data-lucide="play" class="w-4 h-4"></i>
                        <span>Mulai Penjemputan</span>
                      </button>
                      <button type="button" onclick="window.App.switchTab('dashboard')" class="py-2.5 px-4 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 font-bold text-xs rounded-xl transition">
                        Lihat di Dashboard
                      </button>
                    ` : isMine ? `
                      <button type="button" onclick="window.App.switchTab('dashboard')" class="w-full py-2.5 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 font-bold text-xs sm:text-sm rounded-xl transition inline-flex items-center justify-center gap-2">
                        <i data-lucide="navigation" class="w-4 h-4"></i>
                        <span>Lihat di Dashboard</span>
                      </button>
                    ` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;

    if (window.lucide) window.lucide.createIcons({ root: container });
  },

  /**
   * Tab: Active Pickup (Retained for deep-link compatibility, aligned to medical teal)
   */
  async renderTrip(container, batchId = null) {
    const url = batchId ? `/driver/trip?batch_id=${batchId}` : '/driver/trip';
    const res = await Api.get(url);
    const batch = res.data;
    const allActive = res.semua_batch_aktif || (batch ? [batch] : []);

    if (!batch && allActive.length === 0) {
      container.innerHTML = `
        <div class="view-section bg-white rounded-3xl border border-slate-200/70 p-10 text-center max-w-lg mx-auto space-y-4 shadow-soft">
          <div class="w-16 h-16 bg-teal-50 border border-teal-100 text-[#0D9488] rounded-full flex items-center justify-center mx-auto">
            <i data-lucide="navigation-off" class="w-8 h-8"></i>
          </div>
          <h3 class="text-base font-bold text-slate-900">Tidak Ada Penjemputan Aktif</h3>
          <p class="text-xs text-slate-500">Silakan ambil batch penjemputan terlebih dahulu dari menu Antrean Batch.</p>
          <button type="button" onclick="window.App.switchTab('batches')" class="px-5 py-2.5 bg-teal-600 text-white font-bold text-xs rounded-xl hover:bg-teal-700 shadow-sm transition">Buka Antrean Batch</button>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons({ root: container });
      return;
    }

    const requests = batch.anggota || batch.requests || [];
    const pickedCount = requests.filter(r => this.isMemberPicked(r)).length;
    const unpicked = requests.filter(r => !this.isMemberPicked(r));
    const bStatus = (batch.status || '').toUpperCase();
    const isAccepted = ['ACCEPTED', 'DRIVER_ACCEPTED', 'ASSIGNED'].includes(bStatus);
    const isInTrip = ['ON_TRIP', 'IN_TRANSIT'].includes(bStatus);
    const isAtClinic = bStatus === 'AT_CLINIC';
    const ui = this.getBatchUiStatus(batch, pickedCount, requests.length);

    container.innerHTML = `
      <div class="view-section max-w-4xl mx-auto space-y-6">
        ${allActive.length > 1 ? `
          <div class="bg-white border border-slate-200/70 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-soft">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs font-bold text-slate-600 uppercase">Penjemputan Aktif (${allActive.length}):</span>
              ${allActive.map(b => {
                const isSelected = batch && b.id === batch.id;
                return `
                  <button type="button" onclick="window.DriverView.renderTrip(document.getElementById('app-view'), ${b.id})"
                    class="px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${isSelected ? 'bg-teal-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-800'}">
                    <span>${b.label}</span>
                    <span class="text-[10px] opacity-90">(${b.status_label || b.status})</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span class="text-xs font-mono font-bold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-lg border border-teal-200">${batch.label}</span>
            <h2 class="text-2xl font-extrabold text-slate-900 mt-1.5">Kontrol Penjemputan Aktif</h2>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" onclick="window.App.switchTab('batches')" class="px-3.5 py-2 bg-teal-50 hover:bg-teal-100 text-teal-800 rounded-xl text-xs font-bold border border-teal-200 transition">
              Antrean Batch
            </button>
            <button type="button" onclick="window.DriverView.renderTrip(document.getElementById('app-view'), ${batch.id})" class="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 border border-slate-200 transition">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
              <span>Segarkan</span>
            </button>
          </div>
        </div>

        <div class="bg-teal-50/70 border border-teal-200 rounded-3xl p-6 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${ui.badgeClass}">
              <span class="w-1.5 h-1.5 rounded-full ${ui.dotClass}"></span>
              ${ui.label}
            </span>
            <p class="text-xs text-slate-600 mt-2">${pickedCount} dari ${requests.length} mahasiswa sudah berada di armada.</p>
          </div>

          <div class="shrink-0 flex flex-wrap items-center gap-2">
            ${isAccepted ? `
              <button type="button" onclick="window.DriverView.startBatch(${batch.id})" class="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-sm transition inline-flex items-center gap-2">
                <i data-lucide="play" class="w-4 h-4"></i>
                <span>Mulai Penjemputan</span>
              </button>
            ` : isInTrip && unpicked.length > 0 ? `
              <button type="button" onclick='window.DriverView.pickupAllStudents(${JSON.stringify(unpicked.map(m => m.id))})' class="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-sm transition inline-flex items-center gap-2">
                <i data-lucide="users" class="w-4 h-4"></i>
                <span>Konfirmasi Semua Naik</span>
              </button>
            ` : isInTrip ? `
              <button type="button" onclick="window.DriverView.arriveClinic(${batch.id})" class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition inline-flex items-center gap-2">
                <i data-lucide="flag" class="w-4 h-4"></i>
                <span>Tiba di Klinik Pratama</span>
              </button>
            ` : isAtClinic ? `
              <button type="button" onclick="window.App.switchTab('return')" class="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-sm transition inline-flex items-center gap-2">
                <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
                <span>Buka Pengembalian</span>
              </button>
            ` : ''}
          </div>
        </div>

        <div class="bg-white rounded-3xl border border-slate-200/70 p-6 shadow-soft space-y-4">
          <h3 class="text-base font-extrabold text-slate-900">Daftar Penjemputan Mahasiswa (${requests.length} Orang)</h3>
          <div class="space-y-3">
            ${requests.map((r, idx) => {
              const isPickedUp = this.isMemberPicked(r);
              const sName = r.nama || r.student?.name || 'Mahasiswa';
              const sLoc = r.pickup_location || r.lokasi || '-';
              return `
                <div class="p-4 rounded-2xl border ${isPickedUp ? 'bg-emerald-50/50 border-emerald-200' : 'bg-slate-50/70 border-slate-200/80'} flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div class="space-y-1">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="w-7 h-7 rounded-lg ${isPickedUp ? 'bg-emerald-600 text-white' : 'bg-teal-50 text-[#0D9488] border border-teal-200'} font-bold text-xs flex items-center justify-center font-mono">
                        ${idx + 1}
                      </span>
                      <strong class="text-slate-900 text-sm">${sName}</strong>
                      <span class="text-xs font-mono text-slate-500">(${r.nim || r.student?.identifier || '-'})</span>
                    </div>
                    <div class="text-xs text-slate-600 font-medium flex items-center gap-1.5">
                      <i data-lucide="map-pin" class="w-3.5 h-3.5 text-[#0D9488]"></i>
                      <span>${sLoc}</span>
                    </div>
                    <div class="text-xs text-slate-500 italic">"${r.keluhan || '-'}"</div>
                  </div>
                  <div class="flex flex-wrap items-center gap-2 shrink-0">
                    <button type="button" onclick="window.PickupChat.open(${r.id}, '${sName.replace(/'/g, "\\'")} • ${sLoc.replace(/'/g, "\\'")}')" class="px-3.5 py-2 bg-white hover:bg-teal-50 text-[#0D9488] border border-teal-200 font-bold text-xs rounded-xl transition inline-flex items-center gap-1.5">
                      <i data-lucide="message-square-text" class="w-4 h-4"></i>
                      <span>Chat</span>
                    </button>
                    ${!isPickedUp && isInTrip ? `
                      <button type="button" onclick="window.DriverView.pickupStudent(${r.id})" class="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-sm transition inline-flex items-center gap-1.5">
                        <i data-lucide="check" class="w-4 h-4"></i>
                        <span>Konfirmasi Mahasiswa Naik</span>
                      </button>
                    ` : isPickedUp ? `
                      <span class="px-4 py-2 rounded-xl bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-bold inline-flex items-center gap-1.5">
                        <i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-600"></i>
                        <span>Sudah Naik</span>
                      </span>
                    ` : `
                      <span class="px-3 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold">Menunggu Berangkat</span>
                    `}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons({ root: container });
  },

  /**
   * Tab: Pengembalian ke Asrama
   */
  async renderReturnTrip(container) {
    const res = await Api.get('/driver/return-trip');
    const returnData = res.data;
    const students = returnData?.siap_dipulangkan || [];
    this.syncBadges(this.navBadges.batches, students.length);

    if (!returnData || !returnData.batch) {
      container.innerHTML = `
        <div class="view-section space-y-6">
          <div>
            <h2 class="text-2xl font-extrabold text-slate-900">Pengembalian ke Asrama</h2>
            <p class="text-sm text-slate-500 mt-1">Daftar mahasiswa yang telah selesai diperiksa dan menunggu diantar kembali ke asrama.</p>
          </div>
          <div class="bg-white rounded-3xl border border-slate-200/70 shadow-soft p-10 sm:p-12 text-center space-y-3">
            <div class="w-20 h-20 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              <i data-lucide="home" class="w-10 h-10 stroke-[1.75]"></i>
            </div>
            <h3 class="text-lg font-bold text-slate-900">Belum Ada Antrean Kepulangan Aktif</h3>
            <p class="text-sm text-slate-500 max-w-md mx-auto">
              Mahasiswa saat ini masih dalam proses pemeriksaan di klinik. Begitu selesai diperiksa, mereka akan muncul di daftar pengantaran pulang ini.
            </p>
          </div>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons({ root: container });
      return;
    }

    const batchInfo = returnData.batch;
    const triggerAktif = !!returnData.trigger_aktif;
    const finishedCount = returnData.selesai_diperiksa || 0;
    const neededCount = returnData.ambang_trigger || 1;
    const batchStatus = (batchInfo.status || '').toUpperCase();
    const isAtClinic = batchStatus === 'AT_CLINIC';
    const isReturning = batchStatus === 'RETURNING';

    container.innerHTML = `
      <div class="view-section space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-2xl font-extrabold text-slate-900">Pengembalian ke Asrama</h2>
            <p class="text-sm text-slate-500 mt-1">Antar pulang mahasiswa yang telah selesai pemeriksaan dokter ke asrama masing-masing.</p>
          </div>
          <button type="button" onclick="window.DriverView.render(document.getElementById('app-view'), 'return')" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-teal-50 text-slate-700 hover:text-[#0D9488] rounded-xl text-xs font-bold border border-slate-200 transition shadow-sm self-start sm:self-auto">
            <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
            <span>Segarkan</span>
          </button>
        </div>

        <div class="bg-white rounded-3xl border border-slate-200/70 shadow-soft p-6 sm:p-7 space-y-5">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-slate-100 gap-4">
            <div>
              <span class="text-xs font-mono font-bold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-lg border border-teal-200">${batchInfo.label}</span>
              <h3 class="text-lg font-extrabold text-slate-900 mt-1.5">
                ${isAtClinic ? 'Mahasiswa Selesai Periksa — Siap Dipulangkan' : 'Perjalanan Mengantar Kembali ke Asrama'}
              </h3>
              <p class="text-xs text-slate-500 mt-0.5">
                Progres Pemeriksaan: <strong class="text-teal-700">${finishedCount} dari ${neededCount} mahasiswa siap pulang</strong>
              </p>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              ${isAtClinic ? `
                <button type="button" onclick="window.DriverView.startReturnTrip(${batchInfo.id})" ${!triggerAktif ? 'disabled' : ''} class="px-5 py-2.5 ${triggerAktif ? 'bg-teal-600 hover:bg-teal-700 text-white' : 'bg-slate-100 text-slate-400 cursor-not-allowed'} font-bold text-xs rounded-xl shadow-sm transition inline-flex items-center gap-2">
                  <i data-lucide="play" class="w-4 h-4"></i>
                  <span>${triggerAktif ? 'Antar Pulang ke Asrama' : 'Menunggu Pemeriksaan Selesai'}</span>
                </button>
              ` : isReturning ? `
                <button type="button" onclick="window.DriverView.completeReturnTrip(${batchInfo.id})" class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition inline-flex items-center gap-2">
                  <i data-lucide="check-circle-2" class="w-4 h-4"></i>
                  <span>Selesai</span>
                </button>
              ` : ''}
            </div>
          </div>

          ${students.length === 0 ? `
            <p class="text-sm text-slate-500 text-center py-6">Belum ada mahasiswa yang siap diantar pulang pada batch ini.</p>
          ` : `
            <div class="space-y-3">
              <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Daftar Mahasiswa &amp; Tujuan Asrama</span>
              ${students.map(s => `
                <div class="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <strong class="text-slate-900 text-sm">${s.nama || s.student?.name || 'Mahasiswa'}</strong>
                    <span class="text-xs font-mono text-slate-500 ml-1">(${s.nim || s.student?.identifier || '-'})</span>
                    <div class="text-xs text-teal-700 font-semibold mt-0.5 flex items-center gap-1">
                      <i data-lucide="map-pin" class="w-3.5 h-3.5"></i>
                      <span>Tujuan: ${s.asrama || s.pickup_location || s.lokasi || 'Asrama IT Del'}</span>
                    </div>
                  </div>
                  ${Config.getStatusBadge(s.status)}
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons({ root: container });
  },

  /**
   * Tab: Riwayat Perjalanan
   */
  async renderHistory(container) {
    const res = await Api.get('/driver/history');
    const items = res.data || [];

    container.innerHTML = `
      <div class="view-section space-y-6">
        <div>
          <h2 class="text-2xl font-extrabold text-slate-900">Riwayat Perjalanan</h2>
          <p class="text-sm text-slate-500 mt-1">Rekap perjalanan penjemputan dan pengantaran mahasiswa yang telah diselesaikan.</p>
        </div>

        <div class="bg-white rounded-3xl border border-slate-200/70 overflow-hidden shadow-soft">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs divide-y divide-slate-100">
              <thead class="bg-slate-50/80 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th class="py-3.5 px-5">Kode</th>
                  <th class="py-3.5 px-4">Jenis Perjalanan</th>
                  <th class="py-3.5 px-4">Keterangan</th>
                  <th class="py-3.5 px-4">Waktu</th>
                  <th class="py-3.5 px-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                ${items.length === 0 ? `
                  <tr>
                    <td colspan="5" class="py-10 text-center text-slate-400">Belum ada riwayat perjalanan yang tercatat.</td>
                  </tr>
                ` : items.map(b => `
                  <tr class="hover:bg-slate-50/70 transition">
                    <td class="py-3.5 px-5 font-mono font-bold text-[#0D9488]">${b.batch || 'B00' + b.id}</td>
                    <td class="py-3.5 px-4 font-semibold text-slate-900">Penjemputan &amp; Kepulangan</td>
                    <td class="py-3.5 px-4 text-slate-600">${b.mahasiswa || b.jumlah_anggota || 0} Mahasiswa (Kapasitas ${b.kapasitas || 5})</td>
                    <td class="py-3.5 px-4 text-slate-600 whitespace-nowrap">${b.tanggal || '-'}${b.durasi_menit ? ` &bull; ${b.durasi_menit} Menit` : ''}</td>
                    <td class="py-3.5 px-5 text-right">
                      <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                        <i data-lucide="check-circle-2" class="w-3 h-3"></i>
                        <span>${b.status || 'Selesai'}</span>
                      </span>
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

  // Actions
  async acceptBatch(id) {
    try {
      await Api.post(`/driver/batches/${id}/accept`);
      Api.toast('Batch berhasil diterima! Silakan mulai penjemputan.', 'success');
      window.App.switchTab('dashboard');
    } catch (e) {
      Api.toast(e.message, 'error');
    }
  },

  async startBatch(id) {
    try {
      await Api.post(`/driver/batches/${id}/start`);
      Api.toast('Penjemputan dimulai. Driver menuju lokasi mahasiswa.', 'success');
      const targetTab = ['dashboard', 'trip'].includes(this.currentTab) ? this.currentTab : 'dashboard';
      await this.render(document.getElementById('app-view'), targetTab);
    } catch (e) {
      Api.toast(e.message, 'error');
    }
  },

  async pickupStudent(reqId) {
    try {
      await Api.post(`/driver/requests/${reqId}/pickup`);
      Api.toast('Mahasiswa dikonfirmasi naik armada!', 'success');
      await this.render(document.getElementById('app-view'), this.currentTab);
    } catch (e) {
      Api.toast(e.message, 'error');
    }
  },

  async pickupAllStudents(requestIds = []) {
    if (!Array.isArray(requestIds) || requestIds.length === 0) return;
    try {
      for (const reqId of requestIds) {
        await Api.post(`/driver/requests/${reqId}/pickup`);
      }
      Api.toast('Semua mahasiswa dikonfirmasi sudah naik armada!', 'success');
      await this.render(document.getElementById('app-view'), this.currentTab);
    } catch (e) {
      Api.toast(e.message, 'error');
    }
  },

  async arriveClinic(id) {
    try {
      await Api.post(`/driver/batches/${id}/arrive-clinic`);
      Api.toast('Konfirmasi tiba di Klinik Pratama berhasil!', 'success');
      window.App.switchTab('dashboard');
    } catch (e) {
      Api.toast(e.message, 'error');
    }
  },

  async startReturnTrip(id) {
    try {
      await Api.post(`/driver/batches/${id}/return/start`);
      Api.toast('Pengantaran pulang ke asrama dimulai!', 'success');
      const targetTab = ['dashboard', 'return'].includes(this.currentTab) ? this.currentTab : 'return';
      await this.render(document.getElementById('app-view'), targetTab);
    } catch (e) {
      Api.toast(e.message, 'error');
    }
  },

  async completeReturnTrip(id) {
    try {
      await Api.post(`/driver/batches/${id}/return/complete`);
      Api.toast('Pengantaran pulang selesai! Mahasiswa telah sampai di asrama.', 'success');
      window.App.switchTab('history');
    } catch (e) {
      Api.toast(e.message, 'error');
    }
  }
};

window.DriverView = DriverView;
