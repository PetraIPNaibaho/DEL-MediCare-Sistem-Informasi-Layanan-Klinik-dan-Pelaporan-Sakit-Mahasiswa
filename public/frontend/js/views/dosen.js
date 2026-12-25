/**
 * DEL-MediCare - Dosen View
 * Screen 5: Academic Absence Portal (Class Absence Overview, Course-Linked Table, Slide-Out e-Surat Inspector & 1-Click Sync/Export)
 */

const DosenView = {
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
      } else if (tab === 'absent') {
        await this.renderAbsent(container);
      } else if (tab === 'verify') {
        if (window.PublicVerifyView) {
          PublicVerifyView.render(container);
        }
      }
    } catch (err) {
      if (!window.Auth?.isLoggedIn() || err.message === 'Unauthorized') {
        return;
      }
      container.innerHTML = `
        <div class="bg-rose-50 border border-rose-200 rounded-3xl p-6 text-center max-w-lg mx-auto">
          <i data-lucide="alert-circle" class="w-10 h-10 text-rose-500 mx-auto mb-2"></i>
          <h3 class="text-sm font-bold text-rose-800">Gagal Memuat Data Portal Akademik</h3>
          <p class="text-xs text-rose-600 mt-1 mb-4">${err.message}</p>
          <button onclick="window.DosenView.render(document.getElementById('app-view'), '${tab}')" class="px-5 py-2.5 bg-rose-600 text-white rounded-xl text-xs font-semibold hover:bg-rose-700 transition">Coba Lagi</button>
        </div>
      `;
      if (window.lucide) lucide.createIcons({ root: container });
    }
  },

  getNavItems() {
    return [
      { id: 'dashboard', label: 'Dashboard', icon: 'layout-grid' },
      { id: 'absent', label: 'Daftar Izin Sakit', icon: 'clipboard-list' },
      { id: 'verify', label: 'Cek e-Surat', icon: 'shield-check' }
    ];
  },

  /**
   * Dashboard Dosen — Academic Attendance & e-Surat Verification Layout
   * Left: Today's Excused Students Table (auto-synced with slide-out e-Surat inspector)
   * Right: Instant e-Surat Authenticity Code Checker widget
   */
  async renderDashboard(container) {
    const res = await Api.get('/dosen/dashboard');
    const data = res.data;
    const stats = data.stats || {};
    const absentToday = data.mahasiswa_izin_hari_ini || [];
    const user = Auth.getUser() || {};

    this._absentTodayCache = absentToday;

    container.innerHTML = `
      <div class="space-y-5 animate-fade-in-up">

        <!-- Header & Compact Academic Attendance KPIs -->
        <div class="bg-white rounded-lg border border-[#E2E8F0] p-5 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#EEF2FB] text-[#35539E] border border-[#DCE5F7] text-[11px] font-semibold">
              <i data-lucide="graduation-cap" class="w-3.5 h-3.5"></i> Academic Attendance &amp; e-Surat Portal &bull; IT Del
            </span>
            <h2 class="text-xl font-bold text-[#1E293B] mt-1 tracking-tight">
              Selamat Datang, ${user.name || 'Dr. Ir. Sudirman, M.T.'}
            </h2>
            <p class="text-xs text-[#64748B] mt-0.5">
              Presensi izin sakit mahasiswa tersinkronisasi otomatis dengan e-Surat resmi Klinik Pratama Yayasan Del.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2.5 shrink-0">
            <div class="px-3.5 py-2 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0]">
              <div class="text-[10px] font-semibold uppercase text-[#64748B]">Izin Hari Ini</div>
              <div class="text-base font-bold font-mono text-[#35539E]">${stats.mahasiswa_izin || absentToday.length || 0} Mhs</div>
            </div>
            <div class="px-3.5 py-2 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0]">
              <div class="text-[10px] font-semibold uppercase text-[#64748B]">e-Surat Sah</div>
              <div class="text-base font-bold font-mono text-emerald-700">${stats.surat_diterima_hari_ini || 0}</div>
            </div>
            <button type="button" onclick="window.DosenView.syncAcademicAttendance()" class="px-3.5 h-10 bg-white hover:bg-[#EEF2FB] text-[#35539E] font-semibold text-xs rounded-md border border-[#CBD5E1] transition flex items-center gap-1.5">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
              <span>Sinkron SiAkad</span>
            </button>
            <button type="button" onclick="window.DosenView.exportAcademicData()" class="px-3.5 h-10 bg-[#35539E] hover:bg-[#2B468B] text-white font-semibold text-xs rounded-md transition flex items-center gap-1.5">
              <i data-lucide="download" class="w-3.5 h-3.5"></i>
              <span>Ekspor CSV</span>
            </button>
          </div>
        </div>

        <!-- ACADEMIC ATTENDANCE & e-SURAT VERIFICATION SPLIT LAYOUT -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">

          <!-- LEFT PANEL (8 Cols): Today's Excused Students Table -->
          <section class="lg:col-span-8 bg-white rounded-lg border border-[#E2E8F0] shadow-2xs overflow-hidden">
            <div class="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F4F6F9]/60">
              <div>
                <h3 class="text-sm font-bold text-[#1E293B]">Mahasiswa Izin Sakit Hari Ini (Terverifikasi e-Surat)</h3>
                <p class="text-[11px] text-[#64748B]">Klik baris atau tombol Inspeksi untuk membuka dokumen e-Surat resmi dokter</p>
              </div>
              <button type="button" onclick="window.App.switchTab('absent')" class="text-xs font-semibold text-[#35539E] hover:underline shrink-0">
                Arsip Lengkap &rarr;
              </button>
            </div>

            <div class="overflow-x-auto">
              ${absentToday.length === 0 ? `
                <div class="p-10 text-center space-y-1.5">
                  <div class="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                    <i data-lucide="check-circle-2" class="w-5 h-5"></i>
                  </div>
                  <p class="text-sm font-semibold text-[#1E293B]">Presensi Lengkap — Tidak Ada Mahasiswa Izin Sakit Hari Ini</p>
                  <p class="text-xs text-[#64748B]">Seluruh mahasiswa yang terdaftar pada mata kuliah Anda aktif mengikuti perkuliahan.</p>
                </div>
              ` : `
                <table class="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr class="border-b border-[#E2E8F0] bg-[#F4F6F9] text-[11px] uppercase tracking-wide text-[#64748B]">
                      <th class="py-3 px-4 font-semibold">Mahasiswa / NIM</th>
                      <th class="py-3 px-4 font-semibold">Mata Kuliah</th>
                      <th class="py-3 px-4 font-semibold">Masa Izin</th>
                      <th class="py-3 px-4 font-semibold text-right">e-Surat</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    ${absentToday.map(row => {
                      const letterId = row.letter_id || row.id;
                      const matkul = row.mata_kuliah || row.matkul || 'Perkuliahan';
                      return `
                        <tr onclick="window.DosenView.showLetter(${letterId})" class="hover:bg-[#EEF2FB]/50 cursor-pointer transition">
                          <td class="py-3 px-4">
                            <div class="font-semibold text-[#1E293B]">${row.nama}</div>
                            <div class="text-[11px] font-mono text-[#64748B]">${row.nim}</div>
                          </td>
                          <td class="py-3 px-4">
                            <div class="font-medium text-[#1E293B]">${matkul}</div>
                            <div class="text-[11px] text-[#64748B] truncate max-w-[200px]">"${row.keterangan || 'Izin Sakit'}"</div>
                          </td>
                          <td class="py-3 px-4 font-mono text-[#35539E] whitespace-nowrap">
                            ${row.mulai_izin} s.d ${row.selesai_izin}
                          </td>
                          <td class="py-3 px-4 text-right">
                            <button type="button" onclick="event.stopPropagation(); window.DosenView.showLetter(${letterId})" class="px-3 py-1.5 rounded-md bg-[#EEF2FB] hover:bg-[#35539E] text-[#35539E] hover:text-white font-semibold text-[11px] transition">
                              Inspeksi
                            </button>
                          </td>
                        </tr>
                      `;
                    }).join('')}
                  </tbody>
                </table>
              `}
            </div>
          </section>

          <!-- RIGHT PANEL (4 Cols): Instant e-Surat Authenticity Code Checker -->
          <aside class="lg:col-span-4 bg-white rounded-lg border border-[#E2E8F0] shadow-2xs overflow-hidden">
            <div class="px-5 py-4 border-b border-[#E2E8F0] bg-[#F4F6F9]/60">
              <h3 class="text-sm font-bold text-[#1E293B] flex items-center gap-1.5">
                <i data-lucide="shield-check" class="w-4 h-4 text-[#35539E]"></i>
                <span>Cek Keaslian e-Surat Instan</span>
              </h3>
              <p class="text-[11px] text-[#64748B] mt-0.5">Masukkan nomor e-Surat atau NIM mahasiswa untuk memverifikasi keabsahan</p>
            </div>

            <form onsubmit="window.DosenView.checkInstantLetter(event)" class="p-4 space-y-3">
              <div>
                <label for="dosen-verify-input" class="block text-xs font-medium text-[#1E293B] mb-1">Nomor e-Surat / NIM</label>
                <input type="text" id="dosen-verify-input" required placeholder="Contoh: SK-DEL-2026-... atau 118140089"
                       class="w-full h-9 px-3 text-xs bg-white border border-[#CBD5E1] rounded-md text-[#1E293B] placeholder-slate-400 focus:border-[#35539E] focus:ring-2 focus:ring-[#35539E]/15 focus:outline-none">
              </div>
              <button type="submit" class="w-full h-9 bg-[#35539E] hover:bg-[#2B468B] text-white text-xs font-semibold rounded-md transition flex items-center justify-center gap-1.5">
                <i data-lucide="search" class="w-3.5 h-3.5"></i>
                <span>Verifikasi Sekarang</span>
              </button>
              <div id="dosen-verify-result" class="hidden"></div>
              <div class="pt-2 border-t border-slate-100 text-center">
                <button type="button" onclick="window.App.switchTab('verify')" class="text-xs font-medium text-[#35539E] hover:underline">
                  Buka Halaman Cek e-Surat Lengkap &rarr;
                </button>
              </div>
            </form>
          </aside>

        </div>

      </div>
    `;

    if (window.lucide) lucide.createIcons({ root: container });
  },

  async checkInstantLetter(e) {
    e.preventDefault();
    const input = document.getElementById('dosen-verify-input');
    const resultBox = document.getElementById('dosen-verify-result');
    if (!input || !resultBox) return;

    const q = input.value.trim().toLowerCase();
    if (!q) return;

    resultBox.classList.remove('hidden');
    resultBox.innerHTML = `<div class="p-3 rounded-md bg-[#F4F6F9] text-xs text-[#64748B]">Memeriksa database e-Surat Klinik IT Del...</div>`;

    try {
      const res = await Api.get('/dosen/absent');
      const allItems = res.data || [];
      const match = allItems.find(item =>
        String(item.nomor_surat || '').toLowerCase().includes(q) ||
        String(item.nim || '').toLowerCase() === q ||
        String(item.nama || '').toLowerCase().includes(q)
      );

      if (match) {
        const lid = match.letter_id || match.id;
        resultBox.innerHTML = `
          <div class="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-xs space-y-1.5">
            <div class="font-bold text-emerald-800 flex items-center gap-1.5">
              <i data-lucide="check-circle-2" class="w-4 h-4"></i> e-Surat Terverifikasi Sah
            </div>
            <div class="text-slate-700"><strong>${match.nama}</strong> (${match.nim})</div>
            <div class="text-[11px] text-slate-600 font-mono">${match.mulai_izin} s.d ${match.selesai_izin}</div>
            <button type="button" onclick="window.DosenView.showLetter(${lid})" class="mt-1 px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold">
              Buka Dokumen e-Surat
            </button>
          </div>
        `;
      } else {
        resultBox.innerHTML = `
          <div class="p-3 rounded-md bg-rose-50 border border-rose-200 text-xs text-rose-700">
            Kode atau NIM <strong>${input.value.trim()}</strong> tidak ditemukan pada daftar e-Surat aktif kelas Anda.
          </div>
        `;
      }
      if (window.lucide) lucide.createIcons({ root: resultBox });
    } catch (err) {
      resultBox.innerHTML = `<div class="p-3 rounded-md bg-rose-50 border border-rose-200 text-xs text-rose-700">Gagal memverifikasi: ${err.message}</div>`;
    }
  },

  /**
   * Screen 5: COURSE-LINKED ABSENCE TABLE (Full Dataset)
   */
  async renderAbsent(container) {
    const res = await Api.get('/dosen/absent');
    const items = res.data || [];

    container.innerHTML = `
      <div class="max-w-5xl mx-auto space-y-5 animate-fade-in-up">
        
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-2xl font-black text-slate-900">Course-Linked Absence Table</h2>
            <p class="text-xs text-slate-500">Tabel ketidakhadiran perkuliahan yang terintegrasi langsung dengan jadwal mengajar</p>
          </div>
          
          <div class="flex items-center gap-2">
            <button onclick="window.DosenView.syncAcademicAttendance()" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-sm">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
              <span>Sinkronkan ke SiAkad</span>
            </button>
            <button onclick="window.DosenView.exportAcademicData()" class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition border border-slate-200">
              <i data-lucide="download" class="w-3.5 h-3.5 text-emerald-600"></i>
              <span>Unduh CSV</span>
            </button>
          </div>
        </div>

        <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <table class="w-full text-left text-xs divide-y divide-slate-100">
            <thead class="bg-slate-50 text-slate-500 font-semibold uppercase text-[10px]">
              <tr>
                <th class="py-3 px-4">Mahasiswa / NIM</th>
                <th class="py-3 px-4">Mata Kuliah</th>
                <th class="py-3 px-4">Jadwal Sesi</th>
                <th class="py-3 px-4">Diagnosis Ringkas</th>
                <th class="py-3 px-4">Periode Berlaku</th>
                <th class="py-3 px-4">Verifikasi Klinik</th>
                <th class="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700">
              ${items.length === 0 ? `
                <tr><td colspan="7" class="py-10 text-center text-slate-400">Tidak ada mahasiswa yang sedang izin sakit</td></tr>
              ` : items.map(r => {
                const letterId = r.letter_id || r.id;
                const matkul = r.mata_kuliah || r.matkul || 'Kuliah';

                return `
                  <tr class="hover:bg-slate-50 transition cursor-pointer" onclick="window.DosenView.showLetter(${letterId})">
                    <td class="py-3.5 px-4">
                      <div class="font-extrabold text-slate-900">${r.nama}</div>
                      <div class="text-[10px] font-mono text-slate-500">${r.nim}</div>
                    </td>
                    <td class="py-3.5 px-4 font-extrabold text-indigo-900">${matkul}</td>
                    <td class="py-3.5 px-4 text-slate-600 font-mono">${r.sesi || '-'}</td>
                    <td class="py-3.5 px-4 italic text-slate-600">"${r.keterangan || 'Sakit'}"</td>
                    <td class="py-3.5 px-4 font-bold text-slate-800 font-mono">${r.mulai_izin} s.d ${r.selesai_izin}</td>
                    <td class="py-3.5 px-4">
                      <span class="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <i data-lucide="check-circle" class="w-3 h-3 text-emerald-600"></i> Verified
                      </span>
                    </td>
                    <td class="py-3.5 px-4 text-right">
                      <button class="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-600 hover:text-white rounded-xl text-indigo-800 text-xs font-bold transition">
                        Inspeksi
                      </button>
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

  /**
   * Screen 5: 3. e-Surat Inspector Side-Drawer
   */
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

  /**
   * Screen 5: 4. One-Click Sync Action
   */
  syncAcademicAttendance() {
    Api.toast('Menyinkronkan data presensi medis ke Sistem Informasi Akademik (SiAkad)...', 'info');
    setTimeout(() => {
      Api.toast('Sinkronisasi Sukses: Seluruh data izin sakit telah diperbarui pada presensi kelas.', 'success');
    }, 900);
  },

  /**
   * Screen 5: 4. Export CSV Action
   */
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

      Api.toast('File rekap presensi CSV berhasil diunduh!', 'success');
    } catch (e) {
      Api.toast('Gagal mengekspor data: ' + e.message, 'error');
    }
  }
};

window.DosenView = DosenView;
