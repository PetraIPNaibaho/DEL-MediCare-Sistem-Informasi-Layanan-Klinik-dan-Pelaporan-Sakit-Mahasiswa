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
      if (mainContent) mainContent.className = 'flex-1 w-full p-0 min-h-screen bg-white flex flex-col';
      document.body.className = 'bg-white text-[#1E293B] min-h-screen flex flex-col font-sans antialiased overflow-x-hidden relative selection:bg-[#DCE5F7] selection:text-[#1E315E]';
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
    if (mainContent) mainContent.className = 'flex-1 w-full px-4 sm:px-6 lg:px-8 py-6 max-w-[1360px] mx-auto';
    document.body.className = 'bg-[#F4F6F9] text-[#1E293B] min-h-screen flex flex-col font-sans antialiased overflow-x-hidden selection:bg-[#DCE5F7] selection:text-[#1E315E]';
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
      const roleButtons = items.map(item => {
        const isActive = this.activeTab === item.id;
        return `
          <button type="button" onclick="window.App.switchTab('${item.id}')" class="ecourse-nav-link ${isActive ? 'active' : ''}">
            <span>${item.label}</span>
          </button>
        `;
      }).join('');

      const staticLinks = `
        <a href="https://www.del.ac.id" target="_blank" rel="noopener noreferrer" class="ecourse-nav-link">
          <span>Situs resmi IT Del</span>
        </a>
        <button type="button" onclick="window.App.openContactModal()" class="ecourse-nav-link">
          <span>Kontak</span>
        </button>
      `;

      return roleButtons + staticLinks;
    };

    const renderMobileButtons = () => {
      const roleButtons = items.map(item => {
        const isActive = this.activeTab === item.id;
        const activeClass = isActive
          ? 'bg-white text-[#35539E] border-white font-semibold shadow-xs'
          : 'bg-white/10 text-white/95 border-white/15 hover:bg-white/20 font-medium';
        return `
          <button type="button" onclick="window.App.switchTab('${item.id}')" class="px-3.5 py-2.5 rounded-lg border transition flex items-center gap-2 text-xs text-left ${activeClass}">
            <i data-lucide="${item.icon}" class="w-4 h-4 shrink-0"></i>
            <span>${item.label}</span>
          </button>
        `;
      }).join('');

      const staticMobile = `
        <a href="https://www.del.ac.id" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2.5 rounded-lg border border-white/15 bg-white/10 text-white/95 hover:bg-white/20 transition flex items-center gap-2 text-xs font-medium">
          <i data-lucide="globe" class="w-4 h-4 shrink-0"></i>
          <span>Situs resmi IT Del</span>
        </a>
        <button type="button" onclick="window.App.closeMobileMenu(); window.App.openContactModal();" class="px-3.5 py-2.5 rounded-lg border border-white/15 bg-white/10 text-white/95 hover:bg-white/20 transition flex items-center gap-2 text-xs font-medium text-left">
          <i data-lucide="phone-call" class="w-4 h-4 shrink-0"></i>
          <span>Kontak &amp; Lokasi Klinik</span>
        </button>
      `;

      return roleButtons + staticMobile;
    };

    if (roleNav) {
      roleNav.classList.remove('hidden');
      roleNav.innerHTML = renderDesktopButtons();
      if (window.lucide) window.lucide.createIcons({ root: roleNav });
    }

    if (mobileNav) {
      mobileNav.innerHTML = renderMobileButtons();
      if (window.lucide) window.lucide.createIcons({ root: mobileNav });
    }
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
    if (mainContent) mainContent.className = 'flex-1 w-full px-4 sm:px-6 lg:px-8 py-6 max-w-[1360px] mx-auto';
    document.body.className = 'bg-[#F4F6F9] text-[#1E293B] min-h-screen flex flex-col font-sans antialiased overflow-x-hidden';
    const appView = document.getElementById('app-view');
    PublicVerifyView.render(appView);
  },

  openContactModal() {
    const modalBackdrop = document.getElementById('modal-backdrop');
    const modalBox = document.getElementById('modal-box');
    if (!modalBackdrop || !modalBox || !window.ECourseUI) return;

    modalBox.className = 'bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-scale-up border border-[#E2E8F0]';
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
