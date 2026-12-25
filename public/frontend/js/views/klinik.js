/**
 * DEL-MediCare - Klinik View
 * Screen 3: Clinical Command Center (KPI Strip with Trends, Audio Panggilan Pasien, Rapid Side-Drawer e-Surat with Canvas Signature)
 */

const KlinikView = {
  currentTab: 'dashboard',
  queueViewMode: 'kanban', // 'kanban' or 'table'

  playChimeAlert() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      const now = ctx.currentTime;
      // Ding tone (D5)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(587.33, now);
      gain1.gain.setValueAtTime(0.25, now);
      gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.3);

      // Dong tone (A5)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880, now + 0.18);
      gain2.gain.setValueAtTime(0.3, now + 0.18);
      gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.65);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.18);
      osc2.stop(now + 0.65);
    } catch (e) {
      console.warn('Audio synthesis note:', e);
    }
  },

  async render(container, tab = 'dashboard', isSilent = false) {
    this.currentTab = tab;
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
      } else if (tab === 'queue') {
        await this.renderQueue(container);
      } else if (tab === 'letters') {
        await this.renderLetters(container);
      } else if (tab === 'history') {
        await this.renderHistory(container);
      }
    } catch (err) {
      if (!window.Auth?.isLoggedIn() || err.message === 'Unauthorized') {
        return;
      }
      container.innerHTML = `
        <div class="bg-rose-50 border border-rose-200 rounded-3xl p-6 text-center max-w-lg mx-auto">
          <i data-lucide="alert-circle" class="w-10 h-10 text-rose-500 mx-auto mb-2"></i>
          <h3 class="text-sm font-bold text-rose-800">Gagal Memuat Data Command Center Klinik</h3>
          <p class="text-xs text-rose-600 mt-1 mb-4">${err.message}</p>
          <button onclick="window.KlinikView.render(document.getElementById('app-view'), '${tab}')" class="px-5 py-2.5 bg-rose-600 text-white rounded-xl text-xs font-semibold hover:bg-rose-700 transition">Coba Lagi</button>
        </div>
      `;
      if (window.lucide) lucide.createIcons({ root: container });
    }
  },

  getNavItems() {
    return [
      { id: 'dashboard', label: 'Dashboard', icon: 'layout-grid' },
      { id: 'queue', label: 'Antrean Pasien', icon: 'users' },
      { id: 'letters', label: 'e-Surat Sakit', icon: 'file-text' },
      { id: 'history', label: 'Stok Obat & Arsip', icon: 'archive' }
    ];
  },

  getTriageBadge(keluhan = '') {
    const text = keluhan.toLowerCase();
    if (text.includes('pingsan') || text.includes('sesak') || text.includes('kejang') || text.includes('pendarahan') || text.includes('tinggi') || text.includes('darurat')) {
      return `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800 border border-rose-300 flex items-center gap-1 shadow-2xs">
        <span class="w-1.5 h-1.5 rounded-full bg-rose-600 animate-ping"></span>
        Triage 1: Gawat Darurat
      </span>`;
    }
    if (text.includes('mual') || text.includes('muntah') || text.includes('diare') || text.includes('migrain') || text.includes('demam') || text.includes('maag')) {
      return `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1">
        <span class="w-1.5 h-1.5 rounded-full bg-amber-600"></span>
        Triage 2: Observasi
      </span>`;
    }
    return `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800 border border-teal-300 flex items-center gap-1">
      <span class="w-1.5 h-1.5 rounded-full bg-teal-600"></span>
      Triage 3: Ringan
    </span>`;
  },

  /**
   * Dashboard Klinik — Clinical Triage & Queue Split Layout
   * Top KPI strip (Menunggu, Diperiksa, e-Surat Terbit) + Left Live Patient Queue + Right Quick e-Surat Issuance
   */
  async renderDashboard(container) {
    const [res, letRes] = await Promise.all([
      Api.get('/klinik/dashboard'),
      Api.get('/klinik/letters').catch(() => ({ data: [] }))
    ]);
    const data = res.data;
    const stats = data.stats || {};
    const queue = data.antrean_pemeriksaan || [];
    const recentLetters = (letRes.data || []).slice(0, 4);
    const inExamList = queue.filter(p => (p.status || '').toUpperCase() === 'IN_EXAMINATION');
    const doctor = Auth.getUser() || {};

    container.innerHTML = `
      <div class="space-y-5 animate-fade-in-up">

        <!-- Header & Top KPI Strip (Menunggu, Diperiksa, e-Surat Terbit) -->
        <div class="bg-white rounded-lg border border-[#E2E8F0] p-5 shadow-2xs space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#EEF2FB] text-[#35539E] border border-[#DCE5F7] text-[11px] font-semibold">
                <i data-lucide="stethoscope" class="w-3.5 h-3.5"></i> Clinical Triage &amp; Poliklinik IT Del
              </span>
              <h2 class="text-xl font-bold text-[#1E293B] mt-1 tracking-tight">${doctor.name || 'dr. Maria Sihotang'}</h2>
              <p class="text-xs text-[#64748B]">Kelola triase antrean pasien, panggil masuk ruang periksa dengan chime, dan terbitkan e-Surat Sakit digital.</p>
            </div>
            <button type="button" onclick="window.App.switchTab('queue')" class="px-4 h-9 bg-[#35539E] hover:bg-[#2B468B] text-white text-xs font-semibold rounded-md transition flex items-center gap-1.5 self-start sm:self-auto">
              <i data-lucide="columns-3" class="w-3.5 h-3.5"></i>
              <span>Buka Kanban Antrean</span>
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div class="p-4 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0] flex items-center justify-between cursor-pointer hover:border-[#35539E] transition" onclick="window.App.switchTab('queue')">
              <div>
                <span class="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">Menunggu Periksa</span>
                <div class="text-2xl font-bold font-mono text-[#35539E] mt-0.5">${stats.di_klinik || 0} <span class="text-xs font-medium text-[#64748B]">Pasien</span></div>
              </div>
              <div class="w-10 h-10 rounded-lg bg-white border border-[#E2E8F0] text-[#35539E] flex items-center justify-center">
                <i data-lucide="users" class="w-5 h-5"></i>
              </div>
            </div>

            <div class="p-4 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0] flex items-center justify-between">
              <div>
                <span class="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">Sedang Diperiksa</span>
                <div class="text-2xl font-bold font-mono text-amber-600 mt-0.5">${stats.sedang_diperiksa || 0} <span class="text-xs font-medium text-[#64748B]">Pasien</span></div>
              </div>
              <div class="w-10 h-10 rounded-lg bg-white border border-[#E2E8F0] text-amber-600 flex items-center justify-center">
                <i data-lucide="activity" class="w-5 h-5"></i>
              </div>
            </div>

            <div class="p-4 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0] flex items-center justify-between cursor-pointer hover:border-[#35539E] transition" onclick="window.App.switchTab('letters')">
              <div>
                <span class="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">e-Surat Terbit Hari Ini</span>
                <div class="text-2xl font-bold font-mono text-emerald-700 mt-0.5">${stats.surat_diterbitkan_hari_ini || 0} <span class="text-xs font-medium text-[#64748B]">Surat</span></div>
              </div>
              <div class="w-10 h-10 rounded-lg bg-white border border-[#E2E8F0] text-emerald-600 flex items-center justify-center">
                <i data-lucide="file-check" class="w-5 h-5"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- CLINICAL TRIAGE & QUEUE SPLIT LAYOUT -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">

          <!-- LEFT / MAIN PANEL (8 Cols): Live Patient Queue -->
          <section class="lg:col-span-8 bg-white rounded-lg border border-[#E2E8F0] shadow-2xs overflow-hidden">
            <div class="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F4F6F9]/60">
              <div>
                <h3 class="text-sm font-bold text-[#1E293B]">Live Patient Queue &amp; Triage</h3>
                <p class="text-[11px] text-[#64748B]">Panggil pasien masuk ruang dokter atau buka panel diagnosa &amp; resep</p>
              </div>
              <span class="px-2.5 py-0.5 rounded bg-[#EEF2FB] text-[#35539E] text-xs font-semibold">${queue.length} Aktif</span>
            </div>

            <div class="p-5 space-y-3">
              ${queue.length === 0 ? `
                <div class="py-10 text-center space-y-2">
                  <div class="w-11 h-11 rounded-lg bg-[#EEF2FB] text-[#35539E] flex items-center justify-center mx-auto">
                    <i data-lucide="user-check" class="w-5 h-5"></i>
                  </div>
                  <p class="text-sm font-semibold text-[#1E293B]">Ruang Tunggu Pasien Kosong</p>
                  <p class="text-xs text-[#64748B]">Pasien baru akan otomatis tampil saat mendaftar antrean atau tiba bersama armada.</p>
                </div>
              ` : queue.map(p => {
                const isInExam = (p.status || '').toUpperCase() === 'IN_EXAMINATION';
                const pNama = p.nama || p.student?.name || 'Mahasiswa';
                const pNim = p.nim || p.student?.identifier || '-';
                const pKeluhan = p.keluhan || '-';
                const pCode = p.nomor_antrean_label || ('ANT-' + p.nomor_antrean);
                return `
                  <div class="p-4 rounded-lg border ${isInExam ? 'bg-amber-50/50 border-amber-300' : 'bg-[#F4F6F9] border-[#E2E8F0]'} flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div class="flex items-start gap-3 min-w-0">
                      <span class="px-2.5 py-2 rounded-md bg-white border border-[#E2E8F0] text-[#35539E] font-mono font-bold text-xs shrink-0">${pCode}</span>
                      <div class="space-y-1 min-w-0">
                        <div class="flex flex-wrap items-center gap-2">
                          <span class="text-sm font-bold text-[#1E293B]">${pNama}</span>
                          <span class="text-xs font-mono text-[#64748B]">(${pNim})</span>
                          ${this.getTriageBadge(pKeluhan)}
                        </div>
                        <p class="text-xs text-[#64748B]">Keluhan: <span class="text-[#1E293B] italic">"${pKeluhan}"</span> &bull; Asal: ${p.lokasi || 'Klinik'}</p>
                      </div>
                    </div>

                    <div class="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                      ${isInExam ? `
                        <button type="button" onclick="window.KlinikView.openExamModal(${p.id}, '${pNama.replace(/'/g, "\\'")}', '${pNim}', '${pKeluhan.replace(/'/g, "\\'")}')" class="px-3.5 h-9 bg-[#35539E] hover:bg-[#2B468B] text-white text-xs font-semibold rounded-md transition flex items-center gap-1.5">
                          <i data-lucide="clipboard-edit" class="w-3.5 h-3.5"></i>
                          <span>Diagnosa &amp; Resep</span>
                        </button>
                      ` : `
                        <button type="button" onclick="window.KlinikView.startExamWithChime(${p.id}, '${pNama.replace(/'/g, "\\'")}', '${pCode}')" class="px-3.5 h-9 bg-[#35539E] hover:bg-[#2B468B] text-white text-xs font-semibold rounded-md transition flex items-center gap-1.5">
                          <i data-lucide="volume-2" class="w-3.5 h-3.5"></i>
                          <span>Panggil Pasien</span>
                        </button>
                      `}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </section>

          <!-- RIGHT PANEL (4 Cols): Quick e-Surat Issuance -->
          <aside class="lg:col-span-4 bg-white rounded-lg border border-[#E2E8F0] shadow-2xs overflow-hidden">
            <div class="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F4F6F9]/60">
              <div>
                <h3 class="text-sm font-bold text-[#1E293B]">Quick e-Surat Issuance</h3>
                <p class="text-[11px] text-[#64748B]">Penerbitan cepat &amp; arsip surat terbaru</p>
              </div>
              <button type="button" onclick="window.App.switchTab('letters')" class="text-xs font-semibold text-[#35539E] hover:underline">Arsip &rarr;</button>
            </div>

            <div class="p-4 space-y-4">
              <!-- Ready to Issue -->
              <div class="space-y-2">
                <span class="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] block">Siap Terbitkan e-Surat (${inExamList.length})</span>
                ${inExamList.length === 0 ? `
                  <div class="p-3.5 rounded-md bg-[#F4F6F9] border border-[#E2E8F0] text-xs text-[#64748B]">
                    Panggil pasien dari antrean di sebelah kiri untuk mulai menerbitkan e-Surat Sakit digital.
                  </div>
                ` : inExamList.map(p => {
                  const pNama = p.nama || p.student?.name || 'Mahasiswa';
                  const pNim = p.nim || p.student?.identifier || '-';
                  const pKeluhan = p.keluhan || '-';
                  return `
                    <div class="p-3 rounded-md bg-[#EEF2FB]/70 border border-[#DCE5F7] flex items-center justify-between gap-2">
                      <div class="min-w-0">
                        <div class="text-xs font-bold text-[#1E293B] truncate">${pNama}</div>
                        <div class="text-[11px] font-mono text-[#64748B]">${pNim}</div>
                      </div>
                      <button type="button" onclick="window.KlinikView.openExamModal(${p.id}, '${pNama.replace(/'/g, "\\'")}', '${pNim}', '${pKeluhan.replace(/'/g, "\\'")}')" class="px-3 h-8 bg-[#35539E] hover:bg-[#2B468B] text-white text-[11px] font-semibold rounded-md shrink-0 transition">
                        Terbitkan
                      </button>
                    </div>
                  `;
                }).join('')}
              </div>

              <!-- Recent Issued Letters -->
              <div class="pt-3 border-t border-slate-100 space-y-2">
                <span class="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] block">e-Surat Terbaru Diterbitkan</span>
                ${recentLetters.length === 0 ? `
                  <p class="text-xs text-[#64748B] py-2">Belum ada e-Surat diterbitkan hari ini.</p>
                ` : recentLetters.map(l => `
                  <div onclick="window.MahasiswaView && window.MahasiswaView.displayLetterModal(${JSON.stringify(l).replace(/"/g, '&quot;')})" class="p-3 rounded-md border border-[#E2E8F0] hover:border-[#BDD0EF] bg-white hover:bg-[#F4F6F9] cursor-pointer transition">
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-xs font-semibold text-[#1E293B] truncate">${l.nama || l.student?.name || 'Mahasiswa'}</span>
                      <span class="text-[10px] font-mono text-[#35539E] shrink-0">${l.nomor_surat || 'e-Surat'}</span>
                    </div>
                    <div class="text-[11px] text-[#64748B] mt-0.5 truncate">${l.diagnosis || l.keterangan || 'Izin Istirahat'}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          </aside>

        </div>

      </div>
    `;

    if (window.lucide) lucide.createIcons({ root: container });
  },

  startExamWithChime(reqId, nama, antrean) {
    this.playChimeAlert();
    Api.toast(`🔔 Memanggil ${antrean}: ${nama} ke ruang pemeriksaan!`, 'info');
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

  async renderQueue(container) {
    const res = await Api.get('/klinik/queue');
    const items = res.data || [];

    const waitingList = items.filter(p => ['AT_CLINIC', 'WAITING_EXAM', 'DRIVER_ON_THE_WAY', 'PICKED_UP'].includes((p.status || '').toUpperCase()));
    const inExamList = items.filter(p => (p.status || '').toUpperCase() === 'IN_EXAMINATION');
    const completedList = items.filter(p => ['EXAM_COMPLETED', 'SICK_CONFIRMED', 'E_SICK_LETTER_ISSUED', 'RETURN_PENDING', 'RETURNED', 'COMPLETED'].includes((p.status || '').toUpperCase()));

    container.innerHTML = `
      <div class="max-w-6xl mx-auto space-y-6 animate-fade-in-up">
        
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-2xl font-black text-slate-900">Queue Management & Triage</h2>
            <p class="text-xs text-slate-500">Alur pasien real-time dengan sinyal panggilan dan visualisasi kanban klinis</p>
          </div>
          
          <div class="flex items-center gap-2">
            <button onclick="window.KlinikView.render(document.getElementById('app-view'), 'queue')" class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
              <span>Refresh Queue</span>
            </button>
          </div>
        </div>

        <!-- KANBAN BOARD -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          
          <!-- Column 1: Menunggu Panggilan -->
          <div class="bg-slate-100/80 rounded-3xl p-4 border border-slate-200 space-y-3">
            <div class="flex items-center justify-between px-2">
              <div class="flex items-center gap-2">
                <span class="w-3 h-3 rounded-full bg-blue-500"></span>
                <h4 class="text-xs font-black text-slate-800 uppercase tracking-wider">Menunggu Panggilan</h4>
              </div>
              <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white text-slate-700 shadow-2xs">${waitingList.length}</span>
            </div>

            <div class="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              ${waitingList.length === 0 ? `
                <div class="p-6 text-center text-slate-400 text-xs bg-white rounded-2xl border border-dashed border-slate-200">
                  Tidak ada pasien menunggu
                </div>
              ` : waitingList.map(p => this.renderKanbanCard(p, 'waiting')).join('')}
            </div>
          </div>

          <!-- Column 2: Sedang Diperiksa -->
          <div class="bg-amber-50/70 rounded-3xl p-4 border border-amber-200 space-y-3">
            <div class="flex items-center justify-between px-2">
              <div class="flex items-center gap-2">
                <span class="w-3 h-3 rounded-full bg-amber-500 animate-pulse"></span>
                <h4 class="text-xs font-black text-amber-900 uppercase tracking-wider">Sedang Diperiksa</h4>
              </div>
              <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white text-amber-800 shadow-2xs">${inExamList.length}</span>
            </div>

            <div class="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              ${inExamList.length === 0 ? `
                <div class="p-6 text-center text-slate-400 text-xs bg-white rounded-2xl border border-dashed border-amber-200">
                  Ruang dokter siap
                </div>
              ` : inExamList.map(p => this.renderKanbanCard(p, 'exam')).join('')}
            </div>
          </div>

          <!-- Column 3: Selesai / e-Surat Terbit -->
          <div class="bg-teal-50/70 rounded-3xl p-4 border border-teal-200 space-y-3">
            <div class="flex items-center justify-between px-2">
              <div class="flex items-center gap-2">
                <span class="w-3 h-3 rounded-full bg-teal-500"></span>
                <h4 class="text-xs font-black text-teal-900 uppercase tracking-wider">Selesai / Terbit Surat</h4>
              </div>
              <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white text-teal-800 shadow-2xs">${completedList.length}</span>
            </div>

            <div class="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              ${completedList.length === 0 ? `
                <div class="p-6 text-center text-slate-400 text-xs bg-white rounded-2xl border border-dashed border-teal-200">
                  Belum ada pasien selesai
                </div>
              ` : completedList.map(p => this.renderKanbanCard(p, 'done')).join('')}
            </div>
          </div>

        </div>

      </div>
    `;

    if (window.lucide) lucide.createIcons({ root: container });
  },

  renderKanbanCard(p, columnType) {
    const pNama = p.nama || p.student?.name || 'Mahasiswa';
    const pNim = p.nim || p.student?.identifier || '-';
    const pKeluhan = p.keluhan || '-';

    return `
      <div class="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-xs transition space-y-3">
        <div class="flex items-start justify-between">
          <span class="px-2 py-0.5 rounded-md font-mono font-black text-xs bg-teal-50 text-teal-700 border border-teal-200">
            ${p.nomor_antrean_label || 'ANT-' + p.nomor_antrean}
          </span>
          ${this.getTriageBadge(pKeluhan)}
        </div>

        <div>
          <h5 class="font-extrabold text-slate-900 text-xs">${pNama}</h5>
          <span class="text-[10px] text-slate-500 font-mono">${pNim} &bull; Asrama ${p.lokasi}</span>
          <p class="text-[11px] text-slate-700 italic mt-1 bg-slate-50 p-2 rounded-xl">"${pKeluhan}"</p>
        </div>

        <div class="pt-1 border-t border-slate-100 flex items-center justify-between">
          <span class="text-[10px] text-slate-400 font-medium">${p.waktu || 'Hari Ini'}</span>
          
          ${columnType === 'waiting' ? `
            <button onclick="window.KlinikView.startExamWithChime(${p.id}, '${pNama.replace(/'/g, "\\'")}', '${p.nomor_antrean_label || 'ANT-' + p.nomor_antrean}')" class="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-bold rounded-xl shadow-xs transition flex items-center gap-1 active:scale-95">
              <i data-lucide="volume-2" class="w-3 h-3"></i>
              <span>Panggil</span>
            </button>
          ` : columnType === 'exam' ? `
            <button onclick="window.KlinikView.openExamModal(${p.id}, '${pNama.replace(/'/g, "\\'")}', '${pNim}', '${pKeluhan.replace(/'/g, "\\'")}')" class="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-[11px] font-black rounded-xl shadow-xs transition flex items-center gap-1">
              <i data-lucide="check" class="w-3 h-3"></i>
              <span>Input e-Surat</span>
            </button>
          ` : `
            <span class="text-[10px] font-bold text-teal-700 flex items-center gap-1">
              <i data-lucide="check-circle" class="w-3.5 h-3.5"></i> Selesai
            </span>
          `}
        </div>
      </div>
    `;
  },

  /**
   * Screen 3: RAPID e-SURAT PUBLISHER (Dynamic Side-Drawer / Modal with Template Tags & Signature Canvas)
   */
  openExamModal(reqId, nama, nim, keluhan) {
    const modalBox = document.getElementById('modal-box');
    const backdrop = document.getElementById('modal-backdrop');

    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

    modalBox.innerHTML = `
      <div class="p-5 sm:p-6 border-b border-emerald-200/80 flex items-center justify-between bg-emerald-50/80 text-slate-900">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-2xs">
            <i data-lucide="clipboard-pen" class="w-5 h-5"></i>
          </div>
          <div>
            <h3 class="text-base font-extrabold text-slate-900">Rapid e-Surat Publisher (EHR)</h3>
            <p class="text-xs text-slate-600">Pasien: <strong class="text-slate-900">${nama} (${nim})</strong></p>
          </div>
        </div>
        <button type="button" onclick="window.App.closeModal()" class="p-1.5 rounded-xl text-slate-500 hover:bg-white hover:text-slate-900 transition">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <form onsubmit="window.KlinikView.submitExam(event, ${reqId})" class="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
        
        <!-- Quick Complaint Summary -->
        <div class="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-xs">
          <span class="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Keluhan Fisik Pasien:</span>
          <p class="text-slate-800 italic font-semibold mt-0.5">"${keluhan}"</p>
        </div>

        <!-- 1. Multi-Select Diagnosis Template Pills -->
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5">
            Pilih Template Diagnosis Cepat:
          </label>
          <div class="flex flex-wrap gap-1.5 mb-2">
            <button type="button" onclick="window.KlinikView.setDiagnosisTemplate('J06.9 — Infeksi Saluran Pernapasan Akut (ISPA)')" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-700 border border-slate-200 transition">
              + ISPA
            </button>
            <button type="button" onclick="window.KlinikView.setDiagnosisTemplate('K30 — Dispepsia / Gastritis Akut (Maag)')" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-700 border border-slate-200 transition">
              + Gastritis/Maag
            </button>
            <button type="button" onclick="window.KlinikView.setDiagnosisTemplate('R50.9 — Febris Akut / Demam Tinggi')" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-700 border border-slate-200 transition">
              + Demam Febris
            </button>
            <button type="button" onclick="window.KlinikView.setDiagnosisTemplate('G44.2 — Tension Headache / Cephalea (Pusing Migrain)')" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-700 border border-slate-200 transition">
              + Migrain / Cephalea
            </button>
            <button type="button" onclick="window.KlinikView.setDiagnosisTemplate('R53 — Malaise & Fatigue / Kelelahan Fisik Ekstrem')" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-700 border border-slate-200 transition">
              + Kelelahan Fisik
            </button>
          </div>

          <input type="text" id="exam-diagnosis" required class="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none" placeholder="Tuliskan diagnosis medis lengkap...">
        </div>

        <!-- Catatan Medis & Terapi Obat -->
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">Catatan Terapi & Obat (Internal Klinik):</label>
          <textarea id="exam-notes" rows="2" class="w-full text-xs p-3 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none" placeholder="misal: Paracetamol 500mg 3x1, Antasida 3x1 ac, istirahat tirah baring di kamar..."></textarea>
        </div>

        <!-- 2. Auto-Filled Rest Days (1-3 Days Quick Chips) -->
        <div class="p-4 bg-teal-50/70 border border-teal-200 rounded-2xl space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <span class="text-xs font-black text-teal-950 block">Rekomendasi Istirahat & Penerbitan e-Surat:</span>
              <span class="text-[11px] text-teal-700">Tersinkronisasi langsung ke Presensi Dosen & Izin Asrama</span>
            </div>
            <div class="flex items-center gap-3">
              <label class="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 cursor-pointer">
                <input type="radio" name="is_sick" value="1" checked onchange="window.KlinikView.toggleSickDates(true)"> Ya (Terbitkan)
              </label>
              <label class="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 cursor-pointer">
                <input type="radio" name="is_sick" value="0" onchange="window.KlinikView.toggleSickDates(false)"> Tidak Sakit
              </label>
            </div>
          </div>

          <div id="sick-dates-container" class="space-y-3 pt-2 border-t border-teal-200/60">
            <div>
              <span class="block text-[11px] font-bold text-teal-900 mb-1.5">Pilih Durasi Istirahat Cepat:</span>
              <div class="flex items-center gap-2">
                <button type="button" onclick="window.KlinikView.setDurationDays(1)" class="duration-chip px-3 py-1.5 bg-white hover:bg-teal-600 hover:text-white border border-teal-300 rounded-xl text-xs font-bold text-teal-800 transition">
                  1 Hari
                </button>
                <button type="button" onclick="window.KlinikView.setDurationDays(2)" class="duration-chip px-3 py-1.5 bg-white hover:bg-teal-600 hover:text-white border border-teal-300 rounded-xl text-xs font-bold text-teal-800 transition">
                  2 Hari
                </button>
                <button type="button" onclick="window.KlinikView.setDurationDays(3)" class="duration-chip px-3 py-1.5 bg-white hover:bg-teal-600 hover:text-white border border-teal-300 rounded-xl text-xs font-bold text-teal-800 transition">
                  3 Hari
                </button>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] font-semibold text-teal-900 mb-1">Mulai Izin:</label>
                <input type="date" id="exam-start" value="${today}" class="w-full text-xs p-2 bg-white border border-teal-300 rounded-lg">
              </div>
              <div>
                <label class="block text-[11px] font-semibold text-teal-900 mb-1">Selesai Izin:</label>
                <input type="date" id="exam-end" value="${tomorrow}" class="w-full text-xs p-2 bg-white border border-teal-300 rounded-lg">
              </div>
            </div>

            <!-- 3. Digital Signature Canvas / Stamp Badge Preview -->
            <div class="p-3 bg-white rounded-xl border border-teal-200/80 flex items-center justify-between text-xs">
              <div class="flex items-center gap-2">
                <div class="doctor-stamp">
                  DIGITAL SIGNED &bull; IT DEL
                </div>
                <div class="text-[11px] text-slate-600">
                  Tanda Tangan Digital: <strong class="text-slate-900">${Auth.getUser()?.name || 'dr. Maria Sihotang'}</strong>
                </div>
              </div>
              <span class="text-[10px] text-teal-700 font-bold">Audit Terverifikasi</span>
            </div>
          </div>
        </div>

        <!-- 4. One-Click Instant Issuance CTA -->
        <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
          <button type="button" onclick="window.App.closeModal()" class="px-4 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl">Batal</button>
          <button type="submit" id="submit-exam-btn" class="px-6 py-2.5 text-xs font-black bg-teal-600 hover:bg-teal-700 text-white rounded-xl shadow-md transition flex items-center gap-2">
            <span>Terbitkan e-Surat Sakit Sekarang</span>
            <i data-lucide="check-circle" class="w-4 h-4"></i>
          </button>
        </div>
      </form>
    `;

    backdrop.classList.remove('hidden');
    if (window.lucide) lucide.createIcons({ root: modalBox });
  },

  setDiagnosisTemplate(val) {
    const input = document.getElementById('exam-diagnosis');
    if (input) {
      input.value = val;
      input.focus();
    }
  },

  setDurationDays(days) {
    const startInput = document.getElementById('exam-start');
    const endInput = document.getElementById('exam-end');
    if (!startInput || !endInput) return;

    const startDate = new Date(startInput.value || Date.now());
    const endDate = new Date(startDate.getTime() + (days - 1) * 86400000);
    endInput.value = endDate.toISOString().split('T')[0];
    Api.toast(`Durasi diatur: ${days} hari istirahat`, 'info');
  },

  toggleSickDates(isSick) {
    const box = document.getElementById('sick-dates-container');
    if (box) {
      if (isSick) {
        box.classList.remove('hidden');
      } else {
        box.classList.add('hidden');
      }
    }
  },

  async submitExam(e, reqId) {
    e.preventDefault();
    const diagnosis = document.getElementById('exam-diagnosis').value;
    const catatan = document.getElementById('exam-notes').value;
    const isSick = document.querySelector('input[name="is_sick"]:checked')?.value === '1';
    const mulai = document.getElementById('exam-start')?.value;
    const selesai = document.getElementById('exam-end')?.value;
    const btn = document.getElementById('submit-exam-btn');

    btn.disabled = true;
    btn.innerHTML = `<div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div><span>Menerbitkan e-Surat...</span>`;

    try {
      const payload = {
        diagnosis,
        catatan,
        catatan_medis: catatan,
        is_sick: isSick,
        mulai_izin: isSick ? mulai : null,
        selesai_izin: isSick ? selesai : null
      };
      await Api.post(`/klinik/requests/${reqId}/complete-exam`, payload);
      Api.toast('Pemeriksaan berhasil diselesaikan & e-Surat resmi diterbitkan!', 'success');
      window.App.closeModal();
      window.App.switchTab('queue');
    } catch (err) {
      Api.toast(err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = `<span>Terbitkan e-Surat Sakit Sekarang</span>`;
      if (window.lucide) lucide.createIcons({ root: btn });
    }
  },

  /**
   * Screen 3: MEDICAL HISTORY VAULT (Fast Search Patient Log Table with Instant PDF Export & Verification Badges)
   */
  async renderHistory(container) {
    const res = await Api.get('/klinik/history');
    const items = res.data || [];

    container.innerHTML = `
      <div class="max-w-6xl mx-auto space-y-5 animate-fade-in-up">
        
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-2xl font-black text-slate-900">Medical History Vault</h2>
            <p class="text-xs text-slate-500">Log rekam medis terverifikasi dengan fitur filter cepat dan ekspor dokumen</p>
          </div>
          
          <div class="flex items-center gap-2">
            <div class="relative w-full sm:w-72">
              <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <i data-lucide="search" class="w-4 h-4"></i>
              </span>
              <input type="text" id="search-history-input" oninput="window.KlinikView.filterHistory(this.value)" class="w-full text-xs pl-9 pr-3 py-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none" placeholder="Cari Pasien, NIM, Diagnosis...">
            </div>
            <button onclick="window.print()" class="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition">
              <i data-lucide="printer" class="w-4 h-4"></i>
              <span>Cetak Vault</span>
            </button>
          </div>
        </div>

        <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <table class="w-full text-left text-xs divide-y divide-slate-100" id="history-table">
            <thead class="bg-slate-50 text-slate-500 font-semibold uppercase text-[10px]">
              <tr>
                <th class="py-3 px-4">Waktu & Tanggal</th>
                <th class="py-3 px-4">Mahasiswa / NIM</th>
                <th class="py-3 px-4">Diagnosis Medis</th>
                <th class="py-3 px-4">Status & Hasil</th>
                <th class="py-3 px-4 text-right">e-Surat & Audit</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700" id="history-table-body">
              ${items.length === 0 ? `
                <tr><td colspan="5" class="py-10 text-center text-slate-400">Belum ada riwayat medis tercatat</td></tr>
              ` : items.map(m => `
                <tr class="hover:bg-slate-50 transition history-row" data-search="${(m.mahasiswa + ' ' + m.nim + ' ' + (m.diagnosis || '')).toLowerCase()}">
                  <td class="py-3 px-4 text-slate-500">
                    <div>${m.tanggal || '-'}</div>
                    <div class="text-[10px] text-slate-400">${m.waktu || ''} WIB</div>
                  </td>
                  <td class="py-3 px-4">
                    <div class="font-extrabold text-slate-900">${m.mahasiswa || '-'}</div>
                    <div class="text-[10px] font-mono text-slate-500">${m.nim || '-'}</div>
                  </td>
                  <td class="py-3 px-4 font-semibold text-slate-800 italic">
                    "${m.diagnosis || 'Pemeriksaan Rutin'}"
                  </td>
                  <td class="py-3 px-4">
                    ${Config.getStatusBadge(m.status)}
                  </td>
                  <td class="py-3 px-4 text-right font-mono font-bold text-teal-700">
                    ${m.surat ? `
                      <span class="px-2 py-0.5 rounded bg-teal-50 border border-teal-200 text-xs">${m.surat}</span>
                    ` : '<span class="text-slate-400 font-normal">-</span>'}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

      </div>
    `;

    if (window.lucide) lucide.createIcons({ root: container });
  },

  filterHistory(query) {
    const q = (query || '').toLowerCase().trim();
    const rows = document.querySelectorAll('.history-row');
    rows.forEach(row => {
      const searchData = row.getAttribute('data-search') || '';
      if (!q || searchData.includes(q)) {
        row.style.display = '';
      } else {
        row.style.display = 'none';
      }
    });
  },

  async renderLetters(container) {
    const res = await Api.get('/klinik/letters');
    const letters = res.data || [];

    container.innerHTML = `
      <div class="max-w-5xl mx-auto space-y-4 animate-fade-in-up">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-xl font-bold text-slate-900">Arsip e-Surat Sakit yang Diterbitkan</h2>
            <p class="text-xs text-slate-500">Daftar surat izin sakit resmi yang diterbitkan oleh dokter Klinik IT Del</p>
          </div>
        </div>

        <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <table class="w-full text-left text-xs divide-y divide-slate-100">
            <thead class="bg-slate-50 text-slate-500 font-semibold uppercase text-[10px]">
              <tr>
                <th class="py-3 px-4">No. Surat</th>
                <th class="py-3 px-4">Mahasiswa</th>
                <th class="py-3 px-4">Diagnosis</th>
                <th class="py-3 px-4">Lama Izin</th>
                <th class="py-3 px-4">Periode</th>
                <th class="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700">
              ${letters.length === 0 ? `
                <tr><td colspan="6" class="py-8 text-center text-slate-400">Belum ada surat diterbitkan</td></tr>
              ` : letters.map(l => `
                <tr class="hover:bg-slate-50 transition">
                  <td class="py-3 px-4 font-mono font-bold text-teal-700">${l.nomor}</td>
                  <td class="py-3 px-4 font-bold text-slate-800">${l.nama || l.student?.name} <span class="text-slate-400 font-mono font-normal">(${l.nim || l.student?.identifier})</span></td>
                  <td class="py-3 px-4 italic text-slate-600">${l.keterangan || l.diagnosis || '-'}</td>
                  <td class="py-3 px-4 font-bold text-slate-800">${l.lama_hari || 1} Hari</td>
                  <td class="py-3 px-4 text-slate-500">${l.mulai_izin} s.d ${l.selesai_izin}</td>
                  <td class="py-3 px-4 text-right">
                    <button onclick="window.MahasiswaView.displayLetterModal(${JSON.stringify(l).replace(/"/g, '&quot;')})" class="px-3 py-1.5 bg-slate-100 hover:bg-teal-600 hover:text-white rounded-xl text-slate-700 text-xs font-semibold transition">
                      Buka Dokumen
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    if (window.lucide) lucide.createIcons({ root: container });
  }
};

window.KlinikView = KlinikView;
