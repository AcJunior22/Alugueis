/**
 * RentFlow - Aba 3: Cobranças, Pagamentos e Lembrete via WhatsApp
 */
(function (RF) {
  'use strict';

  function setFilter(filterName) {
    RF.state.paymentFilter = filterName;
    document.querySelectorAll('#paymentStatusFilter .seg-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-filter') === filterName);
    });
    render();
  }

  function render() {
    const tbody = document.getElementById('paymentsTableBody');
    if (!tbody) return;

    const {
      formatCurrency, formatPhone, formatDateDisplay,
      escapeHtml, getPeriodKey, getPaymentStatusBadgeHtml, clampDueDate
    } = RF.utils;

    const currentDate = RF.state.currentDate;
    const periodKey = getPeriodKey(currentDate);
    const currentPayments = RF.store.getCurrentPeriodPayments();
    const rentedProps = RF.state.properties.filter(p => p.status === 'alugado');

    if (rentedProps.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" style="text-align: center; padding: 36px; color: var(--text-muted);">
            Nenhum contrato ativo para gerar cobranças neste mês.
          </td>
        </tr>`;
      return;
    }

    const filter = RF.state.paymentFilter;
    const bldFilter = RF.state.paymentBuildingFilter || 'all';
    const search = RF.state.paymentSearch;

    const filtered = rentedProps.filter(prop => {
      if (bldFilter === 'unassigned' && prop.buildingId) return false;
      if (bldFilter !== 'all' && bldFilter !== 'unassigned' && prop.buildingId !== bldFilter) return false;

      const pay = currentPayments.find(p => p.propertyId === prop.id);
      const dueIso = pay ? pay.dueDate : clampDueDate(currentDate.getFullYear(), currentDate.getMonth(), prop.dueDay);
      const charges = RF.store.getPaymentCharges(pay, prop);
      const status = pay ? pay.status : RF.store.computeUnpaidStatus(dueIso, 0, charges.total);

      if (filter !== 'all' && status !== filter) return false;

      if (search) {
        const matchTitle = (prop.title || '').toLowerCase().includes(search);
        const matchTenant = (prop.tenantName || '').toLowerCase().includes(search);
        const matchCpf = (prop.tenantCpf || '').toLowerCase().includes(search);
        return matchTitle || matchTenant || matchCpf;
      }
      return true;
    });

    const rows = [...filtered].sort((a, b) => {
      const diff = (a.dueDay || 10) - (b.dueDay || 10);
      return diff !== 0 ? diff : (a.title || '').localeCompare(b.title || '');
    });

    if (rows.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" style="text-align: center; padding: 36px; color: var(--text-muted);">
            Nenhuma cobrança encontrada com os filtros selecionados.
          </td>
        </tr>`;
      return;
    }

    tbody.innerHTML = rows.map(prop => {
      let pay = currentPayments.find(p => p.propertyId === prop.id);
      if (!pay) {
        const dueIso = clampDueDate(currentDate.getFullYear(), currentDate.getMonth(), prop.dueDay);
        const base = RF.store.getPropertyCharges(prop);
        pay = {
          id: `pay-${prop.id}-${periodKey}`,
          propertyId: prop.id,
          dueDate: dueIso,
          rent: base.rent,
          condo: base.condo,
          iptu: base.iptu,
          extraAmount: 0,
          extraNote: '',
          total: base.total,
          status: RF.store.computeUnpaidStatus(dueIso, 0, base.total),
          paidAt: null,
          paidAmount: 0
        };
        currentPayments.push(pay);
      }

      const charges = RF.store.getPaymentCharges(pay, prop);
      const statusHtml = getPaymentStatusBadgeHtml(pay.status, 'Pendente');
      const isPaid = pay.status === 'pago';
      const remaining = Math.max(0, charges.total - (Number(pay.paidAmount) || 0));

      return `
        <tr>
          <td>
            <div class="cell-title">${escapeHtml(prop.title)}</div>
            <div class="cell-subtitle">${prop.ucNumber ? `UC: ${escapeHtml(prop.ucNumber)}` : escapeHtml(prop.type)}</div>
          </td>
          <td>
            <div class="cell-title">${escapeHtml(prop.tenantName || 'Não informado')}</div>
            <div class="cell-subtitle">
              ${prop.tenantCpf ? `CPF: ${escapeHtml(prop.tenantCpf)} • ` : ''}${formatPhone(prop.tenantPhone)}
            </div>
          </td>
          <td>
            <span style="font-weight: 700; color: var(--text-primary);">
              ${formatDateDisplay(pay.dueDate)}
            </span>
          </td>
          <td>${formatCurrency(charges.rent)}</td>
          <td>${formatCurrency(charges.condoIptu)}</td>
          <td>
            <strong style="color: var(--text-primary); font-size: 0.95rem;">${formatCurrency(charges.total)}</strong>
            ${charges.extraAmount !== 0 ? `
              <div>
                <span class="payment-extra-tag" title="${escapeHtml(charges.extraNote || 'Ajuste mensal')}">
                  ${charges.extraAmount > 0 ? '+' : ''}${formatCurrency(charges.extraAmount)}${charges.extraNote ? ` (${escapeHtml(charges.extraNote)})` : ''}
                </span>
              </div>
            ` : ''}
            ${pay.status === 'parcial' ? `
              <div class="cell-subtitle" style="margin-top: 2px;">
                Pago: ${formatCurrency(pay.paidAmount)} • Restam ${formatCurrency(remaining)}
              </div>
            ` : ''}
          </td>
          <td>${statusHtml}</td>
          <td class="text-right">
            <div class="table-actions">
              <button type="button" class="btn btn-sm ${isPaid ? 'btn-secondary' : 'btn-success'}"
                      data-action="toggle-payment"
                      data-id="${escapeHtml(prop.id)}"
                      title="${isPaid ? 'Reabrir cobrança' : 'Confirmar Pagamento Integral'}">
                ${isPaid ? 'Desfazer' : 'Confirmar'}
              </button>

              <button type="button" class="action-btn" data-action="edit-payment" data-id="${escapeHtml(prop.id)}" title="Ajustar valor, multa, desconto ou pagamento parcial">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
              </button>

              <button type="button" class="action-btn" data-action="open-receipt" data-id="${escapeHtml(prop.id)}" title="Emitir Recibo com CPF">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
              </button>

              ${prop.tenantPhone ? `
                <button type="button" class="action-btn whatsapp-btn" data-action="whatsapp-reminder" data-id="${escapeHtml(prop.id)}" title="Enviar cobrança via WhatsApp">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                </button>
              ` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function togglePaymentStatus(propertyId) {
    const currentDate = RF.state.currentDate;
    const periodKey = RF.utils.getPeriodKey(currentDate);
    const currentPayments = RF.store.getCurrentPeriodPayments();
    let pay = currentPayments.find(p => p.propertyId === propertyId);

    const prop = RF.store.getPropertyById(propertyId);
    if (!prop) return;

    const dueIso = pay ? pay.dueDate : RF.utils.clampDueDate(currentDate.getFullYear(), currentDate.getMonth(), prop.dueDay);

    if (!pay) {
      const base = RF.store.getPropertyCharges(prop);
      pay = {
        id: `pay-${propertyId}-${periodKey}`,
        propertyId,
        dueDate: dueIso,
        rent: base.rent,
        condo: base.condo,
        iptu: base.iptu,
        extraAmount: 0,
        extraNote: '',
        total: base.total,
        status: 'pago',
        paidAt: RF.utils.getTodayIso(),
        paidAmount: base.total
      };
      currentPayments.push(pay);
      RF.utils.showToast('Pagamento confirmado com sucesso!', 'success');
    } else if (pay.status === 'pago') {
      const charges = RF.store.getPaymentCharges(pay, prop);
      pay.paidAt = null;
      pay.paidAmount = 0;
      pay.status = RF.store.computeUnpaidStatus(pay.dueDate || dueIso, 0, charges.total);
      const label = pay.status === 'atrasado' ? 'Atrasado' : 'Pendente';
      RF.utils.showToast(`Pagamento reaberto (${label}).`, 'info');
    } else {
      const charges = RF.store.getPaymentCharges(pay, prop);
      pay.rent = charges.rent;
      pay.condo = charges.condo;
      pay.iptu = charges.iptu;
      pay.extraAmount = charges.extraAmount;
      pay.extraNote = charges.extraNote;
      pay.total = charges.total;
      pay.status = 'pago';
      pay.paidAt = RF.utils.getTodayIso();
      pay.paidAmount = charges.total;
      RF.utils.showToast('Pagamento recebido e quitado!', 'success');
    }

    RF.store.savePayments();
    RF.app.render();
  }

  function openWhatsAppReminder(propertyId) {
    const prop = RF.store.getPropertyById(propertyId);
    if (!prop || !prop.tenantPhone) {
      RF.utils.showToast('Telefone do inquilino não cadastrado.', 'danger');
      return;
    }

    const { formatCurrency, getPeriodLabel, formatWhatsAppNumber, formatDateDisplay } = RF.utils;
    const waNumber = formatWhatsAppNumber(prop.tenantPhone);
    if (!waNumber) {
      RF.utils.showToast('Número de telefone inválido para WhatsApp.', 'danger');
      return;
    }

    const currentPayments = RF.store.getCurrentPeriodPayments();
    const pay = currentPayments.find(p => p.propertyId === propertyId);
    const charges = RF.store.getPaymentCharges(pay, prop);
    const dueIso = pay ? pay.dueDate : RF.utils.clampDueDate(RF.state.currentDate.getFullYear(), RF.state.currentDate.getMonth(), prop.dueDay);
    const status = pay ? pay.status : RF.store.computeUnpaidStatus(dueIso, 0, charges.total);
    const periodLabel = getPeriodLabel(RF.state.currentDate);
    const pixKey = (RF.state.settings && RF.state.settings.pixKey) ? RF.state.settings.pixKey.trim() : '';
    const pixText = pixKey ? `\n\nChave Pix para pagamento: ${pixKey}` : '';
    const dueFormatted = formatDateDisplay(dueIso);

    let text = '';
    if (status === 'pago') {
      text = `Olá, ${prop.tenantName}! Confirmamos o recebimento do aluguel de ${periodLabel} do imóvel ${prop.title}. Muito obrigado!`;
    } else if (status === 'parcial') {
      const remaining = Math.max(0, charges.total - (Number(pay.paidAmount) || 0));
      text = `Olá, ${prop.tenantName}! Confirmamos o recebimento parcial de ${formatCurrency(pay.paidAmount)} referente a ${periodLabel} (${prop.title}). O saldo restante é de ${formatCurrency(remaining)}, com vencimento em ${dueFormatted}.${pixText}`;
    } else if (status === 'atrasado') {
      text = `Olá, ${prop.tenantName}! Tudo bem? Lembrando sobre o aluguel de ${periodLabel} (${prop.title}) no valor de ${formatCurrency(charges.total)}, com vencimento em ${dueFormatted}. Caso já tenha efetuado o pagamento, por favor envie o comprovante. Obrigado!${pixText}`;
    } else {
      text = `Olá, ${prop.tenantName}! Tudo bem? Lembrando que o aluguel de ${periodLabel} (${prop.title}) vence em ${dueFormatted}, no valor total de ${formatCurrency(charges.total)}. Estamos à disposição!${pixText}`;
    }

    const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function bindEvents() {
    document.querySelectorAll('#paymentStatusFilter .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => setFilter(btn.getAttribute('data-filter')));
    });

    const bldFilterSelect = document.getElementById('paymentBuildingFilter');
    if (bldFilterSelect) {
      bldFilterSelect.addEventListener('change', (e) => {
        RF.state.paymentBuildingFilter = e.target.value || 'all';
        render();
      });
    }

    const paySearch = document.getElementById('searchPaymentInput');
    if (paySearch) {
      paySearch.addEventListener('input', (e) => {
        RF.state.paymentSearch = e.target.value.toLowerCase().trim();
        render();
      });
    }
  }

  RF.views = RF.views || {};
  RF.views.payments = {
    render,
    setFilter,
    togglePaymentStatus,
    openWhatsAppReminder,
    bindEvents
  };
})(window.RentFlow = window.RentFlow || {});
