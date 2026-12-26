/**
 * DEL-MediCare - Authentication & Session Management
 * Modern Responsive Split-Screen Gateway (50:50 Ratio, Klinik Pratama Yayasan Del & IT Del)
 * Roles are strictly provisioned by the System Administrator.
 */

/**
 * ============================================================================
 * KONFIGURASI GAMBAR & ASET PORTAL MASUK DEL-MEDICARE
 * ============================================================================
 * 1. bgKlinik      : Foto gedung Klinik Pratama Yayasan Del & armada shuttle
 * 2. logoDel       : Logo resmi Yayasan Del / Institut Teknologi Del
 * 3. logoKlinikDel : Logo resmi Klinik Pratama IT Del
 * ============================================================================
 */
const PORTAL_ASSETS = {
  bgKlinik: (window.PORTAL_ASSETS && window.PORTAL_ASSETS.bgKlinik) || '/images/bg-klinik-del.jpg',
  logoDel: (window.PORTAL_ASSETS && window.PORTAL_ASSETS.logoDel) || '/images/logo-del.png',
  logoKlinikDel: (window.PORTAL_ASSETS && window.PORTAL_ASSETS.logoKlinikDel) || '/images/logo-klinik-del.png'
};

const Auth = {
  user: null,

  getUser() {
    if (!this.user) {
      const stored = localStorage.getItem('medicare_user');
      if (stored) {
        try { this.user = JSON.parse(stored); } catch (e) {}
      }
    }
    return this.user;
  },

  setUser(userData) {
    this.user = userData;
    if (userData) {
      localStorage.setItem('medicare_user', JSON.stringify(userData));
    } else {
      localStorage.removeItem('medicare_user');
    }
  },

  isLoggedIn() {
    return !!Api.getToken() && !!this.getUser();
  },

  getRoleDisplayName(role) {
    const map = {
      mahasiswa: 'Mahasiswa',
      driver: 'Driver',
      klinik: 'Klinik',
      keasramaan: 'Keasramaan',
      dosen: 'Dosen'
    };
    return map[role] || (role || 'Pengguna');
  },

  async init() {
    const token = Api.getToken();
    if (token) {
      try {
        const res = await Api.get('/auth/me');
        if (res && res.data) {
          this.setUser(res.data);
          Api.updateStatusDot(true);
        }
      } catch (err) {
        console.warn('Token tidak valid atau kedaluwarsa:', err);
        Api.setToken(null);
        this.setUser(null);
      }
    }
  },

  async login(role, username, password) {
    try {
      const res = await Api.post('/auth/login', { role, username, password });
      if (res && res.data) {
        Api.setToken(res.data.token);
        this.setUser(res.data.user);
        if (window.App) window.App.activeTab = 'dashboard';
        Api.toast(`Selamat datang, ${res.data.user.name}!`, 'success');
        window.App.render();
        return true;
      }
    } catch (err) {
      Api.toast(err.message, 'error');
      return false;
    }
  },

  async logout() {
    try {
      await Api.post('/auth/logout');
    } catch (e) {
      // Abaikan error saat logout
    } finally {
      Api.setToken(null);
      this.setUser(null);
      if (window.App) window.App.activeTab = 'dashboard';
      Api.toast('Anda telah keluar dari sistem DEL-MediCare.', 'info');
      window.App.render();
    }
  },

  getInitials(name = '') {
    const parts = String(name || 'U').trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return String(name || 'DM').trim().slice(0, 2).toUpperCase();
  },

  toggleProfileDropdown() {
    const dd = document.getElementById('user-profile-dropdown');
    if (dd) dd.classList.toggle('hidden');
  },

  renderHeader() {
    const authSection = document.getElementById('auth-section');
    const mobileUserBadge = document.getElementById('mobile-user-badge');
    const notifWrapper = document.getElementById('notif-wrapper');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const user = this.getUser();

    if (user) {
      if (notifWrapper) notifWrapper.classList.remove('hidden');
      if (mobileMenuBtn) mobileMenuBtn.classList.remove('hidden');

      const roleLabel = this.getRoleDisplayName(user.role);
      const initials = this.getInitials(user.name);
      const subtitleText = user.role === 'driver' && (user.identifier || user.username)
        ? `${roleLabel} &bull; ${user.identifier || user.username}`
        : `DEL-MediCare &bull; ${roleLabel}`;

      if (authSection) {
        authSection.innerHTML = `
          <div class="relative">
            <button type="button" id="user-profile-btn" onclick="window.Auth.toggleProfileDropdown()" class="flex items-center gap-2 min-h-[44px] shrink-0 pl-1 pr-1.5 sm:pr-2 py-1 rounded-xl hover:bg-slate-50 transition-colors focus:outline-none" title="${user.name} (${roleLabel})">
              <span class="w-9 h-9 rounded-full bg-teal-50 border border-teal-200/70 text-[#0D9488] font-bold text-sm flex items-center justify-center shrink-0">
                ${initials}
              </span>
              <span class="hidden md:block text-left leading-tight">
                <span class="block text-xs font-bold text-slate-800 max-w-[140px] truncate">${user.name}</span>
                <span class="block text-[11px] font-medium text-slate-500">${subtitleText}</span>
              </span>
              <i data-lucide="chevron-down" class="w-3.5 h-3.5 text-slate-400"></i>
            </button>

            <div id="user-profile-dropdown" class="hidden absolute right-0 mt-2 w-64 bg-white text-[#0F172A] rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden">
              <div class="px-4 py-3 bg-slate-50 border-b border-slate-100">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-bold text-[#0F172A] truncate">${user.name}</span>
                  <span class="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-teal-50 text-[#0D9488] border border-teal-200/70 shrink-0">${roleLabel}</span>
                </div>
                <div class="text-[11px] text-[#64748B] font-mono mt-0.5">${user.identifier || user.username}</div>
              </div>
              <div class="py-1.5 text-xs">
                <button type="button" onclick="window.Auth.toggleProfileDropdown(); window.App.openContactModal();" class="w-full px-4 py-2 text-left text-slate-700 hover:bg-teal-50/70 hover:text-[#0D9488] flex items-center gap-2.5 transition">
                  <i data-lucide="phone-call" class="w-4 h-4 text-[#0D9488]"></i>
                  <span>Kontak &amp; Lokasi Klinik</span>
                </button>
                <button type="button" onclick="window.Auth.toggleProfileDropdown(); window.App.showPublicVerifyPrompt();" class="w-full px-4 py-2 text-left text-slate-700 hover:bg-teal-50/70 hover:text-[#0D9488] flex items-center gap-2.5 transition">
                  <i data-lucide="shield-check" class="w-4 h-4 text-[#0D9488]"></i>
                  <span>Cek Keaslian e-Surat</span>
                </button>
                <div class="my-1 border-t border-slate-100"></div>
                <button type="button" onclick="window.Auth.logout()" class="w-full px-4 py-2 text-left text-rose-600 hover:bg-rose-50 font-semibold flex items-center gap-2.5 transition">
                  <i data-lucide="log-out" class="w-4 h-4"></i>
                  <span>Keluar</span>
                </button>
              </div>
            </div>
          </div>
        `;
        if (window.lucide) window.lucide.createIcons({ root: authSection });
      }

      if (mobileUserBadge) {
        mobileUserBadge.innerHTML = `
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-9 h-9 rounded-full bg-teal-50 border border-teal-200/70 text-[#0D9488] font-bold text-xs flex items-center justify-center shrink-0">${initials}</span>
            <div class="min-w-0">
              <div class="text-xs font-bold text-slate-900 truncate">
                ${user.name} <span class="text-slate-300 font-normal">&bull;</span> <span class="text-[#0D9488] font-semibold">${roleLabel}</span>
              </div>
              <div class="text-[10px] text-slate-500 font-mono">${user.identifier || user.username}</div>
            </div>
          </div>
          <button type="button" onclick="window.Auth.logout()" class="px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 text-[11px] font-semibold flex items-center gap-1 shrink-0 transition">
            <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
            <span>Keluar</span>
          </button>
        `;
        if (window.lucide) window.lucide.createIcons({ root: mobileUserBadge });
      }
    } else {
      if (notifWrapper) notifWrapper.classList.add('hidden');
      if (mobileMenuBtn) mobileMenuBtn.classList.add('hidden');
      if (authSection) {
        authSection.innerHTML = `
          <button type="button" onclick="window.App.setView('login')" class="px-4 py-2 bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold rounded-xl shadow-sm transition flex items-center gap-1.5">
            <i data-lucide="log-in" class="w-3.5 h-3.5"></i>
            <span>Masuk</span>
          </button>
        `;
        if (window.lucide) window.lucide.createIcons({ root: authSection });
      }
    }
  },

  /**
   * Screen 0 — Split-Screen Login Gateway (Klinik Pratama Yayasan Del — Hijau Medis #2F7D57 / #4A926B)
   */
  renderLoginForm() {
    return `
      <div class="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-[#F8FAFC] text-[#0F172A] relative overflow-x-hidden selection:bg-emerald-100 selection:text-emerald-900">

        <!-- ================================================================= -->
        <!-- LEFT PANEL: Visual Gedung Klinik Pratama Yayasan Del              -->
        <!-- ================================================================= -->
        <div class="relative w-full h-44 sm:h-56 lg:h-auto lg:min-h-screen overflow-hidden rounded-b-3xl lg:rounded-none flex flex-col justify-between p-5 sm:p-6 lg:p-10 xl:p-12 bg-slate-200">
          <!-- Background Photo -->
          <img src="${PORTAL_ASSETS.bgKlinik}" alt="Gedung Klinik Pratama Yayasan Del" class="absolute inset-0 w-full h-full object-cover" onerror="this.src='/frontend/images/bg-klinik-del.jpg'">

          <!-- Subtle Gradient Overlays (Solid, Anti-Flicker, No Blur) -->
          <div class="absolute inset-0 bg-gradient-to-b from-slate-900/25 via-transparent to-transparent pointer-events-none"></div>
          <div class="hidden lg:block absolute inset-0 bg-gradient-to-t from-white via-white/90 via-40% to-transparent pointer-events-none"></div>
          <div class="lg:hidden absolute inset-0 bg-gradient-to-t from-slate-900/35 to-transparent pointer-events-none"></div>

          <!-- Top-Left Clinic Badge -->
          <div class="relative z-10">
            <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 shadow-sm text-xs font-bold text-[#0F172A]">
              <span class="w-2 h-2 rounded-full bg-[#2F7D57]"></span>
              <span>Klinik Pratama Yayasan Del</span>
            </span>
          </div>

          <!-- Bottom Headline & 2 Compact Info Cards (Desktop) -->
          <div class="hidden lg:flex flex-col gap-5 relative z-10 max-w-xl">
            <h1 class="text-3xl xl:text-4xl font-extrabold text-[#0F172A] leading-tight tracking-tight">
              Akses Layanan Kesehatan Kampus Jadi Lebih Mudah &amp; Cepat
            </h1>

            <div class="grid grid-cols-2 gap-4">
              <div class="bg-white rounded-xl p-4 border border-slate-200/80 shadow-soft flex items-start gap-3">
                <div class="w-9 h-9 rounded-lg bg-[#ECFDF5] text-[#2F7D57] flex items-center justify-center shrink-0">
                  <i data-lucide="map-pin" class="w-4 h-4"></i>
                </div>
                <div class="min-w-0">
                  <div class="text-xs font-bold text-[#0F172A]">Siaga Darurat Kampus</div>
                  <p class="text-[11px] text-slate-600 leading-relaxed mt-0.5">
                    Layanan ambulans &amp; shuttle medis kampus siaga setiap saat.
                  </p>
                </div>
              </div>

              <div class="bg-white rounded-xl p-4 border border-slate-200/80 shadow-soft flex items-start gap-3">
                <div class="w-9 h-9 rounded-lg bg-[#ECFDF5] text-[#2F7D57] flex items-center justify-center shrink-0">
                  <i data-lucide="ambulance" class="w-4 h-4"></i>
                </div>
                <div class="min-w-0">
                  <div class="text-xs font-bold text-[#0F172A]">Penjemputan Medis</div>
                  <p class="text-[11px] text-slate-600 leading-relaxed mt-0.5">
                    Penjemputan medis darurat terkoordinasi antar asrama &amp; poliklinik.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ================================================================= -->
        <!-- RIGHT PANEL: Portal Masuk Terpadu                                 -->
        <!-- ================================================================= -->
        <div class="relative flex flex-col justify-between bg-[#F8FAFC] px-4 pt-5 pb-12 sm:px-8 sm:py-8 lg:px-10 xl:px-14 lg:min-h-screen">

          <!-- Top Branding Strip (Right-aligned on desktop, centered on mobile) -->
          <div class="flex items-center justify-center lg:justify-end gap-2.5 sm:gap-3">
            <img src="${PORTAL_ASSETS.logoDel}" alt="Logo Yayasan Del" class="h-9 w-9 sm:h-10 sm:w-10 object-contain shrink-0" onerror="this.src='/frontend/images/yayasan-del.png'">
            <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#2F7D57] text-white flex items-center justify-center shadow-xs shrink-0">
              <i data-lucide="heart-pulse" class="w-5 h-5"></i>
            </div>
            <div class="text-left leading-tight">
              <div class="text-sm sm:text-base font-bold text-[#0F172A] tracking-tight">Institut Teknologi Del</div>
              <div class="text-[11px] font-medium text-slate-500">DEL-MediCare &bull; Layanan Kesehatan Kampus</div>
            </div>
          </div>

          <!-- Centered Login Card -->
          <div class="bg-white rounded-3xl shadow-soft border border-slate-200/80 p-6 sm:p-8 max-w-[472px] w-full mx-auto my-5 lg:my-auto space-y-5">
            <div>
              <h2 class="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">Portal Masuk Terpadu</h2>
              <p class="text-xs sm:text-sm text-slate-500 mt-1">Silakan pilih peran dan masukkan akun Anda.</p>
            </div>

            <!-- 5 Role Selector Buttons -->
            <div class="space-y-2">
              <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500">PILIH PERAN PENGGUNA</label>
              <div class="grid grid-cols-3 sm:grid-cols-5 gap-2 sm:gap-1.5" id="role-selector-group">
                <button type="button" onclick="window.Auth.selectRole('mahasiswa')" class="role-btn min-h-[58px] px-1.5 py-2 rounded-xl border-2 border-[#2F7D57] bg-[#ECFDF5] text-[#2F7D57] font-bold text-[11px] transition flex flex-col items-center justify-center gap-1.5" data-role="mahasiswa">
                  <i data-lucide="graduation-cap" class="w-4 h-4 text-[#2F7D57] shrink-0"></i>
                  <span class="leading-tight whitespace-nowrap">Mahasiswa</span>
                </button>
                <button type="button" onclick="window.Auth.selectRole('driver')" class="role-btn min-h-[58px] px-1.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-[#4A926B] hover:text-[#2F7D57] font-medium text-[11px] transition flex flex-col items-center justify-center gap-1.5" data-role="driver">
                  <i data-lucide="car" class="w-4 h-4 text-slate-400 shrink-0"></i>
                  <span class="leading-tight whitespace-nowrap">Driver</span>
                </button>
                <button type="button" onclick="window.Auth.selectRole('klinik')" class="role-btn min-h-[58px] px-1.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-[#4A926B] hover:text-[#2F7D57] font-medium text-[11px] transition flex flex-col items-center justify-center gap-1.5" data-role="klinik">
                  <i data-lucide="stethoscope" class="w-4 h-4 text-slate-400 shrink-0"></i>
                  <span class="leading-tight whitespace-nowrap">Klinik</span>
                </button>
                <button type="button" onclick="window.Auth.selectRole('keasramaan')" class="role-btn min-h-[58px] px-1.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-[#4A926B] hover:text-[#2F7D57] font-medium text-[11px] transition flex flex-col items-center justify-center gap-1.5" data-role="keasramaan">
                  <i data-lucide="home" class="w-4 h-4 text-slate-400 shrink-0"></i>
                  <span class="leading-tight whitespace-nowrap">Keasramaan</span>
                </button>
                <button type="button" onclick="window.Auth.selectRole('dosen')" class="role-btn min-h-[58px] px-1.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-[#4A926B] hover:text-[#2F7D57] font-medium text-[11px] transition flex flex-col items-center justify-center gap-1.5" data-role="dosen">
                  <i data-lucide="book-open" class="w-4 h-4 text-slate-400 shrink-0"></i>
                  <span class="leading-tight whitespace-nowrap">Dosen</span>
                </button>
              </div>
              <input type="hidden" id="login-role" value="mahasiswa">
            </div>

            <!-- Login Form Inputs -->
            <form id="login-form" onsubmit="window.Auth.handleLoginSubmit(event)" class="space-y-4">
              <div class="space-y-1.5">
                <label id="username-label" for="login-username" class="block text-xs sm:text-sm font-semibold text-[#0F172A]">Username Mahasiswa / NIM:</label>
                <div class="relative">
                  <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <i data-lucide="user" class="w-4 h-4"></i>
                  </span>
                  <input type="text" id="login-username" required autocomplete="username"
                         class="w-full text-sm pl-10 pr-3.5 py-3 bg-white border border-slate-200 rounded-xl text-[#0F172A] placeholder-slate-400 focus:border-[#2F7D57] focus:ring-2 focus:ring-[#2F7D57]/20 focus:outline-none transition"
                         placeholder="Masukkan username atau NIM..." value="">
                </div>
              </div>

              <div class="space-y-1.5">
                <label for="login-password" class="block text-xs sm:text-sm font-semibold text-[#0F172A]">Kata Sandi:</label>
                <div class="relative">
                  <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <i data-lucide="lock" class="w-4 h-4"></i>
                  </span>
                  <input type="password" id="login-password" required autocomplete="current-password"
                         class="w-full text-sm pl-10 pr-10 py-3 bg-white border border-slate-200 rounded-xl text-[#0F172A] placeholder-slate-400 focus:border-[#2F7D57] focus:ring-2 focus:ring-[#2F7D57]/20 focus:outline-none transition"
                         placeholder="Masukkan kata sandi" value="">
                  <button type="button" onclick="window.Auth.togglePasswordVisibility()" class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-[#2F7D57] transition" title="Tampilkan sandi">
                    <i data-lucide="eye" id="password-toggle-icon" class="w-4 h-4"></i>
                  </button>
                </div>
              </div>

              <!-- Tombol Masuk Sekarang -->
              <div class="pt-1">
                <button type="submit" id="login-submit-btn"
                        class="w-full min-h-[46px] py-3 bg-[#4A926B] hover:bg-[#2F7D57] active:bg-[#256647] text-white font-bold text-sm rounded-xl shadow-sm transition flex items-center justify-center gap-2">
                  <span>Masuk Sekarang</span>
                </button>
              </div>
            </form>

            <!-- Bottom Utility Links -->
            <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs">
              <button type="button" onclick="window.DELMedicareSplash && window.DELMedicareSplash.replay()" class="inline-flex items-center gap-1.5 font-medium text-slate-500 hover:text-[#2F7D57] transition">
                <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
                <span>Putar Ulang Intro</span>
              </button>
              <button type="button" onclick="window.App.showPublicVerifyPrompt()" class="inline-flex items-center gap-1.5 font-semibold text-[#2F7D57] hover:underline transition">
                <i data-lucide="shield-check" class="w-3.5 h-3.5"></i>
                <span>Cek Keaslian e-Surat</span>
              </button>
            </div>
          </div>

          <!-- Footer Notice -->
          <div class="text-center text-[11px] leading-relaxed text-slate-400 pt-4">
            &copy; 2026 Institut Teknologi Del &bull; Klinik Pratama Yayasan Del
          </div>
        </div>

      </div>
    `;
  },

  /**
   * Shift input context & active button highlight on role selection
   */
  selectRole(role) {
    const inputRole = document.getElementById('login-role');
    if (inputRole) inputRole.value = role;

    const buttons = document.querySelectorAll('#role-selector-group .role-btn');
    buttons.forEach(btn => {
      const isSelected = btn.getAttribute('data-role') === role;
      const icon = btn.querySelector('svg, i');

      if (isSelected) {
        btn.className = 'role-btn min-h-[58px] px-1.5 py-2 rounded-xl border-2 border-[#2F7D57] bg-[#ECFDF5] text-[#2F7D57] font-bold text-[11px] transition flex flex-col items-center justify-center gap-1.5';
        if (icon) icon.setAttribute('class', 'w-4 h-4 text-[#2F7D57] shrink-0');
      } else {
        btn.className = 'role-btn min-h-[58px] px-1.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-[#4A926B] hover:text-[#2F7D57] font-medium text-[11px] transition flex flex-col items-center justify-center gap-1.5';
        if (icon) icon.setAttribute('class', 'w-4 h-4 text-slate-400 shrink-0');
      }
    });

    const usernameLabel = document.getElementById('username-label');
    const userInput = document.getElementById('login-username');
    const passInput = document.getElementById('login-password');

    if (usernameLabel && userInput) {
      if (role === 'mahasiswa') {
        usernameLabel.textContent = 'Username Mahasiswa / NIM:';
        userInput.placeholder = 'Masukkan username atau NIM...';
      } else if (role === 'driver') {
        usernameLabel.textContent = 'Username Driver / ID:';
        userInput.placeholder = 'Masukkan ID driver atau username...';
      } else if (role === 'klinik') {
        usernameLabel.textContent = 'Username Tenaga Medis / Dokter:';
        userInput.placeholder = 'Masukkan ID dokter / perawat...';
      } else if (role === 'keasramaan') {
        usernameLabel.textContent = 'Username Keasramaan / ID:';
        userInput.placeholder = 'Masukkan akun keasramaan...';
      } else if (role === 'dosen') {
        usernameLabel.textContent = 'Username Dosen / NIDN:';
        userInput.placeholder = 'Masukkan NIDN atau username...';
      }
    }

    if (userInput) userInput.value = '';
    if (passInput) passInput.value = '';

    if (window.lucide) {
      window.lucide.createIcons();
    }
  },

  togglePasswordVisibility() {
    const input = document.getElementById('login-password');
    const btn = input?.parentElement?.querySelector('button[type="button"]');
    if (!input || !btn) return;

    if (input.type === 'password') {
      input.type = 'text';
      btn.innerHTML = '<i data-lucide="eye-off" id="password-toggle-icon" class="w-4 h-4"></i>';
      btn.setAttribute('title', 'Sembunyikan sandi');
    } else {
      input.type = 'password';
      btn.innerHTML = '<i data-lucide="eye" id="password-toggle-icon" class="w-4 h-4"></i>';
      btn.setAttribute('title', 'Tampilkan sandi');
    }
    if (window.lucide) window.lucide.createIcons({ root: btn });
  },

  fillDemoAccount(role, username, password) {
    this.selectRole(role);
    const userInput = document.getElementById('login-username');
    const passInput = document.getElementById('login-password');
    if (userInput) userInput.value = username;
    if (passInput) passInput.value = password;
    if (typeof window.__DMC_BGM_PLAY__ === 'function') {
      window.__DMC_BGM_PLAY__();
    }
  },

  async handleLoginSubmit(e) {
    e.preventDefault();
    if (typeof window.__DMC_BGM_PLAY__ === 'function') {
      window.__DMC_BGM_PLAY__();
    }
    const role = document.getElementById('login-role').value;
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;

    const btn = document.getElementById('login-submit-btn');
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div><span>Memverifikasi Akses...</span>`;

    try {
      await this.login(role, username, password);
    } finally {
      btn.disabled = false;
      btn.innerHTML = originalText;
      if (window.lucide) window.lucide.createIcons({ root: btn });
    }
  }
};

window.Auth = Auth;
