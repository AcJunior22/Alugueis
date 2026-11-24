/**
 * RentFlow - Modal de Emissão, Impressão e Cópia de Recibo de Aluguel
 */
(function (RF) {
  'use strict';

  let currentReceiptData = null;

  function open(propertyId) {
    const prop = RF.store.getPropertyById(propertyId);
    if (!prop) return;

    const {
      formatCurrency, formatDateDisplay, formatDateLongPtBr,
      getPeriodKey, getPeriodLabel, numberToWordsPtBr, escapeHtml, clampDueDate, getTodayIso
    } = RF.utils;

    const currentDate = RF.state.currentDate;
    const periodKey = getPeriodKey(currentDate);
    const periodLabel = getPeriodLabel(currentDate);
    const currentPayments = RF.store.getCurrentPeriodPayments();
    const pay = currentPayments.find(p => p.propertyId === propertyId);
    const charges = RF.store.getPaymentCharges(pay, prop);

    const dueIso = pay && pay.dueDate
      ? pay.dueDate
      : clampDueDate(currentDate.getFullYear(), currentDate.getMonth(), prop.dueDay);

    const isPaid = Boolean(pay && pay.status === 'pago');
    const isPartial = Boolean(pay && pay.status === 'parcial');
    const effectiveAmount = isPaid
      ? (pay.paidAmount > 0 ? pay.paidAmount : charges.total)
      : (isPartial && pay.paidAmount > 0 ? pay.paidAmount : charges.total);

    const issueDateIso = (isPaid && pay.paidAt) ? pay.paidAt : getTodayIso();
    const issueDateLong = formatDateLongPtBr(issueDateIso);

    const settings = RF.state.settings || {};
    const landlordName = settings.landlordName || 'Antonio';
    const landlordRole = settings.landlordRole || 'Locador';
    const landlordDoc = settings.landlordDoc ? `CPF/CNPJ: ${settings.landlordDoc}` : 'Assinatura do Proprietário';
    const city = settings.city || 'São Paulo';

    currentReceiptData = {
      property: prop,
      charges,
      pay,
      periodLabel,
      total: effectiveAmount,
      dueFormatted: formatDateDisplay(dueIso),
      dateString: issueDateLong,
      landlordName,
      landlordDoc: settings.landlordDoc || '',
      city
    };

    const warnEl = document.getElementById('receiptStatusWarning');
    if (warnEl) {
      warnEl.style.display = isPaid ? 'none' : 'block';
    }

    document.getElementById('receiptNumber').textContent = `Nº REC-${periodKey.replace('-', '')}-${prop.id.slice(-4).toUpperCase()}`;
    document.getElementById('receiptTotalVal').textContent = formatCurrency(effectiveAmount);
    document.getElementById('receiptTenantName').textContent = prop.tenantName || 'Locatário';
    document.getElementById('receiptTenantCpf').textContent = prop.tenantCpf || 'Não informado';
    document.getElementById('receiptAmountWords').textContent = numberToWordsPtBr(effectiveAmount);
    document.getElementById('receiptAddress').textContent = prop.address || prop.title;
    document.getElementById('receiptPeriod').textContent = periodLabel;
    document.getElementById('receiptDueDate').textContent = currentReceiptData.dueFormatted;
    document.getElementById('receiptUcNumber').textContent = prop.ucNumber || '—';

    document.getElementById('receiptLandlordSig').textContent = `${landlordName} (${landlordRole})`;
    document.getElementById('receiptLandlordDoc').textContent = landlordDoc;
    document.getElementById('receiptDateLocation').textContent = `${city}, ${issueDateLong}`;

    const breakdownBody = document.getElementById('receiptBreakdownBody');
    breakdownBody.innerHTML = `
      <tr>
        <td>Aluguel Mensal</td>
        <td class="text-right">${formatCurrency(charges.rent)}</td>
      </tr>
      ${charges.condo ? `
        <tr>
          <td>Taxa Condominial Ordinária</td>
          <td class="text-right">${formatCurrency(charges.condo)}</td>
        </tr>
      ` : ''}
      ${charges.iptu ? `
        <tr>
          <td>Parcela de IPTU</td>
          <td class="text-right">${formatCurrency(charges.iptu)}</td>
        </tr>
      ` : ''}
      ${charges.extraAmount !== 0 ? `
        <tr>
          <td>${escapeHtml(charges.extraNote || (charges.extraAmount > 0 ? 'Acréscimo / Encargo Extra' : 'Desconto Aplicado'))}</td>
          <td class="text-right">${charges.extraAmount > 0 ? '+' : ''}${formatCurrency(charges.extraAmount)}</td>
        </tr>
      ` : ''}
      ${isPartial ? `
        <tr>
          <td><strong>Valor Parcial Recebido nesta Quitação</strong></td>
          <td class="text-right"><strong>${formatCurrency(effectiveAmount)}</strong></td>
        </tr>
      ` : ''}
    `;

    document.getElementById('receiptModal').style.display = 'flex';
  }

  function close() {
    const modal = document.getElementById('receiptModal');
    if (modal) modal.style.display = 'none';
  }

  function copyText() {
    if (!currentReceiptData) return;
    const { formatCurrency, showToast } = RF.utils;
    const p = currentReceiptData.property;
    const c = currentReceiptData.charges;

    const lines = [
      '=======================================',
      'RECIBO DE ALUGUEL',
      '=======================================',
      `Locador: ${currentReceiptData.landlordName}${currentReceiptData.landlordDoc ? ` (${currentReceiptData.landlordDoc})` : ''}`,
      `Locatário: ${p.tenantName || 'Inquilino'} (CPF: ${p.tenantCpf || '—'})`,
      `Imóvel: ${p.title} (${p.address || '—'})`,
      `UC Energia/Água: ${p.ucNumber || '—'}`,
      `Competência: ${currentReceiptData.periodLabel} (Vencimento: ${currentReceiptData.dueFormatted})`,
      `Valor Recebido: ${formatCurrency(currentReceiptData.total)}`,
      `Data de Emissão: ${currentReceiptData.city}, ${currentReceiptData.dateString}`,
      '',
      'Discriminação dos Encargos:',
      `- Aluguel: ${formatCurrency(c.rent)}`,
      `- Condomínio: ${formatCurrency(c.condo)}`,
      `- IPTU: ${formatCurrency(c.iptu)}`
    ];

    if (c.extraAmount !== 0) {
      lines.push(`- ${c.extraNote || 'Ajuste'}: ${formatCurrency(c.extraAmount)}`);
    }

    lines.push('', 'Damos plena quitação pelo valor recebido.', '=======================================');

    navigator.clipboard.writeText(lines.join('\n')).then(() => {
      showToast('Recibo copiado para a área de transferência!', 'success');
    }).catch(() => {
      showToast('Não foi possível copiar automaticamente.', 'danger');
    });
  }

  function bindEvents() {
    const closeBtn = document.getElementById('closeReceiptModalBtn');
    const printBtn = document.getElementById('btnPrintReceipt');
    const copyBtn = document.getElementById('btnCopyReceiptText');

    if (closeBtn) closeBtn.addEventListener('click', close);
    if (printBtn) printBtn.addEventListener('click', () => window.print());
    if (copyBtn) copyBtn.addEventListener('click', copyText);
  }

  RF.modals = RF.modals || {};
  RF.modals.receipt = {
    open,
    close,
    bindEvents
  };
})(window.RentFlow = window.RentFlow || {});
