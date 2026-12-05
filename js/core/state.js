/**
 * RentFlow - Estado Global, Armazenamento Local (localStorage) e Regras de Negócio
 */
(function (RF) {
  'use strict';

  const STORAGE_KEY_PROPERTIES = 'rentflow_properties_v2';
  const STORAGE_KEY_PAYMENTS = 'rentflow_payments_v2';
  const STORAGE_KEY_BUILDINGS = 'rentflow_buildings_v2';
  const STORAGE_KEY_SETTINGS = 'rentflow_settings_v1';

  const state = {
    currentDate: RF.utils.getTodayLocal(),
    properties: [],
    buildings: [],
    payments: {},
    settings: {},
    activeTab: 'dashboard',
    activeBuildingId: null,
    activeBuildingSubTab: 'floors',
    propertiesViewMode: 'flat',
    propertyFilter: 'all',
    propertySearch: '',
    paymentFilter: 'all',
    paymentBuildingFilter: 'all',
    paymentSearch: '',
    activePropertyDetailsId: null
  };

  function safeSave(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (err) {
      console.error('Erro ao salvar no localStorage:', err);
      if (RF.utils && RF.utils.showToast) {
        RF.utils.showToast('Espaço de armazenamento do navegador esgotado. Exporte um backup JSON!', 'danger');
      }
      return false;
    }
  }

  function saveBuildings() {
    if (RF.drive && RF.drive.isConnected()) {
      RF.drive.scheduleSave();
      return;
    }
    safeSave(STORAGE_KEY_BUILDINGS, state.buildings);
  }

  function saveProperties() {
    if (RF.drive && RF.drive.isConnected()) {
      RF.drive.scheduleSave();
      return;
    }
    safeSave(STORAGE_KEY_PROPERTIES, state.properties);
  }

  function savePayments() {
    if (RF.drive && RF.drive.isConnected()) {
      RF.drive.scheduleSave();
      return;
    }
    safeSave(STORAGE_KEY_PAYMENTS, state.payments);
  }

  function saveSettings() {
    if (RF.drive && RF.drive.isConnected()) {
      RF.drive.scheduleSave();
      return;
    }
    safeSave(STORAGE_KEY_SETTINGS, state.settings);
  }

  /**
   * Centraliza o cálculo mensal padrão de um imóvel (Aluguel + Condomínio + IPTU)
   */
  function getPropertyCharges(prop) {
    if (!prop) {
      return { rent: 0, condo: 0, iptu: 0, condoIptu: 0, total: 0 };
    }
    const rent = Number(prop.rentValue) || 0;
    const condo = Number(prop.condoValue) || 0;
    const iptu = Number(prop.iptuValue) || 0;
    const condoIptu = condo + iptu;
    return {
      rent,
      condo,
      iptu,
      condoIptu,
      total: rent + condoIptu
    };
  }

  /**
   * Calcula valores efetivos de uma cobrança (usa snapshot salvo no mês quando existir)
   */
  function getPaymentCharges(pay, prop) {
    const base = getPropertyCharges(prop);
    if (!pay) {
      return Object.assign({}, base, { extraAmount: 0, extraNote: '', hasSnapshot: false });
    }

    const hasSnapshot = typeof pay.rent === 'number' || typeof pay.total === 'number';
    const rent = typeof pay.rent === 'number' ? pay.rent : base.rent;
    const condo = typeof pay.condo === 'number' ? pay.condo : base.condo;
    const iptu = typeof pay.iptu === 'number' ? pay.iptu : base.iptu;
    const extraAmount = Number(pay.extraAmount) || 0;
    const extraNote = pay.extraNote || '';
    const condoIptu = condo + iptu;
    const computedTotal = Math.max(0, rent + condoIptu + extraAmount);
    const total = typeof pay.total === 'number' && hasSnapshot ? pay.total : computedTotal;

    return {
      rent,
      condo,
      iptu,
      condoIptu,
      extraAmount,
      extraNote,
      total,
      hasSnapshot
    };
  }

  function computeUnpaidStatus(dueIso, paidAmount, total) {
    const paid = Number(paidAmount) || 0;
    if (paid > 0 && paid < total) {
      return 'parcial';
    }
    return RF.utils.isIsoDatePastDue(dueIso) ? 'atrasado' : 'pendente';
  }

  function getMaintenancesTotal(maintenances) {
    if (!Array.isArray(maintenances)) return 0;
    return maintenances.reduce((acc, m) => acc + (parseFloat(m.cost) || 0), 0);
  }

  function getPropertyById(propId) {
    return state.properties.find(p => p.id === propId) || null;
  }

  function getBuildingById(bldId) {
    return state.buildings.find(b => b.id === bldId) || null;
  }

  function getPeriodPayments(dateObj) {
    const targetDate = dateObj || state.currentDate;
    const periodKey = RF.utils.getPeriodKey(targetDate);
    if (!state.payments[periodKey]) {
      state.payments[periodKey] = [];
    }
    return state.payments[periodKey];
  }

  function getCurrentPeriodPayments() {
    return getPeriodPayments(state.currentDate);
  }

  function ensureCurrentMonthPayments(dateObj) {
    const targetDate = dateObj || state.currentDate;
    const year = targetDate.getFullYear();
    const monthIndex = targetDate.getMonth();
    const periodKey = RF.utils.getPeriodKey(targetDate);
    const existingPayments = getPeriodPayments(targetDate);
    const rentedProps = state.properties.filter(p => p.status === 'alugado');

    let changed = false;

    rentedProps.forEach(prop => {
      const dueIso = RF.utils.clampDueDate(year, monthIndex, prop.dueDay || 10);
      const baseCharges = getPropertyCharges(prop);
      let payment = existingPayments.find(p => p.propertyId === prop.id);

      if (!payment) {
        payment = {
          id: `pay-${prop.id}-${periodKey}`,
          propertyId: prop.id,
          dueDate: dueIso,
          rent: baseCharges.rent,
          condo: baseCharges.condo,
          iptu: baseCharges.iptu,
          extraAmount: 0,
          extraNote: '',
          total: baseCharges.total,
          status: computeUnpaidStatus(dueIso, 0, baseCharges.total),
          paidAt: null,
          paidAmount: 0
        };
        existingPayments.push(payment);
        changed = true;
      } else if (payment.status !== 'pago') {
        const extra = Number(payment.extraAmount) || 0;
        const newTotal = Math.max(0, baseCharges.total + extra);
        const newStatus = computeUnpaidStatus(dueIso, payment.paidAmount, newTotal);

        if (
          payment.dueDate !== dueIso ||
          payment.rent !== baseCharges.rent ||
          payment.condo !== baseCharges.condo ||
          payment.iptu !== baseCharges.iptu ||
          payment.total !== newTotal ||
          payment.status !== newStatus
        ) {
          payment.dueDate = dueIso;
          payment.rent = baseCharges.rent;
          payment.condo = baseCharges.condo;
          payment.iptu = baseCharges.iptu;
          payment.extraAmount = extra;
          payment.extraNote = payment.extraNote || '';
          payment.total = newTotal;
          payment.status = newStatus;
          changed = true;
        }
      } else if (typeof payment.rent !== 'number' || typeof payment.total !== 'number') {
        // Migração única de registros pagos antigos sem snapshot
        payment.rent = baseCharges.rent;
        payment.condo = baseCharges.condo;
        payment.iptu = baseCharges.iptu;
        payment.extraAmount = Number(payment.extraAmount) || 0;
        payment.extraNote = payment.extraNote || '';
        payment.total = payment.paidAmount > 0 ? payment.paidAmount : baseCharges.total;
        changed = true;
      }
    });

    if (changed) {
      savePayments();
    }
  }

  /**
   * Soma custos de manutenção do mês (YYYY-MM) sob responsabilidade do locador
   * Proprietário = 100%, Compartilhado = 50%, Inquilino/Rateio/Fundo = 0%
   */
  function getMonthlyMaintenanceCostForLandlord(periodKey) {
    let total = 0;

    const addMaintCost = (m) => {
      if (!m || !m.date || !String(m.date).startsWith(periodKey)) return;
      const cost = parseFloat(m.cost) || 0;
      if (cost <= 0) return;
      const resp = String(m.responsible || 'Proprietário');
      if (resp === 'Proprietário') {
        total += cost;
      } else if (resp === 'Compartilhado') {
        total += cost * 0.5;
      }
    };

    state.properties.forEach(p => {
      (p.maintenances || []).forEach(addMaintCost);
    });

    state.buildings.forEach(b => {
      (b.maintenances || []).forEach(addMaintCost);
    });

    return total;
  }

  /**
   * Resumo financeiro consolidado para uma competência
   */
  function getPeriodFinancialSummary(dateObj) {
    const targetDate = dateObj || state.currentDate;
    const periodKey = RF.utils.getPeriodKey(targetDate);
    const periodPayments = state.payments[periodKey] || [];

    let totalExpected = 0;
    let totalReceived = 0;
    let totalPendingOnTime = 0;
    let totalOverdue = 0;
    let overdueCount = 0;
    let pendingCount = 0;
    let partialCount = 0;
    let paidCount = 0;
    let totalVacantPotential = 0;
    let rentedCount = 0;

    state.properties.forEach(prop => {
      if (prop.status === 'alugado') {
        rentedCount++;
        const pay = periodPayments.find(p => p.propertyId === prop.id);
        const charges = getPaymentCharges(pay, prop);
        const dueIso = pay ? pay.dueDate : RF.utils.clampDueDate(targetDate.getFullYear(), targetDate.getMonth(), prop.dueDay);

        totalExpected += charges.total;

        if (pay && pay.status === 'pago') {
          const received = pay.paidAmount > 0 ? pay.paidAmount : charges.total;
          totalReceived += received;
          paidCount++;
        } else if (pay && pay.status === 'parcial') {
          const paid = Math.max(0, Number(pay.paidAmount) || 0);
          const remaining = Math.max(0, charges.total - paid);
          totalReceived += paid;
          partialCount++;
          if (RF.utils.isIsoDatePastDue(dueIso)) {
            totalOverdue += remaining;
            overdueCount++;
          } else {
            totalPendingOnTime += remaining;
            pendingCount++;
          }
        } else if ((pay && pay.status === 'atrasado') || (!pay && RF.utils.isIsoDatePastDue(dueIso))) {
          totalOverdue += charges.total;
          overdueCount++;
        } else {
          totalPendingOnTime += charges.total;
          pendingCount++;
        }
      } else {
        const base = getPropertyCharges(prop);
        totalVacantPotential += base.total;
      }
    });

    const totalPending = totalPendingOnTime + totalOverdue;
    const maintenanceLandlordCost = getMonthlyMaintenanceCostForLandlord(periodKey);
    const netProfit = totalReceived - maintenanceLandlordCost;

    return {
      periodKey,
      totalExpected,
      totalReceived,
      totalPendingOnTime,
      totalOverdue,
      totalPending,
      overdueCount,
      pendingCount,
      partialCount,
      paidCount,
      totalVacantPotential,
      maintenanceLandlordCost,
      netProfit,
      rentedCount,
      totalProperties: state.properties.length
    };
  }

  /**
   * Detecta contratos vencidos, vencendo em até 60 dias ou próximos do aniversário anual (reajuste)
   */
  function getContractAlerts() {
    const today = RF.utils.getTodayLocal();
    const msPerDay = 86400000;
    const alerts = [];

    state.properties.forEach(prop => {
      if (prop.status !== 'alugado') return;

      const moveOut = RF.utils.parseIsoDateLocal(prop.moveOutDate);
      if (moveOut) {
        const diffDays = Math.round((moveOut.getTime() - today.getTime()) / msPerDay);
        if (diffDays < 0) {
          alerts.push({
            propertyId: prop.id,
            title: prop.title,
            tenantName: prop.tenantName,
            type: 'expired',
            severity: 'danger',
            days: diffDays,
            dateIso: prop.moveOutDate,
            message: `Contrato vencido há ${Math.abs(diffDays)} dia(s) (término em ${RF.utils.formatDateDisplay(prop.moveOutDate)})`
          });
        } else if (diffDays <= 60) {
          alerts.push({
            propertyId: prop.id,
            title: prop.title,
            tenantName: prop.tenantName,
            type: 'expiring',
            severity: diffDays <= 15 ? 'danger' : 'warning',
            days: diffDays,
            dateIso: prop.moveOutDate,
            message: diffDays === 0
              ? 'Contrato vence hoje!'
              : `Contrato vence em ${diffDays} dia(s) (${RF.utils.formatDateDisplay(prop.moveOutDate)})`
          });
        }
      }

      const moveIn = RF.utils.parseIsoDateLocal(prop.moveInDate);
      if (moveIn) {
        const yearsElapsed = today.getFullYear() - moveIn.getFullYear();
        let nextAnniv = new Date(today.getFullYear(), moveIn.getMonth(), moveIn.getDate());
        if (nextAnniv.getTime() < today.getTime()) {
          nextAnniv = new Date(today.getFullYear() + 1, moveIn.getMonth(), moveIn.getDate());
        }
        const monthsSinceStart = (nextAnniv.getFullYear() - moveIn.getFullYear()) * 12 + (nextAnniv.getMonth() - moveIn.getMonth());
        const daysToAnniv = Math.round((nextAnniv.getTime() - today.getTime()) / msPerDay);

        if (monthsSinceStart >= 12 && daysToAnniv >= 0 && daysToAnniv <= 30 && yearsElapsed >= 0) {
          const alreadyExpiringSoon = moveOut && Math.abs(moveOut.getTime() - nextAnniv.getTime()) <= 15 * msPerDay;
          if (!alreadyExpiringSoon) {
            alerts.push({
              propertyId: prop.id,
              title: prop.title,
              tenantName: prop.tenantName,
              type: 'readjustment',
              severity: 'info',
              days: daysToAnniv,
              dateIso: RF.utils.toIsoDateLocal(nextAnniv),
              message: daysToAnniv === 0
                ? 'Aniversário de contrato hoje — verificar reajuste anual'
                : `Reajuste anual em ${daysToAnniv} dia(s) (${RF.utils.formatDateDisplay(RF.utils.toIsoDateLocal(nextAnniv))})`
            });
          }
        }
      }
    });

    const priorityOrder = { expired: 0, expiring: 1, readjustment: 2 };
    return alerts.sort((a, b) => {
      if (priorityOrder[a.type] !== priorityOrder[b.type]) {
        return priorityOrder[a.type] - priorityOrder[b.type];
      }
      return a.days - b.days;
    });
  }

  function removePropertyPayments(propId) {
    let changed = false;
    Object.keys(state.payments).forEach(periodKey => {
      const list = state.payments[periodKey];
      if (!Array.isArray(list)) return;
      const filtered = list.filter(p => p.propertyId !== propId);
      if (filtered.length !== list.length) {
        state.payments[periodKey] = filtered;
        changed = true;
      }
    });
    if (changed) savePayments();
  }

  function removeUnpaidCurrentPayment(propId) {
    const periodKey = RF.utils.getPeriodKey(state.currentDate);
    const list = state.payments[periodKey];
    if (!Array.isArray(list)) return;
    const filtered = list.filter(p => !(p.propertyId === propId && p.status !== 'pago'));
    if (filtered.length !== list.length) {
      state.payments[periodKey] = filtered;
      savePayments();
    }
  }

  function exportBackupData() {
    return {
      app: 'RentFlow',
      version: 2,
      exportedAt: new Date().toISOString(),
      settings: state.settings,
      buildings: state.buildings,
      properties: state.properties,
      payments: state.payments
    };
  }

  function importBackupData(data) {
    if (!data || typeof data !== 'object') {
      throw new Error('Arquivo JSON inválido.');
    }
    if (!Array.isArray(data.properties) || !Array.isArray(data.buildings)) {
      throw new Error('O arquivo não contém a estrutura esperada de prédios e imóveis do RentFlow.');
    }
    if (data.payments && typeof data.payments !== 'object') {
      throw new Error('Estrutura de pagamentos inválida no arquivo de backup.');
    }

    state.buildings = data.buildings;
    state.properties = data.properties.map(p => Object.assign({ maintenances: [], tenantHistory: [] }, p));
    state.payments = data.payments || {};
    state.settings = Object.assign({}, RF.seed.getDefaultSettings(), data.settings || {});
    state.activeBuildingId = state.buildings.length > 0 ? state.buildings[0].id : null;

    saveBuildings();
    saveProperties();
    savePayments();
    saveSettings();
    ensureCurrentMonthPayments();
  }

  function loadState() {
    try {
      const savedSettings = localStorage.getItem(STORAGE_KEY_SETTINGS);
      if (savedSettings) {
        state.settings = Object.assign({}, RF.seed.getDefaultSettings(), JSON.parse(savedSettings));
      } else {
        state.settings = RF.seed.getDefaultSettings();
        saveSettings();
      }

      const savedBuildings = localStorage.getItem(STORAGE_KEY_BUILDINGS);
      if (savedBuildings) {
        state.buildings = JSON.parse(savedBuildings);
      } else {
        state.buildings = RF.seed.getDefaultBuildings();
        saveBuildings();
      }
      state.activeBuildingId = state.buildings.length > 0 ? state.buildings[0].id : null;

      const savedProps = localStorage.getItem(STORAGE_KEY_PROPERTIES);
      if (savedProps) {
        state.properties = JSON.parse(savedProps).map(p => Object.assign({ maintenances: [], tenantHistory: [] }, p));
      } else {
        state.properties = RF.seed.getDefaultProperties();
        saveProperties();
      }

      const savedPayments = localStorage.getItem(STORAGE_KEY_PAYMENTS);
      if (savedPayments) {
        state.payments = JSON.parse(savedPayments);
      } else {
        state.payments = RF.seed.getDefaultPayments(state.properties);
        savePayments();
      }
    } catch (err) {
      console.warn('Erro ao carregar dados do localStorage, usando defaults:', err);
      state.settings = RF.seed.getDefaultSettings();
      state.buildings = RF.seed.getDefaultBuildings();
      state.activeBuildingId = state.buildings.length > 0 ? state.buildings[0].id : null;
      state.properties = RF.seed.getDefaultProperties();
      state.payments = RF.seed.getDefaultPayments(state.properties);
      saveSettings();
      saveBuildings();
      saveProperties();
      savePayments();
    }

    ensureCurrentMonthPayments();
  }

  function clearAllStorage() {
    localStorage.removeItem(STORAGE_KEY_BUILDINGS);
    localStorage.removeItem(STORAGE_KEY_PROPERTIES);
    localStorage.removeItem(STORAGE_KEY_PAYMENTS);
    localStorage.removeItem(STORAGE_KEY_SETTINGS);
    if (RF.files && RF.files.clearAllFiles) {
      RF.files.clearAllFiles();
    }
  }

  function applyDriveData(payload) {
    const data = payload || {};
    state.settings = Object.assign({}, RF.seed.getDefaultSettings(), data.settings || {});
    state.buildings = Array.isArray(data.buildings)
      ? data.buildings.map(b => Object.assign({ maintenances: [] }, b))
      : [];
    state.properties = Array.isArray(data.properties)
      ? data.properties.map(p => Object.assign({ maintenances: [], tenantHistory: [] }, p))
      : [];
    state.payments = (data.payments && typeof data.payments === 'object') ? data.payments : {};
    state.activeBuildingId = state.buildings.length > 0 ? state.buildings[0].id : null;
    state.activePropertyDetailsId = null;
    ensureCurrentMonthPayments();
  }

  function resetMemoryState() {
    state.settings = RF.seed.getDefaultSettings();
    state.buildings = [];
    state.properties = [];
    state.payments = {};
    state.activeBuildingId = null;
    state.activePropertyDetailsId = null;
  }

  function hasLocalSavedData() {
    return Boolean(
      localStorage.getItem(STORAGE_KEY_BUILDINGS) ||
      localStorage.getItem(STORAGE_KEY_PROPERTIES) ||
      localStorage.getItem(STORAGE_KEY_PAYMENTS) ||
      localStorage.getItem(STORAGE_KEY_SETTINGS)
    );
  }

  function readLocalBackupPayload() {
    if (!hasLocalSavedData()) return null;
    try {
      const rawSettings = localStorage.getItem(STORAGE_KEY_SETTINGS);
      const rawBuildings = localStorage.getItem(STORAGE_KEY_BUILDINGS);
      const rawProperties = localStorage.getItem(STORAGE_KEY_PROPERTIES);
      const rawPayments = localStorage.getItem(STORAGE_KEY_PAYMENTS);

      return {
        settings: rawSettings ? Object.assign({}, RF.seed.getDefaultSettings(), JSON.parse(rawSettings)) : RF.seed.getDefaultSettings(),
        buildings: rawBuildings ? JSON.parse(rawBuildings) : [],
        properties: rawProperties ? JSON.parse(rawProperties).map(p => Object.assign({ maintenances: [], tenantHistory: [] }, p)) : [],
        payments: rawPayments ? JSON.parse(rawPayments) : {}
      };
    } catch (err) {
      console.error('Erro ao ler backup local:', err);
      return null;
    }
  }

  RF.state = state;
  RF.store = {
    loadState,
    saveBuildings,
    saveProperties,
    savePayments,
    saveSettings,
    clearAllStorage,
    applyDriveData,
    resetMemoryState,
    hasLocalSavedData,
    readLocalBackupPayload,
    ensureCurrentMonthPayments,
    getPeriodPayments,
    getCurrentPeriodPayments,
    getPropertyCharges,
    getPaymentCharges,
    computeUnpaidStatus,
    getMaintenancesTotal,
    getMonthlyMaintenanceCostForLandlord,
    getPeriodFinancialSummary,
    getContractAlerts,
    getPropertyById,
    getBuildingById,
    removePropertyPayments,
    removeUnpaidCurrentPayment,
    exportBackupData,
    importBackupData
  };
})(window.RentFlow = window.RentFlow || {});
