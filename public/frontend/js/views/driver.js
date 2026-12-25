/**
 * DEL-MediCare - Driver View
 * Unified Soft Healthcare Mint-Emerald & Slate Daylight UI
 * Features: Soft Green Daylight Dispatch Command, Koordinator Driver & Armada Search/Filter,
 * In-App Room Chat Konfirmasi Penjemputan, Batch Queue, Active Pickup & Return Manager.
 */

const DriverView = {
  currentTab: 'dashboard',
  fleetData: [],
  fleetQuery: '',
  fleetStatusFilter: 'ALL',

  async render(container, tab = 'dashboard', isSilent = false, extraParam = null) {
    this.currentTab = tab;
    document.body.classList.remove('driver-night-mode');

    if (!isSilent) {
      container.innerHTML = `
        <div class="flex items-center justify-center min-h-[300px]">
          <div class="w-8 h-8 border-4 border-[#35539E] border-t-transparent rounded-full animate-spin"></div>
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
        <div class="bg-white border border-rose-200 rounded-2xl p-6 text-center max-w-lg mx-auto shadow-xs">
          <i data-lucide="alert-circle" class="w-10 h-10 text-rose-500 mx-auto mb-2"></i>
          <h3 class="text-sm font-bold text-slate-900">Gagal Memuat Data Operasional Driver</h3>
          <p class="text-xs text-slate-600 mt-1 mb-4">${err.message}</p>
          <button type="button" onclick="window.DriverView.render(document.getElementById('app-view'), '${tab}')" class="px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-semibold hover:bg-emerald-700 transition">Coba Lagi</button>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons({ root: container });
    }
  },

  getNavItems() {
    return [
      { id: 'dashboard', label: 'Dashboard', icon: 'layout-grid' },
      { id: 'batches', label: 'Antrean Batch', icon: 'layers' },
      { id: 'return', label: 'Pengembalian', icon: 'rotate-ccw' },
      { id: 'history', label: 'Riwayat Trip', icon: 'history' }
    ];
  },

  /**
   * Dashboard Driver — 2-Column Dispatch & Fleet Operations Layout
   * Left: Active Batch Queue & Live Route Status (start trip, mark picked up, arrive at clinic)
   * Right: Return-to-Dormitory Queue & Armada Status
   */
  async renderDashboard(container) {
    const res = await Api.get('/driver/dashboard');
    const data = res.data;
    const stats = data.stats || {};
    const activeBatch = data.batch_aktif;
    const activeMembers = activeBatch ? (activeBatch.anggota || activeBatch.requests || []) : [];
    const pickedCount = activeMembers.filter(r =>
      ['PICKED_UP', 'AT_CLINIC', 'WAITING_EXAM', 'IN_EXAMINATION', 'EXAM_COMPLETED', 'SICK_CONFIRMED', 'E_SICK_LETTER_ISSUED', 'RETURN_PENDING', 'RETURNED', 'COMPLETED']
        .includes((r.status || '').toUpperCase())
    ).length;

    this.fleetData = Array.isArray(data.fleet) && data.fleet.length > 0 ? data.fleet : [
      {
        id: 1,
        name: 'Pak Hendra Putra',
        identifier: 'DRV-001',
        unit: 'Armada Shuttle DEL #01',
        role_title: 'Koordinator Driver',
        is_coordinator: true,
        status: activeBatch ? 'ON_TRIP' : 'STANDBY',
        status_label: activeBatch ? 'Sedang Bertugas' : 'Standby di Pool',
        active_batch: activeBatch?.label || null,
        phone: '0812-3456-7890'
      },
      {
        id: 2,
        name: 'Pak Petra',
        identifier: 'DRV-002',
        unit: 'Armada Shuttle DEL #02',
        role_title: 'Driver Armada Medis',
        is_coordinator: false,
        status: 'STANDBY',
        status_label: 'Standby di Pool',
        active_batch: null,
        phone: '0812-3456-7892'
      }
    ];

    let pendingBatches = [];
    let returnBatch = null;
    let returnStudents = [];
    try {
      const [bRes, retRes] = await Promise.all([
        Api.get('/driver/batches').catch(() => ({ data: [] })),
        Api.get('/driver/return-trip').catch(() => ({ data: null }))
      ]);
      pendingBatches = (bRes.data || []).filter(b => ['PENDING', 'OPEN'].includes((b.status || '').toUpperCase()) && !b.driver_id);
      if (retRes && retRes.data) {
        returnBatch = retRes.data.batch || null;
        returnStudents = retRes.data.siap_dipulangkan || [];
      }
    } catch (e) {}

    const batchStatus = (activeBatch?.status || '').toUpperCase();
    const allPicked = activeMembers.length > 0 && pickedCount === activeMembers.length;

    container.innerHTML = `
      <div class="space-y-5 animate-fade-in-up">

        <!-- Header & Compact KPI Strip -->
        <div class="bg-white rounded-lg border border-[#E2E8F0] p-5 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#EEF2FB] text-[#35539E] border border-[#DCE5F7] text-[11px] font-semibold">
              <i data-lucide="truck" class="w-3.5 h-3.5"></i> Dispatch &amp; Operasional Armada IT Del
            </span>
            <h2 class="text-xl font-bold text-[#1E293B] mt-1.5 tracking-tight">
              ${activeBatch ? `Rute Aktif: ${activeBatch.label}` : 'Pusat Dispatch Transportasi Medis'}
            </h2>
            <p class="text-xs text-[#64748B] mt-0.5">
              Pantau batch penjemputan aktif, konfirmasi penumpang naik, tiba di klinik, serta antrean kepulangan ke asrama.
            </p>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
            <div class="px-3.5 py-2.5 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0]">
              <div class="text-[10px] font-semibold uppercase text-[#64748B]">Batch Aktif</div>
              <div class="text-base font-bold font-mono text-[#35539E] mt-0.5">${stats.batch_aktif ? stats.batch_aktif_label : 'STANDBY'}</div>
            </div>
            <div class="px-3.5 py-2.5 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0]">
              <div class="text-[10px] font-semibold uppercase text-[#64748B]">Terjemput</div>
              <div class="text-base font-bold font-mono text-[#1E293B] mt-0.5">${pickedCount}/${activeMembers.length || 5}</div>
            </div>
            <div class="px-3.5 py-2.5 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0] cursor-pointer hover:border-[#35539E]" onclick="window.App.switchTab('return')">
              <div class="text-[10px] font-semibold uppercase text-[#64748B]">Siap Pulang</div>
              <div class="text-base font-bold font-mono text-amber-600 mt-0.5">${returnStudents.length} Mhs</div>
            </div>
            <div class="px-3.5 py-2.5 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0]">
              <div class="text-[10px] font-semibold uppercase text-[#64748B]">Selesai Hari Ini</div>
              <div class="text-base font-bold font-mono text-emerald-700 mt-0.5">${stats.trip_hari_ini || 0} Trip</div>
            </div>
          </div>
        </div>

        <!-- 2-COLUMN DISPATCH & FLEET OPERATIONS LAYOUT -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">

          <!-- LEFT COLUMN (7 Cols): Active Batch Queue & Live Route Status -->
          <section class="lg:col-span-7 bg-white rounded-lg border border-[#E2E8F0] shadow-2xs overflow-hidden">
            <div class="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-2 bg-[#F4F6F9]/60">
              <div>
                <h3 class="text-sm font-bold text-[#1E293B]">Active Batch Queue &amp; Live Route Status</h3>
                <p class="text-[11px] text-[#64748B]">Mulai perjalanan, tandai mahasiswa naik, dan konfirmasi tiba di Klinik Pratama</p>
              </div>
              <button type="button" onclick="window.App.switchTab('batches')" class="text-xs font-semibold text-[#35539E] hover:underline shrink-0">
                Semua Batch &rarr;
              </button>
            </div>

            <div class="p-5 space-y-4">
              ${activeBatch ? `
                <!-- Active Route Control Bar -->
                <div class="p-4 rounded-lg bg-[#EEF2FB]/70 border border-[#DCE5F7] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div class="flex items-center gap-2">
                      <span class="px-2 py-0.5 rounded bg-[#35539E] text-white text-[11px] font-mono font-bold">${activeBatch.label}</span>
                      <span class="text-xs font-semibold text-[#35539E]">${activeBatch.status_label || batchStatus}</span>
                    </div>
                    <p class="text-xs text-[#64748B] mt-1">${pickedCount} dari ${activeMembers.length} mahasiswa sudah berada di kendaraan.</p>
                  </div>
                  <div class="flex flex-wrap items-center gap-2 shrink-0">
                    ${batchStatus === 'DRIVER_ACCEPTED' || batchStatus === 'ASSIGNED' ? `
                      <button type="button" onclick="window.DriverView.startBatch(${activeBatch.id})" class="px-4 h-9 bg-[#35539E] hover:bg-[#2B468B] text-white text-xs font-semibold rounded-md transition flex items-center gap-1.5">
                        <i data-lucide="play" class="w-3.5 h-3.5"></i>
                        <span>Mulai Trip</span>
                      </button>
                    ` : ''}
                    <button type="button" onclick="window.DriverView.arriveClinic(${activeBatch.id})" class="px-4 h-9 ${allPicked ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-300'} text-xs font-semibold rounded-md transition flex items-center gap-1.5">
                      <i data-lucide="flag" class="w-3.5 h-3.5"></i>
                      <span>Tiba di Klinik</span>
                    </button>
                  </div>
                </div>

                <!-- Passenger Stop Checklist -->
                <div class="space-y-2.5">
                  ${activeMembers.map((r, idx) => {
                    const rStatus = (r.status || '').toUpperCase();
                    const isPicked = ['PICKED_UP', 'AT_CLINIC', 'WAITING_EXAM', 'IN_EXAMINATION', 'EXAM_COMPLETED', 'SICK_CONFIRMED', 'E_SICK_LETTER_ISSUED', 'RETURN_PENDING', 'RETURNED', 'COMPLETED'].includes(rStatus);
                    const sName = r.nama || r.student?.name || 'Mahasiswa';
                    const sLoc = r.pickup_location || r.lokasi || '-';
                    return `
                      <div class="p-3.5 rounded-lg border ${isPicked ? 'bg-emerald-50/50 border-emerald-200' : 'bg-[#F4F6F9] border-[#E2E8F0]'} flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div class="space-y-0.5 min-w-0">
                          <div class="flex items-center gap-2">
                            <span class="w-6 h-6 rounded bg-white border border-[#E2E8F0] text-[#35539E] font-mono font-bold text-[11px] flex items-center justify-center shrink-0">#${idx + 1}</span>
                            <span class="text-xs sm:text-sm font-bold text-[#1E293B] truncate">${sName}</span>
                            <span class="text-[11px] font-mono text-[#64748B]">(${r.nim || r.student?.identifier || '-'})</span>
                          </div>
                          <div class="text-xs text-[#64748B] flex items-center gap-1">
                            <i data-lucide="map-pin" class="w-3.5 h-3.5 text-[#35539E] shrink-0"></i>
                            <span class="truncate">${sLoc}</span>
                          </div>
                        </div>
                        <div class="flex items-center gap-2 shrink-0">
                          <button type="button" onclick="window.PickupChat.open(${r.id}, '${sName.replace(/'/g, "\\'")} • ${sLoc.replace(/'/g, "\\'")}')" class="px-3 h-8 bg-white hover:bg-[#EEF2FB] text-[#35539E] border border-[#CBD5E1] text-xs font-semibold rounded-md transition flex items-center gap-1">
                            <i data-lucide="message-square-text" class="w-3.5 h-3.5"></i>
                            <span>Chat</span>
                          </button>
                          ${!isPicked ? `
                            <button type="button" onclick="window.DriverView.pickupStudent(${r.id})" class="px-3 h-8 bg-[#35539E] hover:bg-[#2B468B] text-white text-xs font-semibold rounded-md transition flex items-center gap-1">
                              <i data-lucide="check" class="w-3.5 h-3.5"></i>
                              <span>Naik</span>
                            </button>
                          ` : `
                            <span class="px-2.5 h-8 bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-semibold rounded-md inline-flex items-center gap-1">
                              <i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i> Di Armada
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
                    return `
                      <div class="p-4 rounded-lg border border-[#E2E8F0] bg-[#F4F6F9]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div class="flex items-center gap-2">
                            <span class="px-2 py-0.5 rounded bg-[#EEF2FB] text-[#35539E] border border-[#DCE5F7] text-[11px] font-mono font-bold">${b.label}</span>
                            <span class="text-xs font-semibold text-[#1E293B]">${members.length} / ${b.kapasitas || 5} Mahasiswa</span>
                          </div>
                          <p class="text-xs text-[#64748B] mt-1">
                            ${members.map(m => m.pickup_location || m.lokasi).filter(Boolean).slice(0, 2).join(' • ') || 'Area Asrama Kampus IT Del'}
                          </p>
                        </div>
                        <button type="button" onclick="window.DriverView.acceptBatch(${b.id})" class="px-4 h-9 bg-[#35539E] hover:bg-[#2B468B] text-white text-xs font-semibold rounded-md transition shrink-0">
                          Ambil Batch
                        </button>
                      </div>
                    `;
                  }).join('')}
                </div>
              ` : `
                <div class="py-10 text-center space-y-2">
                  <div class="w-11 h-11 rounded-lg bg-[#EEF2FB] text-[#35539E] flex items-center justify-center mx-auto">
                    <i data-lucide="check-circle-2" class="w-5 h-5"></i>
                  </div>
                  <p class="text-sm font-semibold text-[#1E293B]">Tidak Ada Batch Aktif — Armada Standby</p>
                  <p class="text-xs text-[#64748B] max-w-sm mx-auto">Antrean penjemputan akan muncul otomatis di sini saat mahasiswa mengajukan penjemputan dari asrama.</p>
                </div>
              `}
            </div>
          </section>

          <!-- RIGHT COLUMN (5 Cols): Return-to-Dormitory Queue & Armada Status -->
          <div class="lg:col-span-5 space-y-5">

            <!-- Return-to-Dormitory Queue -->
            <section class="bg-white rounded-lg border border-[#E2E8F0] shadow-2xs overflow-hidden">
              <div class="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F4F6F9]/60">
                <h3 class="text-sm font-bold text-[#1E293B]">Antrean Kepulangan ke Asrama</h3>
                <button type="button" onclick="window.App.switchTab('return')" class="text-xs font-semibold text-[#35539E] hover:underline">Detail &rarr;</button>
              </div>
              <div class="p-4 space-y-3">
                ${returnStudents.length === 0 ? `
                  <p class="text-xs text-[#64748B] text-center py-4">Belum ada pasien selesai periksa yang menunggu diantar pulang.</p>
                ` : `
                  <div class="space-y-2">
                    ${returnStudents.slice(0, 4).map(s => `
                      <div class="p-3 rounded-md bg-[#F4F6F9] border border-[#E2E8F0] flex items-center justify-between gap-2 text-xs">
                        <div class="min-w-0">
                          <div class="font-semibold text-[#1E293B] truncate">${s.nama || s.student?.name || 'Mahasiswa'}</div>
                          <div class="text-[11px] text-[#64748B] truncate">${s.asrama || s.pickup_location || 'Asrama IT Del'}</div>
                        </div>
                        <span class="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold shrink-0">Siap Pulang</span>
                      </div>
                    `).join('')}
                  </div>
                  ${returnBatch ? `
                    <button type="button" onclick="window.App.switchTab('return')" class="w-full h-9 bg-[#35539E] hover:bg-[#2B468B] text-white text-xs font-semibold rounded-md transition">
                      Kelola Pengantaran Pulang (${returnStudents.length} Mhs)
                    </button>
                  ` : ''}
                `}
              </div>
            </section>

            <!-- Compact Armada Status Roster -->
            <section class="bg-white rounded-lg border border-[#E2E8F0] shadow-2xs overflow-hidden">
              <div class="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F4F6F9]/60">
                <h3 class="text-sm font-bold text-[#1E293B]">Status Armada Kampus</h3>
                <span class="text-[11px] font-semibold text-[#35539E]">${this.fleetData.length} Unit</span>
              </div>
              <div class="p-4 space-y-2.5">
                ${this.fleetData.map(item => {
                  const isBusy = item.status === 'ON_TRIP';
                  return `
                    <div class="p-3 rounded-md border border-[#E2E8F0] bg-white flex items-center justify-between gap-2">
                      <div class="min-w-0">
                        <div class="text-xs font-bold text-[#1E293B] truncate">${item.unit || 'Shuttle Medis'} &bull; ${item.name}</div>
                        <div class="text-[11px] text-[#64748B] font-mono">${item.identifier || '-'} &bull; ${item.phone || '-'}</div>
                      </div>
                      <span class="px-2 py-0.5 rounded text-[10px] font-semibold shrink-0 ${isBusy ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}">
                        ${isBusy ? 'Bertugas' : 'Standby'}
                      </span>
                    </div>
                  `;
                }).join('')}
              </div>
            </section>

          </div>
        </div>

      </div>
    `;

    if (window.lucide) window.lucide.createIcons({ root: container });
  },

  renderFleetCardsHtml() {
    const q = (this.fleetQuery || '').trim().toLowerCase();
    const st = this.fleetStatusFilter || 'ALL';

    const filtered = (this.fleetData || []).filter(item => {
      if (st !== 'ALL' && item.status !== st) return false;
      if (q) {
        const hay = `${item.name} ${item.unit} ${item.identifier} ${item.role_title}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });

    if (filtered.length === 0) {
      return `
        <div class="col-span-2 py-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-slate-100">
          Tidak ditemukan driver atau armada yang cocok dengan pencarian Anda.
        </div>
      `;
    }

    return filtered.map(d => {
      const isStandby = d.status === 'STANDBY';
      return `
        <div class="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80 flex items-center justify-between gap-3">
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="text-xs font-extrabold text-slate-900 truncate">${d.name}</span>
              ${d.is_coordinator ? `<span class="px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">Koordinator</span>` : ''}
            </div>
            <div class="text-[11px] font-semibold text-emerald-700 truncate mt-0.5">${d.unit}</div>
            <div class="text-[10px] text-slate-500 font-mono">${d.identifier} &bull; ${d.phone || '-'}</div>
          </div>
          <span class="px-2.5 py-1 rounded-full text-[10px] font-bold border shrink-0 ${isStandby ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'}">
            ${isStandby ? 'Standby' : (d.active_batch || 'Bertugas')}
          </span>
        </div>
      `;
    }).join('');
  },

  setFleetQuery(val) {
    this.fleetQuery = val || '';
    const listEl = document.getElementById('fleet-roster-list');
    if (listEl) listEl.innerHTML = this.renderFleetCardsHtml();
  },

  setFleetStatusFilter(status) {
    this.fleetStatusFilter = status;
    const listEl = document.getElementById('fleet-roster-list');
    if (listEl) listEl.innerHTML = this.renderFleetCardsHtml();

    const filterWrap = document.getElementById('fleet-status-filters');
    if (filterWrap) {
      const labels = { ALL: 'Semua', STANDBY: 'Standby', ON_TRIP: 'Bertugas' };
      filterWrap.innerHTML = ['ALL', 'STANDBY', 'ON_TRIP'].map(st => {
        const active = this.fleetStatusFilter === st;
        return `
          <button type="button" onclick="window.DriverView.setFleetStatusFilter('${st}')" class="px-3 py-1.5 rounded-xl text-[11px] font-bold border transition ${active ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-emerald-50 hover:text-emerald-800'}">
            ${labels[st]}
          </button>
        `;
      }).join('');
    }
  },

  /**
   * Tab: Batch Queue (Soft Daylight UI)
   */
  async renderBatches(container) {
    const res = await Api.get('/driver/batches');
    const batches = res.data || [];
    const currentUser = Auth.getUser();

    container.innerHTML = `
      <div class="space-y-5 max-w-5xl mx-auto animate-fade-in-up">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900">Antrean Batch Penjemputan</h2>
            <p class="text-xs text-slate-500">Pilih batch evakuasi asrama untuk memulai penjemputan armada</p>
          </div>
          <button type="button" onclick="window.DriverView.render(document.getElementById('app-view'), 'batches')" class="px-4 h-10 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 border border-slate-200 transition self-start sm:self-auto">
            <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
            <span>Segarkan Antrean</span>
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${batches.length === 0 ? `
            <div class="col-span-2 bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-slate-500 space-y-2 shadow-2xs">
              <div class="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                <i data-lucide="check-circle-2" class="w-6 h-6"></i>
              </div>
              <h3 class="text-base font-bold text-slate-900">Semua Batch Selesai Ditangani</h3>
              <p class="text-xs text-slate-500">Tidak ada batch penjemputan baru yang menunggu saat ini.</p>
            </div>
          ` : batches.map(b => {
            const bStatus = (b.status || '').toUpperCase();
            const isMine = (b.driver_id && b.driver_id === currentUser?.id) || (b.driver && b.driver === currentUser?.name);
            const isPending = (bStatus === 'PENDING' || bStatus === 'OPEN') && !b.driver_id;
            const members = b.anggota || b.requests || [];

            return `
              <div class="bg-white rounded-2xl border ${isMine ? 'border-emerald-400 ring-1 ring-emerald-200' : 'border-slate-200/80'} p-5 space-y-4 shadow-2xs">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <span class="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">${b.label}</span>
                    <h3 class="text-base font-extrabold text-slate-900 mt-1">Status: ${b.status_label || b.status}</h3>
                    <div class="text-xs text-slate-500 mt-0.5">Kapasitas: <strong class="text-slate-900">${members.length} / ${b.kapasitas || 5} Mahasiswa</strong></div>
                  </div>
                  <span class="px-3 py-1 rounded-full text-xs font-bold border ${isMine ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-emerald-50 text-emerald-800 border-emerald-200'}">
                    ${isMine ? 'Tugas Anda' : 'Siap Diambil'}
                  </span>
                </div>

                <div class="bg-slate-50 p-3.5 rounded-xl space-y-2.5 text-xs border border-slate-100">
                  <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Target Lokasi &amp; Daftar Mahasiswa:</span>
                  ${members.map(m => `
                    <div class="flex justify-between items-start gap-2 border-b border-slate-200/60 pb-2 last:border-0 last:pb-0">
                      <div class="min-w-0">
                        <strong class="text-slate-900">${m.nama || m.student?.name}</strong>
                        <span class="text-slate-500 font-mono text-[10px]">(${m.nim || m.student?.identifier})</span>
                        <div class="text-[11px] text-slate-500 italic truncate">"${m.keluhan || '-'}"</div>
                      </div>
                      <span class="text-emerald-700 font-bold flex items-center gap-1 shrink-0 text-[11px]">
                        <i data-lucide="map-pin" class="w-3.5 h-3.5"></i> ${m.pickup_location || m.lokasi}
                      </span>
                    </div>
                  `).join('')}
                </div>

                <div class="pt-1">
                  ${isPending ? `
                    <button type="button" onclick="window.DriverView.acceptBatch(${b.id})" class="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition flex items-center justify-center gap-2">
                      <i data-lucide="check" class="w-4 h-4"></i>
                      <span>Ambil Tugas Penjemputan</span>
                    </button>
                  ` : isMine ? `
                    <button type="button" onclick="window.App.switchTab('trip')" class="w-full h-11 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs sm:text-sm rounded-xl transition flex items-center justify-center gap-2">
                      <i data-lucide="navigation" class="w-4 h-4"></i>
                      <span>Buka Panel Active Pickup</span>
                    </button>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Status Ketersediaan Armada & Koordinator Driver -->
        <div id="driver-fleet-section" class="bg-white rounded-lg border border-[#E2E8F0] p-5 shadow-2xs space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 class="text-base font-bold text-[#1E293B]">Cari Koordinator Driver &amp; Armada</h3>
              <p class="text-xs text-[#64748B]">Pantau ketersediaan driver dan unit shuttle medis kampus secara real-time</p>
            </div>
            <div class="flex items-center gap-1.5" id="fleet-status-filters">
              ${['ALL', 'STANDBY', 'ON_TRIP'].map(st => {
                const labels = { ALL: 'Semua', STANDBY: 'Standby', ON_TRIP: 'Bertugas' };
                const active = this.fleetStatusFilter === st;
                return `
                  <button type="button" onclick="window.DriverView.setFleetStatusFilter('${st}')" class="px-3 py-1.5 rounded-md text-[11px] font-semibold border transition ${active ? 'bg-[#35539E] text-white border-[#35539E]' : 'bg-white text-slate-600 border-slate-200 hover:bg-[#EEF2FB] hover:text-[#35539E]'}">
                    ${labels[st]}
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <i data-lucide="search" class="w-4 h-4"></i>
            </div>
            <input type="text" id="fleet-search-input" value="${this.fleetQuery}" oninput="window.DriverView.setFleetQuery(this.value)"
              class="w-full text-xs sm:text-sm pl-10 pr-4 py-2.5 bg-white border border-[#CBD5E1] rounded-md text-[#1E293B] placeholder-slate-400 focus:ring-2 focus:ring-[#35539E]/20 focus:border-[#35539E] focus:outline-none transition"
              placeholder="Cari nama driver, koordinator, ID, atau unit armada (misal: Shuttle DEL #01)...">
          </div>

          <div id="fleet-roster-list" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            ${this.renderFleetCardsHtml()}
          </div>
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons({ root: container });
  },

  /**
   * Tab: Active Pickup (Soft Daylight + Room Chat Konfirmasi Penjemputan)
   */
  async renderTrip(container, batchId = null) {
    const url = batchId ? `/driver/trip?batch_id=${batchId}` : '/driver/trip';
    const res = await Api.get(url);
    const batch = res.data;
    const allActive = res.semua_batch_aktif || (batch ? [batch] : []);

    if (!batch && allActive.length === 0) {
      container.innerHTML = `
        <div class="bg-white rounded-2xl border border-slate-200/80 p-8 text-center max-w-lg mx-auto space-y-4 shadow-2xs">
          <div class="w-14 h-14 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
            <i data-lucide="navigation-off" class="w-7 h-7"></i>
          </div>
          <h3 class="text-base font-bold text-slate-900">Tidak Ada Trip Aktif</h3>
          <p class="text-xs text-slate-500">Silakan ambil batch penjemputan terlebih dahulu dari menu Batch Queue.</p>
          <button type="button" onclick="window.App.switchTab('batches')" class="px-5 h-10 bg-emerald-600 text-white font-bold text-xs rounded-xl hover:bg-emerald-700 shadow-xs transition">Buka Antrean Batch</button>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons({ root: container });
      return;
    }

    const requests = batch.anggota || batch.requests || [];
    const bStatus = (batch.status || '').toUpperCase();
    const isAccepted = bStatus === 'ACCEPTED';
    const isInTrip = bStatus === 'ON_TRIP' || bStatus === 'IN_TRANSIT';
    const isAtClinic = bStatus === 'AT_CLINIC';

    container.innerHTML = `
      <div class="max-w-4xl mx-auto space-y-5 animate-fade-in-up">

        ${allActive.length > 1 ? `
          <div class="bg-white border border-slate-200/80 p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-2xs">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs font-bold text-slate-600 uppercase">Trip Aktif (${allActive.length}):</span>
              ${allActive.map(b => {
                const isSelected = batch && b.id === batch.id;
                return `
                  <button type="button" onclick="window.DriverView.renderTrip(document.getElementById('app-view'), ${b.id})"
                    class="px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${isSelected ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'}">
                    <span>${b.label}</span>
                    <span class="text-[10px] opacity-90">(${b.status_label || b.status})</span>
                  </button>
                `;
              }).join('')}
            </div>
            <button type="button" onclick="window.App.switchTab('batches')" class="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold border border-emerald-200 transition flex items-center gap-1.5">
              <i data-lucide="plus" class="w-3.5 h-3.5"></i>
              <span>Ambil Batch Lain</span>
            </button>
          </div>
        ` : ''}

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span class="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">${batch.label}</span>
            <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">Active Pickup Control</h2>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" onclick="window.App.switchTab('batches')" class="px-3.5 h-10 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-emerald-200 transition">
              <i data-lucide="plus-circle" class="w-3.5 h-3.5"></i>
              <span>Batch Queue</span>
            </button>
            <button type="button" onclick="window.DriverView.renderTrip(document.getElementById('app-view'), ${batch.id})" class="px-3.5 h-10 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 border border-slate-200 transition">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <!-- Operational Action Card (Soft Emerald Daylight) -->
        <div class="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5 sm:p-6 shadow-2xs">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span class="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Langkah Operasional Driver</span>
              <h3 class="text-lg font-extrabold text-slate-900 mt-0.5">
                ${isAccepted ? 'Batch Diterima — Mulai Menjemput ke Lokasi' : isInTrip ? 'Sedang Dalam Perjalanan Menjemput Mahasiswa' : isAtClinic ? 'Tiba di Poliklinik IT Del' : (batch.status_label || batch.status)}
              </h3>
              <p class="text-xs text-slate-600 mt-1">
                ${isAccepted ? 'Tekan "Mulai Menjemput" untuk memberi sinyal OTW ke mahasiswa.' : isInTrip ? 'Konfirmasi via Room Chat, tandai "Mahasiswa Naik", lalu klik "Tiba di Klinik".' : 'Seluruh mahasiswa telah diserahkan ke perawat/dokter klinik.'}
              </p>
            </div>

            <div class="shrink-0 flex items-center gap-2">
              ${isAccepted ? `
                <button type="button" onclick="window.DriverView.startBatch(${batch.id})" class="px-5 h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition flex items-center gap-2">
                  <i data-lucide="play" class="w-4 h-4"></i>
                  <span>Mulai Menjemput</span>
                </button>
              ` : isInTrip ? `
                <button type="button" onclick="window.DriverView.arriveClinic(${batch.id})" class="px-5 h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition flex items-center gap-2">
                  <i data-lucide="check-check" class="w-4 h-4"></i>
                  <span>Tiba di Klinik</span>
                </button>
              ` : isAtClinic ? `
                <button type="button" onclick="window.App.switchTab('return')" class="px-5 h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition flex items-center gap-2">
                  <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
                  <span>Buka Return Manager</span>
                </button>
              ` : ''}
            </div>
          </div>
        </div>

        <!-- Passenger Check-in List + Room Chat -->
        <div class="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-extrabold text-slate-900">Daftar Penjemputan Mahasiswa (${requests.length} Orang)</h3>
            <span class="text-xs text-slate-500">Klik Room Chat untuk konfirmasi langsung</span>
          </div>

          <div class="space-y-3">
            ${requests.map((r, idx) => {
              const rStatus = (r.status || '').toUpperCase();
              const isPickedUp = ['PICKED_UP', 'AT_CLINIC', 'WAITING_EXAM', 'IN_EXAMINATION', 'EXAM_COMPLETED', 'SICK_CONFIRMED', 'E_SICK_LETTER_ISSUED', 'RETURN_PENDING', 'RETURNED', 'COMPLETED'].includes(rStatus);
              const sName = r.nama || r.student?.name || 'Mahasiswa';
              const sLoc = r.pickup_location || r.lokasi || '-';

              return `
                <div class="p-4 rounded-2xl border ${isPickedUp ? 'bg-emerald-50/50 border-emerald-200' : 'bg-slate-50/70 border-slate-200/80'} flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div class="space-y-1">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="w-7 h-7 rounded-lg ${isPickedUp ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-900 border border-emerald-200'} font-bold text-xs flex items-center justify-center font-mono">
                        ${idx + 1}
                      </span>
                      <strong class="text-slate-900 text-sm">${sName}</strong>
                      <span class="text-xs font-mono text-slate-500">(${r.nim || r.student?.identifier || '-'})</span>
                    </div>
                    <div class="text-xs text-slate-700 font-semibold flex items-center gap-1.5">
                      <i data-lucide="map-pin" class="w-3.5 h-3.5 text-emerald-600"></i>
                      <span>${sLoc}</span>
                    </div>
                    <div class="text-xs text-slate-500 italic">"${r.keluhan || '-'}"</div>
                  </div>

                  <div class="flex flex-wrap items-center gap-2 shrink-0">
                    <button type="button" onclick="window.PickupChat.open(${r.id}, '${sName.replace(/'/g, "\\'")} • ${sLoc.replace(/'/g, "\\'")}')" class="px-3.5 h-10 bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-2xs">
                      <i data-lucide="message-square-text" class="w-4 h-4 text-emerald-600"></i>
                      <span>Room Chat</span>
                    </button>

                    ${!isPickedUp && isInTrip ? `
                      <button type="button" onclick="window.DriverView.pickupStudent(${r.id})" class="px-4 h-10 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5">
                        <i data-lucide="check" class="w-4 h-4"></i>
                        <span>Mahasiswa Naik</span>
                      </button>
                    ` : isPickedUp ? `
                      <div class="px-4 h-10 rounded-xl bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-bold flex items-center gap-1.5">
                        <i data-lucide="check-circle" class="w-4 h-4 text-emerald-600"></i>
                        <span>Sudah di Mobil</span>
                      </div>
                    ` : `
                      <span class="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold">Siap Jemput</span>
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
   * Tab: Return Trip Manager (Soft Daylight UI)
   */
  async renderReturnTrip(container) {
    const res = await Api.get('/driver/return-trip');
    const returnData = res.data;

    if (!returnData || !returnData.batch) {
      container.innerHTML = `
        <div class="max-w-4xl mx-auto space-y-5 animate-fade-in-up">
          <div>
            <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900">Return Trip Manager</h2>
            <p class="text-xs text-slate-500">Pengantaran kembali mahasiswa yang telah selesai diperiksa dokter ke asrama</p>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-slate-500 space-y-2 shadow-2xs">
            <div class="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
              <i data-lucide="rotate-ccw" class="w-6 h-6"></i>
            </div>
            <h3 class="text-base font-bold text-slate-900">Belum Ada Return Trip Aktif</h3>
            <p class="text-xs text-slate-500 max-w-md mx-auto">
              Mahasiswa saat ini masih dalam proses pemeriksaan di klinik. Begitu selesai diperiksa, mereka akan muncul di daftar pengantaran pulang ini.
            </p>
          </div>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons({ root: container });
      return;
    }

    const batchInfo = returnData.batch;
    const students = returnData.siap_dipulangkan || [];
    const triggerAktif = returnData.trigger_aktif;
    const finishedCount = returnData.selesai_diperiksa || 0;
    const neededCount = returnData.ambang_trigger || 1;
    const batchStatus = (batchInfo.status || '').toUpperCase();
    const isAtClinic = batchStatus === 'AT_CLINIC';
    const isReturning = batchStatus === 'RETURNING';

    container.innerHTML = `
      <div class="max-w-4xl mx-auto space-y-5 animate-fade-in-up">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900">Return Trip Manager</h2>
            <p class="text-xs text-slate-500">Antar pulang mahasiswa yang telah selesai pemeriksaan ke asrama</p>
          </div>
          <button type="button" onclick="window.DriverView.render(document.getElementById('app-view'), 'return')" class="px-4 h-10 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 border border-slate-200 transition">
            <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
            <span>Refresh</span>
          </button>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
            <div>
              <span class="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">${batchInfo.label}</span>
              <h3 class="text-lg font-extrabold text-slate-900 mt-1">
                ${isAtClinic ? 'Mahasiswa Selesai Periksa — Siap Dipulangkan' : 'Perjalanan Mengantar Kembali ke Asrama'}
              </h3>
              <p class="text-xs text-slate-500 mt-0.5">
                Progres Pemeriksaan: <strong class="text-emerald-700">${finishedCount} dari ${neededCount} mahasiswa telah siap pulang</strong>
              </p>
            </div>

            <div class="flex items-center gap-2">
              ${isAtClinic ? `
                <button type="button" onclick="window.DriverView.startReturnTrip(${batchInfo.id})" ${!triggerAktif ? 'disabled' : ''} class="px-5 h-11 ${triggerAktif ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-slate-100 text-slate-400 cursor-not-allowed'} font-bold text-xs sm:text-sm rounded-xl shadow-xs transition flex items-center gap-2">
                  <i data-lucide="play" class="w-4 h-4"></i>
                  <span>${triggerAktif ? 'Mulai Antar Pulang' : 'Menunggu Pemeriksaan Selesai'}</span>
                </button>
              ` : isReturning ? `
                <button type="button" onclick="window.DriverView.completeReturnTrip(${batchInfo.id})" class="px-5 h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition flex items-center gap-2">
                  <i data-lucide="check-check" class="w-4 h-4"></i>
                  <span>Selesaikan Antar Pulang</span>
                </button>
              ` : ''}
            </div>
          </div>

          <div class="space-y-3">
            <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Daftar Mahasiswa &amp; Tujuan Asrama:</span>
            ${students.map(s => `
              <div class="p-4 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-3">
                <div>
                  <strong class="text-slate-900 text-sm">${s.nama || s.student?.name}</strong>
                  <span class="text-xs font-mono text-slate-500 ml-1">(${s.nim || s.student?.identifier})</span>
                  <div class="text-xs text-emerald-700 font-semibold mt-0.5">Tujuan: ${s.pickup_location || s.lokasi}</div>
                </div>
                ${Config.getStatusBadge(s.status)}
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons({ root: container });
  },

  /**
   * Tab: Trip Log & History (Soft Daylight UI)
   */
  async renderHistory(container) {
    const res = await Api.get('/driver/history');
    const items = res.data || [];

    container.innerHTML = `
      <div class="max-w-5xl mx-auto space-y-4 animate-fade-in-up">
        <div>
          <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900">Trip Log &amp; Riwayat Perjalanan</h2>
          <p class="text-xs text-slate-500">Seluruh riwayat perjalanan dan evakuasi mahasiswa yang telah selesai Anda tangani</p>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs divide-y divide-slate-100">
              <thead class="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th class="py-3 px-4">Batch ID</th>
                  <th class="py-3 px-4">Jumlah Pasien</th>
                  <th class="py-3 px-4">Status Akhir</th>
                  <th class="py-3 px-4">Tanggal Operasi</th>
                  <th class="py-3 px-4">Durasi Rute</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                ${items.length === 0 ? `
                  <tr><td colspan="5" class="py-10 text-center text-slate-400">Belum ada riwayat perjalanan yang tercatat</td></tr>
                ` : items.map(b => `
                  <tr class="hover:bg-slate-50/80 transition">
                    <td class="py-3.5 px-4 font-mono font-bold text-emerald-700">${b.batch || 'B00' + b.id}</td>
                    <td class="py-3.5 px-4 font-semibold text-slate-900">${b.mahasiswa || b.jumlah_anggota || 0} Mahasiswa</td>
                    <td class="py-3.5 px-4">${Config.getStatusBadge(b.status || 'COMPLETED')}</td>
                    <td class="py-3.5 px-4 text-slate-600">${b.tanggal || '-'}</td>
                    <td class="py-3.5 px-4 font-mono text-slate-600">${b.durasi_menit ? b.durasi_menit + ' Menit' : '-'}</td>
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
      Api.toast('Batch berhasil Anda terima! Siap menjemput.', 'success');
      window.App.switchTab('trip');
    } catch (e) {
      Api.toast(e.message, 'error');
    }
  },

  async startBatch(id) {
    try {
      await Api.post(`/driver/batches/${id}/start`);
      Api.toast('Status diubah ke Driver OTW. Notifikasi dispatch terkirim!', 'success');
      await this.render(document.getElementById('app-view'), 'trip');
    } catch (e) {
      Api.toast(e.message, 'error');
    }
  },

  async pickupStudent(reqId) {
    try {
      await Api.post(`/driver/requests/${reqId}/pickup`);
      Api.toast('Mahasiswa berhasil naik ke armada shuttle!', 'success');
      await this.render(document.getElementById('app-view'), this.currentTab);
    } catch (e) {
      Api.toast(e.message, 'error');
    }
  },

  async arriveClinic(id) {
    try {
      await Api.post(`/driver/batches/${id}/arrive-clinic`);
      Api.toast('Konfirmasi tiba di klinik berhasil! Pasien masuk antrean pemeriksaan.', 'success');
      window.App.switchTab('dashboard');
    } catch (e) {
      Api.toast(e.message, 'error');
    }
  },

  async startReturnTrip(id) {
    try {
      await Api.post(`/driver/batches/${id}/return/start`);
      Api.toast('Perjalanan antar pulang dimulai!', 'success');
      await this.render(document.getElementById('app-view'), 'return');
    } catch (e) {
      Api.toast(e.message, 'error');
    }
  },

  async completeReturnTrip(id) {
    try {
      await Api.post(`/driver/batches/${id}/return/complete`);
      Api.toast('Return trip selesai! Seluruh mahasiswa telah sampai di asrama.', 'success');
      window.App.switchTab('history');
    } catch (e) {
      Api.toast(e.message, 'error');
    }
  }
};

window.DriverView = DriverView;
