/**
 * RentFlow - Gestão Inteligente de Aluguéis
 * Core Application Logic with Complete Tenant, UC, Guarantor & Maintenance Management
 */

// Storage keys
const STORAGE_KEY_PROPERTIES = 'rentflow_properties_v2';
const STORAGE_KEY_PAYMENTS = 'rentflow_payments_v2';

// Initial Demo Seed Data with Rich Brazilian Information
const DEFAULT_PROPERTIES = [
  {
    id: 'prop-1',
    title: 'Apartamento 402 - Ed. Jardins',
    type: 'Apartamento',
    address: 'Rua Oscar Freire, 1420 - Jardins, São Paulo - SP',
    ucNumber: '10928374-2',
    rentValue: 3200,
    condoValue: 650,
    iptuValue: 180,
    status: 'alugado',
    dueDay: 10,
    tenantName: 'Marcos Silva',
    tenantRg: '12.345.678-9 SSP/SP',
    tenantCpf: '123.456.789-00',
    tenantPhone: '11987654321',
    moveInDate: '2026-01-10',
    moveOutDate: '2027-01-10',
    contractNumber: 'CTR-2026/04',
    contractDoc: 'C:\\alugueis\\docs\\contrato_apto402_marcos.pdf',
    incomeProof: 'Holerite 3x aluguel (Aprovado)',
    incomeProofDoc: 'C:\\alugueis\\docs\\comprovante_renda_marcos.pdf',
    guarantorName: 'Roberto Silva',
    guarantorCpf: '987.654.321-11',
    guarantorPhone: '11999887766',
    maintenances: [
      {
        id: 'maint-1',
        date: '2026-04-12',
        description: 'Troca da válvula hidra e reparo no registro do banheiro',
        cost: 220,
        responsible: 'Proprietário',
        status: 'Concluído',
        doc: 'C:\\alugueis\\docs\\recibo_encanador.pdf'
      }
    ]
  },
  {
    id: 'prop-2',
    title: 'Casa 12 - Condomínio Solar',
    type: 'Casa',
    address: 'Av. Brasil, 450 - Jardim América, São Paulo - SP',
    ucNumber: '20495811-0',
    rentValue: 4800,
    condoValue: 800,
    iptuValue: 320,
    status: 'alugado',
    dueDay: 5,
    tenantName: 'Beatriz Nogueira',
    tenantRg: '23.456.789-0 SSP/SP',
    tenantCpf: '234.567.890-11',
    tenantPhone: '11976543210',
    moveInDate: '2025-06-05',
    moveOutDate: '2027-06-05',
    contractNumber: 'CTR-2025/12',
    contractDoc: 'C:\\alugueis\\docs\\contrato_casa12.pdf',
    incomeProof: 'Declaração de IR + Extratos PJ',
    incomeProofDoc: 'C:\\alugueis\\docs\\ir_beatriz.pdf',
    guarantorName: 'Antônio Nogueira',
    guarantorCpf: '321.654.987-00',
    guarantorPhone: '11988882233',
    maintenances: [
      {
        id: 'maint-2',
        date: '2026-02-18',
        description: 'Revisão do motor do portão elétrico da garagem',
        cost: 350,
        responsible: 'Proprietário',
        status: 'Concluído',
        doc: 'C:\\alugueis\\docs\\nf_motor_portao.pdf'
      },
      {
        id: 'maint-3',
        date: '2026-07-22',
        description: 'Limpeza de calhas e impermeabilização da laje',
        cost: 600,
        responsible: 'Proprietário',
        status: 'Concluído',
        doc: ''
      }
    ]
  },
  {
    id: 'prop-3',
    title: 'Sala Comercial 801 - Financial Tower',
    type: 'Sala Comercial',
    address: 'Av. Paulista, 1000 - Bela Vista, São Paulo - SP',
    ucNumber: '88201944-5',
    rentValue: 2900,
    condoValue: 750,
    iptuValue: 210,
    status: 'alugado',
    dueDay: 15,
    tenantName: 'Dr. Carlos Eduardo Mendes',
    tenantRg: '34.567.890-1 SSP/SP',
    tenantCpf: '345.678.901-22',
    tenantPhone: '11991234567',
    moveInDate: '2025-11-15',
    moveOutDate: '2026-11-15',
    contractNumber: 'CTR-2025/801',
    contractDoc: 'C:\\alugueis\\docs\\contrato_sala801.pdf',
    incomeProof: 'DECORE Contábil',
    incomeProofDoc: 'C:\\alugueis\\docs\\decore_carlos.pdf',
    guarantorName: 'Seguro Fiança Porto Seguro',
    guarantorCpf: 'Apólice Nº 909182',
    guarantorPhone: '0800-727-2772',
    maintenances: []
  },
  {
    id: 'prop-4',
    title: 'Studio 312 - Moema Live',
    type: 'Kitnet / Studio',
    address: 'Alameda dos Maracatins, 880 - Moema, São Paulo - SP',
    ucNumber: '33109281-7',
    rentValue: 2100,
    condoValue: 420,
    iptuValue: 110,
    status: 'alugado',
    dueDay: 1,
    tenantName: 'Larissa Menezes',
    tenantRg: '45.678.901-2 SSP/SP',
    tenantCpf: '456.789.012-33',
    tenantPhone: '11988887777',
    moveInDate: '2026-03-01',
    moveOutDate: '2027-03-01',
    contractNumber: 'CTR-2026/312',
    contractDoc: 'C:\\alugueis\\docs\\contrato_studio312.pdf',
    incomeProof: 'Contrato de Trabalho CLT + Holerite',
    incomeProofDoc: 'C:\\alugueis\\docs\\holerite_larissa.pdf',
    guarantorName: 'Caução em Poupança (3 aluguéis)',
    guarantorCpf: 'R$ 6.300,00 custodiados',
    guarantorPhone: '—',
    maintenances: [
      {
        id: 'maint-4',
        date: '2026-05-10',
        description: 'Desentupimento e sifão da pia da cozinha',
        cost: 140,
        responsible: 'Inquilino',
        status: 'Concluído',
        doc: ''
      }
    ]
  },
  {
    id: 'prop-5',
    title: 'Apartamento 105 - Vila Mariana',
    type: 'Apartamento',
    address: 'Rua Domingos de Morais, 2100 - Vila Mariana, São Paulo - SP',
    ucNumber: '55401928-9',
    rentValue: 2600,
    condoValue: 550,
    iptuValue: 140,
    status: 'disponivel',
    dueDay: 20,
    tenantName: '',
    tenantRg: '',
    tenantCpf: '',
    tenantPhone: '',
    moveInDate: '',
    moveOutDate: '',
    contractNumber: '',
    contractDoc: '',
    incomeProof: '',
    incomeProofDoc: '',
    guarantorName: '',
    guarantorCpf: '',
    guarantorPhone: '',
    maintenances: [
      {
        id: 'maint-5',
        date: '2026-08-15',
        description: 'Pintura geral e reparo no gesso após desocupação',
        cost: 1200,
        responsible: 'Proprietário',
        status: 'Concluído',
        doc: 'C:\\alugueis\\docs\\recibo_pintor.pdf'
      }
    ]
  }
];

// Application State
const state = {
  currentDate: new Date(2026, 8, 7), // 2026-09-07
  properties: [],
  payments: {},
  activeTab: 'dashboard',
  propertyFilter: 'all',
  propertySearch: '',
  paymentFilter: 'all',
  paymentSearch: '',
  activePropertyDetailsId: null
};

// Month Names in PT-BR
const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

/* ==========================================================
   Helper Functions & Formatting
   ========================================================== */

function formatCurrency(val) {
  return (val || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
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
  const parts = isoString.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return isoString;
}

function numberToWordsPtBr(num) {
  return `${formatCurrency(num)} (reais)`;
}

/* ==========================================================
   Storage & State Initialization
   ========================================================== */

function loadState() {
  try {
    const savedProps = localStorage.getItem(STORAGE_KEY_PROPERTIES);
    if (savedProps) {
      state.properties = JSON.parse(savedProps);
    } else {
      state.properties = JSON.parse(JSON.stringify(DEFAULT_PROPERTIES));
      saveProperties();
    }

    const savedPayments = localStorage.getItem(STORAGE_KEY_PAYMENTS);
    if (savedPayments) {
      state.payments = JSON.parse(savedPayments);
    } else {
      state.payments = {};
      initDemoPayments();
    }
  } catch (err) {
    console.warn('Erro ao carregar dados do localStorage, usando defaults', err);
    state.properties = JSON.parse(JSON.stringify(DEFAULT_PROPERTIES));
    state.payments = {};
    initDemoPayments();
  }

  ensureCurrentMonthPayments();
}

function saveProperties() {
  localStorage.setItem(STORAGE_KEY_PROPERTIES, JSON.stringify(state.properties));
}

function savePayments() {
  localStorage.setItem(STORAGE_KEY_PAYMENTS, JSON.stringify(state.payments));
}

function initDemoPayments() {
  const periodKey = '2026-09';
  state.payments[periodKey] = [
    {
      id: 'pay-prop-1',
      propertyId: 'prop-1',
      dueDate: '2026-09-10',
      status: 'pendente',
      paidAt: null,
      paidAmount: 0
    },
    {
      id: 'pay-prop-2',
      propertyId: 'prop-2',
      dueDate: '2026-09-05',
      status: 'pago',
      paidAt: '2026-09-05',
      paidAmount: 5920
    },
    {
      id: 'pay-prop-3',
      propertyId: 'prop-3',
      dueDate: '2026-09-15',
      status: 'pago',
      paidAt: '2026-09-03',
      paidAmount: 3860
    },
    {
      id: 'pay-prop-4',
      propertyId: 'prop-4',
      dueDate: '2026-09-01',
      status: 'atrasado',
      paidAt: null,
      paidAmount: 0
    }
  ];
  savePayments();
}

function ensureCurrentMonthPayments() {
  const periodKey = getPeriodKey(state.currentDate);
  if (!state.payments[periodKey]) {
    state.payments[periodKey] = [];
  }

  const existingPayments = state.payments[periodKey];
  const rentedProps = state.properties.filter(p => p.status === 'alugado');

  rentedProps.forEach(prop => {
    let payment = existingPayments.find(p => p.propertyId === prop.id);
    if (!payment) {
      const dueDay = String(prop.dueDay || 10).padStart(2, '0');
      const dueIso = `${periodKey}-${dueDay}`;
      const isPastDue = new Date(dueIso) < state.currentDate;

      payment = {
        id: `pay-${prop.id}-${periodKey}`,
        propertyId: prop.id,
        dueDate: dueIso,
        status: isPastDue ? 'atrasado' : 'pendente',
        paidAt: null,
        paidAmount: 0
      };
      existingPayments.push(payment);
    }
  });

  savePayments();
}

/* ==========================================================
   DOM Events Binding
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {
  loadState();
  bindEvents();
  renderApp();
});

function bindEvents() {
  // Navigation Tabs
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const tabName = btn.getAttribute('data-tab');
      switchTab(tabName);
    });
  });

  // Mobile Menu
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const sidebar = document.getElementById('sidebar');
  if (mobileBtn && sidebar) {
    mobileBtn.addEventListener('click', () => {
      sidebar.classList.toggle('mobile-open');
    });
  }

  // Month Period Navigation
  document.getElementById('prevMonthBtn').addEventListener('click', () => changeMonth(-1));
  document.getElementById('nextMonthBtn').addEventListener('click', () => changeMonth(1));

  // Reset Data
  document.getElementById('resetDataBtn').addEventListener('click', resetToDemoData);

  // Property Modal Form
  document.getElementById('openAddPropertyBtn').addEventListener('click', () => openPropertyModal());
  document.getElementById('closePropertyModalBtn').addEventListener('click', closePropertyModal);
  document.getElementById('cancelPropertyModalBtn').addEventListener('click', closePropertyModal);
  document.getElementById('propertyForm').addEventListener('submit', handlePropertyFormSubmit);

  // Status Change in Property Form
  const propStatusSelect = document.getElementById('propStatus');
  if (propStatusSelect) {
    propStatusSelect.addEventListener('change', (e) => {
      const tenantSec = document.getElementById('tenantSection');
      if (tenantSec) {
        tenantSec.style.display = e.target.value === 'alugado' ? 'block' : 'none';
      }
    });
  }

  // Details Modal Close
  document.getElementById('closeDetailsModalBtn').addEventListener('click', closeDetailsModal);

  // Receipt Modal
  document.getElementById('closeReceiptModalBtn').addEventListener('click', closeReceiptModal);
  document.getElementById('btnPrintReceipt').addEventListener('click', () => window.print());
  document.getElementById('btnCopyReceiptText').addEventListener('click', copyReceiptText);

  // Shortcuts
  document.getElementById('linkViewAllPayments').addEventListener('click', () => switchTab('payments'));
  document.getElementById('btnGoToPayments').addEventListener('click', () => {
    switchTab('payments');
    setPaymentFilter('atrasado');
  });

  // Filters & Search: Properties
  document.querySelectorAll('#propertyStatusFilter .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#propertyStatusFilter .seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.propertyFilter = btn.getAttribute('data-filter');
      renderProperties();
    });
  });

  const propSearch = document.getElementById('searchPropertyInput');
  if (propSearch) {
    propSearch.addEventListener('input', (e) => {
      state.propertySearch = e.target.value.toLowerCase().trim();
      renderProperties();
    });
  }

  // Filters & Search: Payments
  document.querySelectorAll('#paymentStatusFilter .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#paymentStatusFilter .seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.paymentFilter = btn.getAttribute('data-filter');
      renderPayments();
    });
  });

  const paySearch = document.getElementById('searchPaymentInput');
  if (paySearch) {
    paySearch.addEventListener('input', (e) => {
      state.paymentSearch = e.target.value.toLowerCase().trim();
      renderPayments();
    });
  }
}

function switchTab(tabName) {
  state.activeTab = tabName;
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
  });
  document.querySelectorAll('.tab-pane').forEach(pane => {
    pane.classList.toggle('active', pane.id === `pane-${tabName}`);
  });

  const sidebar = document.getElementById('sidebar');
  if (sidebar) sidebar.classList.remove('mobile-open');

  if (tabName === 'dashboard') renderDashboard();
  if (tabName === 'properties') renderProperties();
  if (tabName === 'payments') renderPayments();
}

function setPaymentFilter(filterName) {
  state.paymentFilter = filterName;
  document.querySelectorAll('#paymentStatusFilter .seg-btn').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-filter') === filterName);
  });
  renderPayments();
}

function changeMonth(delta) {
  state.currentDate = new Date(state.currentDate.getFullYear(), state.currentDate.getMonth() + delta, 1);
  ensureCurrentMonthPayments();
  renderApp();
  showToast(`Exibindo competência: ${getPeriodLabel(state.currentDate)}`, 'info');
}

function resetToDemoData() {
  if (confirm('Deseja restaurar os imóveis, cadastros e manutenções de exemplo? Seus dados serão redefinidos.')) {
    localStorage.removeItem(STORAGE_KEY_PROPERTIES);
    localStorage.removeItem(STORAGE_KEY_PAYMENTS);
    loadState();
    renderApp();
    showToast('Dados de demonstração restaurados!', 'success');
  }
}

/* ==========================================================
   Render Orchestration
   ========================================================== */

function renderApp() {
  document.getElementById('currentMonthLabel').textContent = getPeriodLabel(state.currentDate);
  document.getElementById('chartPeriodBadge').textContent = MONTH_NAMES[state.currentDate.getMonth()];
  document.getElementById('badge-total-properties').textContent = state.properties.length;

  renderDashboard();
  renderProperties();
  renderPayments();
}

/* ==========================================================
   Tab 1: Dashboard
   ========================================================== */

function renderDashboard() {
  const periodKey = getPeriodKey(state.currentDate);
  const currentPayments = state.payments[periodKey] || [];

  let totalExpected = 0;
  let totalReceived = 0;
  let totalPending = 0;
  let overdueCount = 0;
  let pendingCount = 0;

  state.properties.forEach(prop => {
    const totalPropMonthly = (prop.rentValue || 0) + (prop.condoValue || 0) + (prop.iptuValue || 0);

    if (prop.status === 'alugado') {
      totalExpected += totalPropMonthly;

      const pay = currentPayments.find(p => p.propertyId === prop.id);
      if (pay) {
        if (pay.status === 'pago') {
          totalReceived += (pay.paidAmount || totalPropMonthly);
        } else if (pay.status === 'atrasado') {
          totalPending += totalPropMonthly;
          overdueCount++;
        } else {
          totalPending += totalPropMonthly;
          pendingCount++;
        }
      } else {
        totalPending += totalPropMonthly;
        pendingCount++;
      }
    }
  });

  const totalVacantPotential = state.properties
    .filter(p => p.status !== 'alugado')
    .reduce((sum, p) => sum + (p.rentValue || 0) + (p.condoValue || 0) + (p.iptuValue || 0), 0);

  const totalProps = state.properties.length;
  const rentedProps = state.properties.filter(p => p.status === 'alugado').length;
  const occupancyPct = totalProps > 0 ? Math.round((rentedProps / totalProps) * 100) : 0;
  const receivedPct = totalExpected > 0 ? Math.round((totalReceived / totalExpected) * 100) : 0;

  document.getElementById('kpi-total-expected').textContent = formatCurrency(totalExpected);
  document.getElementById('kpi-expected-subtext').textContent = `${rentedProps} imóveis ativos no mês`;

  document.getElementById('kpi-total-received').textContent = formatCurrency(totalReceived);
  document.getElementById('kpi-received-percent').textContent = `${receivedPct}% arrecadado`;
  document.getElementById('kpi-progress-bar').style.width = `${receivedPct}%`;

  document.getElementById('kpi-total-pending').textContent = formatCurrency(totalPending);
  document.getElementById('kpi-pending-count').textContent = overdueCount > 0 
    ? `${overdueCount} em atraso • ${pendingCount} a vencer`
    : `${pendingCount} a vencer no mês`;

  document.getElementById('kpi-occupancy-rate').textContent = `${occupancyPct}%`;
  document.getElementById('kpi-occupancy-subtext').textContent = `${rentedProps} de ${totalProps} alugados`;

  // Badge in sidebar
  const pendingBadge = document.getElementById('badge-pending-payments');
  if (overdueCount > 0) {
    pendingBadge.style.display = 'inline-block';
    pendingBadge.textContent = `${overdueCount} atrasado`;
    pendingBadge.className = 'nav-badge alert';
  } else if (pendingCount > 0) {
    pendingBadge.style.display = 'inline-block';
    pendingBadge.textContent = `${pendingCount} pendente`;
    pendingBadge.className = 'nav-badge';
  } else {
    pendingBadge.style.display = 'none';
  }

  // Quick Status Pill
  const quickPill = document.getElementById('quickStatusPill');
  const quickPillText = document.getElementById('quickStatusText');
  if (overdueCount > 0) {
    quickPill.className = 'quick-status-pill has-alert';
    quickPillText.textContent = `Atenção: ${overdueCount} aluguel em atraso`;
  } else if (totalPending > 0) {
    quickPill.className = 'quick-status-pill';
    quickPillText.textContent = `${pendingCount} aluguéis a vencer neste mês`;
  } else {
    quickPill.className = 'quick-status-pill';
    quickPillText.textContent = '100% dos aluguéis do mês quitados!';
  }

  // Alert Box
  const alertBox = document.getElementById('overdueAlertBox');
  if (overdueCount > 0) {
    alertBox.style.display = 'flex';
    document.getElementById('alertHeading').textContent = `${overdueCount} Aluguel em Atraso Neste Mês`;
    
    const firstOverduePay = currentPayments.find(p => p.status === 'atrasado');
    const overdueProp = firstOverduePay ? state.properties.find(p => p.id === firstOverduePay.propertyId) : null;
    if (overdueProp) {
      document.getElementById('alertMessage').textContent = 
        `O imóvel "${overdueProp.title}" (${overdueProp.tenantName}) venceu dia ${overdueProp.dueDay} e ainda está pendente.`;
    }
  } else {
    alertBox.style.display = 'none';
  }

  // Distribution Chart
  const grandTotal = (totalExpected + totalVacantPotential) || 1;
  const pctRec = (totalReceived / grandTotal) * 100;
  const pctPend = (totalPending / grandTotal) * 100;
  const pctVac = (totalVacantPotential / grandTotal) * 100;

  document.getElementById('barSegmentReceived').style.width = `${pctRec}%`;
  document.getElementById('barSegmentPending').style.width = `${pctPend}%`;
  document.getElementById('barSegmentVacant').style.width = `${pctVac}%`;

  document.getElementById('legendValReceived').textContent = formatCurrency(totalReceived);
  document.getElementById('legendValPending').textContent = formatCurrency(totalPending);
  document.getElementById('legendValOverdue').textContent = `${overdueCount} contrato(s)`;
  document.getElementById('legendValVacant').textContent = formatCurrency(totalVacantPotential);

  renderDashboardQuickList(currentPayments);
}

function renderDashboardQuickList(currentPayments) {
  const container = document.getElementById('dashboardQuickList');
  if (!container) return;

  const rentedProps = state.properties.filter(p => p.status === 'alugado');
  if (rentedProps.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 24px; color: var(--text-muted);">
        Nenhum imóvel alugado no momento.
      </div>`;
    return;
  }

  const sorted = [...rentedProps].sort((a, b) => (a.dueDay || 0) - (b.dueDay || 0));

  container.innerHTML = sorted.map(prop => {
    const pay = currentPayments.find(p => p.propertyId === prop.id) || { status: 'pendente' };
    const totalVal = (prop.rentValue || 0) + (prop.condoValue || 0) + (prop.iptuValue || 0);

    let statusBadge = '';
    if (pay.status === 'pago') {
      statusBadge = '<span class="badge badge-success">✓ Pago</span>';
    } else if (pay.status === 'atrasado') {
      statusBadge = '<span class="badge badge-danger">⚠ Atrasado</span>';
    } else {
      statusBadge = '<span class="badge badge-warning">A Vencer</span>';
    }

    return `
      <div class="quick-list-item">
        <div class="item-left">
          <div class="due-date-pill">
            <span class="due-day">${String(prop.dueDay || 1).padStart(2, '0')}</span>
            <span class="due-month">${MONTH_NAMES[state.currentDate.getMonth()].slice(0, 3)}</span>
          </div>
          <div>
            <div class="item-info-title">${escapeHtml(prop.title)}</div>
            <div class="item-info-sub">${escapeHtml(prop.tenantName || 'Inquilino não informado')} ${prop.tenantCpf ? `• CPF: ${escapeHtml(prop.tenantCpf)}` : ''}</div>
          </div>
        </div>
        <div class="item-right">
          <div class="item-price">${formatCurrency(totalVal)}</div>
          ${statusBadge}
        </div>
      </div>
    `;
  }).join('');
}

/* ==========================================================
   Tab 2: Properties Grid
   ========================================================== */

function renderProperties() {
  const container = document.getElementById('propertiesGrid');
  if (!container) return;

  const countAll = state.properties.length;
  const countRented = state.properties.filter(p => p.status === 'alugado').length;
  const countAvail = state.properties.filter(p => p.status === 'disponivel').length;
  const countMaint = state.properties.filter(p => p.status === 'manutencao').length;

  document.getElementById('count-prop-all').textContent = countAll;
  document.getElementById('count-prop-rented').textContent = countRented;
  document.getElementById('count-prop-available').textContent = countAvail;
  document.getElementById('count-prop-maintenance').textContent = countMaint;

  let filtered = state.properties.filter(p => {
    if (state.propertyFilter !== 'all' && p.status !== state.propertyFilter) return false;
    if (state.propertySearch) {
      const matchTitle = (p.title || '').toLowerCase().includes(state.propertySearch);
      const matchAddress = (p.address || '').toLowerCase().includes(state.propertySearch);
      const matchTenant = (p.tenantName || '').toLowerCase().includes(state.propertySearch);
      const matchCpf = (p.tenantCpf || '').toLowerCase().includes(state.propertySearch);
      const matchUc = (p.ucNumber || '').toLowerCase().includes(state.propertySearch);
      return matchTitle || matchAddress || matchTenant || matchCpf || matchUc;
    }
    return true;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 48px 20px; background: var(--bg-card); border-radius: var(--radius-lg); border: 1px dashed var(--border-color);">
        <p style="color: var(--text-secondary); font-size: 1rem; margin-bottom: 12px;">Nenhum imóvel encontrado.</p>
        <button class="btn btn-primary btn-sm" onclick="document.getElementById('openAddPropertyBtn').click()">Cadastrar Imóvel</button>
      </div>`;
    return;
  }

  container.innerHTML = filtered.map(prop => {
    const totalVal = (prop.rentValue || 0) + (prop.condoValue || 0) + (prop.iptuValue || 0);
    const maintCount = (prop.maintenances || []).length;

    let statusBadge = '';
    if (prop.status === 'alugado') {
      statusBadge = '<span class="badge badge-success">Alugado</span>';
    } else if (prop.status === 'disponivel') {
      statusBadge = '<span class="badge badge-info">Disponível</span>';
    } else {
      statusBadge = '<span class="badge badge-warning">Em Manutenção</span>';
    }

    return `
      <div class="property-card" id="card-${prop.id}">
        <div class="prop-card-header">
          <span class="prop-type-tag">${escapeHtml(prop.type || 'Imóvel')}</span>
          ${statusBadge}
        </div>

        <div class="prop-card-body">
          <h3 class="prop-title">${escapeHtml(prop.title)}</h3>
          <p class="prop-address">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
            ${escapeHtml(prop.address || 'Endereço não informado')}
          </p>

          <div class="prop-meta-row">
            ${prop.ucNumber ? `
              <span class="uc-pill" title="Unidade Consumidora de Energia/Água">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                UC: ${escapeHtml(prop.ucNumber)}
              </span>
            ` : ''}
            ${maintCount > 0 ? `
              <span class="badge badge-secondary" title="${maintCount} manutenções registradas">
                🔧 ${maintCount} reparo(s)
              </span>
            ` : ''}
          </div>

          <div class="prop-financials">
            <div class="prop-price-row">
              <span class="prop-price-label">Aluguel Total / mês:</span>
              <span class="prop-total-price">${formatCurrency(totalVal)}</span>
            </div>
            <div class="prop-breakdown-sub">
              Aluguel: ${formatCurrency(prop.rentValue)} 
              ${prop.condoValue ? `+ Cond.: ${formatCurrency(prop.condoValue)}` : ''} 
              ${prop.iptuValue ? `+ IPTU: ${formatCurrency(prop.iptuValue)}` : ''}
            </div>
          </div>

          <div class="prop-tenant-box">
            <div class="tenant-details">
              <span class="tenant-label">Morador / Locatário</span>
              <span class="tenant-name">${escapeHtml(prop.tenantName || '— Imóvel Desocupado —')}</span>
              ${prop.tenantCpf ? `<span class="tenant-cpf-tag">CPF: ${escapeHtml(prop.tenantCpf)}</span>` : ''}
            </div>
            ${prop.status === 'alugado' ? `
              <div style="text-align: right;">
                <span class="tenant-label">Vencimento</span>
                <span style="font-size: 0.85rem; font-weight: 700; color: var(--text-primary); display: block;">Dia ${prop.dueDay}</span>
              </div>
            ` : ''}
          </div>
        </div>

        <div class="prop-card-footer">
          <div class="card-footer-left">
            <button class="btn btn-primary btn-sm" onclick="openPropertyDetails('${prop.id}')" title="Ver ficha completa do morador, documentos e manutenções">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
              <span>Ficha & Manutenções</span>
            </button>
          </div>
          <div class="card-footer-right">
            <button class="btn btn-secondary btn-sm" onclick="editProperty('${prop.id}')" title="Editar informações do cadastro">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
            </button>
            <button class="btn btn-secondary btn-sm" onclick="deleteProperty('${prop.id}')" title="Excluir imóvel" style="color: #f87171;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/* ==========================================================
   Tab 3: Payments & Billing
   ========================================================== */

function renderPayments() {
  const tbody = document.getElementById('paymentsTableBody');
  if (!tbody) return;

  const periodKey = getPeriodKey(state.currentDate);
  const currentPayments = state.payments[periodKey] || [];
  const rentedProps = state.properties.filter(p => p.status === 'alugado');

  if (rentedProps.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align: center; padding: 36px; color: var(--text-muted);">
          Nenhum contrato ativo para gerar cobranças neste mês.
        </td>
      </tr>`;
    return;
  }

  const rows = rentedProps.filter(prop => {
    const pay = currentPayments.find(p => p.propertyId === prop.id) || { status: 'pendente' };
    if (state.paymentFilter !== 'all' && pay.status !== state.paymentFilter) return false;

    if (state.paymentSearch) {
      const matchTitle = (prop.title || '').toLowerCase().includes(state.paymentSearch);
      const matchTenant = (prop.tenantName || '').toLowerCase().includes(state.paymentSearch);
      const matchCpf = (prop.tenantCpf || '').toLowerCase().includes(state.paymentSearch);
      return matchTitle || matchTenant || matchCpf;
    }
    return true;
  });

  if (rows.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align: center; padding: 36px; color: var(--text-muted);">
          Nenhuma cobrança encontrada com o status selecionado.
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = rows.map(prop => {
    let pay = currentPayments.find(p => p.propertyId === prop.id);
    if (!pay) {
      pay = {
        id: `pay-${prop.id}-${periodKey}`,
        propertyId: prop.id,
        dueDate: `${periodKey}-${String(prop.dueDay).padStart(2, '0')}`,
        status: 'pendente',
        paidAt: null,
        paidAmount: 0
      };
      currentPayments.push(pay);
    }

    const condoIptu = (prop.condoValue || 0) + (prop.iptuValue || 0);
    const totalMonth = (prop.rentValue || 0) + condoIptu;

    let statusHtml = '';
    if (pay.status === 'pago') {
      statusHtml = '<span class="badge badge-success">✓ Pago</span>';
    } else if (pay.status === 'atrasado') {
      statusHtml = '<span class="badge badge-danger">⚠ Atrasado</span>';
    } else {
      statusHtml = '<span class="badge badge-warning">Pendente</span>';
    }

    const isPaid = pay.status === 'pago';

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
            ${String(prop.dueDay).padStart(2, '0')}/${String(state.currentDate.getMonth() + 1).padStart(2, '0')}/${state.currentDate.getFullYear()}
          </span>
        </td>
        <td>${formatCurrency(prop.rentValue)}</td>
        <td>${formatCurrency(condoIptu)}</td>
        <td>
          <strong style="color: var(--text-primary); font-size: 0.95rem;">${formatCurrency(totalMonth)}</strong>
        </td>
        <td>${statusHtml}</td>
        <td class="text-right">
          <div class="table-actions">
            <button class="btn btn-sm ${isPaid ? 'btn-secondary' : 'btn-success'}" 
                    onclick="togglePaymentStatus('${prop.id}')"
                    title="${isPaid ? 'Alterar para Pendente' : 'Confirmar Pagamento'}">
              ${isPaid ? 'Desfazer' : 'Confirmar'}
            </button>

            <button class="action-btn" onclick="openReceiptModal('${prop.id}')" title="Emitir Recibo com CPF">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
            </button>

            ${prop.tenantPhone ? `
              <button class="action-btn whatsapp-btn" onclick="openWhatsAppReminder('${prop.id}')" title="Enviar cobrança via WhatsApp">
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
  const periodKey = getPeriodKey(state.currentDate);
  const currentPayments = state.payments[periodKey] || [];
  let pay = currentPayments.find(p => p.propertyId === propertyId);

  const prop = state.properties.find(p => p.id === propertyId);
  const totalVal = prop ? (prop.rentValue || 0) + (prop.condoValue || 0) + (prop.iptuValue || 0) : 0;

  if (!pay) {
    pay = {
      id: `pay-${propertyId}-${periodKey}`,
      propertyId,
      dueDate: `${periodKey}-${String(prop.dueDay).padStart(2, '0')}`,
      status: 'pago',
      paidAt: new Date().toISOString().slice(0, 10),
      paidAmount: totalVal
    };
    currentPayments.push(pay);
    showToast('Pagamento confirmado com sucesso!', 'success');
  } else if (pay.status === 'pago') {
    pay.status = 'pendente';
    pay.paidAt = null;
    pay.paidAmount = 0;
    showToast('Status alterado para Pendente.', 'info');
  } else {
    pay.status = 'pago';
    pay.paidAt = new Date().toISOString().slice(0, 10);
    pay.paidAmount = totalVal;
    showToast('Pagamento recebido e quitado!', 'success');
  }

  savePayments();
  renderApp();
}

function openWhatsAppReminder(propertyId) {
  const prop = state.properties.find(p => p.id === propertyId);
  if (!prop || !prop.tenantPhone) {
    showToast('Telefone do inquilino não cadastrado.', 'danger');
    return;
  }

  const periodKey = getPeriodKey(state.currentDate);
  const pay = (state.payments[periodKey] || []).find(p => p.propertyId === propertyId);
  const isOverdue = pay && pay.status === 'atrasado';
  const isPaid = pay && pay.status === 'pago';

  const totalVal = (prop.rentValue || 0) + (prop.condoValue || 0) + (prop.iptuValue || 0);
  const cleanPhone = prop.tenantPhone.replace(/\D/g, '');

  let text = '';
  if (isPaid) {
    text = `Olá, ${prop.tenantName}! Confirmamos o recebimento do aluguel de ${getPeriodLabel(state.currentDate)} do imóvel ${prop.title}. Muito obrigado!`;
  } else if (isOverdue) {
    text = `Olá, ${prop.tenantName}! Tudo bem? Lembrando sobre o aluguel de ${getPeriodLabel(state.currentDate)} no valor de ${formatCurrency(totalVal)}, com vencimento no dia ${prop.dueDay}. Caso já tenha efetuado o pagamento, por favor envie o comprovante. Obrigado!`;
  } else {
    text = `Olá, ${prop.tenantName}! Tudo bem? Lembrando que o aluguel de ${getPeriodLabel(state.currentDate)} (${prop.title}) vence no dia ${prop.dueDay}, no valor total de ${formatCurrency(totalVal)}. Estamos à disposição!`;
  }

  const url = `https://wa.me/55${cleanPhone}?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
}

/* ==========================================================
   Modals: Add / Edit Property (All Fields Fully Editable)
   ========================================================== */

function openPropertyModal(propId = null) {
  const modal = document.getElementById('propertyModal');
  const form = document.getElementById('propertyForm');
  const titleElem = document.getElementById('propertyModalTitle');

  form.reset();
  document.getElementById('propertyId').value = '';

  if (propId) {
    const prop = state.properties.find(p => p.id === propId);
    if (!prop) return;

    titleElem.textContent = 'Editar Imóvel & Locatário';
    document.getElementById('propertyId').value = prop.id;
    document.getElementById('propTitle').value = prop.title || '';
    document.getElementById('propType').value = prop.type || 'Apartamento';
    document.getElementById('propAddress').value = prop.address || '';
    document.getElementById('propUcNumber').value = prop.ucNumber || '';
    document.getElementById('propRentValue').value = prop.rentValue || '';
    document.getElementById('propCondoValue').value = prop.condoValue || '';
    document.getElementById('propIptuValue').value = prop.iptuValue || '';
    document.getElementById('propDueDay').value = prop.dueDay || 10;
    document.getElementById('propStatus').value = prop.status || 'alugado';

    // Tenant info
    document.getElementById('propTenantName').value = prop.tenantName || '';
    document.getElementById('propTenantPhone').value = prop.tenantPhone || '';
    document.getElementById('propTenantRg').value = prop.tenantRg || '';
    document.getElementById('propTenantCpf').value = prop.tenantCpf || '';
    document.getElementById('propMoveInDate').value = prop.moveInDate || '';
    document.getElementById('propMoveOutDate').value = prop.moveOutDate || '';

    // Document info
    document.getElementById('propContractNumber').value = prop.contractNumber || '';
    document.getElementById('propContractDoc').value = prop.contractDoc || '';
    document.getElementById('propIncomeProof').value = prop.incomeProof || '';
    document.getElementById('propIncomeProofDoc').value = prop.incomeProofDoc || '';

    // Guarantor info
    document.getElementById('propGuarantorName').value = prop.guarantorName || '';
    document.getElementById('propGuarantorCpf').value = prop.guarantorCpf || '';
    document.getElementById('propGuarantorPhone').value = prop.guarantorPhone || '';

    document.getElementById('tenantSection').style.display = prop.status === 'alugado' ? 'block' : 'none';
  } else {
    titleElem.textContent = 'Cadastrar Novo Imóvel';
    document.getElementById('propDueDay').value = 10;
    document.getElementById('tenantSection').style.display = 'block';
  }

  modal.style.display = 'flex';
}

function closePropertyModal() {
  document.getElementById('propertyModal').style.display = 'none';
}

function handlePropertyFormSubmit(e) {
  e.preventDefault();

  const id = document.getElementById('propertyId').value;
  const title = document.getElementById('propTitle').value.trim();
  const type = document.getElementById('propType').value;
  const address = document.getElementById('propAddress').value.trim();
  const ucNumber = document.getElementById('propUcNumber').value.trim();
  const rentValue = parseFloat(document.getElementById('propRentValue').value) || 0;
  const condoValue = parseFloat(document.getElementById('propCondoValue').value) || 0;
  const iptuValue = parseFloat(document.getElementById('propIptuValue').value) || 0;
  const dueDay = parseInt(document.getElementById('propDueDay').value, 10) || 10;
  const status = document.getElementById('propStatus').value;

  const tenantName = document.getElementById('propTenantName').value.trim();
  const tenantPhone = document.getElementById('propTenantPhone').value.trim();
  const tenantRg = document.getElementById('propTenantRg').value.trim();
  const tenantCpf = document.getElementById('propTenantCpf').value.trim();
  const moveInDate = document.getElementById('propMoveInDate').value;
  const moveOutDate = document.getElementById('propMoveOutDate').value;

  const contractNumber = document.getElementById('propContractNumber').value.trim();
  const contractDoc = document.getElementById('propContractDoc').value.trim();
  const incomeProof = document.getElementById('propIncomeProof').value.trim();
  const incomeProofDoc = document.getElementById('propIncomeProofDoc').value.trim();

  const guarantorName = document.getElementById('propGuarantorName').value.trim();
  const guarantorCpf = document.getElementById('propGuarantorCpf').value.trim();
  const guarantorPhone = document.getElementById('propGuarantorPhone').value.trim();

  if (id) {
    const idx = state.properties.findIndex(p => p.id === id);
    if (idx !== -1) {
      const prevMaintenances = state.properties[idx].maintenances || [];
      state.properties[idx] = {
        id, title, type, address, ucNumber, rentValue, condoValue, iptuValue, dueDay, status,
        tenantName, tenantPhone, tenantRg, tenantCpf, moveInDate, moveOutDate,
        contractNumber, contractDoc, incomeProof, incomeProofDoc,
        guarantorName, guarantorCpf, guarantorPhone,
        maintenances: prevMaintenances
      };
      showToast('Dados cadastrais atualizados com sucesso!', 'success');
    }
  } else {
    const newProp = {
      id: `prop-${Date.now()}`,
      title, type, address, ucNumber, rentValue, condoValue, iptuValue, dueDay, status,
      tenantName, tenantPhone, tenantRg, tenantCpf, moveInDate, moveOutDate,
      contractNumber, contractDoc, incomeProof, incomeProofDoc,
      guarantorName, guarantorCpf, guarantorPhone,
      maintenances: []
    };
    state.properties.push(newProp);
    showToast('Novo imóvel cadastrado!', 'success');
  }

  saveProperties();
  ensureCurrentMonthPayments();
  closePropertyModal();
  renderApp();

  // If details modal was open, refresh it
  if (state.activePropertyDetailsId === id) {
    openPropertyDetails(id);
  }
}

function editProperty(propId) {
  openPropertyModal(propId);
}

function deleteProperty(propId) {
  const prop = state.properties.find(p => p.id === propId);
  if (!prop) return;

  if (confirm(`Tem certeza que deseja remover o imóvel "${prop.title}"?`)) {
    state.properties = state.properties.filter(p => p.id !== propId);
    saveProperties();
    renderApp();
    showToast('Imóvel removido.', 'info');
  }
}

/* ==========================================================
   Modals: Property Details & Maintenance Manager
   ========================================================== */

function openPropertyDetails(propId) {
  const prop = state.properties.find(p => p.id === propId);
  if (!prop) return;

  state.activePropertyDetailsId = propId;

  // Set titles & badges
  document.getElementById('detailsModalTitle').textContent = prop.title;
  document.getElementById('detailsModalAddress').textContent = prop.address || 'Endereço não cadastrado';

  const badge = document.getElementById('detailsModalStatusBadge');
  if (prop.status === 'alugado') {
    badge.className = 'badge badge-success';
    badge.textContent = 'Alugado';
  } else if (prop.status === 'disponivel') {
    badge.className = 'badge badge-info';
    badge.textContent = 'Disponível';
  } else {
    badge.className = 'badge badge-warning';
    badge.textContent = 'Manutenção';
  }

  // Populate Tab 1: Ficha
  document.getElementById('dPropUc').textContent = prop.ucNumber || 'Não informada';
  document.getElementById('dPropRent').textContent = formatCurrency(prop.rentValue);
  document.getElementById('dPropCondo').textContent = formatCurrency(prop.condoValue);
  document.getElementById('dPropIptu').textContent = formatCurrency(prop.iptuValue);
  document.getElementById('dPropDueDay').textContent = `Todo dia ${prop.dueDay || 10}`;

  document.getElementById('dTenantName').textContent = prop.tenantName || '—';
  document.getElementById('dTenantCpf').textContent = prop.tenantCpf || 'Não informado';
  document.getElementById('dTenantRg').textContent = prop.tenantRg || 'Não informado';
  document.getElementById('dTenantPhone').textContent = formatPhone(prop.tenantPhone);
  
  const periodStr = (prop.moveInDate || prop.moveOutDate)
    ? `${formatDateDisplay(prop.moveInDate)} até ${formatDateDisplay(prop.moveOutDate)}`
    : 'Não registrado';
  document.getElementById('dContractPeriod').textContent = periodStr;

  document.getElementById('dGuarantorName').textContent = prop.guarantorName || 'Nenhum fiador cadastrado';
  document.getElementById('dGuarantorCpf').textContent = prop.guarantorCpf || '—';
  document.getElementById('dGuarantorPhone').textContent = formatPhone(prop.guarantorPhone);

  document.getElementById('dContractRef').textContent = prop.contractNumber 
    ? `Nº ${prop.contractNumber}` 
    : (prop.contractDoc ? 'Arquivo anexado' : 'Nenhum contrato vinculado');

  document.getElementById('dIncomeProofRef').textContent = prop.incomeProof 
    ? prop.incomeProof 
    : (prop.incomeProofDoc ? 'Arquivo anexado' : 'Nenhum comprovante vinculado');

  // Populate Tab 2: Manutenções
  renderMaintenanceList(prop);

  // Switch to Ficha by default
  switchDetailsTab('ficha');

  document.getElementById('propertyDetailsModal').style.display = 'flex';
}

function closeDetailsModal() {
  document.getElementById('propertyDetailsModal').style.display = 'none';
  state.activePropertyDetailsId = null;
}

function editPropertyFromDetails() {
  const propId = state.activePropertyDetailsId;
  closeDetailsModal();
  if (propId) {
    openPropertyModal(propId);
  }
}

function switchDetailsTab(tab) {
  const isFicha = tab === 'ficha';
  document.getElementById('pillTabFicha').classList.toggle('active', isFicha);
  document.getElementById('pillTabMaint').classList.toggle('active', !isFicha);

  document.getElementById('detailsTabFichaContent').style.display = isFicha ? 'block' : 'none';
  document.getElementById('detailsTabMaintContent').style.display = isFicha ? 'none' : 'block';
}

function renderMaintenanceList(prop) {
  const listContainer = document.getElementById('maintListContainer');
  const countSpan = document.getElementById('detailsMaintCount');
  const totalCostDiv = document.getElementById('dMaintTotalCost');

  const maints = prop.maintenances || [];
  countSpan.textContent = maints.length;

  const totalCost = maints.reduce((acc, m) => acc + (parseFloat(m.cost) || 0), 0);
  totalCostDiv.textContent = formatCurrency(totalCost);

  if (maints.length === 0) {
    listContainer.innerHTML = `
      <div style="text-align: center; padding: 32px; background: var(--bg-surface); border: 1px dashed var(--border-color); border-radius: var(--radius-md); color: var(--text-muted);">
        Nenhum reparo ou manutenção registrado para este imóvel até o momento.
      </div>
    `;
    return;
  }

  // Sort by date descending
  const sorted = [...maints].sort((a, b) => new Date(b.date) - new Date(a.date));

  listContainer.innerHTML = sorted.map(m => `
    <div class="maint-item-card" id="maint-${m.id}">
      <div class="maint-item-left">
        <span class="maint-date-badge">${formatDateDisplay(m.date)}</span>
        <div>
          <div class="maint-title">${escapeHtml(m.description)}</div>
          <div class="maint-meta">
            Pago por: <strong>${escapeHtml(m.responsible || 'Proprietário')}</strong> • 
            Status: <span class="badge ${m.status === 'Concluído' ? 'badge-success' : 'badge-warning'}" style="padding: 1px 6px; font-size: 0.65rem;">${escapeHtml(m.status || 'Concluído')}</span>
            ${m.doc ? ` • <button class="text-link" onclick="openCustomDocPreview('Comprovante de Reparo', '${escapeHtml(m.doc)}')">Ver Anexo</button>` : ''}
          </div>
        </div>
      </div>
      <div class="maint-item-right">
        <span class="maint-cost-val">${formatCurrency(m.cost)}</span>
        <button class="btn btn-secondary btn-sm" onclick="deleteMaintenance('${m.id}')" title="Excluir registro de manutenção" style="color: #f87171; padding: 4px 8px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
        </button>
      </div>
    </div>
  `).join('');
}

function toggleNewMaintForm() {
  const panel = document.getElementById('newMaintPanel');
  const isHidden = panel.style.display === 'none';
  panel.style.display = isHidden ? 'block' : 'none';

  if (isHidden) {
    // Set default date to today
    document.getElementById('maintDate').value = state.currentDate.toISOString().slice(0, 10);
  }
}

function handleNewMaintenance(e) {
  e.preventDefault();
  const propId = state.activePropertyDetailsId;
  const prop = state.properties.find(p => p.id === propId);
  if (!prop) return;

  if (!prop.maintenances) prop.maintenances = [];

  const date = document.getElementById('maintDate').value;
  const description = document.getElementById('maintDesc').value.trim();
  const cost = parseFloat(document.getElementById('maintCost').value) || 0;
  const responsible = document.getElementById('maintResponsible').value;
  const status = document.getElementById('maintStatus').value;
  const doc = document.getElementById('maintDoc').value.trim();

  const newMaint = {
    id: `maint-${Date.now()}`,
    date,
    description,
    cost,
    responsible,
    status,
    doc
  };

  prop.maintenances.push(newMaint);
  saveProperties();

  // Reset and hide form
  document.getElementById('newMaintForm').reset();
  document.getElementById('newMaintPanel').style.display = 'none';

  renderMaintenanceList(prop);
  renderProperties();
  showToast('Reparo registrado com sucesso!', 'success');
}

function deleteMaintenance(maintId) {
  const propId = state.activePropertyDetailsId;
  const prop = state.properties.find(p => p.id === propId);
  if (!prop || !prop.maintenances) return;

  if (confirm('Deseja remover este registro de manutenção?')) {
    prop.maintenances = prop.maintenances.filter(m => m.id !== maintId);
    saveProperties();
    renderMaintenanceList(prop);
    renderProperties();
    showToast('Registro de manutenção removido.', 'info');
  }
}

/* ==========================================================
   Modals: Document Viewer & Previews
   ========================================================== */

function openDocPreview(type) {
  const propId = state.activePropertyDetailsId;
  const prop = state.properties.find(p => p.id === propId);
  if (!prop) return;

  const isContract = type === 'contrato';
  const title = isContract ? 'Contrato de Locação' : 'Comprovante de Renda';
  const docPath = isContract ? prop.contractDoc : prop.incomeProofDoc;
  const docRef = isContract ? prop.contractNumber : prop.incomeProof;

  openCustomDocPreview(title, docPath, docRef, prop.tenantName);
}

function openCustomDocPreview(title, docPath, docRef = '', tenant = '') {
  document.getElementById('docPreviewTitle').textContent = title;
  document.getElementById('docPreviewSub').textContent = docRef || 'Documento cadastrado';

  const container = document.getElementById('docViewerContent');

  if (docPath) {
    container.innerHTML = `
      <div class="doc-viewer-icon">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
      </div>
      <div>
        <h4 style="font-size: 1.05rem; font-weight: 700; color: var(--text-primary); margin-bottom: 4px;">${escapeHtml(title)}</h4>
        <p style="font-size: 0.85rem; color: var(--text-secondary); word-break: break-all; background: var(--bg-card); padding: 8px 12px; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle); margin-top: 8px;">
          ${escapeHtml(docPath)}
        </p>
      </div>
      <div style="display: flex; gap: 10px; margin-top: 10px;">
        <button class="btn btn-primary btn-sm" onclick="window.open('file:///${encodeURI(docPath.replace(/\\/g, '/'))}', '_blank')">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
          <span>Abrir Arquivo</span>
        </button>
      </div>
    `;
  } else {
    container.innerHTML = `
      <div class="doc-viewer-icon" style="background: rgba(245, 158, 11, 0.15); color: #fbbf24;">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      </div>
      <div>
        <h4 style="font-size: 1.05rem; font-weight: 700; color: var(--text-primary); margin-bottom: 4px;">Arquivo não anexado diretamente</h4>
        <p style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 6px;">
          Informação registrada: <strong>${escapeHtml(docRef || 'Sem descrição')}</strong>
        </p>
        <p style="font-size: 0.8rem; color: var(--text-muted); margin-top: 4px;">
          Para vincular o PDF ou imagem local, clique em <em>"Editar Dados Cadastrais"</em> e informe o caminho ou nome do arquivo.
        </p>
      </div>
    `;
  }

  document.getElementById('docPreviewModal').style.display = 'flex';
}

function closeDocPreview() {
  document.getElementById('docPreviewModal').style.display = 'none';
}

/* ==========================================================
   Modals: Receipt Generator with CPF & UC
   ========================================================== */

let currentReceiptData = null;

function openReceiptModal(propertyId) {
  const prop = state.properties.find(p => p.id === propertyId);
  if (!prop) return;

  const periodKey = getPeriodKey(state.currentDate);
  const totalVal = (prop.rentValue || 0) + (prop.condoValue || 0) + (prop.iptuValue || 0);

  currentReceiptData = {
    property: prop,
    periodLabel: getPeriodLabel(state.currentDate),
    total: totalVal,
    dateString: `${state.currentDate.getDate()} de ${MONTH_NAMES[state.currentDate.getMonth()]} de ${state.currentDate.getFullYear()}`
  };

  document.getElementById('receiptNumber').textContent = `Nº REC-${periodKey.replace('-', '')}-${prop.id.slice(-4).toUpperCase()}`;
  document.getElementById('receiptTotalVal').textContent = formatCurrency(totalVal);
  document.getElementById('receiptTenantName').textContent = prop.tenantName || 'Locatário';
  document.getElementById('receiptTenantCpf').textContent = prop.tenantCpf || 'Não informado';
  document.getElementById('receiptAmountWords').textContent = numberToWordsPtBr(totalVal);
  document.getElementById('receiptAddress').textContent = prop.address || prop.title;
  document.getElementById('receiptPeriod').textContent = getPeriodLabel(state.currentDate);
  document.getElementById('receiptDueDate').textContent = `${String(prop.dueDay).padStart(2, '0')}/${String(state.currentDate.getMonth() + 1).padStart(2, '0')}/${state.currentDate.getFullYear()}`;
  document.getElementById('receiptUcNumber').textContent = prop.ucNumber || '—';
  document.getElementById('receiptDateLocation').textContent = `São Paulo, ${currentReceiptData.dateString}`;

  const breakdownBody = document.getElementById('receiptBreakdownBody');
  breakdownBody.innerHTML = `
    <tr>
      <td>Aluguel Mensal</td>
      <td class="text-right">${formatCurrency(prop.rentValue)}</td>
    </tr>
    ${prop.condoValue ? `
      <tr>
        <td>Taxa Condominial Ordinária</td>
        <td class="text-right">${formatCurrency(prop.condoValue)}</td>
      </tr>
    ` : ''}
    ${prop.iptuValue ? `
      <tr>
        <td>Parcela de IPTU</td>
        <td class="text-right">${formatCurrency(prop.iptuValue)}</td>
      </tr>
    ` : ''}
  `;

  document.getElementById('receiptModal').style.display = 'flex';
}

function closeReceiptModal() {
  document.getElementById('receiptModal').style.display = 'none';
}

function copyReceiptText() {
  if (!currentReceiptData) return;
  const p = currentReceiptData.property;

  const text = `=======================================
RECIBO DE ALUGUEL
=======================================
Locador: Antonio
Locatário: ${p.tenantName || 'Inquilino'} (CPF: ${p.tenantCpf || '—'})
Imóvel: ${p.title} (${p.address})
UC Energia/Água: ${p.ucNumber || '—'}
Competência: ${currentReceiptData.periodLabel}
Valor Total Quitado: ${formatCurrency(currentReceiptData.total)}
Data de Emissão: ${currentReceiptData.dateString}

Discriminação dos Encargos:
- Aluguel: ${formatCurrency(p.rentValue)}
- Condomínio: ${formatCurrency(p.condoValue)}
- IPTU: ${formatCurrency(p.iptuValue)}

Damos plena quitação pelo valor recebido.
=======================================`;

  navigator.clipboard.writeText(text).then(() => {
    showToast('Recibo copiado para a área de transferência!', 'success');
  }).catch(() => {
    showToast('Não foi possível copiar automaticamente.', 'danger');
  });
}

/* ==========================================================
   Toast Notification Utility
   ========================================================== */

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

function formatPhone(phone) {
  if (!phone) return '—';
  const clean = phone.replace(/\D/g, '');
  if (clean.length === 11) {
    return `(${clean.slice(0, 2)}) ${clean.slice(2, 7)}-${clean.slice(7)}`;
  }
  return phone;
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
