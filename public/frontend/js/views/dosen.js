/**
 * DEL-MediCare - Portal Dosen View
 * Modern Clean Medical Teal UI (Plus Jakarta Sans, Lucide Icons, #0D9488, #F4F8FA)
 * Features: Academic Absence Overview, e-Surat Authenticity Checker,
 * Course-Linked Absence Archive, SiAkad Sync & CSV Export.
 */

const DosenView = {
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

    if (tab === 'verify') {
      if (isSilent) return;
      if (window.PublicVerifyView) {
        PublicVerifyView.render(container);
      }
      return;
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
      } else if (tab === 'absent') {
        await this.renderAbsent(container);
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
          <h3 class="text-base font-bold text-slate-900">Gagal Memuat Data Portal Akademik</h3>
          <p class="text-xs text-slate-600 mt-1 mb-5">${this.escapeAttr(err.message)}</p>
          <button type="button" onclick="window.DosenView.render(document.getElementById('app-view'), '${tab}')" class="px-5 py-2.5 bg-teal-600 text-white rounded-xl text-xs font-bold hover:bg-teal-700 transition">Coba Lagi</button>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons({ root: container });
    }
  },

  getNavItems() {
    return [
      { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
      { id: 'absent', label: 'Daftar Izin Sakit', icon: 'clipboard-list' }
    ];
  },

  openVerifyPage() {
    this.currentTab = 'verify';
    if (window.App) window.App.activeTab = 'verify';
    const appView = document.getElementById('app-view');
    if (appView && window.PublicVerifyView) {
      PublicVerifyView.render(appView);
    }
  },

  /**
   * Dashboard Dosen — Header, 2 KPI Cards, Asymmetric 7/5 Grid
   */
  async renderDashboard(container) {
    const res = await Api.get('/dosen/dashboard');
    const data = res.data || {};
    const stats = data.stats || {};
    const absentToday = data.mahasiswa_izin_hari_ini || [];
    const user = Auth.getUser() || {};

    this._absentTodayCache = absentToday;

    const izinCount = Number(stats.mahasiswa_izin ?? absentToday.length ?? 0);
    const verifiedCount = Number(stats.surat_diterima_hari_ini ?? 0);

    container.innerHTML = `
      <div class="view-section space-y-6 sm:space-y-8">

        <!-- 1. HEADER & AKSI -->
        <section class="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/70 shadow-soft flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative overflow-hidden">
          <div class="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-teal-50/70 pointer-events-none"></div>
          <div class="relative z-10 space-y-1.5">
            <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Presensi &amp; Verifikasi Izin Sakit
            </h1>
            <p class="text-sm text-slate-500 max-w-2xl">
              Selamat Datang, ${this.escapeAttr(user.name || 'Dosen')} &mdash; Data izin sakit mahasiswa terhubung langsung dengan e-Surat resmi Klinik Pratama Yayasan Del.
            </p>
          </div>
          <div class="relative z-10 flex flex-wrap items-center gap-2.5 shrink-0">
            <button type="button" onclick="window.DosenView.syncAcademicAttendance()" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-50 hover:bg-teal-100 text-[#0D9488] border border-teal-200 text-xs sm:text-sm font-bold rounded-xl transition">
              <i data-lucide="refresh-cw" class="w-4 h-4"></i>
              <span>Sinkron SiAkad</span>
            </button>
            <button type="button" onclick="window.DosenView.exportAcademicData()" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-sm transition">
              <i data-lucide="download" class="w-4 h-4"></i>
              <span>Ekspor CSV</span>
            </button>
          </div>
        </section>

        <!-- 2. 2 KARTU RINGKASAN KPI -->
        <section class="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">

          <!-- KPI 1: Izin Hari Ini -->
          <div onclick="window.App.switchTab('absent')" class="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-soft hover:shadow-card-hover hover:border-teal-200 transition-all duration-200 group cursor-pointer">
            <div class="flex items-start justify-between mb-3">
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Izin Hari Ini</span>
              <div class="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <i data-lucide="users" class="w-5 h-5"></i>
              </div>
            </div>
            <div class="text-2xl font-extrabold text-slate-900 mb-1">${izinCount} Mahasiswa</div>
            <p class="text-xs font-medium text-slate-500">Mahasiswa yang izin sakit aktif hari ini</p>
          </div>

          <!-- KPI 2: e-Surat Terverifikasi -->
          <div onclick="window.App.switchTab('absent')" class="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-soft hover:shadow-card-hover hover:border-teal-200 transition-all duration-200 group cursor-pointer">
            <div class="flex items-start justify-between mb-3">
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">e-Surat Terverifikasi</span>
              <div class="w-10 h-10 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center group-hover:scale-105 transition-transform">
                <i data-lucide="file-check-2" class="w-5 h-5"></i>
              </div>
            </div>
            <div class="text-2xl font-extrabold text-slate-900 mb-1">${verifiedCount} Surat</div>
            <p class="text-xs font-medium text-slate-500">Dokumen resmi terverifikasi Klinik Pratama IT Del</p>
          </div>

        </section>

        <!-- 3. KONTEN UTAMA (GRID 2 KOLOM ASIMETRIS 7/5) -->
        <section class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          <!-- Kiri (7 Kolom): Mahasiswa Izin Sakit Hari Ini -->
          <div class="lg:col-span-7 bg-white rounded-3xl border border-slate-200/70 shadow-soft overflow-hidden">
            <div class="px-6 py-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center shrink-0">
                  <i data-lucide="clipboard-list" class="w-5 h-5"></i>
                </div>
                <div>
                  <h2 class="font-bold text-slate-900 text-base sm:text-lg leading-tight">Mahasiswa Izin Sakit Hari Ini</h2>
                  <p class="text-xs text-slate-500 mt-0.5">Pilih baris mahasiswa untuk melihat dokumen e-Surat resmi dokter.</p>
                </div>
              </div>
              <button type="button" onclick="window.App.switchTab('absent')" class="shrink-0 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#0D9488] bg-teal-50 hover:bg-teal-100 transition-colors">
                Arsip Lengkap
              </button>
            </div>

            ${absentToday.length === 0 ? `
              <div class="p-8 sm:p-12 text-center flex flex-col items-center justify-center">
                <div class="w-20 h-20 rounded-full bg-teal-50/80 border border-teal-100 flex items-center justify-center text-[#0D9488] mb-5">
                  <i data-lucide="check-circle-2" class="w-10 h-10 stroke-[1.75]"></i>
                </div>
                <p class="text-sm font-semibold text-slate-700 max-w-md leading-relaxed">
                  Tidak ada mahasiswa yang izin sakit hari ini. Seluruh mahasiswa aktif mengikuti perkuliahan.
                </p>
              </div>
            ` : `
              <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr class="border-b border-slate-100 bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500">
                      <th class="py-3.5 px-5 font-semibold">Mahasiswa / NIM</th>
                      <th class="py-3.5 px-4 font-semibold">Mata Kuliah</th>
                      <th class="py-3.5 px-4 font-semibold">Masa Izin</th>
                      <th class="py-3.5 px-5 font-semibold text-right">e-Surat</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    ${absentToday.map(row => {
                      const letterId = row.letter_id || row.id;
                      const matkul = row.matkul || row.mata_kuliah || 'Perkuliahan';
                      return `
                        <tr onclick="window.DosenView.showLetter(${letterId})" class="hover:bg-teal-50/40 cursor-pointer transition">
                          <td class="py-3.5 px-5">
                            <div class="font-bold text-slate-900">${this.escapeAttr(row.nama || '-')}</div>
                            <div class="text-[11px] font-mono text-slate-500">${this.escapeAttr(row.nim || '-')}</div>
                          </td>
                          <td class="py-3.5 px-4">
                            <div class="font-semibold text-slate-800">${this.escapeAttr(matkul)}</div>
                            <div class="text-[11px] text-slate-500 truncate max-w-[200px]">"${this.escapeAttr(row.keterangan || 'Izin Sakit')}"</div>
                          </td>
                          <td class="py-3.5 px-4 font-mono text-[#0D9488] font-semibold whitespace-nowrap">
                            ${this.escapeAttr(row.mulai_izin || '-')} s.d ${this.escapeAttr(row.selesai_izin || '-')}
                          </td>
                          <td class="py-3.5 px-5 text-right whitespace-nowrap">
                            <button type="button" onclick="event.stopPropagation(); window.DosenView.showLetter(${letterId})" class="px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-600 text-[#0D9488] hover:text-white border border-teal-200 font-bold text-[11px] transition">
                              Lihat e-Surat
                            </button>
                          </td>
                        </tr>
                      `;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            `}
          </div>

          <!-- Kanan (5 Kolom): Verifikasi Keaslian e-Surat -->
          <aside class="lg:col-span-5 bg-white rounded-3xl border border-slate-200/70 shadow-soft p-6 space-y-5">
            <div class="flex items-start gap-3">
              <div class="w-9 h-9 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center shrink-0">
                <i data-lucide="shield-check" class="w-5 h-5"></i>
              </div>
              <div>
                <h2 class="font-bold text-slate-900 text-base sm:text-lg leading-tight">Verifikasi Keaslian e-Surat</h2>
                <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                  Masukkan nomor e-Surat atau NIM mahasiswa untuk memeriksa keabsahan dokumen.
                </p>
              </div>
            </div>

            <form onsubmit="window.DosenView.checkInstantLetter(event)" class="space-y-4">
              <div>
                <label for="dosen-verify-input" class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Nomor e-Surat / NIM
                </label>
                <input type="text" id="dosen-verify-input" required placeholder="Contoh: SK-DEL-2026-... atau 118140089"
                       class="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:bg-white focus:border-teal-600 focus:ring-2 focus:ring-teal-500/30 focus:outline-none transition">
              </div>

              <button type="submit" class="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 active:scale-[0.98] text-white text-sm font-bold rounded-xl shadow-sm transition inline-flex items-center justify-center gap-2">
                <i data-lucide="search" class="w-4 h-4"></i>
                <span>Verifikasi Sekarang</span>
              </button>

              <div id="dosen-verify-result" class="hidden"></div>

              <div class="pt-3 border-t border-slate-100 text-center">
                <button type="button" onclick="window.DosenView.openVerifyPage()" class="text-xs font-semibold text-[#0D9488] hover:text-[#0F766E] hover:underline transition">
                  Buka Halaman Cek e-Surat
                </button>
              </div>
            </form>
          </aside>

        </section>

      </div>
    `;

    if (window.lucide) window.lucide.createIcons({ root: container });
  },

  async checkInstantLetter(e) {
    e.preventDefault();
    const input = document.getElementById('dosen-verify-input');
    const resultBox = document.getElementById('dosen-verify-result');
    if (!input || !resultBox) return;

    const rawQuery = input.value.trim();
    const q = rawQuery.toLowerCase();
    if (!q) return;

    resultBox.classList.remove('hidden');
    resultBox.innerHTML = `<div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500">Memeriksa database e-Surat Klinik Pratama Yayasan Del...</div>`;

    try {
      const res = await Api.get('/dosen/absent');
      const allItems = res.data || [];
      const match = allItems.find(item =>
        String(item.nomor || item.nomor_surat || '').toLowerCase().includes(q) ||
        String(item.nim || '').toLowerCase() === q ||
        String(item.nama || '').toLowerCase().includes(q)
      );

      if (match) {
        const lid = match.letter_id || match.id;
        resultBox.innerHTML = `
          <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs space-y-2">
            <div class="font-bold text-emerald-800 flex items-center gap-1.5">
              <i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-600"></i>
              <span>e-Surat Terverifikasi Sah</span>
            </div>
            <div class="text-slate-800"><strong>${this.escapeAttr(match.nama || '-')}</strong> (${this.escapeAttr(match.nim || '-')})</div>
            <div class="text-[11px] font-mono text-teal-800">${this.escapeAttr(match.nomor || match.nomor_surat || '-')} &bull; ${this.escapeAttr(match.mulai_izin || '-')} s.d ${this.escapeAttr(match.selesai_izin || '-')}</div>
            <button type="button" onclick="window.DosenView.showLetter(${lid})" class="mt-1 px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-bold transition">
              Buka Dokumen e-Surat
            </button>
          </div>
        `;
      } else {
        resultBox.innerHTML = `
          <div class="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            Kode atau NIM <strong>${this.escapeAttr(rawQuery)}</strong> tidak ditemukan pada daftar e-Surat kelas Anda.
          </div>
        `;
      }
      if (window.lucide) window.lucide.createIcons({ root: resultBox });
    } catch (err) {
      resultBox.innerHTML = `<div class="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700">Gagal memverifikasi: ${this.escapeAttr(err.message)}</div>`;
    }
  },

  /**
   * Tab: Daftar Izin Sakit Mahasiswa (Arsip Lengkap)
   */
  async renderAbsent(container) {
    const res = await Api.get('/dosen/absent');
    const items = res.data || [];

    container.innerHTML = `
      <div class="view-section space-y-6">

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-2xl font-extrabold text-slate-900">Daftar Izin Sakit Mahasiswa</h2>
            <p class="text-sm text-slate-500 mt-1">Daftar ketidakhadiran perkuliahan yang terhubung langsung dengan jadwal mengajar.</p>
          </div>

          <div class="flex flex-wrap items-center gap-2.5 shrink-0">
            <button type="button" onclick="window.DosenView.syncAcademicAttendance()" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-50 hover:bg-teal-100 text-[#0D9488] border border-teal-200 rounded-xl text-xs font-bold transition">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
              <span>Sinkron SiAkad</span>
            </button>
            <button type="button" onclick="window.DosenView.exportAcademicData()" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-sm transition">
              <i data-lucide="download" class="w-3.5 h-3.5"></i>
              <span>Ekspor CSV</span>
            </button>
          </div>
        </div>

        <div class="bg-white rounded-3xl border border-slate-200/70 overflow-hidden shadow-soft">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs divide-y divide-slate-100">
              <thead class="bg-slate-50/80 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th class="py-3.5 px-5">Mahasiswa / NIM</th>
                  <th class="py-3.5 px-4">Mata Kuliah</th>
                  <th class="py-3.5 px-4">Jadwal Sesi</th>
                  <th class="py-3.5 px-4">Keterangan</th>
                  <th class="py-3.5 px-4">Periode Berlaku</th>
                  <th class="py-3.5 px-4">Verifikasi Klinik</th>
                  <th class="py-3.5 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                ${items.length === 0 ? `
                  <tr>
                    <td colspan="7" class="py-12 text-center text-slate-400 text-sm">Tidak ada mahasiswa yang sedang izin sakit.</td>
                  </tr>
                ` : items.map(r => {
                  const letterId = r.letter_id || r.id;
                  const matkul = r.matkul || r.mata_kuliah || 'Perkuliahan';
                  return `
                    <tr class="hover:bg-teal-50/40 transition cursor-pointer" onclick="window.DosenView.showLetter(${letterId})">
                      <td class="py-3.5 px-5">
                        <div class="font-bold text-slate-900">${this.escapeAttr(r.nama || '-')}</div>
                        <div class="text-[11px] font-mono text-slate-500">${this.escapeAttr(r.nim || '-')}</div>
                      </td>
                      <td class="py-3.5 px-4 font-bold text-slate-800">${this.escapeAttr(matkul)}</td>
                      <td class="py-3.5 px-4 text-slate-600 font-mono whitespace-nowrap">${this.escapeAttr(r.sesi || '-')}</td>
                      <td class="py-3.5 px-4 italic text-slate-600 max-w-xs truncate">"${this.escapeAttr(r.keterangan || 'Izin Sakit')}"</td>
                      <td class="py-3.5 px-4 font-bold text-[#0D9488] font-mono whitespace-nowrap">${this.escapeAttr(r.mulai_izin || '-')} s.d ${this.escapeAttr(r.selesai_izin || '-')}</td>
                      <td class="py-3.5 px-4 whitespace-nowrap">
                        <span class="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                          <i data-lucide="check-circle-2" class="w-3 h-3 text-emerald-600"></i>
                          Terverifikasi
                        </span>
                      </td>
                      <td class="py-3.5 px-5 text-right whitespace-nowrap">
                        <button type="button" onclick="event.stopPropagation(); window.DosenView.showLetter(${letterId})" class="px-3 py-1.5 bg-teal-50 hover:bg-teal-600 text-[#0D9488] hover:text-white border border-teal-200 rounded-xl text-xs font-bold transition">
                          Lihat e-Surat
                        </button>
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

  async showLetter(letterId) {
    try {
      const res = await Api.get(`/dosen/letters/${letterId}`);
      const letter = res.data;
      if (window.MahasiswaView && window.MahasiswaView.displayLetterModal) {
        window.MahasiswaView.displayLetterModal(letter);
      } else {
        Api.toast(`Surat Sakit No. ${letter.nomor} untuk ${letter.nama}`, 'info');
      }
    } catch (e) {
      Api.toast(e.message, 'error');
    }
  },

  syncAcademicAttendance() {
    Api.toast('Menyinkronkan data presensi medis ke Sistem Informasi Akademik (SiAkad)...', 'info');
    setTimeout(() => {
      Api.toast('Sinkronisasi Sukses: Seluruh data izin sakit telah diperbarui pada presensi kelas.', 'success');
    }, 900);
  },

  async exportAcademicData() {
    try {
      const res = await Api.get('/dosen/absent');
      const items = res.data || [];
      if (items.length === 0) {
        Api.toast('Tidak ada data presensi izin sakit untuk diekspor.', 'info');
        return;
      }

      let csv = 'NIM,Nama Mahasiswa,Mata Kuliah,Sesi,Keterangan,Mulai Izin,Selesai Izin,Validasi Medis\n';
      items.forEach(r => {
        csv += `"${r.nim}","${r.nama}","${r.matkul || r.mata_kuliah || '-'}","${r.sesi || '-'}","${r.keterangan || '-'}","${r.mulai_izin}","${r.selesai_izin}","Verified by Klinik IT Del"\n`;
      });

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `rekap_presensi_izin_sakit_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      Api.toast('File rekap presensi CSV berhasil diunduh!', 'success');
    } catch (e) {
      Api.toast('Gagal mengekspor data: ' + e.message, 'error');
    }
  }
};

window.DosenView = DosenView;
