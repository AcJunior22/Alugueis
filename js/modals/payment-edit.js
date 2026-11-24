/**
 * RentFlow - Modal de Ajuste de Cobrança Mensal (Multa, Desconto, Taxa Extra ou Pagamento Parcial)
 */
(function (RF) {
  'use strict';

  let currentBaseCharges = { rent: 0, condo: 0, iptu: 0, total: 0 };

  function updateTotalsPreview() {
    const { formatCurrency } = RF.utils;
    const extra = parseFloat(document.getElementById('peExtraAmount').value) || 0;
    const status = document.getElementById('peStatus').value;
    let paid = parseFloat(document.getElementById('pePaidAmount').value) || 0;

    const total = Math.max(0, currentBaseCharges.total + extra);
    if (status === 'pago') {
      paid = total;
    } else if (status === 'pendente' || status === 'atrasado') {
      paid = 0;
    }
    const remaining = Math.max(0, total - paid);

    document.getElementById('peComputedTotal').textContent = formatCurrency(total);
    document.getElementById('peRemainingVal').textContent = formatCurrency(remaining);
  }

  function handleStatusChange() {
    const status = document.getElementById('peStatus').value;
    const extra = parseFloat(document.getElementById('peExtraAmount').value) || 0;
    const total = Math.max(0, currentBaseCharges.total + extra);
    const paidInput = document.getElementById('pePaidAmount');
    const paidAtInput = document.getElementById('pePaidAt');

    if (status === 'pago') {
      paidInput.value = total.toFixed(2);
      if (!paidAtInput.value) paidAtInput.value = RF.utils.getTodayIso();
    } else if (status === 'parcial') {
      if (!paidAtInput.value) paidAtInput.value = RF.utils.getTodayIso();
      if ((parseFloat(paidInput.value) || 0) >= total) {
        paidInput.value = '';
      }
      paidInput.focus();
    } else {
      paidInput.value = '0';
      paidAtInput.value = '';
    }

    updateTotalsPreview();
  }

  function open(propertyId) {
    const prop = RF.store.getPropertyById(propertyId);
    if (!prop) return;

    const { formatCurrency, getPeriodLabel, clampDueDate } = RF.utils;
    const currentDate = RF.state.currentDate;
    const currentPayments = RF.store.getCurrentPeriodPayments();
    const pay = currentPayments.find(p => p.propertyId === propertyId);
    const charges = RF.store.getPaymentCharges(pay, prop);

    currentBaseCharges = {
      rent: charges.rent,
      condo: charges.condo,
      iptu: charges.iptu,
      total: charges.rent + charges.condo + charges.iptu
    };

    const dueIso = pay && pay.dueDate
      ? pay.dueDate
      : clampDueDate(currentDate.getFullYear(), currentDate.getMonth(), prop.dueDay);

    const status = pay
      ? pay.status
      : RF.store.computeUnpaidStatus(dueIso, 0, charges.total);

    document.getElementById('pePropertyId').value = prop.id;
    document.getElementById('pePropTitle').textContent = prop.title;
    document.getElementById('pePeriodLabel').textContent = getPeriodLabel(currentDate);
    document.getElementById('peBaseTotalText').textContent = formatCurrency(currentBaseCharges.total);
    document.getElementById('peExtraAmount').value = charges.extraAmount || 0;
    document.getElementById('peExtraNote').value = charges.extraNote || '';
    document.getElementById('peStatus').value = status;
    document.getElementById('pePaidAmount').value = pay && pay.paidAmount ? pay.paidAmount : (status === 'pago' ? charges.total : 0);
    document.getElementById('pePaidAt').value = (pay && pay.paidAt) || '';

    updateTotalsPreview();
    document.getElementById('paymentEditModal').style.display = 'flex';
  }

  function close() {
    const modal = document.getElementById('paymentEditModal');
    if (modal) modal.style.display = 'none';
  }

  function handleSubmit(e) {
    e.preventDefault();
    const propertyId = document.getElementById('pePropertyId').value;
    const prop = RF.store.getPropertyById(propertyId);
    if (!prop) return;

    const currentDate = RF.state.currentDate;
    const periodKey = RF.utils.getPeriodKey(currentDate);
    const currentPayments = RF.store.getCurrentPeriodPayments();
    let pay = currentPayments.find(p => p.propertyId === propertyId);

    const dueIso = pay && pay.dueDate
      ? pay.dueDate
      : RF.utils.clampDueDate(currentDate.getFullYear(), currentDate.getMonth(), prop.dueDay);

    const extraAmount = parseFloat(document.getElementById('peExtraAmount').value) || 0;
    const extraNote = document.getElementById('peExtraNote').value.trim();
    let status = document.getElementById('peStatus').value;
    let paidAmount = parseFloat(document.getElementById('pePaidAmount').value) || 0;
    let paidAt = document.getElementById('pePaidAt').value || null;

    const total = Math.max(0, currentBaseCharges.total + extraAmount);

    if (status === 'pago') {
      if (paidAmount <= 0) paidAmount = total;
      if (!paidAt) paidAt = RF.utils.getTodayIso();
    } else if (status === 'parcial') {
      if (paidAmount <= 0) {
        paidAmount = 0;
        paidAt = null;
        status = RF.utils.isIsoDatePastDue(dueIso) ? 'atrasado' : 'pendente';
      } else if (paidAmount >= total) {
        paidAmount = total;
        status = 'pago';
        if (!paidAt) paidAt = RF.utils.getTodayIso();
      } else if (!paidAt) {
        paidAt = RF.utils.getTodayIso();
      }
    } else {
      paidAmount = 0;
      paidAt = null;
    }

    if (!pay) {
      pay = {
        id: `pay-${propertyId}-${periodKey}`,
        propertyId,
        dueDate: dueIso
      };
      currentPayments.push(pay);
    }

    pay.dueDate = dueIso;
    pay.rent = currentBaseCharges.rent;
    pay.condo = currentBaseCharges.condo;
    pay.iptu = currentBaseCharges.iptu;
    pay.extraAmount = extraAmount;
    pay.extraNote = extraNote;
    pay.total = total;
    pay.status = status;
    pay.paidAmount = paidAmount;
    pay.paidAt = paidAt;

    RF.store.savePayments();
    close();
    RF.app.render();
    RF.utils.showToast('Cobrança atualizada com sucesso!', 'success');
  }

  function bindEvents() {
    const closeTop = document.getElementById('closePaymentEditTopBtn');
    const cancelBtn = document.getElementById('cancelPaymentEditBtn');
    const form = document.getElementById('paymentEditForm');
    const extraInput = document.getElementById('peExtraAmount');
    const paidInput = document.getElementById('pePaidAmount');
    const statusSelect = document.getElementById('peStatus');

    if (closeTop) closeTop.addEventListener('click', close);
    if (cancelBtn) cancelBtn.addEventListener('click', close);
    if (form) form.addEventListener('submit', handleSubmit);
    if (extraInput) extraInput.addEventListener('input', updateTotalsPreview);
    if (paidInput) {
      paidInput.addEventListener('input', () => {
        const val = parseFloat(paidInput.value) || 0;
        const extra = parseFloat(extraInput ? extraInput.value : 0) || 0;
        const total = Math.max(0, currentBaseCharges.total + extra);
        if (statusSelect) {
          if (val > 0 && val < total) {
            statusSelect.value = 'parcial';
          } else if (val >= total && total > 0) {
            statusSelect.value = 'pago';
          }
        }
        updateTotalsPreview();
      });
    }
    if (statusSelect) statusSelect.addEventListener('change', handleStatusChange);
  }

  RF.modals = RF.modals || {};
  RF.modals.paymentEdit = {
    open,
    close,
    bindEvents
  };
})(window.RentFlow = window.RentFlow || {});
