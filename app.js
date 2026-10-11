/**
 * RentFlow - Gestão Inteligente de Aluguéis
 * Core Application Logic with Complete Tenant, UC, Guarantor & Maintenance Management
 */

// Storage keys
const STORAGE_KEY_PROPERTIES = 'rentflow_properties_v2';
const STORAGE_KEY_PAYMENTS = 'rentflow_payments_v2';
const STORAGE_KEY_BUILDINGS = 'rentflow_buildings_v2';
const STORAGE_KEY_ACTIVITY_LOG = 'rentflow_activity_log_v2';
const STORAGE_KEY_GDRIVE_CONFIG = 'rentflow_gdrive_config_v2';

// Initial Demo Seed Data - Buildings & Condos
const DEFAULT_BUILDINGS = [
  {
    id: 'bld-1',
    name: 'Edifício Residencial Central',
    address: 'Rua das Flores, 100 - Centro, São Paulo - SP',
    totalFloors: 2,
    description: 'Prédio residencial de 2 andares contendo quartos individuais mobiliados para locação.',
    maintenances: [
      {
        id: 'bmaint-1',
        date: '2026-08-10',
        description: 'Limpeza e cloração semestral das caixas d\'água superiores e cisterna',
        cost: 550,
        responsible: 'Proprietário',
        status: 'Concluído',
        doc: 'C:\\alugueis\\docs\\recibo_caixa_dagua.pdf'
      },
      {
        id: 'bmaint-2',
        date: '2026-08-25',
        description: 'Revisão do motor do portão e substituição de molas das portas sociais',
        cost: 320,
        responsible: 'Proprietário',
        status: 'Concluído',
        doc: ''
      }
    ]
  }
];

// Initial Demo Seed Data with Rich Brazilian Information
const DEFAULT_PROPERTIES = [
  // 1º ANDAR: QUARTOS 1, 2, 3, 4 (Edifício Residencial Central)
  {
    id: 'prop-bld-1-1',
    buildingId: 'bld-1',
    floor: '1º Andar',
    unitNumber: 'Quarto 1',
    title: 'Quarto 1 - 1º Andar',
    type: 'Kitnet / Studio',
    address: 'Rua das Flores, 100 - 1º Andar - Centro, São Paulo - SP',
    ucNumber: '91028301-1',
    rentValue: 750,
    condoValue: 100,
    iptuValue: 35,
    status: 'alugado',
    dueDay: 10,
    tenantName: 'Lucas Ferreira',
    tenantRg: '31.456.789-2 SSP/SP',
    tenantCpf: '312.456.789-01',
    tenantPhone: '11981112233',
    moveInDate: '2026-02-10',
    moveOutDate: '2027-02-10',
    contractNumber: 'CTR-Q1-2026',
    contractDoc: 'C:\\alugueis\\docs\\contrato_quarto1.pdf',
    incomeProof: 'Holerite CLT (R$ 2.800)',
    incomeProofDoc: '',
    guarantorName: 'Depósito Caução (2 meses)',
    guarantorCpf: 'R$ 1.500,00',
    guarantorPhone: '—',
    maintenances: []
  },
  {
    id: 'prop-bld-1-2',
    buildingId: 'bld-1',
    floor: '1º Andar',
    unitNumber: 'Quarto 2',
    title: 'Quarto 2 - 1º Andar',
    type: 'Kitnet / Studio',
    address: 'Rua das Flores, 100 - 1º Andar - Centro, São Paulo - SP',
    ucNumber: '91028301-2',
    rentValue: 750,
    condoValue: 100,
    iptuValue: 35,
    status: 'alugado',
    dueDay: 10,
    tenantName: 'Mariana Costa',
    tenantRg: '42.567.890-3 SSP/SP',
    tenantCpf: '423.567.890-12',
    tenantPhone: '11982223344',
    moveInDate: '2026-03-01',
    moveOutDate: '2027-03-01',
    contractNumber: 'CTR-Q2-2026',
    contractDoc: '',
    incomeProof: 'Estágio + Garantia dos Pais',
    incomeProofDoc: '',
    guarantorName: 'Antônio Costa',
    guarantorCpf: '234.567.890-00',
    guarantorPhone: '11977778899',
    maintenances: []
  },
  {
    id: 'prop-bld-1-3',
    buildingId: 'bld-1',
    floor: '1º Andar',
    unitNumber: 'Quarto 3',
    title: 'Quarto 3 - 1º Andar',
    type: 'Kitnet / Studio',
    address: 'Rua das Flores, 100 - 1º Andar - Centro, São Paulo - SP',
    ucNumber: '91028301-3',
    rentValue: 750,
    condoValue: 100,
    iptuValue: 35,
    status: 'disponivel',
    dueDay: 10,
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
    maintenances: []
  },
  {
    id: 'prop-bld-1-4',
    buildingId: 'bld-1',
    floor: '1º Andar',
    unitNumber: 'Quarto 4',
    title: 'Quarto 4 - 1º Andar',
    type: 'Kitnet / Studio',
    address: 'Rua das Flores, 100 - 1º Andar - Centro, São Paulo - SP',
    ucNumber: '91028301-4',
    rentValue: 750,
    condoValue: 100,
    iptuValue: 35,
    status: 'manutencao',
    dueDay: 10,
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
        id: 'maint-q4',
        date: '2026-08-30',
        description: 'Pintura interna e reparo no chuveiro elétrico',
        cost: 160,
        responsible: 'Proprietário',
        status: 'Concluído',
        doc: ''
      }
    ]
  },
  // 2º ANDAR: QUARTOS 1, 2, 3, 4 (Edifício Residencial Central)
  {
    id: 'prop-bld-1-5',
    buildingId: 'bld-1',
    floor: '2º Andar',
    unitNumber: 'Quarto 1',
    title: 'Quarto 1 - 2º Andar',
    type: 'Kitnet / Studio',
    address: 'Rua das Flores, 100 - 2º Andar - Centro, São Paulo - SP',
    ucNumber: '91028301-5',
    rentValue: 800,
    condoValue: 100,
    iptuValue: 35,
    status: 'alugado',
    dueDay: 10,
    tenantName: 'Rafael Gomes',
    tenantRg: '53.678.901-4 SSP/SP',
    tenantCpf: '534.678.901-23',
    tenantPhone: '11983334455',
    moveInDate: '2026-01-15',
    moveOutDate: '2027-01-15',
    contractNumber: 'CTR-Q5-2026',
    contractDoc: '',
    incomeProof: 'Extrato MEI',
    incomeProofDoc: '',
    guarantorName: 'Caução (2 meses)',
    guarantorCpf: 'R$ 1.600,00',
    guarantorPhone: '—',
    maintenances: []
  },
  {
    id: 'prop-bld-1-6',
    buildingId: 'bld-1',
    floor: '2º Andar',
    unitNumber: 'Quarto 2',
    title: 'Quarto 2 - 2º Andar',
    type: 'Kitnet / Studio',
    address: 'Rua das Flores, 100 - 2º Andar - Centro, São Paulo - SP',
    ucNumber: '91028301-6',
    rentValue: 800,
    condoValue: 100,
    iptuValue: 35,
    status: 'disponivel',
    dueDay: 10,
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
    maintenances: []
  },
  {
    id: 'prop-bld-1-7',
    buildingId: 'bld-1',
    floor: '2º Andar',
    unitNumber: 'Quarto 3',
    title: 'Quarto 3 - 2º Andar',
    type: 'Kitnet / Studio',
    address: 'Rua das Flores, 100 - 2º Andar - Centro, São Paulo - SP',
    ucNumber: '91028301-7',
    rentValue: 800,
    condoValue: 100,
    iptuValue: 35,
    status: 'alugado',
    dueDay: 10,
    tenantName: 'Camila Rocha',
    tenantRg: '64.789.012-5 SSP/SP',
    tenantCpf: '645.789.012-34',
    tenantPhone: '11984445566',
    moveInDate: '2026-04-01',
    moveOutDate: '2027-04-01',
    contractNumber: 'CTR-Q7-2026',
    contractDoc: '',
    incomeProof: 'Holerite CLT',
    incomeProofDoc: '',
    guarantorName: 'Rogério Rocha',
    guarantorCpf: '555.444.333-22',
    guarantorPhone: '11966667788',
    maintenances: []
  },
  {
    id: 'prop-bld-1-8',
    buildingId: 'bld-1',
    floor: '2º Andar',
    unitNumber: 'Quarto 4',
    title: 'Quarto 4 - 2º Andar',
    type: 'Kitnet / Studio',
    address: 'Rua das Flores, 100 - 2º Andar - Centro, São Paulo - SP',
    ucNumber: '91028301-8',
    rentValue: 800,
    condoValue: 100,
    iptuValue: 35,
    status: 'disponivel',
    dueDay: 10,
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
    maintenances: []
  },

  // Imóveis Individuais / Avulsos
  {
    id: 'prop-1',
    buildingId: null,
    floor: null,
    unitNumber: 'Apto 402',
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
    buildingId: null,
    floor: null,
    unitNumber: 'Casa 12',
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
    buildingId: null,
    floor: null,
    unitNumber: 'Sala 801',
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
    buildingId: null,
    floor: null,
    unitNumber: 'Studio 312',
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
    buildingId: null,
    floor: null,
    unitNumber: 'Apto 105',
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
  buildings: [],
  payments: {},
  activityLog: [],
  activityLogFilter: 'all',
  gdrive: {
    clientId: '',
    apiKey: '',
    accessToken: null,
    tokenExpiresAt: 0,
    isConnected: false,
    isSyncing: false,
    lastSyncTime: null,
    fileId: null,
    folderId: null
  },
  activeTab: 'dashboard',
  activeBuildingId: null,
  activeBuildingSubTab: 'floors',
  propertiesViewMode: 'flat',
  propertyFilter: 'all',
  propertySearch: '',
  paymentFilter: 'all',
  paymentSearch: '',
  activePropertyDetailsId: null,
  annualChartYear: 2026,
  annualChartMode: 'comparison',
  annualShowTable: false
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

function parseDateParts(dateStr) {
  if (!dateStr) return null;
  const parts = dateStr.split('-');
  if (parts.length !== 3) return null;
  return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
}

function isPropertyActiveInPeriod(prop, date) {
  if (prop.status !== 'alugado') return false;

  // Must have a tenant name, move-in date, or contract number to be considered an active contract
  if (!prop.tenantName && !prop.moveInDate && !prop.contractNumber) {
    return false;
  }

  const y = date.getFullYear();
  const m = date.getMonth();
  const monthStart = new Date(y, m, 1);
  const monthEnd = new Date(y, m + 1, 0, 23, 59, 59);

  if (prop.moveInDate) {
    const moveIn = parseDateParts(prop.moveInDate);
    if (moveIn && moveIn > monthEnd) return false;

    // If moveOutDate is not specified, default contract duration is 12 months from moveInDate
    if (!prop.moveOutDate && moveIn) {
      const defaultMoveOut = new Date(moveIn.getFullYear() + 1, moveIn.getMonth(), moveIn.getDate());
      if (defaultMoveOut < monthStart) return false;
    }
  }

  if (prop.moveOutDate) {
    const moveOut = parseDateParts(prop.moveOutDate);
    if (moveOut && moveOut < monthStart) return false;
  }

  return true;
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
    const savedBuildings = localStorage.getItem(STORAGE_KEY_BUILDINGS);
    if (savedBuildings) {
      state.buildings = JSON.parse(savedBuildings);
    } else {
      state.buildings = JSON.parse(JSON.stringify(DEFAULT_BUILDINGS));
      saveBuildings();
    }
    state.activeBuildingId = state.buildings.length > 0 ? state.buildings[0].id : null;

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

    const savedLogs = localStorage.getItem(STORAGE_KEY_ACTIVITY_LOG);
    if (savedLogs) {
      state.activityLog = JSON.parse(savedLogs);
    } else {
      state.activityLog = [];
    }

    seedHistoricalDemoPayments();
    ensureCurrentMonthPayments();
    loadGdriveConfig();
    updateActivityBadge();
  } catch (err) {
    console.warn('Erro ao carregar dados do localStorage, usando defaults', err);
    state.buildings = JSON.parse(JSON.stringify(DEFAULT_BUILDINGS));
    state.activeBuildingId = state.buildings.length > 0 ? state.buildings[0].id : null;
    state.properties = JSON.parse(JSON.stringify(DEFAULT_PROPERTIES));
    state.payments = {};
    state.activityLog = [];
    initDemoPayments();
    ensureCurrentMonthPayments();
    loadGdriveConfig();
    updateActivityBadge();
  }
}

function saveBuildings() {
  localStorage.setItem(STORAGE_KEY_BUILDINGS, JSON.stringify(state.buildings));
  triggerAutoCloudSync();
}

function saveProperties() {
  localStorage.setItem(STORAGE_KEY_PROPERTIES, JSON.stringify(state.properties));
  triggerAutoCloudSync();
}

function savePayments() {
  localStorage.setItem(STORAGE_KEY_PAYMENTS, JSON.stringify(state.payments));
  triggerAutoCloudSync();
}

function saveActivityLog() {
  if (state.activityLog.length > 100) {
    state.activityLog = state.activityLog.slice(0, 100);
  }
  localStorage.setItem(STORAGE_KEY_ACTIVITY_LOG, JSON.stringify(state.activityLog));
  updateActivityBadge();
}

function logActivity({ type, title, description, entityId = null, previousSnapshot = null, currentSnapshot = null, canUndo = true }) {
  const activity = {
    id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    timestamp: new Date().toISOString(),
    type,
    title,
    description: description || '',
    entityId,
    previousSnapshot,
    currentSnapshot,
    canUndo
  };

  state.activityLog.unshift(activity);
  saveActivityLog();
  triggerAutoCloudSync();
  return activity;
}

function updateActivityBadge() {
  const badge = document.getElementById('badgeActivityCount');
  if (!badge) return;
  const count = state.activityLog.filter(a => a.canUndo).length;
  if (count > 0) {
    badge.textContent = count > 99 ? '99+' : count;
    badge.style.display = 'inline-block';
  } else {
    badge.style.display = 'none';
  }
}

function renderActivityTimeline() {
  const container = document.getElementById('activityTimelineList');
  if (!container) return;

  const filter = state.activityLogFilter || 'all';
  let list = state.activityLog;

  if (filter === 'payment') {
    list = list.filter(a => a.type === 'payment_toggle');
  } else if (filter === 'property') {
    list = list.filter(a => a.type.startsWith('property_'));
  } else if (filter === 'building') {
    list = list.filter(a => a.type.startsWith('building_'));
  } else if (filter === 'maint') {
    list = list.filter(a => a.type.startsWith('maint_'));
  }

  if (list.length === 0) {
    container.innerHTML = `
      <div class="activity-empty-state">
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10"/>
          <polyline points="12 6 12 12 14 14"/>
        </svg>
        <p>Nenhuma atividade registrada neste filtro.</p>
      </div>
    `;
    return;
  }

  const iconMap = {
    payment_toggle: {
      css: 'type-payment',
      svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/></svg>'
    },
    property_create: {
      css: 'type-property',
      svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>'
    },
    property_update: {
      css: 'type-property',
      svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>'
    },
    property_delete: {
      css: 'type-undo',
      svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>'
    },
    building_create: {
      css: 'type-building',
      svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/></svg>'
    },
    building_update: {
      css: 'type-building',
      svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"/></svg>'
    },
    maint_create: {
      css: 'type-maint',
      svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>'
    },
    undo: {
      css: 'type-undo',
      svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>'
    }
  };

  container.innerHTML = list.map(item => {
    const icon = iconMap[item.type] || iconMap.property_update;
    const dateObj = new Date(item.timestamp);
    const timeFormatted = `${String(dateObj.getDate()).padStart(2, '0')}/${String(dateObj.getMonth() + 1).padStart(2, '0')} às ${String(dateObj.getHours()).padStart(2, '0')}:${String(dateObj.getMinutes()).padStart(2, '0')}`;

    return `
      <div class="activity-item">
        <div class="activity-item-icon ${icon.css}">
          ${icon.svg}
        </div>
        <div class="activity-item-content">
          <div class="activity-item-header">
            <h5 class="activity-item-title">${escapeHtml(item.title)}</h5>
            <span class="activity-item-time">${timeFormatted}</span>
          </div>
          <p class="activity-item-desc">${escapeHtml(item.description)}</p>
        </div>
        ${item.canUndo ? `
          <div class="activity-item-actions">
            <button class="btn-undo" onclick="undoActivity('${item.id}')" title="Reverter esta ação">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
              <span>Desfazer</span>
            </button>
          </div>
        ` : ''}
      </div>
    `;
  }).join('');
}

function undoActivity(activityId) {
  const act = state.activityLog.find(a => a.id === activityId);
  if (!act || !act.canUndo) {
    showToast('Esta ação não pode ser desfeita.', 'warning');
    return;
  }

  try {
    switch (act.type) {
      case 'payment_toggle': {
        const periodKey = act.previousSnapshot?.periodKey || getPeriodKey(state.currentDate);
        if (!state.payments[periodKey]) state.payments[periodKey] = [];
        const currentPayments = state.payments[periodKey];
        const payIdx = currentPayments.findIndex(p => p.propertyId === act.entityId);

        if (act.previousSnapshot?.pay) {
          if (payIdx !== -1) {
            currentPayments[payIdx] = { ...act.previousSnapshot.pay };
          } else {
            currentPayments.push({ ...act.previousSnapshot.pay });
          }
        } else {
          if (payIdx !== -1) {
            currentPayments.splice(payIdx, 1);
          }
        }
        savePayments();
        break;
      }

      case 'property_create': {
        state.properties = state.properties.filter(p => p.id !== act.entityId);
        saveProperties();
        break;
      }

      case 'property_update': {
        const idx = state.properties.findIndex(p => p.id === act.entityId);
        if (idx !== -1 && act.previousSnapshot) {
          state.properties[idx] = { ...act.previousSnapshot };
          saveProperties();
        }
        break;
      }

      case 'property_delete': {
        if (act.previousSnapshot) {
          state.properties.push({ ...act.previousSnapshot });
          saveProperties();
        }
        break;
      }

      case 'building_create': {
        state.buildings = state.buildings.filter(b => b.id !== act.entityId);
        saveBuildings();
        break;
      }

      case 'building_update': {
        const idx = state.buildings.findIndex(b => b.id === act.entityId);
        if (idx !== -1 && act.previousSnapshot) {
          state.buildings[idx] = { ...act.previousSnapshot };
          saveBuildings();
        }
        break;
      }

      case 'maint_create': {
        state.properties.forEach(p => {
          if (p.maintenances) {
            p.maintenances = p.maintenances.filter(m => m.id !== act.entityId);
          }
        });
        state.buildings.forEach(b => {
          if (b.maintenances) {
            b.maintenances = b.maintenances.filter(m => m.id !== act.entityId);
          }
        });
        saveProperties();
        saveBuildings();
        break;
      }

      default:
        showToast('Tipo de reversão não suportado.', 'warning');
        return;
    }

    act.canUndo = false;
    logActivity({
      type: 'undo',
      title: `Ação Revertida: ${act.title}`,
      description: `Reverteu a ação realizada em ${formatDateDisplay(act.timestamp.slice(0, 10))}`,
      canUndo: false
    });

    saveActivityLog();
    renderApp();
    renderActivityTimeline();
    showToast('Ação revertida com sucesso!', 'success');
  } catch (err) {
    console.error('Erro ao reverter ação:', err);
    showToast('Não foi possível reverter esta ação.', 'danger');
  }
}

function clearActivityLog() {
  if (confirm('Deseja limpar todo o histórico de atividades antigo?')) {
    state.activityLog = [];
    saveActivityLog();
    renderActivityTimeline();
    showToast('Histórico de atividades limpo.', 'info');
  }
}

/* ==========================================================
   Google Drive Cloud Synchronization Engine
   ========================================================== */

let gdriveAutoSyncTimer = null;
let gdriveTokenClient = null;

function loadGdriveConfig() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_GDRIVE_CONFIG);
    if (saved) {
      const cfg = JSON.parse(saved);
      state.gdrive.clientId = cfg.clientId || '';
      state.gdrive.apiKey = cfg.apiKey || '';
      state.gdrive.folderId = cfg.folderId || null;
      state.gdrive.fileId = cfg.fileId || null;
      state.gdrive.lastSyncTime = cfg.lastSyncTime ? new Date(cfg.lastSyncTime) : null;
    }

    const savedToken = sessionStorage.getItem('rentflow_gdrive_token');
    const savedExp = sessionStorage.getItem('rentflow_gdrive_token_exp');
    if (savedToken && savedExp && Date.now() < parseInt(savedExp, 10)) {
      state.gdrive.accessToken = savedToken;
      state.gdrive.isConnected = true;
    }
  } catch (e) {
    console.warn('Erro ao carregar configuração Google Drive', e);
  }

  updateCloudSyncUI();
}

function saveGdriveConfig() {
  const cfg = {
    clientId: state.gdrive.clientId,
    apiKey: state.gdrive.apiKey,
    folderId: state.gdrive.folderId,
    fileId: state.gdrive.fileId,
    lastSyncTime: state.gdrive.lastSyncTime ? state.gdrive.lastSyncTime.toISOString() : null
  };
  localStorage.setItem(STORAGE_KEY_GDRIVE_CONFIG, JSON.stringify(cfg));
}

function updateCloudSyncUI() {
  const dot = document.getElementById('cloudStatusDot');
  const text = document.getElementById('cloudStatusText');
  const modalBadge = document.getElementById('cloudModalBadge');
  const modalTitle = document.getElementById('cloudModalTitle');
  const modalDesc = document.getElementById('cloudModalDesc');
  const btnConnect = document.getElementById('btnConnectGoogleDrive');
  const btnSyncNow = document.getElementById('btnSyncNow');
  const btnDisconnect = document.getElementById('btnDisconnectGoogleDrive');
  const clientIdInput = document.getElementById('gdriveClientIdInput');
  const apiKeyInput = document.getElementById('gdriveApiKeyInput');

  if (clientIdInput) clientIdInput.value = state.gdrive.clientId || '';
  if (apiKeyInput) apiKeyInput.value = state.gdrive.apiKey || '';

  if (state.gdrive.isConnected) {
    if (dot) dot.className = state.gdrive.isSyncing ? 'cloud-status-dot syncing' : 'cloud-status-dot connected';
    
    let timeStr = '';
    if (state.gdrive.lastSyncTime) {
      const h = String(state.gdrive.lastSyncTime.getHours()).padStart(2, '0');
      const m = String(state.gdrive.lastSyncTime.getMinutes()).padStart(2, '0');
      timeStr = ` (${h}:${m})`;
    }

    if (text) text.textContent = state.gdrive.isSyncing ? 'Sincronizando...' : `Nuvem Ativa${timeStr}`;

    if (modalBadge) {
      modalBadge.className = 'cloud-badge connected';
      modalBadge.textContent = 'Conectado';
    }
    if (modalTitle) modalTitle.textContent = 'Google Drive Conectado e Ativo';
    if (modalDesc) {
      modalDesc.innerHTML = `Sincronizando automaticamente na pasta <strong>RentFlow</strong> do seu Drive.${timeStr ? ` Última sincronia às ${timeStr.replace(/[()]/g, '')}.` : ''}`;
    }

    if (btnConnect) btnConnect.style.display = 'none';
    if (btnSyncNow) btnSyncNow.style.display = 'inline-flex';
    if (btnDisconnect) btnDisconnect.style.display = 'inline-flex';
  } else {
    if (dot) dot.className = 'cloud-status-dot disconnected';
    if (text) text.textContent = 'Nuvem (Desconectado)';

    if (modalBadge) {
      modalBadge.className = 'cloud-badge disconnected';
      modalBadge.textContent = 'Desconectado';
    }
    if (modalTitle) modalTitle.textContent = 'Google Drive não conectado';
    if (modalDesc) {
      modalDesc.innerHTML = 'Conecte sua conta Google para salvar e sincronizar o arquivo <strong>RentFlow/rentflow_data.json</strong> automaticamente.';
    }

    if (btnConnect) btnConnect.style.display = 'inline-flex';
    if (btnSyncNow) btnSyncNow.style.display = 'none';
    if (btnDisconnect) btnDisconnect.style.display = 'none';
  }
}

function handleGoogleAuth() {
  const clientId = (document.getElementById('gdriveClientIdInput')?.value || state.gdrive.clientId || '').trim();

  if (!clientId) {
    showToast('Informe o Google OAuth Client ID antes de conectar.', 'warning');
    document.getElementById('gdriveClientIdInput')?.focus();
    return;
  }

  state.gdrive.clientId = clientId;
  saveGdriveConfig();

  if (typeof google === 'undefined' || !google.accounts || !google.accounts.oauth2) {
    showToast('Biblioteca do Google ainda carregando. Aguarde 2 segundos...', 'info');
    return;
  }

  try {
    gdriveTokenClient = google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: 'https://www.googleapis.com/auth/drive.file',
      callback: (tokenResponse) => {
        if (tokenResponse && tokenResponse.access_token) {
          state.gdrive.accessToken = tokenResponse.access_token;
          state.gdrive.isConnected = true;
          const expMs = Date.now() + ((tokenResponse.expires_in || 3600) * 1000);
          sessionStorage.setItem('rentflow_gdrive_token', tokenResponse.access_token);
          sessionStorage.setItem('rentflow_gdrive_token_exp', String(expMs));

          updateCloudSyncUI();
          showToast('Conectado ao Google Drive com sucesso!', 'success');
          syncWithGoogleDrive('initial');
        } else if (tokenResponse && tokenResponse.error) {
          showToast(`Erro de login Google: ${tokenResponse.error}`, 'danger');
        }
      }
    });

    gdriveTokenClient.requestAccessToken({ prompt: 'consent' });
  } catch (err) {
    console.error('Erro ao autenticar com Google:', err);
    showToast('Erro ao iniciar login Google. Verifique o Client ID.', 'danger');
  }
}

function disconnectGoogleDrive() {
  if (state.gdrive.accessToken && typeof google !== 'undefined' && google.accounts && google.accounts.oauth2) {
    try {
      google.accounts.oauth2.revoke(state.gdrive.accessToken, () => {});
    } catch (e) {}
  }

  state.gdrive.accessToken = null;
  state.gdrive.isConnected = false;
  sessionStorage.removeItem('rentflow_gdrive_token');
  sessionStorage.removeItem('rentflow_gdrive_token_exp');

  updateCloudSyncUI();
  showToast('Google Drive desconectado.', 'info');
}

async function findOrCreateRentFlowFolder(token) {
  if (state.gdrive.folderId) return state.gdrive.folderId;

  try {
    const query = encodeURIComponent("name = 'RentFlow' and mimeType = 'application/vnd.google-apps.folder' and trashed = false");
    const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name)`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();

    if (data.files && data.files.length > 0) {
      state.gdrive.folderId = data.files[0].id;
      saveGdriveConfig();
      return state.gdrive.folderId;
    }

    const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: 'RentFlow',
        mimeType: 'application/vnd.google-apps.folder'
      })
    });
    const created = await createRes.json();
    state.gdrive.folderId = created.id;
    saveGdriveConfig();
    return created.id;
  } catch (err) {
    console.error('Erro ao buscar/criar pasta no Google Drive:', err);
    throw err;
  }
}

async function syncWithGoogleDrive(mode = 'auto') {
  if (!state.gdrive.isConnected || !state.gdrive.accessToken) return;

  state.gdrive.isSyncing = true;
  updateCloudSyncUI();

  try {
    const token = state.gdrive.accessToken;
    const folderId = await findOrCreateRentFlowFolder(token);

    const fileQuery = encodeURIComponent(`name = 'rentflow_data.json' and '${folderId}' in parents and trashed = false`);
    const searchRes = await fetch(`https://www.googleapis.com/drive/v3/files?q=${fileQuery}&fields=files(id,name,modifiedTime)`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const searchData = await searchRes.json();
    let fileId = searchData.files && searchData.files.length > 0 ? searchData.files[0].id : null;

    if (fileId) state.gdrive.fileId = fileId;

    if (mode === 'initial' && fileId) {
      const getRes = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (getRes.ok) {
        const cloudData = await getRes.json();
        if (cloudData && Array.isArray(cloudData.properties) && Array.isArray(cloudData.buildings)) {
          const cloudTime = new Date(cloudData.exportedAt || 0).getTime();
          const localLastSync = state.gdrive.lastSyncTime ? state.gdrive.lastSyncTime.getTime() : 0;

          if (cloudTime > localLastSync) {
            state.properties = cloudData.properties;
            state.buildings = cloudData.buildings;
            state.payments = cloudData.payments || {};
            if (Array.isArray(cloudData.activityLog)) {
              state.activityLog = cloudData.activityLog;
              saveActivityLog();
            }
            saveProperties();
            saveBuildings();
            savePayments();
            renderApp();
            showToast('Dados mais recentes sincronizados do Google Drive!', 'success');
            state.gdrive.lastSyncTime = new Date();
            state.gdrive.isSyncing = false;
            saveGdriveConfig();
            updateCloudSyncUI();
            return;
          }
        }
      }
    }

    const payload = {
      version: '2.0',
      system: 'RentFlow',
      exportedAt: new Date().toISOString(),
      properties: state.properties,
      buildings: state.buildings,
      payments: state.payments,
      activityLog: state.activityLog
    };
    const content = JSON.stringify(payload, null, 2);

    if (fileId) {
      await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: content
      });
    } else {
      const metadata = {
        name: 'rentflow_data.json',
        parents: [folderId],
        mimeType: 'application/json'
      };
      const boundary = '-------RentFlowBoundary12345';
      const delimiter = `\r\n--${boundary}\r\n`;
      const closeDelim = `\r\n--${boundary}--`;

      const multipartBody = delimiter +
        'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
        JSON.stringify(metadata) +
        delimiter +
        'Content-Type: application/json\r\n\r\n' +
        content +
        closeDelim;

      const createRes = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': `multipart/related; boundary=${boundary}`
        },
        body: multipartBody
      });
      const createdFile = await createRes.json();
      state.gdrive.fileId = createdFile.id;
    }

    state.gdrive.lastSyncTime = new Date();
    saveGdriveConfig();
    if (mode === 'manual') {
      showToast('Nuvem atualizada com sucesso no Google Drive!', 'success');
    }
  } catch (err) {
    console.error('Erro na sincronização com Google Drive:', err);
    if (mode === 'manual') {
      showToast('Erro ao sincronizar com Google Drive. Verifique a conexão.', 'danger');
    }
  } finally {
    state.gdrive.isSyncing = false;
    updateCloudSyncUI();
  }
}

function triggerAutoCloudSync() {
  if (!state.gdrive.isConnected) return;
  if (gdriveAutoSyncTimer) clearTimeout(gdriveAutoSyncTimer);
  gdriveAutoSyncTimer = setTimeout(() => {
    syncWithGoogleDrive('auto');
  }, 1500);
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
  seedHistoricalDemoPayments();
  savePayments();
}

function seedHistoricalDemoPayments() {
  if (state.payments['2026-01'] && state.payments['2026-08']) {
    return;
  }

  const months = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08'];
  const rentedProps = state.properties.filter(p => p.status === 'alugado');

  months.forEach(mKey => {
    if (!state.payments[mKey]) {
      state.payments[mKey] = [];
    }
    const [yStr, mStr] = mKey.split('-');
    const mEnd = new Date(parseInt(yStr, 10), parseInt(mStr, 10), 0);

    rentedProps.forEach(prop => {
      if (prop.moveInDate && new Date(prop.moveInDate) > mEnd) {
        return;
      }

      const existing = state.payments[mKey].find(p => p.propertyId === prop.id);
      if (!existing) {
        const totalPropMonthly = (prop.rentValue || 0) + (prop.condoValue || 0) + (prop.iptuValue || 0);
        const dueDay = String(prop.dueDay || 10).padStart(2, '0');
        const dueIso = `${mKey}-${dueDay}`;

        state.payments[mKey].push({
          id: `pay-${prop.id}-${mKey}`,
          propertyId: prop.id,
          dueDate: dueIso,
          status: 'pago',
          paidAt: dueIso,
          paidAmount: totalPropMonthly
        });
      }
    });
  });

  savePayments();
}

function ensureCurrentMonthPayments() {
  const periodKey = getPeriodKey(state.currentDate);
  if (!state.payments[periodKey]) {
    state.payments[periodKey] = [];
  }

  const existingPayments = state.payments[periodKey];
  const activeRentedProps = state.properties.filter(p => isPropertyActiveInPeriod(p, state.currentDate));

  // Remove pending/unpaid placeholder payments for properties that are not active in this period
  state.payments[periodKey] = existingPayments.filter(pay => {
    if (pay.status === 'pago') return true;
    const prop = state.properties.find(p => p.id === pay.propertyId);
    return prop && isPropertyActiveInPeriod(prop, state.currentDate);
  });

  activeRentedProps.forEach(prop => {
    let payment = state.payments[periodKey].find(p => p.propertyId === prop.id);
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
      state.payments[periodKey].push(payment);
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

  // Data & Backup Dropdown
  const backupDropdownBtn = document.getElementById('dataBackupDropdownBtn');
  if (backupDropdownBtn) {
    backupDropdownBtn.addEventListener('click', (e) => toggleDataBackupDropdown(e));
  }

  const btnExportJson = document.getElementById('btnExportJsonBackup');
  if (btnExportJson) btnExportJson.addEventListener('click', exportJsonBackup);

  const btnImportTrigger = document.getElementById('btnImportJsonBackupTrigger');
  if (btnImportTrigger) btnImportTrigger.addEventListener('click', triggerImportJsonBackup);

  const jsonFileInput = document.getElementById('jsonBackupFileInput');
  if (jsonFileInput) jsonFileInput.addEventListener('change', handleJsonFileSelect);

  const btnExportPayCsv = document.getElementById('btnExportPaymentsCsv');
  if (btnExportPayCsv) btnExportPayCsv.addEventListener('click', exportPaymentsCsv);

  const btnExportPropCsv = document.getElementById('btnExportPropertiesCsv');
  if (btnExportPropCsv) btnExportPropCsv.addEventListener('click', exportPropertiesCsv);

  const btnResetTrigger = document.getElementById('btnResetDemoTrigger');
  if (btnResetTrigger) btnResetTrigger.addEventListener('click', openResetDemoConfirm);

  // Close dropdown on click outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#dataBackupDropdownWrapper')) {
      closeDataBackupDropdown();
    }
  });

  // Confirm Action Modal
  const closeConfirmBtn = document.getElementById('closeConfirmModalBtn');
  if (closeConfirmBtn) closeConfirmBtn.addEventListener('click', closeConfirmModal);

  const cancelConfirmBtn = document.getElementById('cancelConfirmModalBtn');
  if (cancelConfirmBtn) cancelConfirmBtn.addEventListener('click', closeConfirmModal);

  const acceptConfirmBtn = document.getElementById('acceptConfirmModalBtn');
  if (acceptConfirmBtn) {
    acceptConfirmBtn.addEventListener('click', () => {
      if (typeof pendingConfirmAction === 'function') {
        pendingConfirmAction();
      }
      closeConfirmModal();
    });
  }

  // Close modals on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDataBackupDropdown();
      closeConfirmModal();
      const cloudModal = document.getElementById('cloudSettingsModal');
      if (cloudModal) cloudModal.style.display = 'none';
      const actModal = document.getElementById('activityLogModal');
      if (actModal) actModal.style.display = 'none';
    }
  });

  // Google Drive Cloud Sync Events
  const cloudSyncBtn = document.getElementById('cloudSyncBtn');
  if (cloudSyncBtn) {
    cloudSyncBtn.addEventListener('click', () => {
      updateCloudSyncUI();
      document.getElementById('cloudSettingsModal').style.display = 'flex';
    });
  }

  const closeCloudModalBtn = document.getElementById('closeCloudSettingsModalBtn');
  if (closeCloudModalBtn) {
    closeCloudModalBtn.addEventListener('click', () => {
      document.getElementById('cloudSettingsModal').style.display = 'none';
    });
  }

  const btnCloseCloudSettings = document.getElementById('btnCloseCloudSettings');
  if (btnCloseCloudSettings) {
    btnCloseCloudSettings.addEventListener('click', () => {
      document.getElementById('cloudSettingsModal').style.display = 'none';
    });
  }

  const btnConnectGdrive = document.getElementById('btnConnectGoogleDrive');
  if (btnConnectGdrive) btnConnectGdrive.addEventListener('click', handleGoogleAuth);

  const btnSyncNow = document.getElementById('btnSyncNow');
  if (btnSyncNow) btnSyncNow.addEventListener('click', () => syncWithGoogleDrive('manual'));

  const btnDisconnectGdrive = document.getElementById('btnDisconnectGoogleDrive');
  if (btnDisconnectGdrive) btnDisconnectGdrive.addEventListener('click', disconnectGoogleDrive);

  const btnSaveGdriveCfg = document.getElementById('btnSaveGdriveConfig');
  if (btnSaveGdriveCfg) {
    btnSaveGdriveCfg.addEventListener('click', () => {
      const clientId = (document.getElementById('gdriveClientIdInput')?.value || '').trim();
      const apiKey = (document.getElementById('gdriveApiKeyInput')?.value || '').trim();
      state.gdrive.clientId = clientId;
      state.gdrive.apiKey = apiKey;
      saveGdriveConfig();
      updateCloudSyncUI();
      showToast('Credenciais do Google Cloud salvas!', 'success');
    });
  }

  // Activity Log Modal Events
  const openActivityLogBtn = document.getElementById('openActivityLogBtn');
  if (openActivityLogBtn) {
    openActivityLogBtn.addEventListener('click', () => {
      renderActivityTimeline();
      document.getElementById('activityLogModal').style.display = 'flex';
    });
  }

  const closeActivityLogModalBtn = document.getElementById('closeActivityLogModalBtn');
  if (closeActivityLogModalBtn) {
    closeActivityLogModalBtn.addEventListener('click', () => {
      document.getElementById('activityLogModal').style.display = 'none';
    });
  }

  const btnCloseActivityLog = document.getElementById('btnCloseActivityLog');
  if (btnCloseActivityLog) {
    btnCloseActivityLog.addEventListener('click', () => {
      document.getElementById('activityLogModal').style.display = 'none';
    });
  }

  const btnClearActivityLog = document.getElementById('btnClearActivityLog');
  if (btnClearActivityLog) btnClearActivityLog.addEventListener('click', clearActivityLog);

  document.querySelectorAll('#activityLogFilter .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#activityLogFilter .seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.activityLogFilter = btn.getAttribute('data-filter');
      renderActivityTimeline();
    });
  });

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

  // Annual Performance Chart Controls
  const prevYearBtn = document.getElementById('btnAnnualPrevYear');
  if (prevYearBtn) prevYearBtn.addEventListener('click', () => changeAnnualChartYear(-1));

  const nextYearBtn = document.getElementById('btnAnnualNextYear');
  if (nextYearBtn) nextYearBtn.addEventListener('click', () => changeAnnualChartYear(1));

  document.querySelectorAll('.annual-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-mode');
      setAnnualChartMode(mode);
    });
  });

  const toggleTableBtn = document.getElementById('btnToggleAnnualTable');
  if (toggleTableBtn) toggleTableBtn.addEventListener('click', toggleAnnualBreakdownTable);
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
  if (tabName === 'buildings') renderBuildings();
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
  state.annualChartYear = state.currentDate.getFullYear();
  ensureCurrentMonthPayments();
  renderApp();
  showToast(`Exibindo competência: ${getPeriodLabel(state.currentDate)}`, 'info');
}

/* ==========================================================
   Data Management: Backup, Restore & CSV/Excel Exports
   ========================================================== */

let pendingConfirmAction = null;

function toggleDataBackupDropdown(e) {
  if (e) {
    e.stopPropagation();
    e.preventDefault();
  }
  const wrapper = document.getElementById('dataBackupDropdownWrapper');
  if (wrapper) {
    const isOpen = wrapper.classList.toggle('open');
    const btn = document.getElementById('dataBackupDropdownBtn');
    if (btn) btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }
}

function closeDataBackupDropdown() {
  const wrapper = document.getElementById('dataBackupDropdownWrapper');
  if (wrapper) {
    wrapper.classList.remove('open');
    const btn = document.getElementById('dataBackupDropdownBtn');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }
}

function openConfirmModal({
  title = 'Confirmar Ação',
  subtitle = 'Atenção aos dados que serão modificados',
  message = 'Tem certeza que deseja prosseguir?',
  statsHtml = '',
  confirmButtonText = 'Confirmar e Aplicar',
  isDanger = false,
  warningNote = '',
  onConfirm = null
}) {
  pendingConfirmAction = onConfirm;

  document.getElementById('confirmModalTitle').textContent = title;
  document.getElementById('confirmModalSubtitle').textContent = subtitle;
  document.getElementById('confirmModalMessage').textContent = message;

  const iconEl = document.getElementById('confirmModalIcon');
  if (iconEl) {
    iconEl.className = `confirm-modal-icon ${isDanger ? 'icon-red' : 'icon-amber'}`;
  }

  const statsBox = document.getElementById('confirmStatsBox');
  if (statsBox) {
    if (statsHtml) {
      statsBox.innerHTML = statsHtml;
      statsBox.style.display = 'flex';
    } else {
      statsBox.style.display = 'none';
      statsBox.innerHTML = '';
    }
  }

  const warnEl = document.getElementById('confirmWarningNote');
  if (warnEl) {
    const span = warnEl.querySelector('span');
    if (span) {
      span.textContent = warningNote || 'Dica de segurança: Faça um download de backup antes de substituir seus dados atuais.';
    }
  }

  const acceptBtn = document.getElementById('acceptConfirmModalBtn');
  if (acceptBtn) {
    acceptBtn.textContent = confirmButtonText;
    acceptBtn.className = isDanger ? 'btn btn-danger' : 'btn btn-primary';
  }

  document.getElementById('confirmActionModal').style.display = 'flex';
}

function closeConfirmModal() {
  pendingConfirmAction = null;
  const modal = document.getElementById('confirmActionModal');
  if (modal) modal.style.display = 'none';
}

function exportJsonBackup() {
  closeDataBackupDropdown();

  const backupData = {
    version: '2.0',
    system: 'RentFlow',
    exportedAt: new Date().toISOString(),
    totalProperties: state.properties.length,
    totalBuildings: state.buildings.length,
    totalPeriods: Object.keys(state.payments).length,
    buildings: state.buildings,
    properties: state.properties,
    payments: state.payments
  };

  const jsonString = JSON.stringify(backupData, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const now = new Date();
  const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const link = document.createElement('a');
  link.href = url;
  link.download = `rentflow_backup_${dateStr}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  showToast('Backup JSON exportado com sucesso!', 'success');
}

function triggerImportJsonBackup() {
  closeDataBackupDropdown();
  const fileInput = document.getElementById('jsonBackupFileInput');
  if (fileInput) {
    fileInput.value = '';
    fileInput.click();
  }
}

function handleJsonFileSelect(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);

      if (!data || typeof data !== 'object') {
        throw new Error('Conteúdo do arquivo não é um JSON válido.');
      }

      if (!Array.isArray(data.properties) || !Array.isArray(data.buildings) || !data.payments || typeof data.payments !== 'object') {
        throw new Error('Estrutura de dados incompatível. O arquivo precisa conter imóveis, prédios e pagamentos.');
      }

      const propCount = data.properties.length;
      const bldCount = data.buildings.length;
      const periodCount = Object.keys(data.payments).length;
      const exportDate = data.exportedAt ? new Date(data.exportedAt).toLocaleString('pt-BR') : 'Data não informada';

      const statsHtml = `
        <div class="confirm-stats-row">
          <span class="confirm-stats-label">Data do Backup:</span>
          <span class="confirm-stats-val">${exportDate}</span>
        </div>
        <div class="confirm-stats-row">
          <span class="confirm-stats-label">Prédios / Condomínios:</span>
          <span class="confirm-stats-val">${bldCount}</span>
        </div>
        <div class="confirm-stats-row">
          <span class="confirm-stats-label">Imóveis / Unidades:</span>
          <span class="confirm-stats-val">${propCount}</span>
        </div>
        <div class="confirm-stats-row">
          <span class="confirm-stats-label">Competências Financeiras:</span>
          <span class="confirm-stats-val">${periodCount} meses</span>
        </div>
      `;

      openConfirmModal({
        title: 'Restaurar Arquivo de Backup',
        subtitle: 'Arquivo validado com sucesso! Pronto para carregar',
        message: 'Deseja carregar este backup e substituir todos os dados atuais do RentFlow? Esta operação não pode ser desfeita.',
        statsHtml: statsHtml,
        confirmButtonText: 'Restaurar Dados do Backup',
        isDanger: false,
        warningNote: 'Atenção: Os dados atuais serão substituídos pelo conteúdo deste arquivo.',
        onConfirm: () => {
          state.buildings = data.buildings;
          state.properties = data.properties;
          state.payments = data.payments;
          saveBuildings();
          saveProperties();
          savePayments();
          renderApp();
          showToast(`Backup restaurado! ${propCount} imóveis e ${bldCount} prédios carregados.`, 'success');
        }
      });
    } catch (err) {
      showToast(`Falha ao ler arquivo: ${err.message}`, 'danger');
    }
  };
  reader.readAsText(file);
}

function openResetDemoConfirm() {
  closeDataBackupDropdown();
  const propCount = state.properties.length;
  const bldCount = state.buildings.length;

  const statsHtml = `
    <div class="confirm-stats-row">
      <span class="confirm-stats-label">Imóveis Atuais:</span>
      <span class="confirm-stats-val text-amber">${propCount}</span>
    </div>
    <div class="confirm-stats-row">
      <span class="confirm-stats-label">Prédios Atuais:</span>
      <span class="confirm-stats-val text-amber">${bldCount}</span>
    </div>
    <div class="confirm-stats-row">
      <span class="confirm-stats-label">Novos Dados:</span>
      <span class="confirm-stats-val">1 prédio demonstrativo com 4 quartos</span>
    </div>
  `;

  openConfirmModal({
    title: 'Restaurar Dados de Exemplo?',
    subtitle: 'Atenção: Todos os dados cadastrados serão substituídos',
    message: 'Esta ação apagará seus cadastros e histórico atuais e restaurará os dados de demonstração originais do RentFlow.',
    statsHtml: statsHtml,
    confirmButtonText: 'Sim, Restaurar Demonstração',
    isDanger: true,
    warningNote: 'Recomendação de segurança: Baixe um Backup JSON antes caso tenha dados importantes!',
    onConfirm: () => {
      localStorage.removeItem(STORAGE_KEY_BUILDINGS);
      localStorage.removeItem(STORAGE_KEY_PROPERTIES);
      localStorage.removeItem(STORAGE_KEY_PAYMENTS);
      loadState();
      renderApp();
      showToast('Dados de demonstração restaurados com sucesso!', 'success');
    }
  });
}

function downloadCsv(content, filename) {
  // UTF-8 BOM (\uFEFF) ensures Excel opens special characters (ç, ã, é) correctly without encoding issues
  const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCsvCell(val) {
  if (val === null || val === undefined) return '""';
  const str = String(val).replace(/"/g, '""');
  return `"${str}"`;
}

function formatCurrencyCsv(val) {
  if (val === null || val === undefined || isNaN(val)) return '0,00';
  return Number(val).toFixed(2).replace('.', ',');
}

function exportPaymentsCsv() {
  closeDataBackupDropdown();
  const year = state.annualChartYear || state.currentDate.getFullYear();

  const headers = [
    'Ano/Mês',
    'Competência',
    'Imóvel',
    'Tipo Imóvel',
    'Prédio',
    'Andar',
    'Morador',
    'CPF Morador',
    'Telefone Morador',
    'Dia Vencimento',
    'Aluguel Base (R$)',
    'Condomínio (R$)',
    'IPTU (R$)',
    'Total Previsto (R$)',
    'Status Cobrança',
    'Valor Quitado (R$)',
    'Data Quitação',
    'UC (Energia/Água)'
  ];

  const rows = [headers.map(escapeCsvCell).join(';')];

  // Loop through 12 months of the selected year
  for (let m = 0; m < 12; m++) {
    const periodKey = `${year}-${String(m + 1).padStart(2, '0')}`;
    const periodDate = new Date(year, m, 1);
    const periodLabel = `${MONTH_NAMES[m]}/${year}`;
    const periodPayments = state.payments[periodKey] || [];

    const activeProps = state.properties.filter(p => isPropertyActiveInPeriod(p, periodDate));

    activeProps.forEach(prop => {
      const bld = state.buildings.find(b => b.id === prop.buildingId);
      const bldName = bld ? bld.name : '—';
      const pay = periodPayments.find(p => p.propertyId === prop.id);

      const rentVal = prop.rentValue || 0;
      const condoVal = prop.condoValue || 0;
      const iptuVal = prop.iptuValue || 0;
      const totalDue = rentVal + condoVal + iptuVal;

      const status = pay ? (pay.status.charAt(0).toUpperCase() + pay.status.slice(1)) : 'Pendente';
      const paidAmount = pay && pay.status === 'pago' ? (pay.paidAmount || totalDue) : 0;
      const paidDate = pay && pay.paidDate ? formatDateDisplay(pay.paidDate) : (pay && pay.status === 'pago' ? 'Quitado' : '—');

      const row = [
        periodKey,
        periodLabel,
        prop.title,
        prop.type || 'Kitnet / Quarto',
        bldName,
        prop.floor || '—',
        prop.tenantName || '—',
        prop.tenantCpf || '—',
        prop.tenantPhone || '—',
        prop.dueDay || '—',
        formatCurrencyCsv(rentVal),
        formatCurrencyCsv(condoVal),
        formatCurrencyCsv(iptuVal),
        formatCurrencyCsv(totalDue),
        status,
        formatCurrencyCsv(paidAmount),
        paidDate,
        prop.ucNumber || '—'
      ];

      rows.push(row.map(escapeCsvCell).join(';'));
    });
  }

  downloadCsv(rows.join('\r\n'), `rentflow_cobrancas_${year}.csv`);
  showToast(`Relatório de Cobranças ${year} exportado em CSV com sucesso!`, 'success');
}

function exportPropertiesCsv() {
  closeDataBackupDropdown();
  const now = new Date();
  const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const headers = [
    'Identificação / Título',
    'Tipo Imóvel',
    'Prédio / Condomínio',
    'Andar',
    'Unidade / Quarto',
    'Endereço Completo',
    'UC (Energia/Água)',
    'Situação Cadastral',
    'Aluguel Base (R$)',
    'Condomínio (R$)',
    'IPTU Mensal (R$)',
    'Total Mensal (R$)',
    'Dia Vencimento',
    'Morador Atual',
    'CPF Morador',
    'RG Morador',
    'Telefone Morador',
    'Início Locação',
    'Fim Locação',
    'Nº Contrato',
    'Garantia / Fiador',
    'Telefone Fiador'
  ];

  const rows = [headers.map(escapeCsvCell).join(';')];

  state.properties.forEach(prop => {
    const bld = state.buildings.find(b => b.id === prop.buildingId);
    const bldName = bld ? bld.name : 'Imóvel Avulso';
    const rentVal = prop.rentValue || 0;
    const condoVal = prop.condoValue || 0;
    const iptuVal = prop.iptuValue || 0;
    const totalVal = rentVal + condoVal + iptuVal;

    const statusMap = {
      alugado: 'Alugado',
      disponivel: 'Disponível (Vago)',
      manutencao: 'Em Manutenção'
    };

    const row = [
      prop.title,
      prop.type || 'Kitnet / Studio',
      bldName,
      prop.floor || '—',
      prop.unitNumber || '—',
      prop.address || '—',
      prop.ucNumber || '—',
      statusMap[prop.status] || prop.status,
      formatCurrencyCsv(rentVal),
      formatCurrencyCsv(condoVal),
      formatCurrencyCsv(iptuVal),
      formatCurrencyCsv(totalVal),
      prop.dueDay || '—',
      prop.tenantName || '—',
      prop.tenantCpf || '—',
      prop.tenantRg || '—',
      prop.tenantPhone || '—',
      prop.moveInDate ? formatDateDisplay(prop.moveInDate) : '—',
      prop.moveOutDate ? formatDateDisplay(prop.moveOutDate) : '—',
      prop.contractNumber || '—',
      prop.guarantorName || '—',
      prop.guarantorPhone || '—'
    ];

    rows.push(row.map(escapeCsvCell).join(';'));
  });

  downloadCsv(rows.join('\r\n'), `rentflow_imoveis_inquilinos_${dateStr}.csv`);
  showToast('Cadastro de Imóveis & Moradores exportado em CSV com sucesso!', 'success');
}

/* ==========================================================
   Render Orchestration
   ========================================================== */

function renderApp() {
  document.getElementById('currentMonthLabel').textContent = getPeriodLabel(state.currentDate);
  document.getElementById('chartPeriodBadge').textContent = MONTH_NAMES[state.currentDate.getMonth()];
  document.getElementById('badge-total-properties').textContent = state.properties.length;

  const bldBadge = document.getElementById('badge-total-buildings');
  if (bldBadge) bldBadge.textContent = state.buildings.length;

  populateBuildingSelects();
  renderDashboard();
  renderProperties();
  renderBuildings();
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

  const activeRentedProps = state.properties.filter(p => isPropertyActiveInPeriod(p, state.currentDate));

  activeRentedProps.forEach(prop => {
    const totalPropMonthly = (prop.rentValue || 0) + (prop.condoValue || 0) + (prop.iptuValue || 0);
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
  });

  // Include any payments that were paid even if contract is no longer active
  currentPayments.forEach(pay => {
    if (pay.status === 'pago' && !activeRentedProps.some(p => p.id === pay.propertyId)) {
      totalReceived += (pay.paidAmount || 0);
    }
  });

  const totalVacantPotential = state.properties
    .filter(p => !isPropertyActiveInPeriod(p, state.currentDate))
    .reduce((sum, p) => sum + (p.rentValue || 0) + (p.condoValue || 0) + (p.iptuValue || 0), 0);

  const totalProps = state.properties.length;
  const rentedPropsCount = activeRentedProps.length;
  const occupancyPct = totalProps > 0 ? Math.round((rentedPropsCount / totalProps) * 100) : 0;
  const receivedPct = totalExpected > 0 ? Math.round((totalReceived / totalExpected) * 100) : (totalReceived > 0 ? 100 : 0);

  document.getElementById('kpi-total-expected').textContent = formatCurrency(totalExpected);
  document.getElementById('kpi-expected-subtext').textContent = `${rentedPropsCount} contratos ativos no mês`;

  document.getElementById('kpi-total-received').textContent = formatCurrency(totalReceived);
  document.getElementById('kpi-received-percent').textContent = `${receivedPct}% arrecadado`;
  document.getElementById('kpi-progress-bar').style.width = `${receivedPct}%`;

  document.getElementById('kpi-total-pending').textContent = formatCurrency(totalPending);
  document.getElementById('kpi-pending-count').textContent = overdueCount > 0 
    ? `${overdueCount} em atraso • ${pendingCount} a vencer`
    : (pendingCount > 0 ? `${pendingCount} a vencer no mês` : 'Nenhum valor pendente');

  document.getElementById('kpi-occupancy-rate').textContent = `${occupancyPct}%`;
  document.getElementById('kpi-occupancy-subtext').textContent = `${rentedPropsCount} de ${totalProps} alugados`;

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
  } else if (rentedPropsCount > 0) {
    quickPill.className = 'quick-status-pill';
    quickPillText.textContent = '100% dos aluguéis do mês quitados!';
  } else {
    quickPill.className = 'quick-status-pill';
    quickPillText.textContent = 'Nenhum contrato ativo nesta competência';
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
  renderAnnualPerformanceChart();
}

function renderDashboardQuickList(currentPayments) {
  const container = document.getElementById('dashboardQuickList');
  if (!container) return;

  const activeRentedProps = state.properties.filter(p => isPropertyActiveInPeriod(p, state.currentDate));
  if (activeRentedProps.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 24px; color: var(--text-muted);">
        Nenhum contrato ativo nesta competência (${getPeriodLabel(state.currentDate)}).
      </div>`;
    return;
  }

  const sorted = [...activeRentedProps].sort((a, b) => (a.dueDay || 0) - (b.dueDay || 0));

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
   Annual Financial Performance Chart & Analytics
   ========================================================== */

function changeAnnualChartYear(delta) {
  state.annualChartYear = (state.annualChartYear || state.currentDate.getFullYear()) + delta;
  renderAnnualPerformanceChart();
}

function setAnnualChartMode(mode) {
  state.annualChartMode = mode;
  renderAnnualPerformanceChart();
}

function toggleAnnualBreakdownTable() {
  state.annualShowTable = !state.annualShowTable;
  const drawer = document.getElementById('annualTableDrawer');
  const btnText = document.getElementById('btnToggleAnnualTableText');
  if (drawer) {
    drawer.style.display = state.annualShowTable ? 'block' : 'none';
  }
  if (btnText) {
    btnText.textContent = state.annualShowTable ? 'Ocultar Tabela' : 'Ver Tabela';
  }
}

function jumpToMonth(year, monthIndex) {
  state.currentDate = new Date(year, monthIndex, 1);
  state.annualChartYear = year;
  ensureCurrentMonthPayments();
  renderApp();
  showToast(`Visualizando competência: ${MONTH_NAMES[monthIndex]} / ${year}`, 'info');
}

function getAnnualFinancialData(year) {
  const monthsData = [];
  const currentMonthKey = getPeriodKey(state.currentDate);
  const currentYear = state.currentDate.getFullYear();
  const currentMonthIdx = state.currentDate.getMonth();

  for (let m = 0; m < 12; m++) {
    const monthKey = `${year}-${String(m + 1).padStart(2, '0')}`;
    const monthName = MONTH_NAMES[m];
    const monthShort = monthName.substring(0, 3);
    const monthDate = new Date(year, m, 1);

    // 1. Expected contracted revenue for this specific month
    let expected = 0;
    state.properties.forEach(prop => {
      if (isPropertyActiveInPeriod(prop, monthDate)) {
        expected += (prop.rentValue || 0) + (prop.condoValue || 0) + (prop.iptuValue || 0);
      }
    });

    // 2. Received revenue from state.payments[monthKey]
    let received = 0;
    const monthPayments = state.payments[monthKey] || [];
    monthPayments.forEach(pay => {
      if (pay.status === 'pago') {
        received += (pay.paidAmount || 0);
      }
    });

    // 3. Maintenance expenses in this month
    let maintenance = 0;
    state.properties.forEach(prop => {
      (prop.maintenances || []).forEach(maint => {
        if (maint.date && maint.date.startsWith(monthKey)) {
          maintenance += (maint.cost || 0);
        }
      });
    });
    state.buildings.forEach(bld => {
      (bld.maintenances || []).forEach(bmaint => {
        if (bmaint.date && bmaint.date.startsWith(monthKey)) {
          maintenance += (bmaint.cost || 0);
        }
      });
    });

    // 4. Net Income
    const netIncome = received - maintenance;

    // 5. Efficiency
    const efficiency = expected > 0 ? Math.round((received / expected) * 100) : 0;

    const isCurrentMonth = (monthKey === currentMonthKey);
    const isPastMonth = (year < currentYear) || (year === currentYear && m < currentMonthIdx);
    const isFutureMonth = (year > currentYear) || (year === currentYear && m > currentMonthIdx);

    monthsData.push({
      monthIndex: m,
      monthKey,
      monthName,
      monthShort,
      expected,
      received,
      maintenance,
      netIncome,
      efficiency,
      isCurrentMonth,
      isPastMonth,
      isFutureMonth
    });
  }

  return monthsData;
}

function renderAnnualPerformanceChart() {
  const year = state.annualChartYear || state.currentDate.getFullYear();
  const mode = state.annualChartMode || 'comparison';
  const data = getAnnualFinancialData(year);

  // Update Year in Header and Table
  const yearBadge = document.getElementById('annualYearBadge');
  if (yearBadge) yearBadge.textContent = `Exercício ${year}`;
  const yearText = document.getElementById('annualSelectedYearText');
  if (yearText) yearText.textContent = year;
  const tableYearSpan = document.getElementById('annualTableYearSpan');
  if (tableYearSpan) tableYearSpan.textContent = year;

  // Update mode buttons
  document.querySelectorAll('.annual-mode-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-mode') === mode);
  });

  // Calculate annual summary aggregates
  let totalExpected = 0;
  let totalReceived = 0;
  let totalMaintenance = 0;
  let monthsWithRevenue = 0;

  data.forEach(d => {
    totalExpected += d.expected;
    totalReceived += d.received;
    totalMaintenance += d.maintenance;
    if (d.received > 0) monthsWithRevenue++;
  });

  const netAnnual = totalReceived - totalMaintenance;
  const avgMonthly = monthsWithRevenue > 0 ? (totalReceived / monthsWithRevenue) : 0;
  const efficiency = totalExpected > 0 ? Math.round((totalReceived / totalExpected) * 100) : 0;

  // Update mini KPIs
  const elReceived = document.getElementById('annualKpiReceived');
  if (elReceived) elReceived.textContent = formatCurrency(totalReceived);
  const elReceivedSub = document.getElementById('annualKpiReceivedSub');
  if (elReceivedSub) elReceivedSub.textContent = `de ${formatCurrency(totalExpected)} previstos`;

  const elAvg = document.getElementById('annualKpiAverage');
  if (elAvg) elAvg.textContent = formatCurrency(avgMonthly);
  const elAvgSub = document.getElementById('annualKpiAverageSub');
  if (elAvgSub) elAvgSub.textContent = `média em ${monthsWithRevenue} mês(es) com arrecadação`;

  const elMaint = document.getElementById('annualKpiMaintenance');
  if (elMaint) elMaint.textContent = formatCurrency(totalMaintenance);

  const elNet = document.getElementById('annualKpiNet');
  if (elNet) elNet.textContent = formatCurrency(netAnnual);
  const elNetSub = document.getElementById('annualKpiNetSub');
  if (elNetSub) elNetSub.textContent = netAnnual >= 0 ? 'saldo superavitário consolidado' : 'déficit acumulado no exercício';

  const elEff = document.getElementById('annualKpiEfficiency');
  if (elEff) elEff.textContent = `${efficiency}%`;

  // Render SVG Chart
  renderAnnualSvg(data, year, mode);

  // Render Breakdown Table
  renderAnnualBreakdownTable(data, year);
}

function renderAnnualSvg(data, year, mode) {
  const container = document.getElementById('annualChartSvgContainer');
  if (!container) return;

  const svgWidth = 960;
  const svgHeight = 270;
  const padLeft = 70;
  const padRight = 20;
  const padTop = 25;
  const padBottom = 38;
  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = svgHeight - padTop - padBottom;
  const colWidth = plotWidth / 12;

  // Find max value to calibrate Y scale
  const rawMax = Math.max(...data.map(d => Math.max(d.expected, d.received, d.maintenance, d.netIncome, 0)), 1000);
  let maxCeil = 10000;
  if (rawMax > 40000) maxCeil = Math.ceil(rawMax / 10000) * 10000;
  else if (rawMax > 20000) maxCeil = Math.ceil(rawMax / 5000) * 5000;
  else if (rawMax > 10000) maxCeil = Math.ceil(rawMax / 2500) * 2500;
  else maxCeil = Math.ceil(rawMax / 1000) * 1000;

  const getY = (val) => padTop + plotHeight - ((Math.max(0, val) / maxCeil) * plotHeight);
  const getHeight = (val) => (Math.max(0, val) / maxCeil) * plotHeight;

  // Generate horizontal grid lines & labels
  const steps = [0, 0.333, 0.666, 1];
  const gridLinesHtml = steps.map(pct => {
    const val = maxCeil * pct;
    const y = getY(val);
    const label = val >= 1000 ? `R$ ${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k` : `R$ ${Math.round(val)}`;
    return `
      <line class="chart-grid-line" x1="${padLeft}" y1="${y}" x2="${svgWidth - padRight}" y2="${y}" />
      <text class="chart-axis-label" x="${padLeft - 10}" y="${y + 4}" text-anchor="end">${label}</text>
    `;
  }).join('');

  // Generate Month Columns
  let columnsHtml = '';
  let linePoints = [];

  data.forEach((d, i) => {
    const colX = padLeft + (i * colWidth);
    const colCenterX = colX + (colWidth / 2);
    const netY = getY(d.netIncome);

    linePoints.push(`${colCenterX},${netY}`);

    let barsHtml = '';

    if (mode === 'comparison') {
      // Bar 1: Expected (soft slate outline)
      const barW = 15;
      const bx1 = colCenterX - 17;
      const by1 = getY(d.expected);
      const bh1 = getHeight(d.expected);
      barsHtml += `<rect x="${bx1}" y="${by1}" width="${barW}" height="${bh1}" rx="3" fill="#334155" stroke="#475569" stroke-dasharray="2 2" />`;

      // Bar 2: Received (vibrant emerald gradient)
      const bx2 = colCenterX + 2;
      const by2 = getY(d.received);
      const bh2 = getHeight(d.received);
      barsHtml += `<rect x="${bx2}" y="${by2}" width="${barW}" height="${bh2}" rx="3" fill="url(#gradReceivedBar)" />`;

      // Maintenance bar indicator (if any)
      if (d.maintenance > 0) {
        const bmW = 6;
        const bxM = colCenterX - 3;
        const byM = getY(d.maintenance);
        const bhM = getHeight(d.maintenance);
        barsHtml += `<rect x="${bxM}" y="${byM}" width="${bmW}" height="${bhM}" rx="2" fill="#f59e0b" />`;
      }
    } else if (mode === 'received') {
      // Wide Received Bar
      const barW = 34;
      const bx = colCenterX - 17;
      const by = getY(d.received);
      const bh = getHeight(d.received);
      barsHtml += `<rect x="${bx}" y="${by}" width="${barW}" height="${bh}" rx="4" fill="url(#gradReceivedBar)" />`;

      if (d.received > 0) {
        barsHtml += `<text x="${colCenterX}" y="${Math.max(padTop + 14, by - 6)}" text-anchor="middle" fill="#34d399" font-size="10" font-weight="700">R$ ${(d.received / 1000).toFixed(1)}k</text>`;
      }
    } else if (mode === 'net') {
      // Net Income Bar
      const barW = 34;
      const bx = colCenterX - 17;
      const by = getY(d.netIncome);
      const bh = getHeight(d.netIncome);
      const fill = d.netIncome >= 0 ? 'url(#gradNetBar)' : 'url(#gradNetNegativeBar)';
      barsHtml += `<rect x="${bx}" y="${by}" width="${barW}" height="${bh}" rx="4" fill="${fill}" />`;

      if (d.netIncome > 0) {
        barsHtml += `<text x="${colCenterX}" y="${Math.max(padTop + 14, by - 6)}" text-anchor="middle" fill="#a5b4fc" font-size="10" font-weight="700">R$ ${(d.netIncome / 1000).toFixed(1)}k</text>`;
      }
    }

    // Active competence column highlight
    let activeHighlight = '';
    if (d.isCurrentMonth) {
      activeHighlight = `<rect x="${colX + 3}" y="${padTop}" width="${colWidth - 6}" height="${plotHeight}" rx="4" fill="rgba(56, 189, 248, 0.05)" stroke="rgba(56, 189, 248, 0.35)" stroke-dasharray="2 2" pointer-events="none" />`;
    }

    // Month X-axis label
    let monthLabelHtml = '';
    if (d.isCurrentMonth) {
      monthLabelHtml = `
        <rect x="${colCenterX - 18}" y="${padTop + plotHeight + 10}" width="36" height="18" rx="9" fill="rgba(56, 189, 248, 0.15)" stroke="#38bdf8" stroke-width="1" />
        <text class="chart-axis-label" x="${colCenterX}" y="${padTop + plotHeight + 23}" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="800">${d.monthShort}</text>
      `;
    } else {
      monthLabelHtml = `
        <text class="chart-axis-label" x="${colCenterX}" y="${padTop + plotHeight + 23}" text-anchor="middle" fill="#94a3b8" font-size="11" font-weight="600">${d.monthShort}</text>
      `;
    }

    columnsHtml += `
      <g class="chart-month-col" data-month-index="${i}">
        ${activeHighlight}
        ${barsHtml}
        ${monthLabelHtml}
        <rect class="col-hover-rect" x="${colX}" y="${padTop}" width="${colWidth}" height="${plotHeight + 35}" fill="transparent" />
      </g>
    `;
  });

  // Net Income Polyline (in comparison mode)
  let netLineHtml = '';
  if (mode === 'comparison' || mode === 'net') {
    const polyline = `<polyline points="${linePoints.join(' ')}" fill="none" stroke="#818cf8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />`;
    const dots = data.map((d, i) => {
      const colCenterX = padLeft + (i * colWidth) + (colWidth / 2);
      const netY = getY(d.netIncome);
      return `<circle cx="${colCenterX}" cy="${netY}" r="4" fill="#818cf8" stroke="#0f172a" stroke-width="2" pointer-events="none" />`;
    }).join('');
    netLineHtml = polyline + dots;
  }

  container.innerHTML = `
    <svg viewBox="0 0 ${svgWidth} ${svgHeight}" preserveAspectRatio="none" style="width: 100%; height: auto; min-height: 260px;">
      <defs>
        <linearGradient id="gradReceivedBar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#34d399" />
          <stop offset="100%" stop-color="#10b981" />
        </linearGradient>
        <linearGradient id="gradNetBar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#a5b4fc" />
          <stop offset="100%" stop-color="#6366f1" />
        </linearGradient>
        <linearGradient id="gradNetNegativeBar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f87171" />
          <stop offset="100%" stop-color="#ef4444" />
        </linearGradient>
      </defs>

      <!-- Grid lines -->
      ${gridLinesHtml}

      <!-- Monthly Bars & Labels -->
      ${columnsHtml}

      <!-- Net Line overlay -->
      ${netLineHtml}
    </svg>
  `;

  // Attach hover and click interactions to month columns
  const cols = container.querySelectorAll('.chart-month-col');
  const tooltip = document.getElementById('annualChartTooltip');

  cols.forEach(col => {
    col.addEventListener('mouseenter', (e) => {
      const idx = parseInt(col.getAttribute('data-month-index'), 10);
      const item = data[idx];
      if (!item || !tooltip) return;

      const isCur = item.isCurrentMonth;
      tooltip.innerHTML = `
        <div class="tooltip-title">
          <span>${item.monthName} / ${year}</span>
          ${isCur ? '<span class="badge badge-info" style="font-size:0.65rem;">Competência Atual</span>' : ''}
        </div>
        <div class="tooltip-row">
          <span>Previsto:</span>
          <strong>${formatCurrency(item.expected)}</strong>
        </div>
        <div class="tooltip-row">
          <span>Realizado:</span>
          <strong class="text-emerald">${formatCurrency(item.received)}</strong>
        </div>
        <div class="tooltip-row">
          <span>Manutenção:</span>
          <strong class="text-amber">${formatCurrency(item.maintenance)}</strong>
        </div>
        <div class="tooltip-row">
          <span>Resultado Líquido:</span>
          <strong class="text-indigo">${formatCurrency(item.netIncome)}</strong>
        </div>
        <div class="tooltip-row">
          <span>Atingimento:</span>
          <strong class="text-cyan">${item.efficiency}%</strong>
        </div>
        <div class="tooltip-hint">Clique para navegar até este mês</div>
      `;
      tooltip.style.display = 'block';
    });

    col.addEventListener('mousemove', (e) => {
      if (!tooltip) return;
      const wrapper = document.querySelector('.annual-chart-wrapper');
      if (!wrapper) return;
      const rect = wrapper.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      tooltip.style.left = `${x}px`;
      tooltip.style.top = `${y}px`;
    });

    col.addEventListener('mouseleave', () => {
      if (tooltip) tooltip.style.display = 'none';
    });

    col.addEventListener('click', () => {
      const idx = parseInt(col.getAttribute('data-month-index'), 10);
      jumpToMonth(year, idx);
    });
  });
}

function renderAnnualBreakdownTable(data, year) {
  const tbody = document.getElementById('annualTableBody');
  if (!tbody) return;

  const currentMonthKey = getPeriodKey(state.currentDate);

  tbody.innerHTML = data.map(d => {
    const isCurrent = (d.monthKey === currentMonthKey);
    let statusBadge = '';
    if (isCurrent) {
      statusBadge = '<span class="badge badge-info">Atual</span>';
    } else if (d.isPastMonth) {
      statusBadge = '<span class="badge badge-secondary">Fechado</span>';
    } else {
      statusBadge = '<span class="badge" style="background: rgba(148, 163, 184, 0.1); color: var(--text-muted);">Projetado</span>';
    }

    const effBadgeClass = d.efficiency >= 95 ? 'badge-success' : (d.efficiency > 50 ? 'badge-warning' : 'badge-danger');

    return `
      <tr class="${isCurrent ? 'active-competence' : ''}" onclick="jumpToMonth(${year}, ${d.monthIndex})">
        <td>
          <div style="font-weight: 700; color: var(--text-primary);">${d.monthName}</div>
          <span style="font-size: 0.725rem; color: var(--text-muted);">${d.monthKey}</span>
        </td>
        <td class="text-right">${formatCurrency(d.expected)}</td>
        <td class="text-right text-emerald" style="font-weight: 700;">${formatCurrency(d.received)}</td>
        <td class="text-right text-amber">${formatCurrency(d.maintenance)}</td>
        <td class="text-right text-indigo" style="font-weight: 700;">${formatCurrency(d.netIncome)}</td>
        <td class="text-center">
          <span class="badge ${effBadgeClass}">${d.efficiency}%</span>
        </td>
        <td class="text-center">${statusBadge}</td>
        <td class="text-right">
          <button class="btn btn-secondary btn-sm" onclick="event.stopPropagation(); jumpToMonth(${year}, ${d.monthIndex});" title="Abrir este mês no painel">
            Abrir Mês
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

/* ==========================================================
   Tab 2: Properties Grid
   ========================================================== */

function setPropertiesViewMode(mode) {
  state.propertiesViewMode = mode;
  const btnFlat = document.getElementById('btnViewModeFlat');
  const btnGrouped = document.getElementById('btnViewModeGrouped');
  if (btnFlat) btnFlat.classList.toggle('active', mode === 'flat');
  if (btnGrouped) btnGrouped.classList.toggle('active', mode === 'grouped');
  renderProperties();
}

function renderPropertyCardHtml(prop) {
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

  const bld = prop.buildingId ? state.buildings.find(b => b.id === prop.buildingId) : null;
  const bldTag = bld ? `<span class="badge badge-secondary" style="font-size: 0.7rem;">🏢 ${escapeHtml(bld.name)}${prop.floor ? ` • ${escapeHtml(prop.floor)}` : ''}</span>` : '';

  return `
    <div class="property-card" id="card-${prop.id}">
      <div class="prop-card-header">
        <div style="display: flex; gap: 6px; align-items: center; flex-wrap: wrap;">
          <span class="prop-type-tag">${escapeHtml(prop.type || 'Imóvel')}</span>
          ${bldTag}
        </div>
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
}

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

  // Check view mode
  if (state.propertiesViewMode === 'grouped') {
    // Render grouped by building
    const bldGroups = {};
    const unassigned = [];

    filtered.forEach(p => {
      if (p.buildingId) {
        if (!bldGroups[p.buildingId]) bldGroups[p.buildingId] = [];
        bldGroups[p.buildingId].push(p);
      } else {
        unassigned.push(p);
      }
    });

    let groupedHtml = '';

    // Render buildings that have properties
    state.buildings.forEach(bld => {
      const bldProps = bldGroups[bld.id] || [];
      if (bldProps.length === 0) return;

      groupedHtml += `
        <div class="grouped-building-box" style="grid-column: 1 / -1;">
          <div class="grouped-building-header">
            <div class="grouped-building-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/></svg>
              <span>${escapeHtml(bld.name)}</span>
              <span class="badge badge-info" style="font-size: 0.75rem;">${bldProps.length} unidades</span>
            </div>
            <button class="btn btn-secondary btn-sm" onclick="switchTab('buildings'); handleBuildingSelectChange('${bld.id}');">
              <span>Ver no Painel do Prédio ➔</span>
            </button>
          </div>
          <div class="grouped-building-body">
            <div class="properties-grid" style="padding: 0;">
              ${bldProps.map(renderPropertyCardHtml).join('')}
            </div>
          </div>
        </div>
      `;
    });

    // Unassigned properties
    if (unassigned.length > 0) {
      groupedHtml += `
        <div class="grouped-building-box" style="grid-column: 1 / -1;">
          <div class="grouped-building-header">
            <div class="grouped-building-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
              <span>Imóveis Avulsos (Sem Prédio Vinculado)</span>
              <span class="badge badge-secondary" style="font-size: 0.75rem;">${unassigned.length} imóveis</span>
            </div>
          </div>
          <div class="grouped-building-body">
            <div class="properties-grid" style="padding: 0;">
              ${unassigned.map(renderPropertyCardHtml).join('')}
            </div>
          </div>
        </div>
      `;
    }

    container.innerHTML = groupedHtml;
  } else {
    // Normal flat grid
    container.innerHTML = filtered.map(renderPropertyCardHtml).join('');
  }
}

/* ==========================================================
   Tab 3: Payments & Billing
   ========================================================== */

function renderPayments() {
  const tbody = document.getElementById('paymentsTableBody');
  if (!tbody) return;

  const periodKey = getPeriodKey(state.currentDate);
  const currentPayments = state.payments[periodKey] || [];
  const rentedProps = state.properties.filter(p => isPropertyActiveInPeriod(p, state.currentDate));

  if (rentedProps.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align: center; padding: 36px; color: var(--text-muted);">
          Nenhum contrato ativo para gerar cobranças na competência ${getPeriodLabel(state.currentDate)}.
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
  const propTitle = prop ? prop.title : 'Imóvel';
  const totalVal = prop ? (prop.rentValue || 0) + (prop.condoValue || 0) + (prop.iptuValue || 0) : 0;
  const previousSnapshot = {
    periodKey,
    pay: pay ? { ...pay } : null
  };

  let actionTitle = '';
  let actionDesc = '';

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
    actionTitle = `Aluguel Quitado: ${propTitle}`;
    actionDesc = `Recebimento confirmado de ${formatCurrency(totalVal)} referente a ${getPeriodLabel(state.currentDate)}`;
    showToast('Pagamento confirmado com sucesso!', 'success');
  } else if (pay.status === 'pago') {
    pay.status = 'pendente';
    pay.paidAt = null;
    pay.paidAmount = 0;
    actionTitle = `Aluguel Marcado como Pendente: ${propTitle}`;
    actionDesc = `Baixa cancelada de ${formatCurrency(totalVal)} referente a ${getPeriodLabel(state.currentDate)}`;
    showToast('Status alterado para Pendente.', 'info');
  } else {
    pay.status = 'pago';
    pay.paidAt = new Date().toISOString().slice(0, 10);
    pay.paidAmount = totalVal;
    actionTitle = `Aluguel Quitado: ${propTitle}`;
    actionDesc = `Recebimento confirmado de ${formatCurrency(totalVal)} referente a ${getPeriodLabel(state.currentDate)}`;
    showToast('Pagamento recebido e quitado!', 'success');
  }

  savePayments();
  logActivity({
    type: 'payment_toggle',
    title: actionTitle,
    description: actionDesc,
    entityId: propertyId,
    previousSnapshot,
    canUndo: true
  });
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
  populateBuildingSelects();
  const modal = document.getElementById('propertyModal');
  const form = document.getElementById('propertyForm');
  const titleElem = document.getElementById('propertyModalTitle');

  form.reset();
  document.getElementById('propertyId').value = '';
  document.getElementById('propBuildingId').value = '';
  document.getElementById('propFloor').value = '';
  document.getElementById('propUnitNumber').value = '';

  if (propId) {
    const prop = state.properties.find(p => p.id === propId);
    if (!prop) return;

    titleElem.textContent = 'Editar Imóvel & Locatário';
    document.getElementById('propertyId').value = prop.id;
    document.getElementById('propTitle').value = prop.title || '';
    document.getElementById('propType').value = prop.type || 'Apartamento';
    document.getElementById('propBuildingId').value = prop.buildingId || '';
    document.getElementById('propFloor').value = prop.floor || '';
    document.getElementById('propUnitNumber').value = prop.unitNumber || '';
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
    updateDocBadge('propContractDoc', 'contractFileBadge', 'contractUploadBtn');
    updateDocBadge('propIncomeProofDoc', 'incomeFileBadge', 'incomeUploadBtn');

    // Guarantor info
    document.getElementById('propGuarantorName').value = prop.guarantorName || '';
    document.getElementById('propGuarantorCpf').value = prop.guarantorCpf || '';
    document.getElementById('propGuarantorPhone').value = prop.guarantorPhone || '';

    document.getElementById('tenantSection').style.display = prop.status === 'alugado' ? 'block' : 'none';
  } else {
    titleElem.textContent = 'Cadastrar Novo Imóvel';
    document.getElementById('propDueDay').value = 10;
    document.getElementById('tenantSection').style.display = 'block';
    document.getElementById('propContractDoc').value = '';
    document.getElementById('propIncomeProofDoc').value = '';
    const f1 = document.getElementById('propContractDocFileInput'); if (f1) f1.value = '';
    const f2 = document.getElementById('propIncomeProofDocFileInput'); if (f2) f2.value = '';
    updateDocBadge('propContractDoc', 'contractFileBadge', 'contractUploadBtn');
    updateDocBadge('propIncomeProofDoc', 'incomeFileBadge', 'incomeUploadBtn');
  }

  modal.style.display = 'flex';
}

function closePropertyModal() {
  document.getElementById('propertyModal').style.display = 'none';
  const f1 = document.getElementById('propContractDocFileInput'); if (f1) f1.value = '';
  const f2 = document.getElementById('propIncomeProofDocFileInput'); if (f2) f2.value = '';
}

function handlePropBuildingSelect(bldId) {
  if (!bldId) return;
  const bld = state.buildings.find(b => b.id === bldId);
  if (!bld) return;
  const addressInput = document.getElementById('propAddress');
  if (addressInput && !addressInput.value.trim()) {
    addressInput.value = bld.address || '';
  }
}

function openPropertyModalForFloor(buildingId, floorName) {
  openPropertyModal();
  const bld = state.buildings.find(b => b.id === buildingId);
  document.getElementById('propBuildingId').value = buildingId;
  document.getElementById('propFloor').value = floorName;
  document.getElementById('propType').value = 'Kitnet / Studio';
  if (bld) {
    document.getElementById('propAddress').value = `${bld.address || ''} - ${floorName}`;
  }
}

function handlePropertyFormSubmit(e) {
  e.preventDefault();

  const id = document.getElementById('propertyId').value;
  const title = document.getElementById('propTitle').value.trim();
  const type = document.getElementById('propType').value;
  const buildingId = document.getElementById('propBuildingId').value || null;
  const floor = document.getElementById('propFloor').value.trim() || null;
  const unitNumber = document.getElementById('propUnitNumber').value.trim() || null;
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
      const previousSnapshot = JSON.parse(JSON.stringify(state.properties[idx]));
      state.properties[idx] = {
        id, title, type, buildingId, floor, unitNumber, address, ucNumber, rentValue, condoValue, iptuValue, dueDay, status,
        tenantName, tenantPhone, tenantRg, tenantCpf, moveInDate, moveOutDate,
        contractNumber, contractDoc, incomeProof, incomeProofDoc,
        guarantorName, guarantorCpf, guarantorPhone,
        maintenances: prevMaintenances
      };
      logActivity({
        type: 'property_update',
        title: `Imóvel Atualizado: ${title}`,
        description: `Dados cadastrais e valores modificados (${formatCurrency(rentValue)})`,
        entityId: id,
        previousSnapshot,
        canUndo: true
      });
      showToast('Dados cadastrais atualizados com sucesso!', 'success');
    }
  } else {
    const newProp = {
      id: `prop-${Date.now()}`,
      title, type, buildingId, floor, unitNumber, address, ucNumber, rentValue, condoValue, iptuValue, dueDay, status,
      tenantName, tenantPhone, tenantRg, tenantCpf, moveInDate, moveOutDate,
      contractNumber, contractDoc, incomeProof, incomeProofDoc,
      guarantorName, guarantorCpf, guarantorPhone,
      maintenances: []
    };
    state.properties.push(newProp);
    logActivity({
      type: 'property_create',
      title: `Novo Imóvel Criado: ${title}`,
      description: `${type} com aluguel de ${formatCurrency(rentValue)}`,
      entityId: newProp.id,
      canUndo: true
    });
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
    const previousSnapshot = JSON.parse(JSON.stringify(prop));
    state.properties = state.properties.filter(p => p.id !== propId);
    saveProperties();
    logActivity({
      type: 'property_delete',
      title: `Imóvel Excluído: ${prop.title}`,
      description: `Unidade removida com aluguel de ${formatCurrency(prop.rentValue)}`,
      entityId: propId,
      previousSnapshot,
      canUndo: true
    });
    renderApp();
    showToast('Imóvel removido.', 'info');
  }
}

/* ==========================================================
   Tab 4: Buildings & Condos Management & Structural Maintenance
   ========================================================== */

function populateBuildingSelects() {
  const bldSelect = document.getElementById('buildingSelect');
  const propBldSelect = document.getElementById('propBuildingId');
  const quBldSelect = document.getElementById('quBuildingSelect');

  if (bldSelect) {
    bldSelect.innerHTML = state.buildings.map(b => `
      <option value="${b.id}" ${b.id === state.activeBuildingId ? 'selected' : ''}>🏢 ${escapeHtml(b.name)}</option>
    `).join('');
  }

  if (propBldSelect) {
    const currentVal = propBldSelect.value;
    propBldSelect.innerHTML = `
      <option value="">Nenhum (Imóvel Avulso)</option>
      ${state.buildings.map(b => `<option value="${b.id}">🏢 ${escapeHtml(b.name)}</option>`).join('')}
    `;
    if (currentVal) propBldSelect.value = currentVal;
  }

  if (quBldSelect) {
    quBldSelect.innerHTML = state.buildings.map(b => `
      <option value="${b.id}" ${b.id === state.activeBuildingId ? 'selected' : ''}>🏢 ${escapeHtml(b.name)}</option>
    `).join('');
  }
}

function handleBuildingSelectChange(bldId) {
  state.activeBuildingId = bldId;
  renderBuildings();
}

function switchBuildingSubTab(tab) {
  state.activeBuildingSubTab = tab;
  const isFloors = tab === 'floors';
  const tabFloorsBtn = document.getElementById('bldTabFloorsBtn');
  const tabMaintBtn = document.getElementById('bldTabMaintBtn');
  if (tabFloorsBtn) tabFloorsBtn.classList.toggle('active', isFloors);
  if (tabMaintBtn) tabMaintBtn.classList.toggle('active', !isFloors);

  const subViewFloors = document.getElementById('bldSubViewFloors');
  const subViewMaint = document.getElementById('bldSubViewMaint');
  if (subViewFloors) subViewFloors.style.display = isFloors ? 'block' : 'none';
  if (subViewMaint) subViewMaint.style.display = isFloors ? 'none' : 'block';
}

function renderBuildings() {
  const container = document.getElementById('buildingFloorsContainer');
  const select = document.getElementById('buildingSelect');
  if (!container || !select) return;

  if (state.buildings.length === 0) {
    const overviewCard = document.getElementById('buildingOverviewCard');
    if (overviewCard) overviewCard.style.display = 'none';
    container.innerHTML = `
      <div style="text-align: center; padding: 48px 20px; background: var(--bg-card); border-radius: var(--radius-lg); border: 1px dashed var(--border-color);">
        <p style="color: var(--text-secondary); font-size: 1.1rem; margin-bottom: 16px;">Nenhum prédio cadastrado ainda.</p>
        <button class="btn btn-primary" onclick="openBuildingModal()">+ Cadastrar Primeiro Prédio</button>
      </div>`;
    return;
  }

  const overviewCard = document.getElementById('buildingOverviewCard');
  if (overviewCard) overviewCard.style.display = 'block';

  // Ensure activeBuildingId is set
  if (!state.activeBuildingId || !state.buildings.some(b => b.id === state.activeBuildingId)) {
    state.activeBuildingId = state.buildings[0].id;
  }

  select.value = state.activeBuildingId;

  const currentBld = state.buildings.find(b => b.id === state.activeBuildingId);
  if (!currentBld) return;

  // Header and KPI details
  document.getElementById('bldHeaderName').textContent = currentBld.name;
  document.getElementById('bldHeaderAddress').textContent = currentBld.address || 'Endereço não informado';
  document.getElementById('bldHeaderDesc').textContent = currentBld.description || 'Prédio residencial';
  document.getElementById('bldHeaderFloorsCount').textContent = `${currentBld.totalFloors || 1} Andar(es)`;

  // KPIs
  const bldUnits = state.properties.filter(p => p.buildingId === currentBld.id);
  const rentedUnits = bldUnits.filter(p => p.status === 'alugado');
  const occupancyPct = bldUnits.length > 0 ? Math.round((rentedUnits.length / bldUnits.length) * 100) : 0;
  const bldRevenue = rentedUnits.reduce((acc, p) => acc + (p.rentValue || 0) + (p.condoValue || 0) + (p.iptuValue || 0), 0);
  const bldMaints = currentBld.maintenances || [];
  const bldMaintTotal = bldMaints.reduce((acc, m) => acc + (parseFloat(m.cost) || 0), 0);

  document.getElementById('bldKpiUnits').textContent = bldUnits.length;
  document.getElementById('bldKpiOccupancy').textContent = `${occupancyPct}% (${rentedUnits.length}/${bldUnits.length})`;
  document.getElementById('bldKpiRevenue').textContent = formatCurrency(bldRevenue);
  document.getElementById('bldKpiMaintenance').textContent = formatCurrency(bldMaintTotal);

  document.getElementById('bldCountUnitsBadge').textContent = bldUnits.length;
  document.getElementById('bldCountMaintBadge').textContent = bldMaints.length;

  // Render Floors and Units
  renderBuildingFloors(currentBld, bldUnits);

  // Render Building Maintenances
  renderBuildingMaintenances(currentBld);
}

function renderBuildingFloors(currentBld, bldUnits) {
  const container = document.getElementById('buildingFloorsContainer');
  if (!container) return;

  // Collect floor names: based on totalFloors AND existing properties
  const floorSet = new Set();
  const totalF = parseInt(currentBld.totalFloors, 10) || 1;
  for (let i = 1; i <= totalF; i++) {
    floorSet.add(`${i}º Andar`);
  }
  bldUnits.forEach(u => {
    if (u.floor) floorSet.add(u.floor);
  });

  // Sort floors logically (1º Andar, 2º Andar...)
  const sortedFloors = Array.from(floorSet).sort((a, b) => {
    const numA = parseInt(a.replace(/\D/g, ''), 10) || 999;
    const numB = parseInt(b.replace(/\D/g, ''), 10) || 999;
    return numA - numB;
  });

  if (sortedFloors.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 40px; background: var(--bg-card); border-radius: var(--radius-lg); border: 1px dashed var(--border-color);">
        <p style="color: var(--text-secondary); margin-bottom: 12px;">Nenhum quarto cadastrado neste prédio ainda.</p>
        <button class="btn btn-primary btn-sm" onclick="openQuickUnitsModal()">Gerar Quartos em Lote</button>
      </div>`;
    return;
  }

  container.innerHTML = sortedFloors.map(floorName => {
    const unitsOnFloor = bldUnits.filter(u => (u.floor || '1º Andar') === floorName);
    const rentedOnFloor = unitsOnFloor.filter(u => u.status === 'alugado');
    const floorRevenue = rentedOnFloor.reduce((acc, u) => acc + (u.rentValue || 0) + (u.condoValue || 0) + (u.iptuValue || 0), 0);
    const floorNumber = floorName.replace(/\D/g, '') || '•';

    let unitsHtml = '';
    if (unitsOnFloor.length === 0) {
      unitsHtml = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 24px; color: var(--text-muted); font-size: 0.85rem; border: 1px dashed var(--border-subtle); border-radius: var(--radius-md);">
          Nenhum quarto cadastrado no ${escapeHtml(floorName)} ainda.
        </div>
      `;
    } else {
      // Sort units by number (Quarto 1, Quarto 2...)
      const sortedUnits = [...unitsOnFloor].sort((a, b) => {
        const nA = parseInt((a.unitNumber || a.title || '').replace(/\D/g, ''), 10) || 0;
        const nB = parseInt((b.unitNumber || b.title || '').replace(/\D/g, ''), 10) || 0;
        return nA - nB;
      });

      unitsHtml = sortedUnits.map(prop => {
        const totalVal = (prop.rentValue || 0) + (prop.condoValue || 0) + (prop.iptuValue || 0);
        const maintCount = (prop.maintenances || []).length;

        let badge = '';
        if (prop.status === 'alugado') {
          badge = '<span class="badge badge-success">Alugado</span>';
        } else if (prop.status === 'disponivel') {
          badge = '<span class="badge badge-info">Disponível</span>';
        } else {
          badge = '<span class="badge badge-warning">Manutenção</span>';
        }

        const displayName = prop.unitNumber ? prop.unitNumber : prop.title;

        return `
          <div class="unit-card status-${prop.status}" id="unit-${prop.id}">
            <div class="unit-card-header">
              <div>
                <div class="unit-card-title">${escapeHtml(displayName)}</div>
                <span class="unit-card-sub">${escapeHtml(prop.title !== displayName ? prop.title : (prop.type || 'Quarto'))}</span>
              </div>
              ${badge}
            </div>

            <div class="unit-card-body">
              <div class="unit-card-price">
                ${formatCurrency(totalVal)} <span>/ mês</span>
              </div>

              ${prop.status === 'alugado' ? `
                <div class="unit-card-tenant">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  <div>
                    <strong>${escapeHtml(prop.tenantName || 'Inquilino')}</strong>
                    ${prop.tenantPhone ? `<span style="display: block; font-size: 0.725rem; color: var(--text-muted);">${formatPhone(prop.tenantPhone)}</span>` : ''}
                  </div>
                </div>
              ` : prop.status === 'manutencao' ? `
                <div class="unit-card-vacant text-amber">
                  🔧 Em manutenção / reforma
                </div>
              ` : `
                <div class="unit-card-vacant">
                  ✨ Vago • Pronto para alugar
                </div>
              `}

              ${maintCount > 0 ? `
                <div style="font-size: 0.725rem; color: var(--text-muted);">
                  Reparos na unidade: <strong>${maintCount}</strong>
                </div>
              ` : ''}
            </div>

            <div class="unit-card-footer">
              <button class="btn btn-primary btn-sm" onclick="openPropertyDetails('${prop.id}')" title="Ficha do morador, documentos e manutenções do quarto">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
                <span>Ficha & Reparos</span>
              </button>
              <div style="display: flex; gap: 4px;">
                <button class="btn btn-secondary btn-sm" onclick="editProperty('${prop.id}')" title="Editar dados do quarto">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                </button>
                <button class="btn btn-secondary btn-sm" onclick="deleteProperty('${prop.id}')" title="Excluir quarto" style="color: #f87171;">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
                </button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }

    return `
      <div class="floor-block" id="floor-${floorName.replace(/\s+/g, '-')}">
        <div class="floor-header">
          <div class="floor-header-left">
            <span class="floor-badge-icon">${floorNumber}</span>
            <div>
              <span class="floor-title">${escapeHtml(floorName)}</span>
              <span class="floor-stats-badge">${unitsOnFloor.length} quartos • ${rentedOnFloor.length} alugados</span>
            </div>
          </div>
          <div class="floor-header-right">
            <span class="floor-revenue">Receita: <strong>${formatCurrency(floorRevenue)}</strong>/mês</span>
            <button class="btn btn-secondary btn-sm" onclick="openPropertyModalForFloor('${currentBld.id}', '${escapeHtml(floorName)}')">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
              <span>+ Adicionar Quarto</span>
            </button>
          </div>
        </div>
        <div class="floor-units-grid">
          ${unitsHtml}
        </div>
      </div>
    `;
  }).join('');
}

function renderBuildingMaintenances(currentBld) {
  const totalCostDiv = document.getElementById('bldMaintTotalCost');
  const listContainer = document.getElementById('buildingMaintListContainer');
  if (!totalCostDiv || !listContainer) return;

  const maints = currentBld.maintenances || [];
  const total = maints.reduce((acc, m) => acc + (parseFloat(m.cost) || 0), 0);
  totalCostDiv.textContent = formatCurrency(total);

  if (maints.length === 0) {
    listContainer.innerHTML = `
      <div style="text-align: center; padding: 32px; background: var(--bg-surface); border: 1px dashed var(--border-color); border-radius: var(--radius-md); color: var(--text-muted);">
        Nenhum reparo ou manutenção estrutural registrado para este prédio até o momento.
      </div>
    `;
    return;
  }

  const sorted = [...maints].sort((a, b) => new Date(b.date) - new Date(a.date));

  listContainer.innerHTML = sorted.map(m => `
    <div class="maint-item-card" id="bmaint-${m.id}">
      <div class="maint-item-left">
        <span class="maint-date-badge">${formatDateDisplay(m.date)}</span>
        <div>
          <div class="maint-title">${escapeHtml(m.description)}</div>
          <div class="maint-meta">
            Responsável: <strong>${escapeHtml(m.responsible || 'Proprietário')}</strong> • 
            Status: <span class="badge ${m.status === 'Concluído' ? 'badge-success' : 'badge-warning'}" style="padding: 1px 6px; font-size: 0.65rem;">${escapeHtml(m.status || 'Concluído')}</span>
            ${m.doc ? ` • <button class="text-link" onclick="openBuildingMaintDocPreview('${m.id}')">Ver Anexo</button>` : ''}
          </div>
        </div>
      </div>
      <div class="maint-item-right">
        <span class="maint-cost-val">${formatCurrency(m.cost)}</span>
        <button class="btn btn-secondary btn-sm" onclick="deleteBuildingMaintenance('${m.id}')" title="Excluir registro de manutenção do prédio" style="color: #f87171; padding: 4px 8px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
        </button>
      </div>
    </div>
  `).join('');
}

function toggleNewBuildingMaintForm() {
  const panel = document.getElementById('newBuildingMaintPanel');
  const isHidden = panel.style.display === 'none';
  panel.style.display = isHidden ? 'block' : 'none';
  if (isHidden) {
    document.getElementById('bldMaintDate').value = state.currentDate.toISOString().slice(0, 10);
    document.getElementById('bldMaintDoc').value = '';
    const bldF = document.getElementById('bldMaintDocFileInput'); if (bldF) bldF.value = '';
    updateDocBadge('bldMaintDoc', 'bldMaintFileBadge', 'bldMaintUploadBtn');
  }
}

function handleNewBuildingMaintenance(e) {
  e.preventDefault();
  const currentBld = state.buildings.find(b => b.id === state.activeBuildingId);
  if (!currentBld) return;

  if (!currentBld.maintenances) currentBld.maintenances = [];

  const date = document.getElementById('bldMaintDate').value;
  const description = document.getElementById('bldMaintDesc').value.trim();
  const cost = parseFloat(document.getElementById('bldMaintCost').value) || 0;
  const responsible = document.getElementById('bldMaintResponsible').value;
  const status = document.getElementById('bldMaintStatus').value;
  const doc = document.getElementById('bldMaintDoc').value.trim();

  const newMaint = {
    id: `bmaint-${Date.now()}`,
    date,
    description,
    cost,
    responsible,
    status,
    doc
  };

  currentBld.maintenances.push(newMaint);
  saveBuildings();

  document.getElementById('newBuildingMaintForm').reset();
  document.getElementById('bldMaintDoc').value = '';
  const bldF = document.getElementById('bldMaintDocFileInput'); if (bldF) bldF.value = '';
  updateDocBadge('bldMaintDoc', 'bldMaintFileBadge', 'bldMaintUploadBtn');
  document.getElementById('newBuildingMaintPanel').style.display = 'none';

  renderBuildings();
  showToast('Manutenção do prédio registrada com sucesso!', 'success');
}

function deleteBuildingMaintenance(maintId) {
  const currentBld = state.buildings.find(b => b.id === state.activeBuildingId);
  if (!currentBld || !currentBld.maintenances) return;

  if (confirm('Deseja remover este registro de manutenção predial?')) {
    currentBld.maintenances = currentBld.maintenances.filter(m => m.id !== maintId);
    saveBuildings();
    renderBuildings();
    showToast('Registro de manutenção do prédio removido.', 'info');
  }
}

function openBuildingModal(bldId = null) {
  const modal = document.getElementById('buildingModal');
  const form = document.getElementById('buildingForm');
  const titleElem = document.getElementById('buildingModalTitle');
  const delBtn = document.getElementById('btnDeleteBuilding');

  form.reset();
  document.getElementById('buildingId').value = '';

  if (bldId) {
    const bld = state.buildings.find(b => b.id === bldId);
    if (!bld) return;
    titleElem.textContent = 'Editar Prédio / Condomínio';
    document.getElementById('buildingId').value = bld.id;
    document.getElementById('bldFormName').value = bld.name || '';
    document.getElementById('bldFormFloors').value = bld.totalFloors || 2;
    document.getElementById('bldFormAddress').value = bld.address || '';
    document.getElementById('bldFormDesc').value = bld.description || '';
    if (delBtn) delBtn.style.display = 'block';
  } else {
    titleElem.textContent = 'Cadastrar Novo Prédio';
    document.getElementById('bldFormFloors').value = 2;
    if (delBtn) delBtn.style.display = 'none';
  }

  modal.style.display = 'flex';
}

function closeBuildingModal() {
  document.getElementById('buildingModal').style.display = 'none';
}

function handleBuildingSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('buildingId').value;
  const name = document.getElementById('bldFormName').value.trim();
  const totalFloors = parseInt(document.getElementById('bldFormFloors').value, 10) || 1;
  const address = document.getElementById('bldFormAddress').value.trim();
  const description = document.getElementById('bldFormDesc').value.trim();

  if (id) {
    const idx = state.buildings.findIndex(b => b.id === id);
    if (idx !== -1) {
      const previousSnapshot = JSON.parse(JSON.stringify(state.buildings[idx]));
      state.buildings[idx].name = name;
      state.buildings[idx].totalFloors = totalFloors;
      state.buildings[idx].address = address;
      state.buildings[idx].description = description;
      logActivity({
        type: 'building_update',
        title: `Prédio Atualizado: ${name}`,
        description: `Informações e andares atualizados (${totalFloors} andares)`,
        entityId: id,
        previousSnapshot,
        canUndo: true
      });
      showToast('Dados do prédio atualizados com sucesso!', 'success');
    }
  } else {
    const newBld = {
      id: `bld-${Date.now()}`,
      name,
      totalFloors,
      address,
      description,
      maintenances: []
    };
    state.buildings.push(newBld);
    state.activeBuildingId = newBld.id;
    logActivity({
      type: 'building_create',
      title: `Novo Prédio Criado: ${name}`,
      description: `Edifício com ${totalFloors} andares cadastrado`,
      entityId: newBld.id,
      canUndo: true
    });
    showToast('Novo prédio cadastrado com sucesso!', 'success');
  }

  saveBuildings();
  closeBuildingModal();
  renderApp();
}

function editCurrentBuilding() {
  if (state.activeBuildingId) {
    openBuildingModal(state.activeBuildingId);
  }
}

function deleteCurrentBuilding() {
  const bld = state.buildings.find(b => b.id === state.activeBuildingId);
  if (!bld) return;

  if (confirm(`Tem certeza que deseja remover o prédio "${bld.name}"? Os quartos vinculados ficarão como imóveis avulsos.`)) {
    const previousSnapshot = JSON.parse(JSON.stringify(bld));
    // Detach properties
    state.properties.forEach(p => {
      if (p.buildingId === bld.id) {
        p.buildingId = null;
      }
    });
    saveProperties();

    state.buildings = state.buildings.filter(b => b.id !== bld.id);
    state.activeBuildingId = state.buildings[0]?.id || null;
    saveBuildings();
    logActivity({
      type: 'building_delete',
      title: `Prédio Excluído: ${bld.name}`,
      description: `Edifício removido do sistema`,
      entityId: bld.id,
      previousSnapshot,
      canUndo: false
    });
    closeBuildingModal();
    renderApp();
    showToast('Prédio removido.', 'info');
  }
}

function openQuickUnitsModal() {
  populateBuildingSelects();
  const modal = document.getElementById('quickUnitsModal');
  const sel = document.getElementById('quBuildingSelect');
  if (sel && state.activeBuildingId) {
    sel.value = state.activeBuildingId;
  }
  updateQuickUnitsPreview();
  modal.style.display = 'flex';
}

function closeQuickUnitsModal() {
  document.getElementById('quickUnitsModal').style.display = 'none';
}

function updateQuickUnitsPreview() {
  const numFloors = parseInt(document.getElementById('quNumFloors').value, 10) || 1;
  const unitsPerFloor = parseInt(document.getElementById('quUnitsPerFloor').value, 10) || 1;
  const total = numFloors * unitsPerFloor;

  const preview = document.getElementById('quickUnitsPreviewText');
  if (preview) {
    let example = '';
    if (numFloors === 1) {
      example = `1º Andar (Quarto 1 a ${unitsPerFloor})`;
    } else {
      example = `1º Andar (Quarto 1 a ${unitsPerFloor}) e 2º Andar (Quarto 1 a ${unitsPerFloor})`;
    }
    preview.textContent = `Serão criados ${total} quartos: ${example}.`;
  }
}

function handleQuickUnitsGenerate(e) {
  e.preventDefault();
  const buildingId = document.getElementById('quBuildingSelect').value;
  const numFloors = parseInt(document.getElementById('quNumFloors').value, 10) || 1;
  const unitsPerFloor = parseInt(document.getElementById('quUnitsPerFloor').value, 10) || 1;
  const unitType = document.getElementById('quUnitType').value || 'Kitnet / Studio';
  const rentValue = parseFloat(document.getElementById('quRentValue').value) || 0;
  const dueDay = parseInt(document.getElementById('quDueDay').value, 10) || 10;

  const bld = state.buildings.find(b => b.id === buildingId);
  if (!bld) {
    showToast('Selecione um prédio válido.', 'danger');
    return;
  }

  let createdCount = 0;
  for (let f = 1; f <= numFloors; f++) {
    const floorName = `${f}º Andar`;
    for (let u = 1; u <= unitsPerFloor; u++) {
      const unitNumber = `Quarto ${u}`;
      const title = `${unitNumber} - ${floorName}`;
      
      const newProp = {
        id: `prop-${Date.now()}-${f}-${u}`,
        buildingId,
        floor: floorName,
        unitNumber,
        title,
        type: unitType,
        address: `${bld.address || ''} - ${floorName}`,
        ucNumber: '',
        rentValue,
        condoValue: 0,
        iptuValue: 0,
        dueDay,
        status: 'disponivel',
        tenantName: '',
        tenantPhone: '',
        tenantRg: '',
        tenantCpf: '',
        moveInDate: '',
        moveOutDate: '',
        contractNumber: '',
        contractDoc: '',
        incomeProof: '',
        incomeProofDoc: '',
        guarantorName: '',
        guarantorCpf: '',
        guarantorPhone: '',
        maintenances: []
      };
      state.properties.push(newProp);
      createdCount++;
    }
  }

  // Update building totalFloors if needed
  if ((bld.totalFloors || 0) < numFloors) {
    bld.totalFloors = numFloors;
    saveBuildings();
  }

  state.activeBuildingId = buildingId;
  saveProperties();
  ensureCurrentMonthPayments();
  closeQuickUnitsModal();
  renderApp();
  showToast(`${createdCount} quartos gerados com sucesso para ${bld.name}!`, 'success');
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

  const parsedContract = parseAttachment(prop.contractDoc);
  document.getElementById('dContractRef').textContent = prop.contractNumber 
    ? `Nº ${prop.contractNumber}${parsedContract ? ` (${parsedContract.name})` : ''}` 
    : (parsedContract ? `Anexo: ${parsedContract.name}` : 'Nenhum contrato vinculado');

  const parsedIncome = parseAttachment(prop.incomeProofDoc);
  document.getElementById('dIncomeProofRef').textContent = prop.incomeProof 
    ? `${prop.incomeProof}${parsedIncome ? ` (${parsedIncome.name})` : ''}` 
    : (parsedIncome ? `Anexo: ${parsedIncome.name}` : 'Nenhum comprovante vinculado');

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
            ${m.doc ? ` • <button class="text-link" onclick="openUnitMaintDocPreview('${m.id}')">Ver Anexo</button>` : ''}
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
    document.getElementById('maintDoc').value = '';
    const maintF = document.getElementById('maintDocFileInput'); if (maintF) maintF.value = '';
    updateDocBadge('maintDoc', 'maintFileBadge', 'maintUploadBtn');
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
  logActivity({
    type: 'maint_create',
    title: `Reparo Registrado: ${prop.title}`,
    description: `${description} - ${formatCurrency(cost)} (${responsible})`,
    entityId: newMaint.id,
    canUndo: true
  });

  // Reset and hide form
  document.getElementById('newMaintForm').reset();
  document.getElementById('maintDoc').value = '';
  const maintF = document.getElementById('maintDocFileInput'); if (maintF) maintF.value = '';
  updateDocBadge('maintDoc', 'maintFileBadge', 'maintUploadBtn');
  document.getElementById('newMaintPanel').style.display = 'none';

  renderMaintenanceList(prop);
  renderProperties();
  showToast('Reparo registrado com sucesso!', 'success');
}

function deleteMaintenance(maintId) {
  const propId = state.activePropertyDetailsId;
  const prop = state.properties.find(p => p.id === propId);
  if (!prop || !prop.maintenances) return;

  const targetMaint = prop.maintenances.find(m => m.id === maintId);
  if (confirm('Deseja remover este registro de manutenção?')) {
    prop.maintenances = prop.maintenances.filter(m => m.id !== maintId);
    saveProperties();
    if (targetMaint) {
      logActivity({
        type: 'maint_delete',
        title: `Reparo Removido: ${prop.title}`,
        description: `${targetMaint.description} - ${formatCurrency(targetMaint.cost)}`,
        entityId: maintId,
        canUndo: false
      });
    }
    renderMaintenanceList(prop);
    renderProperties();
    showToast('Registro de manutenção removido.', 'info');
  }
}

/* ==========================================================
   Modals: Document Viewer & Real File Upload System (PDF / Imagens)
   ========================================================== */

function parseAttachment(docValue) {
  if (!docValue) return null;
  if (typeof docValue === 'object' && docValue.data) {
    return {
      name: docValue.name || 'documento',
      type: docValue.type || 'application/octet-stream',
      size: docValue.size || 0,
      dataUrl: docValue.data,
      isData: true
    };
  }
  if (typeof docValue === 'string') {
    const trimmed = docValue.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith('{') && trimmed.includes('"data"')) {
      try {
        const obj = JSON.parse(trimmed);
        if (obj && obj.data) {
          return {
            name: obj.name || 'documento',
            type: obj.type || 'application/octet-stream',
            size: obj.size || 0,
            dataUrl: obj.data,
            isData: true
          };
        }
      } catch (e) {}
    }
    if (trimmed.startsWith('data:')) {
      const match = trimmed.match(/^data:([^;]+);base64,/);
      const mime = match ? match[1] : 'application/octet-stream';
      const isPdf = mime.includes('pdf');
      const isImg = mime.startsWith('image/');
      return {
        name: isPdf ? 'documento.pdf' : (isImg ? 'imagem.png' : 'arquivo'),
        type: mime,
        size: Math.round(trimmed.length * 0.75),
        dataUrl: trimmed,
        isData: true
      };
    }
    // Legacy file path string (e.g. C:\alugueis\docs\...)
    const name = trimmed.split('\\').pop().split('/').pop() || trimmed;
    return {
      name,
      path: trimmed,
      isLegacyPath: true,
      isData: false
    };
  }
  return null;
}

function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function handleDocFileSelect(fileInput, hiddenInputId, badgeId, uploadBtnId) {
  if (!fileInput.files || !fileInput.files[0]) return;
  const file = fileInput.files[0];

  // Limit to 4MB for localStorage safety
  if (file.size > 4 * 1024 * 1024) {
    showToast('O arquivo excede o limite de 4 MB para armazenamento local.', 'warning');
    fileInput.value = '';
    return;
  }

  // If image is larger than 700KB, optimize with canvas
  if (file.type.startsWith('image/') && file.size > 700 * 1024) {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = (e) => {
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const maxDim = 1600;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
          const payload = JSON.stringify({
            name: file.name.replace(/\.[^/.]+$/, '.jpg'),
            type: 'image/jpeg',
            size: Math.round(compressedDataUrl.length * 0.75),
            data: compressedDataUrl
          });
          const hiddenInput = document.getElementById(hiddenInputId);
          if (hiddenInput) hiddenInput.value = payload;
          updateDocBadge(hiddenInputId, badgeId, uploadBtnId);
          showToast(`Imagem "${file.name}" anexada e otimizada!`, 'success');
        } catch (err) {
          storeRawFile(file, reader.result, hiddenInputId, badgeId, uploadBtnId);
        }
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
    return;
  }

  // Standard reader for PDF and smaller images
  const reader = new FileReader();
  reader.onload = (e) => {
    storeRawFile(file, e.target.result, hiddenInputId, badgeId, uploadBtnId);
  };
  reader.readAsDataURL(file);
}

function storeRawFile(file, dataUrl, hiddenInputId, badgeId, uploadBtnId) {
  const payload = JSON.stringify({
    name: file.name,
    type: file.type || 'application/octet-stream',
    size: file.size,
    data: dataUrl
  });
  const hiddenInput = document.getElementById(hiddenInputId);
  if (hiddenInput) hiddenInput.value = payload;
  updateDocBadge(hiddenInputId, badgeId, uploadBtnId);
  showToast(`Arquivo "${file.name}" anexado com sucesso!`, 'success');
}

function updateDocBadge(hiddenInputId, badgeId, uploadBtnId) {
  const hiddenInput = document.getElementById(hiddenInputId);
  const badge = document.getElementById(badgeId);
  const uploadBtn = document.getElementById(uploadBtnId);
  if (!badge) return;

  const rawVal = hiddenInput ? hiddenInput.value : '';
  const parsed = parseAttachment(rawVal);

  if (!parsed) {
    badge.style.display = 'none';
    if (uploadBtn) uploadBtn.style.display = 'inline-flex';
    return;
  }

  if (uploadBtn) uploadBtn.style.display = 'none';
  badge.style.display = 'flex';

  const nameEl = document.getElementById(`${badgeId}Name`);
  const sizeEl = document.getElementById(`${badgeId}Size`);
  const iconEl = document.getElementById(`${badgeId}Icon`);

  if (nameEl) nameEl.textContent = parsed.name;
  if (sizeEl) {
    if (parsed.isData) {
      sizeEl.textContent = `${formatFileSize(parsed.size)} • ${parsed.type.includes('pdf') ? 'PDF' : 'Imagem'}`;
    } else {
      sizeEl.textContent = 'Caminho local salvo';
    }
  }
  if (iconEl) {
    if (parsed.isData) {
      iconEl.textContent = parsed.type.includes('pdf') ? '📄' : '🖼️';
    } else {
      iconEl.textContent = '📁';
    }
  }
}

function removeDocAttachment(hiddenInputId, badgeId, uploadBtnId, fileInputId) {
  const hiddenInput = document.getElementById(hiddenInputId);
  if (hiddenInput) hiddenInput.value = '';
  if (fileInputId) {
    const fileInput = document.getElementById(fileInputId);
    if (fileInput) fileInput.value = '';
  }
  updateDocBadge(hiddenInputId, badgeId, uploadBtnId);
  showToast('Anexo removido do formulário.', 'info');
}

function previewDocAttachmentDraft(hiddenInputId, title) {
  const hiddenInput = document.getElementById(hiddenInputId);
  const rawVal = hiddenInput ? hiddenInput.value : '';
  openCustomDocPreview(title, rawVal, 'Prévia do anexo selecionado');
}

function openBuildingMaintDocPreview(maintId) {
  const currentBld = state.buildings.find(b => b.id === state.activeBuildingId);
  if (!currentBld || !currentBld.maintenances) return;
  const m = currentBld.maintenances.find(item => item.id === maintId);
  if (!m) return;
  openCustomDocPreview(`Comprovante: ${m.description}`, m.doc, `Manutenção Predial - ${formatDateDisplay(m.date)} (${formatCurrency(m.cost)})`);
}

function openUnitMaintDocPreview(maintId) {
  const prop = state.properties.find(p => p.id === state.activePropertyDetailsId);
  if (!prop || !prop.maintenances) return;
  const m = prop.maintenances.find(item => item.id === maintId);
  if (!m) return;
  openCustomDocPreview(`Comprovante: ${m.description}`, m.doc, `Reparo em ${prop.title} - ${formatDateDisplay(m.date)} (${formatCurrency(m.cost)})`);
}

function openDocPreview(type) {
  const propId = state.activePropertyDetailsId;
  const prop = state.properties.find(p => p.id === propId);
  if (!prop) return;

  const isContract = type === 'contrato';
  const title = isContract ? `Contrato de Locação - ${prop.title}` : `Comprovante de Renda - ${prop.tenantName || prop.title}`;
  const docPath = isContract ? prop.contractDoc : prop.incomeProofDoc;
  const docRef = isContract ? (prop.contractNumber ? `Contrato Nº ${prop.contractNumber}` : '') : (prop.incomeProof || '');

  openCustomDocPreview(title, docPath, docRef, prop.tenantName);
}

let currentPreviewObject = null;

function openCustomDocPreview(title, docPath, docRef = '', tenant = '') {
  document.getElementById('docPreviewTitle').textContent = title || 'Visualizador de Documento';
  document.getElementById('docPreviewSub').textContent = docRef || 'Documento cadastrado';

  const container = document.getElementById('docViewerContent');
  const footerMeta = document.getElementById('docViewerFooterMeta');
  const downloadBtn = document.getElementById('docPreviewDownloadBtn');
  const printBtn = document.getElementById('docPreviewPrintBtn');
  const newTabBtn = document.getElementById('docPreviewNewTabBtn');

  const parsed = parseAttachment(docPath);
  currentPreviewObject = parsed;

  if (parsed && parsed.isData) {
    if (footerMeta) {
      footerMeta.innerHTML = `<span><strong>Arquivo:</strong> ${escapeHtml(parsed.name)} &bull; <strong>Tamanho:</strong> ${formatFileSize(parsed.size)} &bull; <strong>Tipo:</strong> ${escapeHtml(parsed.type)}</span>`;
    }

    if (downloadBtn) {
      downloadBtn.style.display = 'inline-flex';
      downloadBtn.onclick = () => {
        downloadDataUrl(parsed.dataUrl, parsed.name);
      };
    }

    if (printBtn) {
      printBtn.style.display = 'inline-flex';
      printBtn.onclick = () => {
        printAttachment(parsed);
      };
    }

    if (newTabBtn) {
      newTabBtn.style.display = 'inline-flex';
      newTabBtn.onclick = () => {
        openInNewTab(parsed);
      };
    }

    if (parsed.type.includes('pdf')) {
      container.innerHTML = `
        <iframe src="${parsed.dataUrl}" class="doc-viewer-frame" id="activeDocViewerFrame" title="${escapeHtml(title)}"></iframe>
      `;
    } else if (parsed.type.startsWith('image/')) {
      container.innerHTML = `
        <div class="doc-viewer-image-container">
          <img src="${parsed.dataUrl}" class="doc-viewer-image" alt="${escapeHtml(parsed.name)}" />
        </div>
      `;
    } else {
      container.innerHTML = `
        <div class="doc-viewer-card">
          <div class="doc-viewer-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          </div>
          <div>
            <h4 style="font-size: 1.05rem; font-weight: 700; color: var(--text-primary); margin-bottom: 4px;">${escapeHtml(parsed.name)}</h4>
            <p style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 6px;">
              Formato: ${escapeHtml(parsed.type)} (${formatFileSize(parsed.size)})
            </p>
          </div>
          <button class="btn btn-primary btn-sm" onclick="downloadDataUrl('${parsed.dataUrl}', '${escapeHtml(parsed.name)}')">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            <span>Baixar Arquivo</span>
          </button>
        </div>
      `;
    }
  } else if (parsed && parsed.isLegacyPath) {
    if (footerMeta) footerMeta.textContent = 'Caminho local salvo no cadastro';
    if (downloadBtn) downloadBtn.style.display = 'none';
    if (printBtn) printBtn.style.display = 'none';
    if (newTabBtn) newTabBtn.style.display = 'none';

    container.innerHTML = `
      <div class="doc-viewer-card">
        <div class="doc-viewer-icon" style="background: rgba(245, 158, 11, 0.15); color: #fbbf24;">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
        </div>
        <div class="legacy-doc-warning">
          <h4 style="font-size: 1rem; font-weight: 700; color: #fbbf24; margin-bottom: 6px; display: flex; align-items: center; gap: 8px;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            Arquivo com Caminho Local (${escapeHtml(parsed.name)})
          </h4>
          <p style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5; margin-bottom: 12px;">
            Por segurança nativa do navegador, páginas web não podem abrir diretamente links do tipo <code>file:///</code> do seu disco rígido.
          </p>
          <div style="background: var(--bg-card); padding: 8px 12px; border-radius: var(--radius-sm); border: 1px solid var(--border-color); font-family: monospace; font-size: 0.82rem; color: var(--text-primary); word-break: break-all; margin-bottom: 14px;">
            ${escapeHtml(parsed.path)}
          </div>
          <div style="display: flex; gap: 10px; flex-wrap: wrap;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="navigator.clipboard.writeText('${escapeHtml(parsed.path).replace(/'/g, "\\'")}'); showToast('Caminho copiado para a área de transferência!', 'success');">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
              <span>Copiar Caminho</span>
            </button>
            <button type="button" class="btn btn-primary btn-sm" onclick="replaceLegacyWithUpload()">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              <span>Substituir por Upload Real (PDF/Foto)</span>
            </button>
          </div>
        </div>
      </div>
    `;
  } else {
    if (footerMeta) footerMeta.textContent = '';
    if (downloadBtn) downloadBtn.style.display = 'none';
    if (printBtn) printBtn.style.display = 'none';
    if (newTabBtn) newTabBtn.style.display = 'none';

    container.innerHTML = `
      <div class="doc-viewer-card">
        <div class="doc-viewer-icon" style="background: rgba(245, 158, 11, 0.15); color: #fbbf24;">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </div>
        <div>
          <h4 style="font-size: 1.05rem; font-weight: 700; color: var(--text-primary); margin-bottom: 4px;">Nenhum documento anexado</h4>
          <p style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 6px;">
            ${escapeHtml(docRef || 'Sem arquivo vinculado no cadastro.')}
          </p>
          <p style="font-size: 0.8rem; color: var(--text-muted); margin-top: 6px;">
            Para anexar um contrato, comprovante ou nota fiscal em PDF ou imagem, edite o cadastro e clique em "Anexar Arquivo".
          </p>
        </div>
      </div>
    `;
  }

  document.getElementById('docPreviewModal').style.display = 'flex';
}

function closeDocPreview() {
  const container = document.getElementById('docViewerContent');
  if (container) container.innerHTML = '';
  document.getElementById('docPreviewModal').style.display = 'none';
  currentPreviewObject = null;
}

function replaceLegacyWithUpload() {
  closeDocPreview();
  if (document.getElementById('propertyModal').style.display !== 'flex') {
    editPropertyFromDetails();
  }
  setTimeout(() => {
    const fileInp = document.getElementById('propContractDocFileInput');
    if (fileInp) fileInp.click();
  }, 180);
}

function downloadDataUrl(dataUrl, filename) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename || 'documento';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  showToast(`Download de "${filename}" iniciado!`, 'success');
}

function printAttachment(parsed) {
  if (!parsed || !parsed.dataUrl) return;
  if (parsed.type.includes('pdf')) {
    const iframe = document.getElementById('activeDocViewerFrame');
    if (iframe && iframe.contentWindow) {
      try {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
        return;
      } catch (e) {}
    }
  }
  const win = window.open('', '_blank');
  if (!win) {
    showToast('Permita popups para imprimir o documento.', 'warning');
    return;
  }
  if (parsed.type.startsWith('image/')) {
    win.document.write(`
      <html>
        <head><title>${escapeHtml(parsed.name)}</title><style>body{margin:0;display:flex;justify-content:center;align-items:center;height:100vh;}img{max-width:100%;max-height:100%;}</style></head>
        <body><img src="${parsed.dataUrl}" onload="window.print();window.close();"/></body>
      </html>
    `);
  } else {
    win.document.write(`
      <html>
        <head><title>${escapeHtml(parsed.name)}</title></head>
        <body style="margin:0;"><iframe src="${parsed.dataUrl}" style="width:100%;height:100vh;border:none;"></iframe></body>
      </html>
    `);
    setTimeout(() => { win.print(); }, 800);
  }
  win.document.close();
}

function openInNewTab(parsed) {
  if (!parsed || !parsed.dataUrl) return;
  try {
    const arr = parsed.dataUrl.split(',');
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    const blob = new Blob([u8arr], { type: mime });
    const blobUrl = URL.createObjectURL(blob);
    window.open(blobUrl, '_blank');
  } catch (e) {
    window.open(parsed.dataUrl, '_blank');
  }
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
