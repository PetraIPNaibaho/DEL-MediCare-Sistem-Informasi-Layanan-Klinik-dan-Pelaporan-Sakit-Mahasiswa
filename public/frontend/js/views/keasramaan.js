/**
 * DEL-MediCare - Keasramaan View
 * Modern Clean Medical Teal UI (Plus Jakarta Sans, Lucide Icons, #0D9488, #F4F8FA)
 * Anti-flicker & Mobile-First Responsive Layout
 */

const KeasramaanView = {
  currentTab: 'dashboard',

  escapeAttr(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  async render(container, tab = 'dashboard', isSilent = false) {
    this.currentTab = tab;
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
      } else if (tab === 'students') {
        await this.renderSickStudents(container);
      } else if (tab === 'verifications') {
        await this.renderVerifications(container);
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
          <h3 class="text-base font-bold text-slate-900">Gagal Memuat Data Keasramaan</h3>
          <p class="text-xs text-slate-600 mt-1 mb-5">${this.escapeAttr(err.message)}</p>
          <button type="button" onclick="window.KeasramaanView.render(document.getElementById('app-view'), '${tab}')" class="min-h-[44px] px-5 py-2.5 bg-teal-600 text-white rounded-xl text-xs font-bold hover:bg-teal-700 transition">Coba Lagi</button>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons({ root: container });
    }
  },

  getNavItems() {
    return [
      { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
      { id: 'students', label: 'Monitoring Keasramaan', icon: 'bed-double' },
      { id: 'verifications', label: 'Validasi Izin', icon: 'check-square' }
    ];
  },

  /**
   * Dashboard Keasramaan — Pemantauan Kesehatan Mahasiswa
   */
  async renderDashboard(container) {
    const [res, vRes] = await Promise.all([
      Api.get('/keasramaan/dashboard'),
      Api.get('/keasramaan/verifications').catch(() => ({ data: [] }))
    ]);
    const data = res.data || {};
    const stats = data.stats || {};
    const activeStudents = data.mahasiswa_dalam_izin || [];
    const pendingValidations = (vRes.data || []).filter(l => !l.terverifikasi);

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
      <div class="view-section space-y-6 sm:space-y-8">

        <!-- 1. HEADER -->
        <section class="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/70 shadow-soft relative overflow-hidden">
          <div class="relative z-10">
            <h1 class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Pemantauan Kesehatan Mahasiswa
            </h1>
          </div>
        </section>

        <!-- 2. 3 KARTU RINGKASAN KPI -->
        <section class="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
          <div onclick="window.App.switchTab('students')" class="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-soft hover:border-teal-200 transition cursor-pointer">
            <div class="flex items-start justify-between mb-3">
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Sakit Aktif</span>
              <div class="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                <i data-lucide="bed-double" class="w-5 h-5"></i>
              </div>
            </div>
            <div class="text-2xl font-extrabold text-slate-900 mb-1">${stats.mahasiswa_sakit || 0} Mahasiswa</div>
            <p class="text-xs font-medium text-slate-500">Sedang istirahat sakit di asrama</p>
          </div>

          <div class="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-soft">
            <div class="flex items-start justify-between mb-3">
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">e-Surat Hari Ini</span>
              <div class="w-10 h-10 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center shrink-0">
                <i data-lucide="file-check-2" class="w-5 h-5"></i>
              </div>
            </div>
            <div class="text-2xl font-extrabold text-slate-900 mb-1">${stats.surat_masuk_hari_ini || 0} Surat</div>
            <p class="text-xs font-medium text-slate-500">Surat sakit masuk hari ini</p>
          </div>

          <div onclick="window.App.switchTab('verifications')" class="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-soft hover:border-amber-300 transition cursor-pointer">
            <div class="flex items-start justify-between mb-3">
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Menunggu Validasi</span>
              <div class="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <i data-lucide="clock" class="w-5 h-5"></i>
              </div>
            </div>
            <div class="text-2xl font-extrabold text-slate-900 mb-1">${pendingValidations.length} Izin</div>
            <p class="text-xs font-medium text-slate-500">Perlu konfirmasi keasramaan</p>
          </div>
        </section>

        <!-- 3. SEBARAN KESEHATAN PER ASRAMA -->
        <section class="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/70 shadow-soft space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-base sm:text-lg font-bold text-slate-900">Sebaran Kesehatan per Asrama</h2>
            <button type="button" onclick="window.App.switchTab('students')" class="min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#0D9488] bg-teal-50 hover:bg-teal-100 transition-colors">
              Detail Monitoring
            </button>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            ${Object.keys(dormHeatmap).map(dormKey => {
              const d = dormHeatmap[dormKey];
              const cardTone = d.cases >= 3
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : d.cases >= 1
                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                  : 'bg-slate-50 border-slate-200 text-slate-900';
              return `
                <div class="p-4 rounded-2xl border ${cardTone} text-center">
                  <span class="text-xs font-semibold block truncate" title="${this.escapeAttr(dormKey)}">${this.escapeAttr(dormKey.replace('Asrama ', ''))}</span>
                  <strong class="text-2xl font-extrabold block font-mono mt-1">${d.cases}</strong>
                  <span class="text-[11px] font-medium opacity-85">${this.escapeAttr(d.level)}</span>
                </div>
              `;
            }).join('')}
          </div>
        </section>

        <!-- 4. VALIDASI IZIN SAKIT KEASRAMAAN -->
        <section class="bg-white rounded-3xl border border-slate-200/70 shadow-soft overflow-hidden">
          <div class="px-5 sm:px-6 py-4 ${pendingValidations.length > 0 ? 'border-b border-slate-100' : ''} flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="text-base font-bold text-slate-900">Validasi Izin Sakit Keasramaan</h2>
              <p class="text-xs text-slate-500 mt-0.5">Konfirmasi izin istirahat sakit mahasiswa berdasarkan e-Surat resmi Klinik Pratama IT Del.</p>
            </div>
            <button type="button" onclick="window.App.switchTab('verifications')" class="min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#0D9488] bg-teal-50 hover:bg-teal-100 transition-colors shrink-0">
              Lihat Semua
            </button>
          </div>

          ${pendingValidations.length === 0 ? '' : `
          <div class="p-5 sm:p-6 space-y-3">
            ${pendingValidations.map(l => `
              <div class="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="space-y-1 min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-sm font-bold text-slate-900">${this.escapeAttr(l.nama || l.student?.name || 'Mahasiswa')}</span>
                    <span class="text-xs font-mono text-slate-500">(${this.escapeAttr(l.nim || l.student?.identifier || '-')})</span>
                    <span class="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">Menunggu Validasi</span>
                  </div>
                  <p class="text-xs text-slate-600">
                    Asrama: <strong class="text-slate-900">${this.escapeAttr(l.asrama || l.student?.asrama || 'Asrama Kampus')}</strong> |
                    Izin: <span class="font-mono text-[#0D9488] font-semibold">${this.escapeAttr(l.mulai_izin || '-')} s.d ${this.escapeAttr(l.selesai_izin || '-')}</span>
                  </p>
                  <p class="text-xs text-slate-500 italic">"${this.escapeAttr(l.keterangan || l.diagnosis || 'Izin Istirahat Medis')}"</p>
                </div>

                <div class="flex flex-wrap items-center gap-2 shrink-0">
                  <button type="button" onclick="window.MahasiswaView && window.MahasiswaView.displayLetterModal(${JSON.stringify(l).replace(/"/g, '&quot;')})" class="min-h-[44px] px-4 bg-white hover:bg-teal-50 text-[#0D9488] border border-teal-200 text-xs font-bold rounded-xl transition">
                    Lihat e-Surat
                  </button>
                  <button type="button" onclick="window.KeasramaanView.verifyLetter(${l.id})" class="min-h-[44px] px-4 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl transition inline-flex items-center gap-1.5 shadow-sm">
                    <i data-lucide="check" class="w-4 h-4"></i>
                    <span>Setujui Izin</span>
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
          `}
        </section>

      </div>
    `;

    if (window.lucide) window.lucide.createIcons({ root: container });
  },

  /**
   * Tab: Validasi Izin Sakit Keasramaan
   */
  async renderVerifications(container) {
    const res = await Api.get('/keasramaan/verifications');
    const items = res.data || [];

    container.innerHTML = `
      <div class="view-section space-y-6">

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900">Validasi Izin Sakit Keasramaan</h2>
            <p class="text-xs sm:text-sm text-slate-500 mt-1">Konfirmasi status izin istirahat sakit mahasiswa beserta waktu verifikasi digital.</p>
          </div>
          <button type="button" onclick="window.KeasramaanView.render(document.getElementById('app-view'), 'verifications')" class="min-h-[44px] px-4 py-2 bg-white hover:bg-teal-50 text-slate-700 hover:text-[#0D9488] border border-slate-200 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition self-start sm:self-auto shadow-sm">
            <i data-lucide="refresh-cw" class="w-4 h-4"></i>
            <span>Segarkan</span>
          </button>
        </div>

        <div class="bg-white rounded-3xl border border-slate-200/70 overflow-hidden shadow-soft">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs divide-y divide-slate-100">
              <thead class="bg-slate-50/80 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th class="py-3.5 px-5">No. Dokumen</th>
                  <th class="py-3.5 px-4">Mahasiswa / NIM</th>
                  <th class="py-3.5 px-4">Gedung Asrama</th>
                  <th class="py-3.5 px-4">Periode Izin</th>
                  <th class="py-3.5 px-4">Status Verifikasi</th>
                  <th class="py-3.5 px-5 text-right">Verifikasi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                ${items.length === 0 ? `
                  <tr><td colspan="6" class="py-10 text-center text-slate-400">Seluruh izin sakit telah diverifikasi.</td></tr>
                ` : items.map(l => {
                  const isVerified = l.terverifikasi || l.verified_at;
                  return `
                    <tr class="hover:bg-slate-50/70 transition">
                      <td class="py-3.5 px-5 font-mono font-bold text-[#0D9488] whitespace-nowrap">
                        <span class="px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 text-xs">${this.escapeAttr(l.nomor || '-')}</span>
                      </td>
                      <td class="py-3.5 px-4">
                        <div class="font-bold text-slate-900">${this.escapeAttr(l.nama || l.student?.name || '-')}</div>
                        <div class="text-[11px] font-mono text-slate-500">${this.escapeAttr(l.nim || l.student?.identifier || '-')}</div>
                      </td>
                      <td class="py-3.5 px-4 font-semibold text-slate-800 whitespace-nowrap">${this.escapeAttr(l.asrama || l.student?.asrama || '-')}</td>
                      <td class="py-3.5 px-4 text-[#0D9488] font-mono font-bold whitespace-nowrap">${this.escapeAttr(l.mulai_izin || '-')} s.d ${this.escapeAttr(l.selesai_izin || '-')}</td>
                      <td class="py-3.5 px-4 whitespace-nowrap">
                        ${isVerified ? `
                          <div class="flex flex-col">
                            <span class="inline-flex items-center gap-1 text-emerald-700 font-bold text-xs">
                              <i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-emerald-600"></i> Disetujui Keasramaan
                            </span>
                            <span class="text-[10px] text-slate-400 font-mono mt-0.5">${this.escapeAttr(l.verified_at || 'Tervalidasi')}</span>
                          </div>
                        ` : `
                          <span class="inline-flex items-center gap-1.5 text-amber-700 font-bold text-xs">
                            <span class="w-2 h-2 rounded-full bg-amber-500"></span>
                            Menunggu Konfirmasi
                          </span>
                        `}
                      </td>
                      <td class="py-3.5 px-5 text-right whitespace-nowrap">
                        ${isVerified ? `
                          <span class="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-500 font-semibold text-xs">Selesai</span>
                        ` : `
                          <button type="button" onclick="window.KeasramaanView.verifyLetter(${l.id})" class="min-h-[40px] px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs shadow-sm transition inline-flex items-center gap-1.5">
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

      </div>
    `;

    if (window.lucide) window.lucide.createIcons({ root: container });
  },

  /**
   * Tab: Monitoring Mahasiswa Sakit di Asrama
   */
  async renderSickStudents(container) {
    const res = await Api.get('/keasramaan/sick-students?aktif=1');
    const items = res.data || [];

    container.innerHTML = `
      <div class="view-section space-y-6">
        <div>
          <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900">Daftar Mahasiswa Sakit di Asrama</h2>
          <p class="text-xs sm:text-sm text-slate-500 mt-1">Daftar seluruh mahasiswa yang sedang dalam masa izin istirahat sakit aktif.</p>
        </div>

        <div class="bg-white rounded-3xl border border-slate-200/70 overflow-hidden shadow-soft">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs divide-y divide-slate-100">
              <thead class="bg-slate-50/80 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th class="py-3.5 px-5">Mahasiswa / NIM</th>
                  <th class="py-3.5 px-4">Lokasi Asrama</th>
                  <th class="py-3.5 px-4">Diagnosis Medis</th>
                  <th class="py-3.5 px-4">Periode Izin</th>
                  <th class="py-3.5 px-4">Dokter</th>
                  <th class="py-3.5 px-5 text-right">e-Surat</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                ${items.length === 0 ? `
                  <tr><td colspan="6" class="py-10 text-center text-slate-400">Tidak ada mahasiswa sakit aktif.</td></tr>
                ` : items.map(s => `
                  <tr class="hover:bg-slate-50/70 transition">
                    <td class="py-3.5 px-5">
                      <div class="font-bold text-slate-900">${this.escapeAttr(s.nama || s.student?.name || '-')}</div>
                      <div class="text-[11px] font-mono text-slate-500">${this.escapeAttr(s.nim || s.student?.identifier || '-')}</div>
                    </td>
                    <td class="py-3.5 px-4 text-slate-700 font-semibold whitespace-nowrap">${this.escapeAttr(s.asrama || s.student?.asrama || '-')}</td>
                    <td class="py-3.5 px-4 italic text-slate-700 max-w-xs truncate">"${this.escapeAttr(s.keterangan || s.diagnosis || '-')}"</td>
                    <td class="py-3.5 px-4 text-[#0D9488] font-mono font-bold whitespace-nowrap">${this.escapeAttr(s.mulai_izin || '-')} s.d ${this.escapeAttr(s.selesai_izin || '-')}</td>
                    <td class="py-3.5 px-4 text-slate-500 whitespace-nowrap">${this.escapeAttr(s.dokter || 'dr. Maria Sihotang')}</td>
                    <td class="py-3.5 px-5 text-right whitespace-nowrap">
                      <button type="button" onclick="window.MahasiswaView.displayLetterModal(${JSON.stringify(s).replace(/"/g, '&quot;')})" class="min-h-[40px] px-3.5 py-1.5 bg-teal-50 hover:bg-teal-600 text-[#0D9488] hover:text-white border border-teal-200 rounded-xl text-xs font-bold transition">
                        Buka Dokumen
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

  async verifyLetter(id) {
    try {
      await Api.post(`/keasramaan/letters/${id}/verify`);
      Api.toast('Izin berhasil disetujui & notifikasi terkirim ke Keasramaan.', 'success');
      await this.render(document.getElementById('app-view'), 'verifications');
    } catch (e) {
      Api.toast(e.message, 'error');
    }
  }
};

window.KeasramaanView = KeasramaanView;
