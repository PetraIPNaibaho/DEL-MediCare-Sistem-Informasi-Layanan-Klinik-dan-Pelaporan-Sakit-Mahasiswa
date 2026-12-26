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
   * Screen 0 — Split-Screen Login Gateway (eCourse Institut Teknologi Del Academic Aesthetic)
   */
  renderLoginForm() {
    return `
      <div class="min-h-screen w-full flex flex-col lg:flex-row bg-white text-[#1E293B] selection:bg-[#DCE5F7] selection:text-[#1E315E] relative overflow-x-hidden">

        <!-- ================================================================= -->
        <!-- LEFT PANEL (50%): Deep Violet-Indigo to Royal Blue Academic Hero  -->
        <!-- ================================================================= -->
        <div class="ecourse-login-gradient relative w-full lg:w-1/2 min-h-fit sm:min-h-[400px] lg:min-h-screen flex items-center justify-center px-5 pt-6 pb-10 sm:px-14 sm:py-14 lg:px-16 xl:px-24 rounded-b-3xl sm:rounded-none overflow-hidden text-white">
          <div class="relative z-10 w-full max-w-md space-y-1.5 sm:space-y-5 text-center sm:text-left">
            <p class="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-blue-100/85">
              MARTUHAN &middot; MARROHA &middot; MARBISUK
            </p>

            <div class="space-y-1.5">
              <h1 class="text-2xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
                DEL-MediCare
              </h1>
              <p class="hidden sm:block text-lg sm:text-xl font-semibold text-white/95">
                Institut Teknologi Del
              </p>
            </div>

            <p class="hidden sm:block text-sm sm:text-[15px] text-blue-100/90 leading-relaxed max-w-md">
              Sistem Informasi Layanan Klinik Pratama &amp; Pelaporan Sakit Mahasiswa kampus IT Del di Laguboti, Toba &mdash; Sumatera Utara.
            </p>
          </div>
        </div>

        <!-- ================================================================= -->
        <!-- RIGHT PANEL (50%): Clean White Centered Login Card (eCourse Style)-->
        <!-- ================================================================= -->
        <div class="relative z-10 -mt-5 sm:mt-0 w-full lg:w-1/2 flex-1 lg:min-h-screen flex flex-col justify-between bg-white rounded-t-3xl sm:rounded-none shadow-[0_-8px_24px_rgba(15,23,42,0.08)] sm:shadow-none px-5 pt-6 pb-12 sm:px-12 sm:py-10 lg:px-16">
          <div class="w-full max-w-[420px] mx-auto my-auto space-y-5 sm:space-y-6">

            <!-- Institutional Header: Logo del + Institut Teknologi Del -->
            <div class="flex items-center justify-center gap-3 pb-1">
              <div class="h-10 w-10 sm:h-12 sm:w-12 shrink-0 flex items-center justify-center">
                <img src="${PORTAL_ASSETS.logoDel}" alt="Logo Institut Teknologi Del" class="max-h-full max-w-full object-contain" onerror="this.src='/frontend/images/yayasan-del.png'">
              </div>
              <div class="text-left leading-tight">
                <div class="text-base sm:text-xl font-bold text-[#1E293B] tracking-tight">Institut Teknologi Del</div>
                <div class="text-xs font-medium text-[#64748B]">MarTuhan, Marroha, Marbisuk</div>
              </div>
            </div>

            <!-- Welcome Heading -->
            <div class="space-y-1">
              <h2 class="text-2xl sm:text-[26px] font-bold text-[#2B2660] tracking-tight">Selamat Datang</h2>
              <p class="text-xs sm:text-sm text-[#64748B]">Masuk ke portal DEL-MediCare Institut Teknologi Del</p>
            </div>

            <!-- Clean Horizontal Role Selector Tabs (3+2 Centered on Mobile, 5-Col Grid on Desktop) -->
            <div class="space-y-1.5">
              <label class="block text-xs font-medium text-[#64748B]">Peran Pengguna</label>
              <div class="flex flex-wrap justify-center gap-2 sm:grid sm:grid-cols-5 sm:gap-1.5" id="role-selector-group">
                <button type="button" onclick="window.Auth.selectRole('mahasiswa')" class="role-btn w-[calc(33.333%-0.4rem)] sm:w-auto px-2 py-2.5 sm:px-1 sm:py-2 rounded-xl sm:rounded-md border-2 border-[#35539E] bg-[#EEF2FB] text-[#35539E] font-semibold text-xs sm:text-[11px] transition flex flex-col items-center justify-center gap-1.5 sm:gap-1 min-w-0" data-role="mahasiswa">
                  <i data-lucide="graduation-cap" class="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#35539E] shrink-0"></i>
                  <span class="leading-tight sm:truncate">Mahasiswa</span>
                </button>
                <button type="button" onclick="window.Auth.selectRole('driver')" class="role-btn w-[calc(33.333%-0.4rem)] sm:w-auto px-2 py-2.5 sm:px-1 sm:py-2 rounded-xl sm:rounded-md border border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#93B2E4] hover:text-[#35539E] font-medium text-xs sm:text-[11px] transition flex flex-col items-center justify-center gap-1.5 sm:gap-1 min-w-0" data-role="driver">
                  <i data-lucide="car" class="w-4 h-4 sm:w-3.5 sm:h-3.5 text-slate-400 shrink-0"></i>
                  <span class="leading-tight sm:truncate">Driver</span>
                </button>
                <button type="button" onclick="window.Auth.selectRole('klinik')" class="role-btn w-[calc(33.333%-0.4rem)] sm:w-auto px-2 py-2.5 sm:px-1 sm:py-2 rounded-xl sm:rounded-md border border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#93B2E4] hover:text-[#35539E] font-medium text-xs sm:text-[11px] transition flex flex-col items-center justify-center gap-1.5 sm:gap-1 min-w-0" data-role="klinik">
                  <i data-lucide="stethoscope" class="w-4 h-4 sm:w-3.5 sm:h-3.5 text-slate-400 shrink-0"></i>
                  <span class="leading-tight sm:truncate">Klinik</span>
                </button>
                <button type="button" onclick="window.Auth.selectRole('keasramaan')" class="role-btn w-[calc(33.333%-0.4rem)] sm:w-auto px-2 py-2.5 sm:px-1 sm:py-2 rounded-xl sm:rounded-md border border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#93B2E4] hover:text-[#35539E] font-medium text-xs sm:text-[11px] transition flex flex-col items-center justify-center gap-1.5 sm:gap-1 min-w-0" data-role="keasramaan">
                  <i data-lucide="home" class="w-4 h-4 sm:w-3.5 sm:h-3.5 text-slate-400 shrink-0"></i>
                  <span class="leading-tight sm:truncate">Keasramaan</span>
                </button>
                <button type="button" onclick="window.Auth.selectRole('dosen')" class="role-btn w-[calc(33.333%-0.4rem)] sm:w-auto px-2 py-2.5 sm:px-1 sm:py-2 rounded-xl sm:rounded-md border border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#93B2E4] hover:text-[#35539E] font-medium text-xs sm:text-[11px] transition flex flex-col items-center justify-center gap-1.5 sm:gap-1 min-w-0" data-role="dosen">
                  <i data-lucide="book-open" class="w-4 h-4 sm:w-3.5 sm:h-3.5 text-slate-400 shrink-0"></i>
                  <span class="leading-tight sm:truncate">Dosen</span>
                </button>
              </div>
              <input type="hidden" id="login-role" value="mahasiswa">
            </div>

            <!-- Login Form Inputs -->
            <form id="login-form" onsubmit="window.Auth.handleLoginSubmit(event)" class="space-y-4">
              <div class="space-y-1.5">
                <label id="username-label" for="login-username" class="block text-xs sm:text-sm font-medium text-[#1E293B]">Username atau NIM</label>
                <input type="text" id="login-username" required autocomplete="username"
                       class="w-full text-sm px-3.5 py-3 sm:py-2.5 bg-white border border-[#CBD5E1] rounded-xl sm:rounded-md text-[#1E293B] placeholder-slate-400 focus:border-[#35539E] focus:ring-2 focus:ring-[#35539E]/20 focus:outline-none transition"
                       placeholder="Masukkan username atau NIM..." value="">
              </div>

              <div class="space-y-1.5">
                <label for="login-password" class="block text-xs sm:text-sm font-medium text-[#1E293B]">Kata Sandi</label>
                <div class="relative">
                  <input type="password" id="login-password" required autocomplete="current-password"
                         class="w-full text-sm pl-3.5 pr-10 py-3 sm:py-2.5 bg-white border border-[#CBD5E1] rounded-xl sm:rounded-md text-[#1E293B] placeholder-slate-400 focus:border-[#35539E] focus:ring-2 focus:ring-[#35539E]/20 focus:outline-none transition"
                         placeholder="Masukkan kata sandi" value="">
                  <button type="button" onclick="window.Auth.togglePasswordVisibility()" class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-[#35539E] transition" title="Tampilkan sandi">
                    <i data-lucide="eye" id="password-toggle-icon" class="w-4 h-4"></i>
                  </button>
                </div>
              </div>

              <!-- Tombol Masuk -->
              <div class="pt-1">
                <button type="submit" id="login-submit-btn"
                        class="w-full py-3 sm:py-0 sm:h-11 bg-[#35539E] hover:bg-[#2B468B] active:bg-[#243B73] text-white font-semibold text-sm rounded-xl sm:rounded-md shadow-xs transition flex items-center justify-center gap-2">
                  <span>Masuk</span>
                </button>
              </div>
            </form>

          </div>

          <!-- Footer Notice -->
          <div class="text-center text-[11px] leading-relaxed text-slate-400 pt-8 pb-2 sm:pt-6 sm:pb-0">
            &copy; 2026 Institut Teknologi Del &mdash; DEL-MediCare | Klinik Pratama Yayasan Del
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
        btn.className = 'role-btn w-[calc(33.333%-0.4rem)] sm:w-auto px-2 py-2.5 sm:px-1 sm:py-2 rounded-xl sm:rounded-md border-2 border-[#35539E] bg-[#EEF2FB] text-[#35539E] font-semibold text-xs sm:text-[11px] transition flex flex-col items-center justify-center gap-1.5 sm:gap-1 min-w-0';
        if (icon) icon.setAttribute('class', 'w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#35539E] shrink-0');
      } else {
        btn.className = 'role-btn w-[calc(33.333%-0.4rem)] sm:w-auto px-2 py-2.5 sm:px-1 sm:py-2 rounded-xl sm:rounded-md border border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#93B2E4] hover:text-[#35539E] font-medium text-xs sm:text-[11px] transition flex flex-col items-center justify-center gap-1.5 sm:gap-1 min-w-0';
        if (icon) icon.setAttribute('class', 'w-4 h-4 sm:w-3.5 sm:h-3.5 text-slate-400 shrink-0');
      }
    });

    const usernameLabel = document.getElementById('username-label');
    const userInput = document.getElementById('login-username');
    const passInput = document.getElementById('login-password');

    if (usernameLabel && userInput) {
      if (role === 'mahasiswa') {
        usernameLabel.textContent = 'Username atau NIM';
        userInput.placeholder = 'Masukkan username atau NIM...';
      } else if (role === 'driver') {
        usernameLabel.textContent = 'Username Driver / ID Transportasi';
        userInput.placeholder = 'Masukkan ID driver atau username...';
      } else if (role === 'klinik') {
        usernameLabel.textContent = 'Username Tenaga Medis / Dokter';
        userInput.placeholder = 'Masukkan ID dokter / perawat...';
      } else if (role === 'keasramaan') {
        usernameLabel.textContent = 'Username Keasramaan / ID';
        userInput.placeholder = 'Masukkan akun keasramaan...';
      } else if (role === 'dosen') {
        usernameLabel.textContent = 'Username Dosen / NIDN';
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
