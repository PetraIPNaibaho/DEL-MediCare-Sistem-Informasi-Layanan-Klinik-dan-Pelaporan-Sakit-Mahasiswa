/**
 * DEL-MediCare - Global Configuration & Constants
 */

const Config = {
  // Ambil custom API URL dari localStorage atau auto-detect dari server
  getApiBaseUrl() {
    // 1. Jika diinjeksi langsung oleh Laravel Blade (Satu Kesatuan / Monolith)
    if (window.LARAVEL_API_URL) {
      return window.LARAVEL_API_URL.replace(/\/+$/, '');
    }

    const loc = window.location;
    const saved = localStorage.getItem('medicare_api_url');
    if (saved) {
      const isStaleLocalhost =
        loc.protocol === 'https:' &&
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(saved);
      if (!isStaleLocalhost) {
        return saved.replace(/\/+$/, '');
      }
      localStorage.removeItem('medicare_api_url');
    }

    // 2. Auto-detect jika diakses via subdirektori /public/
    if (loc.pathname.includes('/public')) {
      const publicBase = loc.pathname.substring(0, loc.pathname.indexOf('/public') + 7);
      return `${loc.origin}${publicBase}/api`;
    }

    // 3. Gunakan origin aktif (HTTPS production maupun server lokal) atau relative path
    if (loc.origin && loc.protocol !== 'file:') {
      return `${loc.origin}/api`;
    }

    return '/api';
  },

  setApiBaseUrl(url) {
    if (!url) return;
    const cleanUrl = url.trim().replace(/\/+$/, '');
    localStorage.setItem('medicare_api_url', cleanUrl);
  },

  // 5 Role Sesuai DEL-MediCare Backend
  ROLES: {
    MAHASISWA: 'mahasiswa',
    DRIVER: 'driver',
    KLINIK: 'klinik',
    KEASRAMAAN: 'keasramaan',
    DOSEN: 'dosen'
  },

  // Pilihan Lokasi Penjemputan Resmi Kampus IT Del
  LOKASI_PENJEMPUTAN: [
    'Asrama Putra (Rusun 1 / Rusun 2 / Blok B)',
    'Asrama Putri (PN / Silo / Kana / Mamre)',
    'Gedung Kuliah (GD 5 / GD 7 / GD 9)',
    'Perpustakaan / Kantin / Audit',
    'Lainnya'
  ],

  // Status mapping & warna badge (Soft Healthcare Mint-Emerald & Slate Daylight Palette)
  STATUS_BADGES: {
    WAITING: { label: 'Menunggu Konfirmasi Driver', color: 'bg-amber-50 text-amber-800 border-amber-200' },
    BATCHED: { label: 'Batch Terbentuk', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
    DRIVER_ACCEPTED: { label: 'Driver Ditugaskan', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
    DRIVER_ON_THE_WAY: { label: 'Driver Menuju Lokasi', color: 'bg-teal-50 text-teal-800 border-teal-200' },
    PICKED_UP: { label: 'Mahasiswa Dijemput', color: 'bg-teal-50 text-teal-800 border-teal-200' },
    AT_CLINIC: { label: 'Tiba di Klinik', color: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
    WAITING_EXAM: { label: 'Antre Periksa Klinik', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
    IN_EXAMINATION: { label: 'Sedang Diperiksa', color: 'bg-amber-50 text-amber-800 border-amber-200' },
    EXAM_COMPLETED: { label: 'Pemeriksaan Selesai', color: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
    SICK_CONFIRMED: { label: 'Dikonfirmasi Sakit', color: 'bg-rose-50 text-rose-800 border-rose-200' },
    E_SICK_LETTER_ISSUED: { label: 'e-Surat Diterbitkan', color: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
    RETURN_PENDING: { label: 'Menunggu Antar Pulang', color: 'bg-amber-50 text-amber-800 border-amber-200' },
    RETURNED: { label: 'Selesai Diantar Pulang', color: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
    COMPLETED: { label: 'Selesai Layanan', color: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
    CANCELLED: { label: 'Dibatalkan', color: 'bg-slate-100 text-slate-600 border-slate-200' },
    // Status Batch
    OPEN: { label: 'Mengumpulkan Mahasiswa', color: 'bg-amber-50 text-amber-800 border-amber-200' },
    PENDING: { label: 'Menunggu Driver', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
    ACCEPTED: { label: 'Driver Ditugaskan', color: 'bg-teal-50 text-teal-800 border-teal-200' },
    ON_TRIP: { label: 'Trip Berjalan', color: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
    RETURNING: { label: 'Return Trip Berjalan', color: 'bg-amber-50 text-amber-800 border-amber-200' }
  },

  getStatusBadgeClass(statusKey) {
    const key = (statusKey || '').toUpperCase();
    return (this.STATUS_BADGES[key] || { color: 'bg-slate-100 text-slate-800 border-slate-200' }).color;
  },

  getStatusBadge(statusKey) {
    const key = (statusKey || '').toUpperCase();
    const badge = this.STATUS_BADGES[key] || { label: statusKey, color: 'bg-slate-100 text-slate-800 border-slate-200' };
    return `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badge.color}">${badge.label}</span>`;
  }
};

window.Config = Config;
