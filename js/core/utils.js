/**
 * RentFlow - Utilitários Gerais, Datas Locais, Formatação, Máscaras e Notificações
 */
(function (RF) {
  'use strict';

  const MONTH_NAMES = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  function generateId(prefix) {
    const p = prefix ? `${prefix}-` : '';
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `${p}${crypto.randomUUID().slice(0, 8)}-${Date.now().toString(36)}`;
    }
    return `${p}${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function formatCurrency(val) {
    const num = Number(val);
    return (Number.isFinite(num) ? num : 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function getTodayLocal() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function toIsoDateLocal(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getTodayIso() {
    return toIsoDateLocal(getTodayLocal());
  }

  function parseIsoDateLocal(isoString) {
    if (!isoString || typeof isoString !== 'string') return null;
    const match = isoString.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!match) return null;
    const y = parseInt(match[1], 10);
    const m = parseInt(match[2], 10);
    const d = parseInt(match[3], 10);
    const dt = new Date(y, m - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
      return null;
    }
    return dt;
  }

  function clampDueDate(year, monthIndex, dueDay) {
    const lastDay = new Date(year, monthIndex + 1, 0).getDate();
    const parsedDay = parseInt(dueDay, 10) || 10;
    const safeDay = Math.min(Math.max(1, parsedDay), lastDay);
    const m = String(monthIndex + 1).padStart(2, '0');
    const d = String(safeDay).padStart(2, '0');
    return `${year}-${m}-${d}`;
  }

  function isIsoDatePastDue(dueIso) {
    const dueDate = parseIsoDateLocal(dueIso);
    if (!dueDate) return false;
    return dueDate.getTime() < getTodayLocal().getTime();
  }

  function getPeriodKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }

  function getPeriodLabel(date) {
    return `${MONTH_NAMES[date.getMonth()]} / ${date.getFullYear()}`;
  }

  function formatDateDisplay(isoString) {
    if (!isoString) return '—';
    const parts = String(isoString).split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return isoString;
  }

  function formatDateLongPtBr(isoOrDate) {
    let dt = null;
    if (isoOrDate instanceof Date) {
      dt = isoOrDate;
    } else if (typeof isoOrDate === 'string') {
      dt = parseIsoDateLocal(isoOrDate);
    }
    if (!dt) dt = getTodayLocal();
    return `${dt.getDate()} de ${MONTH_NAMES[dt.getMonth()]} de ${dt.getFullYear()}`;
  }

  /* ==================== VALOR POR EXTENSO (PT-BR) ==================== */

  const UNITS = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove'];
  const TEENS = ['dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
  const TENS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
  const HUNDREDS = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];

  function threeDigitsToWords(n) {
    if (n === 0) return '';
    if (n === 100) return 'cem';

    const c = Math.floor(n / 100);
    const rest = n % 100;
    const parts = [];

    if (c > 0) parts.push(HUNDREDS[c]);

    if (rest > 0) {
      if (rest < 10) {
        parts.push(UNITS[rest]);
      } else if (rest < 20) {
        parts.push(TEENS[rest - 10]);
      } else {
        const t = Math.floor(rest / 10);
        const u = rest % 10;
        if (u > 0) {
          parts.push(`${TENS[t]} e ${UNITS[u]}`);
        } else {
          parts.push(TENS[t]);
        }
      }
    }

    return parts.join(' e ');
  }

  function integerToWordsPtBr(n) {
    if (n === 0) return 'zero';

    const scales = [
      { singular: '', plural: '' },
      { singular: 'mil', plural: 'mil' },
      { singular: 'milhão', plural: 'milhões' },
      { singular: 'bilhão', plural: 'bilhões' }
    ];

    const groups = [];
    let rem = n;
    while (rem > 0) {
      groups.push(rem % 1000);
      rem = Math.floor(rem / 1000);
    }

    const parts = [];
    for (let i = groups.length - 1; i >= 0; i--) {
      const val = groups[i];
      if (val === 0) continue;

      if (i === 1 && val === 1) {
        parts.push('mil');
      } else if (i > 0) {
        const scaleWord = val === 1 ? scales[i].singular : scales[i].plural;
        parts.push(`${threeDigitsToWords(val)} ${scaleWord}`);
      } else {
        parts.push(threeDigitsToWords(val));
      }
    }

    if (parts.length === 1) return parts[0];

    let result = parts[0];
    for (let i = 1; i < parts.length; i++) {
      const isLast = i === parts.length - 1;
      const lastGroup = groups[0];
      if (isLast && lastGroup > 0 && (lastGroup < 100 || lastGroup % 100 === 0)) {
        result += ` e ${parts[i]}`;
      } else {
        result += `, ${parts[i]}`;
      }
    }
    return result;
  }

  function numberToWordsPtBr(num) {
    const value = Math.max(0, Number(num) || 0);
    const totalCents = Math.round(value * 100);
    const reais = Math.floor(totalCents / 100);
    const cents = totalCents % 100;

    if (totalCents === 0) return 'zero reais';

    const chunks = [];
    if (reais > 0) {
      const reaisWords = integerToWordsPtBr(reais);
      let unitWord = reais === 1 ? 'real' : 'reais';
      if (reais >= 1000000 && reais % 1000000 === 0) {
        unitWord = 'de reais';
      }
      chunks.push(`${reaisWords} ${unitWord}`);
    }

    if (cents > 0) {
      const centsWords = integerToWordsPtBr(cents);
      const centsUnit = cents === 1 ? 'centavo' : 'centavos';
      chunks.push(`${centsWords} ${centsUnit}`);
    }

    return chunks.join(' e ');
  }

  /* ==================== TELEFONE, MÁSCARAS E INICIAIS ==================== */

  function formatPhone(phone) {
    if (!phone) return '—';
    let clean = String(phone).replace(/\D/g, '');
    if ((clean.length === 12 || clean.length === 13) && clean.startsWith('55')) {
      clean = clean.slice(2);
    }
    if (clean.length === 11) {
      return `(${clean.slice(0, 2)}) ${clean.slice(2, 7)}-${clean.slice(7)}`;
    }
    if (clean.length === 10) {
      return `(${clean.slice(0, 2)}) ${clean.slice(2, 6)}-${clean.slice(6)}`;
    }
    return phone;
  }

  function formatWhatsAppNumber(phone) {
    const clean = String(phone || '').replace(/\D/g, '');
    if (!clean) return '';
    if ((clean.length === 12 || clean.length === 13) && clean.startsWith('55')) {
      return clean;
    }
    if (clean.length === 10 || clean.length === 11) {
      return `55${clean}`;
    }
    return clean;
  }

  function maskCpfInput(val) {
    const digits = String(val || '').replace(/\D/g, '').slice(0, 11);
    return digits
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }

  function maskPhoneInput(val) {
    const digits = String(val || '').replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }

  function getInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'RF';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function getPropertyStatusBadgeHtml(status, shortMaintLabel) {
    if (status === 'alugado') {
      return '<span class="badge badge-success">Alugado</span>';
    }
    if (status === 'disponivel') {
      return '<span class="badge badge-info">Disponível</span>';
    }
    const label = shortMaintLabel ? 'Manutenção' : 'Em Manutenção';
    return `<span class="badge badge-warning">${label}</span>`;
  }

  function getPaymentStatusBadgeHtml(status, pendingLabel) {
    if (status === 'pago') {
      return '<span class="badge badge-success">✓ Pago</span>';
    }
    if (status === 'parcial') {
      return '<span class="badge badge-info">◐ Parcial</span>';
    }
    if (status === 'atrasado') {
      return '<span class="badge badge-danger">⚠ Atrasado</span>';
    }
    return `<span class="badge badge-warning">${escapeHtml(pendingLabel || 'Pendente')}</span>`;
  }

  /**
   * Helper compartilhado para renderizar lista de manutenções (imóvel ou prédio)
   */
  function renderMaintenanceListHtml(maintenances, options) {
    const opts = options || {};
    const list = Array.isArray(maintenances) ? maintenances : [];
    if (list.length === 0) {
      return `
        <div style="text-align: center; padding: 32px; background: var(--bg-surface); border: 1px dashed var(--border-color); border-radius: var(--radius-md); color: var(--text-muted);">
          ${escapeHtml(opts.emptyText || 'Nenhum reparo ou manutenção registrado até o momento.')}
        </div>
      `;
    }

    const sorted = [...list].sort((a, b) => {
      const da = parseIsoDateLocal(a.date);
      const db = parseIsoDateLocal(b.date);
      return (db ? db.getTime() : 0) - (da ? da.getTime() : 0);
    });

    const idPrefix = opts.idPrefix || 'maint';
    const respPrefix = opts.responsiblePrefix || 'Pago por:';
    const docTitle = opts.docTitle || 'Comprovante de Reparo';
    const deleteAction = opts.deleteAction || 'delete-unit-maint';

    return sorted.map(m => `
      <div class="maint-item-card" id="${escapeHtml(idPrefix)}-${escapeHtml(m.id)}">
        <div class="maint-item-left">
          <span class="maint-date-badge">${formatDateDisplay(m.date)}</span>
          <div>
            <div class="maint-title">${escapeHtml(m.description)}</div>
            <div class="maint-meta">
              ${escapeHtml(respPrefix)} <strong>${escapeHtml(m.responsible || 'Proprietário')}</strong> •
              Status: <span class="badge ${m.status === 'Concluído' ? 'badge-success' : 'badge-warning'}" style="padding: 1px 6px; font-size: 0.65rem;">${escapeHtml(m.status || 'Concluído')}</span>
              ${m.doc ? ` • <button type="button" class="text-link" data-action="preview-custom-doc" data-doc-title="${escapeHtml(docTitle)}" data-doc-path="${escapeHtml(m.doc)}">Ver Anexo</button>` : ''}
            </div>
          </div>
        </div>
        <div class="maint-item-right">
          <span class="maint-cost-val">${formatCurrency(m.cost)}</span>
          <button type="button" class="btn btn-secondary btn-sm" data-action="${escapeHtml(deleteAction)}" data-maint-id="${escapeHtml(m.id)}" title="Excluir registro de manutenção" style="color: #f87171; padding: 4px 8px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
          </button>
        </div>
      </div>
    `).join('');
  }

  function showToast(message, type) {
    const toastType = type || 'info';
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${toastType}`;
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  RF.utils = {
    MONTH_NAMES,
    generateId,
    formatCurrency,
    getTodayLocal,
    toIsoDateLocal,
    getTodayIso,
    parseIsoDateLocal,
    clampDueDate,
    isIsoDatePastDue,
    getPeriodKey,
    getPeriodLabel,
    formatDateDisplay,
    formatDateLongPtBr,
    numberToWordsPtBr,
    formatPhone,
    formatWhatsAppNumber,
    maskCpfInput,
    maskPhoneInput,
    getInitials,
    escapeHtml,
    getPropertyStatusBadgeHtml,
    getPaymentStatusBadgeHtml,
    renderMaintenanceListHtml,
    showToast
  };
})(window.RentFlow = window.RentFlow || {});
