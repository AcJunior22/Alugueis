/**
 * RentFlow - Aba 1: Visão Geral (Dashboard Financeiro)
 */
(function (RF) {
  'use strict';

  function renderQuickList(currentPayments) {
    const container = document.getElementById('dashboardQuickList');
    if (!container) return;

    const { formatCurrency, escapeHtml, getPaymentStatusBadgeHtml, MONTH_NAMES } = RF.utils;
    const rentedProps = RF.state.properties.filter(p => p.status === 'alugado');

    if (rentedProps.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 24px; color: var(--text-muted);">
          Nenhum imóvel alugado no momento.
        </div>`;
      return;
    }

    const sorted = [...rentedProps].sort((a, b) => {
      const diff = (a.dueDay || 10) - (b.dueDay || 10);
      return diff !== 0 ? diff : (a.title || '').localeCompare(b.title || '');
    });
    const monthAbbr = MONTH_NAMES[RF.state.currentDate.getMonth()].slice(0, 3);

    container.innerHTML = sorted.map(prop => {
      const pay = currentPayments.find(p => p.propertyId === prop.id);
      const charges = RF.store.getPaymentCharges(pay, prop);
      const dueDayStr = pay && pay.dueDate
        ? pay.dueDate.split('-')[2]
        : String(prop.dueDay || 10).padStart(2, '0');
      const status = pay
        ? pay.status
        : RF.store.computeUnpaidStatus(
          RF.utils.clampDueDate(RF.state.currentDate.getFullYear(), RF.state.currentDate.getMonth(), prop.dueDay),
          0,
          charges.total
        );
      const statusBadge = getPaymentStatusBadgeHtml(status, 'A Vencer');

      return `
        <div class="quick-list-item is-clickable" data-action="open-property-details" data-id="${escapeHtml(prop.id)}" title="Abrir ficha de ${escapeHtml(prop.title)}">
          <div class="item-left">
            <div class="due-date-pill">
              <span class="due-day">${escapeHtml(dueDayStr)}</span>
              <span class="due-month">${escapeHtml(monthAbbr)}</span>
            </div>
            <div>
              <div class="item-info-title">${escapeHtml(prop.title)}</div>
              <div class="item-info-sub">${escapeHtml(prop.tenantName || 'Inquilino não informado')} ${prop.tenantCpf ? `• CPF: ${escapeHtml(prop.tenantCpf)}` : ''}</div>
            </div>
          </div>
          <div class="item-right">
            <div class="item-price">${formatCurrency(charges.total)}</div>
            ${statusBadge}
          </div>
        </div>
      `;
    }).join('');
  }

  function renderContractAlerts() {
    const box = document.getElementById('contractAlertBox');
    const listEl = document.getElementById('contractAlertList');
    const headingEl = document.getElementById('contractAlertHeading');
    if (!box || !listEl || !headingEl) return;

    const { escapeHtml } = RF.utils;
    const alerts = RF.store.getContractAlerts();

    if (alerts.length === 0) {
      box.style.display = 'none';
      listEl.innerHTML = '';
      return;
    }

    box.style.display = 'flex';
    headingEl.textContent = `${alerts.length} Alerta(s) de Contrato (Vencimento / Reajuste)`;

    listEl.innerHTML = alerts.slice(0, 5).map(a => `
      <div class="contract-alert-row">
        <div>
          <strong>${escapeHtml(a.title)}</strong>
          ${a.tenantName ? ` (${escapeHtml(a.tenantName)})` : ''} — ${escapeHtml(a.message)}
        </div>
        <button type="button" class="btn btn-secondary btn-sm" data-action="open-property-details" data-id="${escapeHtml(a.propertyId)}">
          Abrir Ficha
        </button>
      </div>
    `).join('');
  }

  function renderEvolutionChart() {
    const container = document.getElementById('evolutionChartContainer');
    if (!container) return;

    const { formatCurrency, MONTH_NAMES, getPeriodKey, escapeHtml } = RF.utils;
    const refDate = RF.state.currentDate;
    const months = [];

    for (let offset = -5; offset <= 0; offset++) {
      const dt = new Date(refDate.getFullYear(), refDate.getMonth() + offset, 1);
      const summary = RF.store.getPeriodFinancialSummary(dt);
      months.push({
        label: `${MONTH_NAMES[dt.getMonth()].slice(0, 3)}/${String(dt.getFullYear()).slice(-2)}`,
        periodKey: getPeriodKey(dt),
        isCurrent: offset === 0,
        income: summary.totalReceived,
        expense: summary.maintenanceLandlordCost,
        net: summary.netProfit
      });
    }

    const maxVal = Math.max(1, ...months.map(m => Math.max(m.income, m.expense)));

    container.innerHTML = months.map(m => {
      const incPct = m.income > 0 ? Math.max(6, Math.round((m.income / maxVal) * 100)) : 2;
      const expPct = m.expense > 0 ? Math.max(6, Math.round((m.expense / maxVal) * 100)) : 2;
      const netClass = m.net >= 0 ? 'text-green' : 'text-red';

      return `
        <div class="evo-col ${m.isCurrent ? 'is-current' : ''}">
          <div class="evo-bars">
            <div class="evo-bar evo-bar-income" style="height: ${incPct}%" title="Recebido: ${escapeHtml(formatCurrency(m.income))}"></div>
            <div class="evo-bar evo-bar-expense" style="height: ${expPct}%" title="Manutenções: ${escapeHtml(formatCurrency(m.expense))}"></div>
          </div>
          <span class="evo-month-label">${escapeHtml(m.label)}</span>
          <span class="evo-net-val ${netClass}" title="Resultado líquido do mês">Líq: ${formatCurrency(m.net)}</span>
        </div>
      `;
    }).join('');
  }

  function render() {
    const { formatCurrency } = RF.utils;
    const currentPayments = RF.store.getCurrentPeriodPayments();
    const summary = RF.store.getPeriodFinancialSummary(RF.state.currentDate);

    const occupancyPct = summary.totalProperties > 0
      ? Math.round((summary.rentedCount / summary.totalProperties) * 100)
      : 0;
    const receivedPct = summary.totalExpected > 0
      ? Math.min(100, Math.round((summary.totalReceived / summary.totalExpected) * 100))
      : 0;

    document.getElementById('kpi-total-expected').textContent = formatCurrency(summary.totalExpected);
    document.getElementById('kpi-expected-subtext').textContent = `${summary.rentedCount} imóveis ativos no mês`;

    document.getElementById('kpi-total-received').textContent = formatCurrency(summary.totalReceived);
    document.getElementById('kpi-received-percent').textContent = `${receivedPct}% arrecadado`;
    document.getElementById('kpi-progress-bar').style.width = `${receivedPct}%`;

    document.getElementById('kpi-total-pending').textContent = formatCurrency(summary.totalPending);
    document.getElementById('kpi-pending-count').textContent = summary.overdueCount > 0
      ? `${summary.overdueCount} em atraso • ${summary.pendingCount} a vencer`
      : `${summary.pendingCount} a vencer no mês`;

    const netEl = document.getElementById('kpi-net-profit');
    if (netEl) {
      netEl.textContent = formatCurrency(summary.netProfit);
      netEl.className = `kpi-value ${summary.netProfit < 0 ? 'text-red' : ''}`;
    }
    const netSubEl = document.getElementById('kpi-net-subtext');
    if (netSubEl) {
      netSubEl.textContent = `Manutenções do mês: ${formatCurrency(summary.maintenanceLandlordCost)}`;
    }

    document.getElementById('kpi-occupancy-rate').textContent = `${occupancyPct}%`;
    document.getElementById('kpi-occupancy-subtext').textContent = `${summary.rentedCount} de ${summary.totalProperties} alugados`;

    // Pílula de status rápido
    const quickPill = document.getElementById('quickStatusPill');
    const quickPillText = document.getElementById('quickStatusText');
    if (quickPill && quickPillText) {
      if (summary.overdueCount > 0) {
        quickPill.className = 'quick-status-pill has-alert';
        quickPillText.textContent = summary.overdueCount === 1
          ? 'Atenção: 1 aluguel em atraso'
          : `Atenção: ${summary.overdueCount} aluguéis em atraso`;
      } else if (summary.totalPending > 0) {
        quickPill.className = 'quick-status-pill';
        quickPillText.textContent = `${summary.pendingCount + summary.partialCount} cobrança(s) em aberto neste mês`;
      } else {
        quickPill.className = 'quick-status-pill';
        quickPillText.textContent = '100% dos aluguéis do mês quitados!';
      }
    }

    // Caixa de alerta de atrasados (considera apenas imóveis atualmente alugados)
    const alertBox = document.getElementById('overdueAlertBox');
    if (alertBox) {
      if (summary.overdueCount > 0) {
        alertBox.style.display = 'flex';
        document.getElementById('alertHeading').textContent = summary.overdueCount === 1
          ? '1 Aluguel em Atraso Neste Mês'
          : `${summary.overdueCount} Aluguéis em Atraso Neste Mês`;

        const overdueProps = RF.state.properties.filter(prop => {
          if (prop.status !== 'alugado') return false;
          const pay = currentPayments.find(p => p.propertyId === prop.id);
          if (pay && pay.status === 'atrasado') return true;
          if (pay && pay.status === 'parcial' && RF.utils.isIsoDatePastDue(pay.dueDate)) return true;
          if (!pay) {
            const dueIso = RF.utils.clampDueDate(RF.state.currentDate.getFullYear(), RF.state.currentDate.getMonth(), prop.dueDay);
            return RF.utils.isIsoDatePastDue(dueIso);
          }
          return false;
        });

        const firstProp = overdueProps[0];
        if (firstProp) {
          const extra = overdueProps.length > 1 ? ` (+${overdueProps.length - 1} outro(s))` : '';
          document.getElementById('alertMessage').textContent =
            `O imóvel "${firstProp.title}" (${firstProp.tenantName || 'Morador'}) venceu dia ${firstProp.dueDay} e soma ${formatCurrency(summary.totalOverdue)} em atraso${extra}.`;
        }
      } else {
        alertBox.style.display = 'none';
      }
    }

    // Barra de composição mensal (4 segmentos distintos)
    const grandTotal = (summary.totalExpected + summary.totalVacantPotential) || 1;
    const pctRec = (summary.totalReceived / grandTotal) * 100;
    const pctPend = (summary.totalPendingOnTime / grandTotal) * 100;
    const pctOverdue = (summary.totalOverdue / grandTotal) * 100;
    const pctVac = (summary.totalVacantPotential / grandTotal) * 100;

    document.getElementById('barSegmentReceived').style.width = `${pctRec}%`;
    document.getElementById('barSegmentPending').style.width = `${pctPend}%`;
    document.getElementById('barSegmentOverdue').style.width = `${pctOverdue}%`;
    document.getElementById('barSegmentVacant').style.width = `${pctVac}%`;

    document.getElementById('legendValReceived').textContent = formatCurrency(summary.totalReceived);
    document.getElementById('legendValPending').textContent = formatCurrency(summary.totalPendingOnTime);
    document.getElementById('legendValOverdue').textContent = formatCurrency(summary.totalOverdue);
    document.getElementById('legendValVacant').textContent = formatCurrency(summary.totalVacantPotential);

    renderContractAlerts();
    renderQuickList(currentPayments);
    renderEvolutionChart();
  }

  function bindEvents() {
    const linkAll = document.getElementById('linkViewAllPayments');
    if (linkAll) {
      linkAll.addEventListener('click', () => RF.app.switchTab('payments'));
    }

    const btnOverdue = document.getElementById('btnGoToPayments');
    if (btnOverdue) {
      btnOverdue.addEventListener('click', () => {
        RF.app.switchTab('payments');
        RF.views.payments.setFilter('atrasado');
      });
    }
  }

  RF.views = RF.views || {};
  RF.views.dashboard = {
    render,
    bindEvents
  };
})(window.RentFlow = window.RentFlow || {});
