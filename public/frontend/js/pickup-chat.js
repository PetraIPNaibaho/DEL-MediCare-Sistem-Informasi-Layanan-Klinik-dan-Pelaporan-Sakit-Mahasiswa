/**
 * DEL-MediCare - Room Chat Konfirmasi Penjemputan (Mahasiswa ↔ Driver)
 * Lightweight polling chat modal/drawer backed by /api/requests/{id}/messages
 */

const PickupChat = {
  activeRequestId: null,
  pollTimer: null,
  lastCount: 0,

  QUICK_REPLIES: {
    driver: [
      'Saya sudah di depan gedung asrama, silakan turun.',
      'Armada dalam perjalanan (~3 menit lagi tiba).',
      'Mohon tunggu di lobi utama / depan gerbang asrama.'
    ],
    mahasiswa: [
      'Baik Pak, saya segera turun ke depan gedung.',
      'Saya menunggu di dekat pos pintu masuk asrama.',
      'Terima kasih Pak, mohon bantuan karena kondisi agak lemas.'
    ]
  },

  async open(requestId, subtitle = '') {
    this.closePolling();
    this.activeRequestId = requestId;
    this.lastCount = 0;

    const modalBox = document.getElementById('modal-box');
    const backdrop = document.getElementById('modal-backdrop');
    if (!modalBox || !backdrop) return;

    const user = window.Auth?.getUser() || {};
    const quickList = this.QUICK_REPLIES[user.role] || this.QUICK_REPLIES.mahasiswa;

    modalBox.innerHTML = `
      <div class="flex flex-col h-[82vh] max-h-[640px] bg-white">
        <!-- Header -->
        <div class="px-5 py-4 bg-emerald-50/90 border-b border-emerald-200/80 flex items-center justify-between gap-3 shrink-0">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <i data-lucide="message-square-text" class="w-5 h-5"></i>
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <h3 class="text-sm sm:text-base font-bold text-slate-900 truncate">Room Chat Penjemputan</h3>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1 shrink-0">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Live
                </span>
              </div>
              <p id="pickup-chat-subtitle" class="text-xs text-slate-600 truncate">${subtitle || 'Konfirmasi langsung antara Driver & Mahasiswa'}</p>
            </div>
          </div>
          <button type="button" onclick="window.PickupChat.close()" class="p-2 rounded-xl text-slate-500 hover:bg-white hover:text-slate-900 border border-transparent hover:border-slate-200 transition">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>

        <!-- Messages List -->
        <div id="pickup-chat-messages" class="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-slate-50/70">
          <div class="flex items-center justify-center py-10 text-xs text-slate-400 gap-2">
            <div class="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
            <span>Memuat percakapan...</span>
          </div>
        </div>

        <!-- Quick Replies + Input Composer -->
        <div class="p-3.5 sm:p-4 bg-white border-t border-slate-200/80 space-y-2.5 shrink-0">
          <div class="flex flex-wrap gap-1.5">
            ${quickList.map(txt => `
              <button type="button" onclick="window.PickupChat.sendQuick('${txt.replace(/'/g, "\\'")}')" class="px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition text-left">
                ${txt}
              </button>
            `).join('')}
          </div>

          <form onsubmit="window.PickupChat.handleSubmit(event)" class="flex items-center gap-2">
            <input type="text" id="pickup-chat-input" maxlength="500" required autocomplete="off"
              class="flex-1 text-xs sm:text-sm px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition"
              placeholder="Ketik pesan konfirmasi penjemputan...">
            <button type="submit" id="pickup-chat-send-btn" class="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition flex items-center gap-1.5 shrink-0">
              <i data-lucide="send" class="w-4 h-4"></i>
              <span class="hidden sm:inline">Kirim</span>
            </button>
          </form>
        </div>
      </div>
    `;

    backdrop.classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons({ root: modalBox });

    await this.fetchMessages(true);
    this.pollTimer = setInterval(() => this.fetchMessages(false), 3000);
  },

  async fetchMessages(forceScroll = false) {
    if (!this.activeRequestId) return;
    const container = document.getElementById('pickup-chat-messages');
    if (!container) {
      this.closePolling();
      return;
    }

    try {
      const res = await Api.get(`/requests/${this.activeRequestId}/messages`);
      const messages = res.data || [];
      const meta = res.meta || {};

      const subEl = document.getElementById('pickup-chat-subtitle');
      if (subEl && meta.kode) {
        subEl.textContent = `${meta.kode} • ${meta.pickup_location || 'Lokasi Jemput'} • ${meta.driver_name || 'Driver Siaga'}`;
      }

      if (messages.length === 0) {
        container.innerHTML = `
          <div class="text-center py-10 space-y-2">
            <div class="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
              <i data-lucide="messages-square" class="w-6 h-6"></i>
            </div>
            <p class="text-xs font-bold text-slate-700">Belum ada pesan konfirmasi</p>
            <p class="text-[11px] text-slate-500 max-w-xs mx-auto">Gunakan tombol pesan cepat di bawah atau ketik pesan untuk berkoordinasi mengenai titik jemput.</p>
          </div>
        `;
        if (window.lucide) window.lucide.createIcons({ root: container });
        return;
      }

      const shouldScroll = forceScroll || messages.length !== this.lastCount;
      this.lastCount = messages.length;

      container.innerHTML = messages.map(m => {
        const isMine = !!m.is_mine;
        const roleBadge = m.sender_role === 'driver' ? 'Driver' : 'Mahasiswa';
        return `
          <div class="flex ${isMine ? 'justify-end' : 'justify-start'}">
            <div class="max-w-[82%] space-y-1 ${isMine ? 'items-end' : 'items-start'} flex flex-col">
              <div class="text-[10px] font-semibold text-slate-500 px-1">
                ${isMine ? 'Anda' : this.escapeHtml(m.sender_name)} &bull; ${roleBadge}
              </div>
              <div class="px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-2xs ${
                isMine
                  ? 'bg-emerald-600 text-white rounded-br-md'
                  : 'bg-white text-slate-800 border border-slate-200/90 rounded-bl-md'
              }">
                ${this.escapeHtml(m.message)}
              </div>
              <span class="text-[10px] text-slate-400 px-1">${m.time || ''} WIB</span>
            </div>
          </div>
        `;
      }).join('');

      if (shouldScroll) {
        container.scrollTop = container.scrollHeight;
      }
    } catch (err) {
      if (forceScroll) {
        container.innerHTML = `
          <div class="text-center py-8 text-xs text-rose-600">
            Gagal memuat percakapan: ${this.escapeHtml(err.message)}
          </div>
        `;
      }
    }
  },

  async sendQuick(text) {
    const input = document.getElementById('pickup-chat-input');
    if (input) {
      input.value = text;
    }
    await this.sendMessage(text);
  },

  async handleSubmit(e) {
    e.preventDefault();
    const input = document.getElementById('pickup-chat-input');
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;
    await this.sendMessage(text);
  },

  async sendMessage(text) {
    if (!this.activeRequestId) return;
    const input = document.getElementById('pickup-chat-input');
    const btn = document.getElementById('pickup-chat-send-btn');

    if (btn) btn.disabled = true;
    try {
      await Api.post(`/requests/${this.activeRequestId}/messages`, { message: text });
      if (input) input.value = '';
      await this.fetchMessages(true);
    } catch (err) {
      Api.toast(err.message || 'Gagal mengirim pesan', 'error');
    } finally {
      if (btn) btn.disabled = false;
      if (input) input.focus();
    }
  },

  closePolling() {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  },

  close() {
    this.closePolling();
    this.activeRequestId = null;
    if (window.App && typeof window.App.closeModal === 'function') {
      window.App.closeModal();
    }
  },

  escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
};

window.PickupChat = PickupChat;
