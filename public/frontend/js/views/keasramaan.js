/**
 * DEL-MediCare - Keasramaan View
 * Screen 4: Warden Overview Hub (Dormitory Health Matrix with Heatmap, Profile Cards, Instant Verification & Real-Time Log Sidebar)
 */

const KeasramaanView = {
  currentTab: 'dashboard',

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
      } else if (tab === 'students') {
        await this.renderSickStudents(container);
      } else if (tab === 'verifications') {
        await this.renderVerifications(container);
      }
    } catch (err) {
      if (!window.Auth?.isLoggedIn() || err.message === 'Unauthorized') {
        return;
      }
      container.innerHTML = `
        <div class="bg-rose-50 border border-rose-200 rounded-3xl p-6 text-center max-w-lg mx-auto">
          <i data-lucide="alert-circle" class="w-10 h-10 text-rose-500 mx-auto mb-2"></i>
          <h3 class="text-sm font-bold text-rose-800">Gagal Memuat Data Warden Hub</h3>
          <p class="text-xs text-rose-600 mt-1 mb-4">${err.message}</p>
          <button onclick="window.KeasramaanView.render(document.getElementById('app-view'), '${tab}')" class="px-5 py-2.5 bg-rose-600 text-white rounded-xl text-xs font-semibold hover:bg-rose-700 transition">Coba Lagi</button>
        </div>
      `;
      if (window.lucide) lucide.createIcons({ root: container });
    }
  },

  getNavItems() {
    return [
      { id: 'dashboard', label: 'Dashboard', icon: 'layout-grid' },
      { id: 'students', label: 'Monitoring Asrama', icon: 'bed-double' },
      { id: 'verifications', label: 'Validasi Izin', icon: 'check-square' }
    ];
  },

  /**
   * Dashboard Keasramaan — Dormitory Health Matrix Layout
   * 6-Dormitory Incidence Heatmap + Pending Dormitory Sick-Leave Validation List (1-click verify)
   */
  async renderDashboard(container) {
    const [res, vRes] = await Promise.all([
      Api.get('/keasramaan/dashboard'),
      Api.get('/keasramaan/verifications').catch(() => ({ data: [] }))
    ]);
    const data = res.data;
    const stats = data.stats || {};
    const activeStudents = data.mahasiswa_dalam_izin || [];
    const pendingValidations = (vRes.data || []).filter(l => !l.terverifikasi);
    const user = Auth.getUser() || {};

    // Grouping mahasiswa sakit pada 6 Gedung Asrama IT Del
    const dormHeatmap = {
      'Asrama Putra Blok A': { cases: 0, level: 'Normal' },
      'Asrama Putra Blok B': { cases: 0, level: 'Normal' },
      'Asrama Putri Silo': { cases: 0, level: 'Normal' },
      'Asrama Putri Kapernaum': { cases: 0, level: 'Normal' },
      'Asrama Putri Ruth': { cases: 0, level: 'Normal' },
      'Asrama Anthiokia': { cases: 0, level: 'Normal' }
    };

    activeStudents.forEach(s => {
      const dorm = s.asrama || s.student?.asrama || 'Asrama Putra Blok A';
      if (!dormHeatmap[dorm]) {
        dormHeatmap[dorm] = { cases: 0, level: 'Normal' };
      }
      dormHeatmap[dorm].cases += 1;
      if (dormHeatmap[dorm].cases >= 3) {
        dormHeatmap[dorm].level = 'Waspada Tinggi';
      } else if (dormHeatmap[dorm].cases >= 1) {
        dormHeatmap[dorm].level = 'Perhatian Medis';
      }
    });

    container.innerHTML = `
      <div class="space-y-5 animate-fade-in-up">

        <!-- Header & 3 Concise Dormitory KPIs -->
        <div class="bg-white rounded-lg border border-[#E2E8F0] p-5 shadow-2xs space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#EEF2FB] text-[#35539E] border border-[#DCE5F7] text-[11px] font-semibold">
                <i data-lucide="building-2" class="w-3.5 h-3.5"></i> Dormitory Health Matrix &bull; Keasramaan IT Del
              </span>
              <h2 class="text-xl font-bold text-[#1E293B] mt-1 tracking-tight">
                ${user.name || 'Keasramaan IT Del'}
              </h2>
              <p class="text-xs text-[#64748B]">Pantau sebaran kesehatan 6 gedung asrama dan validasi izin sakit mahasiswa secara langsung.</p>
            </div>
            <div class="grid grid-cols-3 gap-2.5 shrink-0">
              <div class="px-3.5 py-2 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0] cursor-pointer hover:border-[#35539E]" onclick="window.App.switchTab('students')">
                <div class="text-[10px] font-semibold uppercase text-[#64748B]">Sakit Aktif</div>
                <div class="text-base font-bold font-mono text-[#35539E]">${stats.mahasiswa_sakit || 0} Mhs</div>
              </div>
              <div class="px-3.5 py-2 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0]">
                <div class="text-[10px] font-semibold uppercase text-[#64748B]">e-Surat Hari Ini</div>
                <div class="text-base font-bold font-mono text-[#1E293B]">${stats.surat_masuk_hari_ini || 0}</div>
              </div>
              <div class="px-3.5 py-2 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0] cursor-pointer hover:border-amber-400" onclick="window.App.switchTab('verifications')">
                <div class="text-[10px] font-semibold uppercase text-[#64748B]">Pending Izin</div>
                <div class="text-base font-bold font-mono text-amber-600">${pendingValidations.length}</div>
              </div>
            </div>
          </div>

          <!-- 6-DORMITORY INCIDENCE HEATMAP -->
          <div class="pt-2 border-t border-slate-100">
            <div class="flex items-center justify-between mb-2.5">
              <span class="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">6-Dormitory Incidence Heatmap</span>
              <button type="button" onclick="window.App.switchTab('students')" class="text-xs font-semibold text-[#35539E] hover:underline">Detail Monitoring &rarr;</button>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              ${Object.keys(dormHeatmap).map(dormKey => {
                const d = dormHeatmap[dormKey];
                const cardTone = d.cases >= 3
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : d.cases >= 1
                    ? 'bg-amber-50 border-amber-200 text-amber-800'
                    : 'bg-[#F4F6F9] border-[#E2E8F0] text-[#1E293B]';
                return `
                  <div class="p-3.5 rounded-lg border ${cardTone} text-center">
                    <span class="text-[11px] font-semibold block truncate" title="${dormKey}">${dormKey.replace('Asrama ', '')}</span>
                    <strong class="text-xl font-bold block font-mono mt-1">${d.cases}</strong>
                    <span class="text-[10px] font-medium opacity-80">${d.level}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <!-- PENDING DORMITORY SICK-LEAVE VALIDATION LIST (1-Click Approve/Verify) -->
        <section class="bg-white rounded-lg border border-[#E2E8F0] shadow-2xs overflow-hidden">
          <div class="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F4F6F9]/60">
            <div>
              <h3 class="text-sm font-bold text-[#1E293B]">Validasi Izin Sakit Asrama Menunggu Persetujuan</h3>
              <p class="text-[11px] text-[#64748B]">Konfirmasi 1-klik izin istirahat kamar dari e-Surat resmi Klinik Pratama IT Del</p>
            </div>
            <button type="button" onclick="window.App.switchTab('verifications')" class="text-xs font-semibold text-[#35539E] hover:underline">Semua Validasi &rarr;</button>
          </div>

          <div class="p-5 space-y-3">
            ${pendingValidations.length === 0 ? `
              <div class="py-8 text-center space-y-1.5">
                <div class="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <i data-lucide="check-check" class="w-5 h-5"></i>
                </div>
                <p class="text-sm font-semibold text-[#1E293B]">Semua Izin Sakit Asrama Sudah Terverifikasi</p>
                <p class="text-xs text-[#64748B]">Tidak ada pengajuan izin istirahat baru yang menunggu persetujuan pembina.</p>
              </div>
            ` : pendingValidations.map(l => `
              <div class="p-4 rounded-lg border border-[#E2E8F0] bg-[#F4F6F9]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="space-y-0.5 min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-sm font-bold text-[#1E293B]">${l.nama || l.student?.name || 'Mahasiswa'}</span>
                    <span class="text-xs font-mono text-[#64748B]">(${l.nim || l.student?.identifier || '-'})</span>
                    <span class="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold">Menunggu Validasi</span>
                  </div>
                  <p class="text-xs text-[#64748B]">
                    Asrama: <strong class="text-[#1E293B]">${l.asrama || l.student?.asrama || 'Asrama Kampus'}</strong> &bull;
                    Izin: <span class="font-mono text-[#35539E]">${l.mulai_izin || '-'} s.d ${l.selesai_izin || '-'}</span>
                  </p>
                  <p class="text-xs text-[#64748B] italic">"${l.keterangan || l.diagnosis || 'Izin Istirahat Medis'}"</p>
                </div>

                <div class="flex items-center gap-2 shrink-0">
                  <button type="button" onclick="window.MahasiswaView && window.MahasiswaView.displayLetterModal(${JSON.stringify(l).replace(/"/g, '&quot;')})" class="px-3 h-9 bg-white hover:bg-[#EEF2FB] text-[#35539E] border border-[#CBD5E1] text-xs font-semibold rounded-md transition">
                    Lihat e-Surat
                  </button>
                  <button type="button" onclick="window.KeasramaanView.verifyLetter(${l.id})" class="px-4 h-9 bg-[#35539E] hover:bg-[#2B468B] text-white text-xs font-semibold rounded-md transition flex items-center gap-1.5">
                    <i data-lucide="check" class="w-3.5 h-3.5"></i>
                    <span>Setujui Izin</span>
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        </section>

      </div>
    `;

    if (window.lucide) lucide.createIcons({ root: container });
  },

  /**
   * Screen 4: 3. INSTANT VERIFICATION TABLE (One-Click Approve/Flag Switches with Digital Timestamps)
   */
  async renderVerifications(container) {
    const res = await Api.get('/keasramaan/verifications');
    const items = res.data || [];

    container.innerHTML = `
      <div class="max-w-5xl mx-auto space-y-5 animate-fade-in-up">
        
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-2xl font-black text-slate-900">Instant Verification Workflow</h2>
            <p class="text-xs text-slate-500">Konfirmasi status izin sakit mahasiswa dengan sakelar satu-klik dan stempel jejak audit digital</p>
          </div>
          <button onclick="window.KeasramaanView.render(document.getElementById('app-view'), 'verifications')" class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition">
            <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
            <span>Segarkan</span>
          </button>
        </div>

        <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <table class="w-full text-left text-xs divide-y divide-slate-100">
            <thead class="bg-slate-50 text-slate-500 font-semibold uppercase text-[10px]">
              <tr>
                <th class="py-3 px-4">No. Dokumen</th>
                <th class="py-3 px-4">Mahasiswa / NIM</th>
                <th class="py-3 px-4">Gedung Asrama</th>
                <th class="py-3 px-4">Periode Izin</th>
                <th class="py-3 px-4">Status & Audit Stamp</th>
                <th class="py-3 px-4 text-right">Verifikasi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700">
              ${items.length === 0 ? `
                <tr><td colspan="6" class="py-10 text-center text-slate-400">Seluruh izin sakit telah diverifikasi</td></tr>
              ` : items.map(l => {
                const isVerified = l.terverifikasi || l.verified_at;

                return `
                  <tr class="hover:bg-slate-50 transition">
                    <td class="py-3.5 px-4 font-mono font-bold text-purple-700">
                      <span class="px-2 py-0.5 rounded bg-purple-50 border border-purple-200 text-xs">${l.nomor}</span>
                    </td>
                    <td class="py-3.5 px-4">
                      <div class="font-extrabold text-slate-900">${l.nama || l.student?.name}</div>
                      <div class="text-[10px] font-mono text-slate-500">${l.nim || l.student?.identifier}</div>
                    </td>
                    <td class="py-3.5 px-4 font-semibold text-slate-800">${l.asrama || l.student?.asrama || '-'}</td>
                    <td class="py-3.5 px-4 text-purple-700 font-bold">${l.mulai_izin} s.d ${l.selesai_izin}</td>
                    <td class="py-3.5 px-4">
                      ${isVerified ? `
                        <div class="flex flex-col">
                          <span class="inline-flex items-center gap-1 text-emerald-700 font-extrabold text-xs">
                            <i data-lucide="check-circle" class="w-3.5 h-3.5 text-emerald-600"></i> Disetujui Pembina
                          </span>
                          <span class="text-[10px] text-slate-400 font-mono mt-0.5">${l.verified_at || 'Tervalidasi'}</span>
                        </div>
                      ` : `
                        <span class="inline-flex items-center gap-1 text-amber-600 font-bold text-xs">
                          <span class="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                          Menunggu Konfirmasi
                        </span>
                      `}
                    </td>
                    <td class="py-3.5 px-4 text-right">
                      ${isVerified ? `
                        <span class="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-400 font-semibold text-xs">Selesai</span>
                      ` : `
                        <button onclick="window.KeasramaanView.verifyLetter(${l.id})" class="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-extrabold rounded-xl text-xs shadow-md transition flex items-center gap-1.5 ml-auto">
                          <i data-lucide="check" class="w-3.5 h-3.5"></i>
                          <span>Setujui Izin</span>
                        </button>
                      `}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>

      </div>
    `;

    if (window.lucide) lucide.createIcons({ root: container });
  },

  async renderSickStudents(container) {
    const res = await Api.get('/keasramaan/sick-students?aktif=1');
    const items = res.data || [];

    container.innerHTML = `
      <div class="max-w-5xl mx-auto space-y-4 animate-fade-in-up">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-xl font-bold text-slate-900">Daftar Mahasiswa Sakit di Asrama</h2>
            <p class="text-xs text-slate-500">Daftar seluruh mahasiswa yang sedang dalam masa izin istirahat sakit aktif</p>
          </div>
        </div>

        <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <table class="w-full text-left text-xs divide-y divide-slate-100">
            <thead class="bg-slate-50 text-slate-500 font-semibold uppercase text-[10px]">
              <tr>
                <th class="py-3 px-4">Mahasiswa / NIM</th>
                <th class="py-3 px-4">Lokasi Asrama</th>
                <th class="py-3 px-4">Diagnosis Medis</th>
                <th class="py-3 px-4">Periode Izin</th>
                <th class="py-3 px-4">Dokter</th>
                <th class="py-3 px-4 text-right">e-Surat</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700">
              ${items.length === 0 ? `
                <tr><td colspan="6" class="py-8 text-center text-slate-400">Tidak ada mahasiswa sakit aktif</td></tr>
              ` : items.map(s => `
                <tr class="hover:bg-slate-50 transition">
                  <td class="py-3 px-4">
                    <div class="font-extrabold text-slate-900">${s.nama || s.student?.name}</div>
                    <div class="text-[10px] font-mono text-slate-500">${s.nim || s.student?.identifier}</div>
                  </td>
                  <td class="py-3 px-4 text-slate-700 font-bold">${s.asrama || s.student?.asrama || '-'}</td>
                  <td class="py-3 px-4 italic text-slate-700">"${s.keterangan || s.diagnosis || '-'}"</td>
                  <td class="py-3 px-4 text-purple-700 font-bold">${s.mulai_izin} s.d ${s.selesai_izin}</td>
                  <td class="py-3 px-4 text-slate-500">${s.dokter || 'dr. Maria Sihotang'}</td>
                  <td class="py-3 px-4 text-right">
                    <button onclick="window.MahasiswaView.displayLetterModal(${JSON.stringify(s).replace(/"/g, '&quot;')})" class="px-3 py-1.5 bg-purple-50 hover:bg-purple-600 hover:text-white rounded-xl text-purple-800 text-xs font-bold transition">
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
  },

  async verifyLetter(id) {
    try {
      await Api.post(`/keasramaan/letters/${id}/verify`);
      Api.toast('Izin asrama berhasil disetujui & notifikasi terkirim ke warden.', 'success');
      await this.render(document.getElementById('app-view'), 'verifications');
    } catch (e) {
      Api.toast(e.message, 'error');
    }
  }
};

window.KeasramaanView = KeasramaanView;
