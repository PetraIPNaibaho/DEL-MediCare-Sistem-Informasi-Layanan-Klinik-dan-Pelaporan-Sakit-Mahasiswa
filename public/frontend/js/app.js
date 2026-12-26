/**
 * DEL-MediCare - Main Application Controller & Router
 * Unified Soft Healthcare Mint-Emerald & Slate Daylight UI
 */

const App = {
  activeRole: null,
  activeTab: 'dashboard',
  isMobileMenuOpen: false,

  async init() {
    try {
      const currentUrlEl = document.getElementById('current-api-url');
      if (currentUrlEl) currentUrlEl.textContent = Config.getApiBaseUrl();

      // Inisialisasi autentikasi dengan batas waktu (failsafe max 2.5 detik)
      await Promise.race([
        Auth.init(),
        new Promise(resolve => setTimeout(resolve, 2500))
      ]);

      Api.testConnection();

      // Listener klik luar untuk dropdown notifikasi & user profile popover
      document.addEventListener('click', (e) => {
        const dropdown = document.getElementById('notif-dropdown');
        const notifBtn = document.getElementById('notif-bell-btn');
        if (dropdown && !dropdown.contains(e.target) && notifBtn && !notifBtn.contains(e.target)) {
          dropdown.classList.add('hidden');
          if (window.Notifications) Notifications.isOpen = false;
        }
        const profileDd = document.getElementById('user-profile-dropdown');
        const profileBtn = document.getElementById('user-profile-btn');
        if (profileDd && !profileDd.contains(e.target) && profileBtn && !profileBtn.contains(e.target)) {
          profileDd.classList.add('hidden');
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          this.closeModal();
          this.closeApiConfigModal();
          this.closeMobileMenu();
        }
      });

      const params = new URLSearchParams(window.location.search);
      if (params.has('signature') || params.has('verify')) {
        this.showPublicVerifyPrompt();
        return;
      }
    } catch (err) {
      console.warn('App initialization warning:', err);
    } finally {
      this.render();
    }
  },

  render() {
    // Pastikan tidak ada dark/night mode residual pada body
    document.body.classList.remove('driver-night-mode');

    Auth.renderHeader();
    const appView = document.getElementById('app-view');
    const roleNav = document.getElementById('role-nav');
    const globalHeader = document.getElementById('global-header');
    const globalFooter = document.getElementById('global-footer');
    const mainContent = document.getElementById('main-content');

    if (!Auth.isLoggedIn()) {
      this.closeMobileMenu();
      if (globalHeader) globalHeader.classList.add('hidden');
      if (globalFooter) globalFooter.classList.add('hidden');
      if (mainContent) mainContent.className = 'flex-1 w-full p-0 min-h-screen bg-[#F8FAFC] flex flex-col';
      document.body.className = 'bg-[#F8FAFC] text-[#0F172A] min-h-screen flex flex-col font-sans antialiased overflow-x-hidden relative selection:bg-emerald-100 selection:text-emerald-900';
      if (roleNav) {
        roleNav.classList.add('hidden');
        roleNav.innerHTML = '';
      }
      if (appView) {
        appView.className = 'w-full min-h-screen';
        appView.innerHTML = Auth.renderLoginForm();
        if (window.lucide) window.lucide.createIcons({ root: appView });
      }
      return;
    }

    if (globalHeader) globalHeader.classList.remove('hidden');
    if (globalFooter) globalFooter.classList.remove('hidden');
    if (mainContent) mainContent.className = 'flex-1 max-w-7xl w-full mx-auto px-4 py-5 pb-12 sm:px-6 lg:px-8 sm:py-8';
    document.body.className = 'bg-[#F4F8FA] text-[#0F172A] min-h-screen flex flex-col font-sans antialiased overflow-x-hidden selection:bg-teal-100 selection:text-teal-900';
    if (appView) appView.className = 'w-full';

    const user = Auth.getUser();
    this.activeRole = user.role;

    // Render navigation tabs (desktop + mobile drawer)
    this.renderNavTabs(user.role);

    // Inisialisasi notifikasi & live updates antar peran
    if (window.Notifications) Notifications.init();
    this.startLiveUpdates();

    // Render view role aktif (selalu ke dashboard jika tab tidak cocok)
    this.renderRoleView(this.activeTab);
  },

  startLiveUpdates() {
    if (this.liveUpdateTimer) clearInterval(this.liveUpdateTimer);
    this.liveUpdateTimer = setInterval(() => {
      const modalBackdrop = document.getElementById('modal-backdrop');
      const isModalOpen = modalBackdrop && !modalBackdrop.classList.contains('hidden');
      const activeTag = document.activeElement ? document.activeElement.tagName : '';
      const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag);
      if (Auth.isLoggedIn() && !isModalOpen && !isTyping && this.activeTab) {
        this.renderRoleView(this.activeTab, true);
      }
    }, 6000);
  },

  toggleMobileMenu() {
    const wrapper = document.getElementById('mobile-role-nav-wrapper');
    const icon = document.getElementById('mobile-menu-icon');
    if (!wrapper) return;

    this.isMobileMenuOpen = !this.isMobileMenuOpen;
    if (this.isMobileMenuOpen) {
      wrapper.classList.remove('hidden');
      if (icon) icon.setAttribute('data-lucide', 'x');
    } else {
      wrapper.classList.add('hidden');
      if (icon) icon.setAttribute('data-lucide', 'menu');
    }
    if (window.lucide) {
      const btn = document.getElementById('mobile-menu-btn');
      if (btn) window.lucide.createIcons({ root: btn });
    }
  },

  closeMobileMenu() {
    const wrapper = document.getElementById('mobile-role-nav-wrapper');
    const icon = document.getElementById('mobile-menu-icon');
    this.isMobileMenuOpen = false;
    if (wrapper) wrapper.classList.add('hidden');
    if (icon) {
      icon.setAttribute('data-lucide', 'menu');
      const btn = document.getElementById('mobile-menu-btn');
      if (btn && window.lucide) window.lucide.createIcons({ root: btn });
    }
  },

  renderNavTabs(role) {
    const roleNav = document.getElementById('role-nav');
    const mobileNav = document.getElementById('mobile-role-nav');

    let items = [];
    if (role === Config.ROLES.MAHASISWA) items = MahasiswaView.getNavItems();
    else if (role === Config.ROLES.DRIVER) items = DriverView.getNavItems();
    else if (role === Config.ROLES.KLINIK) items = KlinikView.getNavItems();
    else if (role === Config.ROLES.KEASRAMAAN) items = KeasramaanView.getNavItems();
    else if (role === Config.ROLES.DOSEN) items = DosenView.getNavItems();

    // Pastikan activeTab valid untuk role ini
    if (items.length > 0 && !items.some(i => i.id === this.activeTab)) {
      this.activeTab = items[0].id;
    }

    const renderDesktopButtons = () => {
      return items.map(item => {
        const isActive = this.activeTab === item.id;
        const activeClass = isActive
          ? 'bg-white text-[#0D9488] shadow-sm font-semibold'
          : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 font-medium';
        const badgeCount = Number(item.badge || 0);
        const badgeClass = isActive
          ? 'bg-teal-50 text-[#0D9488]'
          : 'bg-[#0D9488] text-white';
        return `
          <button type="button" onclick="window.App.switchTab('${item.id}')" class="px-4 py-2 rounded-lg text-sm transition-all duration-200 flex items-center gap-2 whitespace-nowrap ${activeClass}">
            <i data-lucide="${item.icon}" class="w-4 h-4 shrink-0"></i>
            <span>${item.label}</span>
            <span data-nav-badge="${item.id}" class="${badgeCount > 0 ? '' : 'hidden '}ml-0.5 min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold inline-flex items-center justify-center ${badgeClass}">${badgeCount}</span>
          </button>
        `;
      }).join('');
    };

    const renderMobileButtons = () => {
      return items.map(item => {
        const isActive = this.activeTab === item.id;
        const activeClass = isActive
          ? 'bg-teal-50 text-[#0D9488] font-semibold'
          : 'text-slate-600 hover:bg-slate-50 font-medium';
        const badgeCount = Number(item.badge || 0);
        return `
          <button type="button" onclick="window.App.switchTab('${item.id}')" class="w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition text-left ${activeClass}">
            <i data-lucide="${item.icon}" class="w-4 h-4 shrink-0"></i>
            <span>${item.label}</span>
            <span data-nav-badge-mobile="${item.id}" class="${badgeCount > 0 ? '' : 'hidden '}ml-auto min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold inline-flex items-center justify-center bg-[#0D9488] text-white">${badgeCount}</span>
          </button>
        `;
      }).join('');
    };

    if (roleNav) {
      // Keep `hidden lg:flex` intact so desktop pill nav never leaks on mobile screens
      roleNav.innerHTML = renderDesktopButtons();
      if (window.lucide) window.lucide.createIcons({ root: roleNav });
    }

    if (mobileNav) {
      mobileNav.innerHTML = renderMobileButtons();
      if (window.lucide) window.lucide.createIcons({ root: mobileNav });
    }
  },

  updateNavBadges(badgeMap = {}) {
    Object.entries(badgeMap).forEach(([tabId, rawCount]) => {
      const count = Number(rawCount || 0);
      const desktopBadge = document.querySelector(`[data-nav-badge="${tabId}"]`);
      if (desktopBadge) {
        desktopBadge.textContent = String(count);
        if (count > 0) desktopBadge.classList.remove('hidden');
        else desktopBadge.classList.add('hidden');
      }
      const mobileBadge = document.querySelector(`[data-nav-badge-mobile="${tabId}"]`);
      if (mobileBadge) {
        mobileBadge.textContent = String(count);
        if (count > 0) mobileBadge.classList.remove('hidden');
        else mobileBadge.classList.add('hidden');
      }
    });
  },

  switchTab(tabId) {
    this.activeTab = tabId;
    this.closeMobileMenu();
    this.renderNavTabs(this.activeRole);
    this.renderRoleView(tabId);
  },

  renderRoleView(tab, isSilent = false) {
    const appView = document.getElementById('app-view');
    const role = this.activeRole;

    if (role === Config.ROLES.MAHASISWA) {
      MahasiswaView.render(appView, tab, isSilent);
    } else if (role === Config.ROLES.DRIVER) {
      DriverView.render(appView, tab, isSilent);
    } else if (role === Config.ROLES.KLINIK) {
      KlinikView.render(appView, tab, isSilent);
    } else if (role === Config.ROLES.KEASRAMAAN) {
      KeasramaanView.render(appView, tab, isSilent);
    } else if (role === Config.ROLES.DOSEN) {
      DosenView.render(appView, tab, isSilent);
    }
  },

  navigateHome(e) {
    if (e) e.preventDefault();
    if (Auth.isLoggedIn()) {
      this.switchTab('dashboard');
    } else {
      this.render();
    }
  },

  setView(viewName) {
    if (viewName === 'login') {
      this.render();
    }
  },

  showPublicVerifyPrompt() {
    const globalHeader = document.getElementById('global-header');
    const globalFooter = document.getElementById('global-footer');
    const mainContent = document.getElementById('main-content');
    if (globalHeader) globalHeader.classList.remove('hidden');
    if (globalFooter) globalFooter.classList.remove('hidden');
    if (mainContent) mainContent.className = 'flex-1 max-w-7xl w-full mx-auto px-4 py-5 pb-12 sm:px-6 lg:px-8 sm:py-8';
    document.body.className = 'bg-[#F4F8FA] text-[#0F172A] min-h-screen flex flex-col font-sans antialiased overflow-x-hidden selection:bg-teal-100 selection:text-teal-900';
    const appView = document.getElementById('app-view');
    PublicVerifyView.render(appView);
  },

  openContactModal() {
    const modalBackdrop = document.getElementById('modal-backdrop');
    const modalBox = document.getElementById('modal-box');
    if (!modalBackdrop || !modalBox || !window.ECourseUI) return;

    modalBox.className = 'bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-scale-up border border-slate-200/80';
    modalBox.innerHTML = ECourseUI.renderContactModalContent();
    modalBackdrop.classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons({ root: modalBox });
  },

  // Modal Helpers
  closeModal() {
    if (window.PickupChat && typeof window.PickupChat.closePolling === 'function') {
      window.PickupChat.closePolling();
    }
    const backdrop = document.getElementById('modal-backdrop');
    if (backdrop) backdrop.classList.add('hidden');
  },

  // API Config Modal Helpers
  openApiConfigModal() {
    const modal = document.getElementById('api-config-modal');
    const input = document.getElementById('input-api-url');
    if (input) input.value = Config.getApiBaseUrl();
    if (modal) modal.classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons({ root: modal });
  },

  closeApiConfigModal() {
    const modal = document.getElementById('api-config-modal');
    if (modal) modal.classList.add('hidden');
  },

  setApiUrl(url) {
    const input = document.getElementById('input-api-url');
    if (input) input.value = url;
  },

  async saveApiUrl() {
    const input = document.getElementById('input-api-url');
    if (input && input.value) {
      Config.setApiBaseUrl(input.value);
      const currentUrlEl = document.getElementById('current-api-url');
      if (currentUrlEl) currentUrlEl.textContent = Config.getApiBaseUrl();

      Api.toast('URL API berhasil disimpan! Mengecek koneksi...', 'info');
      this.closeApiConfigModal();

      const isOk = await Api.testConnection();
      if (isOk) {
        Api.toast('Koneksi ke backend Laravel berhasil terhubung!', 'success');
      } else {
        Api.toast('Peringatan: Gagal terhubung ke endpoint tersebut. Pastikan server Laravel aktif.', 'warning');
      }

      this.render();
    }
  }
};

window.App = App;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    App.init();
  });
} else {
  App.init();
}
