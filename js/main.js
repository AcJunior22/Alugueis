/**
 * RentFlow - Inicialização Principal, Navegação entre Abas, Modais Globais e Delegação de Cliques
 */
(function (RF) {
  'use strict';

  function updateGlobalChrome() {
    const { getPeriodLabel, MONTH_NAMES } = RF.utils;

    document.getElementById('currentMonthLabel').textContent = getPeriodLabel(RF.state.currentDate);
    document.getElementById('chartPeriodBadge').textContent = MONTH_NAMES[RF.state.currentDate.getMonth()];
    document.getElementById('badge-total-properties').textContent = RF.state.properties.length;

    const bldBadge = document.getElementById('badge-total-buildings');
    if (bldBadge) bldBadge.textContent = RF.state.buildings.length;

    // Atualiza badge de pendências/atrasos na sidebar independente da aba ativa
    const summary = RF.store.getPeriodFinancialSummary(RF.state.currentDate);
    const pendingBadge = document.getElementById('badge-pending-payments');
    if (pendingBadge) {
      const openCount = summary.pendingCount + summary.partialCount;
      if (summary.overdueCount > 0) {
        pendingBadge.style.display = 'inline-block';
        pendingBadge.textContent = `${summary.overdueCount} atrasado`;
        pendingBadge.className = 'nav-badge alert';
      } else if (openCount > 0) {
        pendingBadge.style.display = 'inline-block';
        pendingBadge.textContent = `${openCount} pendente`;
        pendingBadge.className = 'nav-badge';
      } else {
        pendingBadge.style.display = 'none';
      }
    }

    if (RF.modals.settings && RF.modals.settings.applySettingsToUI) {
      RF.modals.settings.applySettingsToUI();
    }
  }

  function renderActiveTab() {
    const tab = RF.state.activeTab || 'dashboard';
    if (tab === 'dashboard') RF.views.dashboard.render();
    if (tab === 'properties') RF.views.properties.render();
    if (tab === 'buildings') RF.views.buildings.render();
    if (tab === 'payments') RF.views.payments.render();
  }

  function render() {
    updateGlobalChrome();
    RF.views.buildings.populateSelects();
    renderActiveTab();
  }

  function setMobileSidebarOpen(isOpen) {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebarBackdrop');
    if (sidebar) sidebar.classList.toggle('mobile-open', isOpen);
    if (backdrop) backdrop.classList.toggle('visible', isOpen);
  }

  function switchTab(tabName) {
    RF.state.activeTab = tabName;

    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
    });
    document.querySelectorAll('.tab-pane').forEach(pane => {
      pane.classList.toggle('active', pane.id === `pane-${tabName}`);
    });

    setMobileSidebarOpen(false);
    renderActiveTab();
  }

  function changeMonth(delta) {
    RF.state.currentDate = new Date(
      RF.state.currentDate.getFullYear(),
      RF.state.currentDate.getMonth() + delta,
      1
    );
    RF.store.ensureCurrentMonthPayments();
    render();
    RF.utils.showToast(`Exibindo competência: ${RF.utils.getPeriodLabel(RF.state.currentDate)}`, 'info');
  }

  function resetToDemoData() {
    if (RF.drive && RF.drive.isConnected()) {
      if (!confirm('Deseja restaurar os dados de demonstração? Isso substituirá os dados salvos no seu Google Drive pelos exemplos iniciais.')) {
        return;
      }
      const demoBuildings = RF.seed.getDefaultBuildings();
      const demoProperties = RF.seed.getDefaultProperties();
      const demoPayments = RF.seed.getDefaultPayments(demoProperties);
      const demoSettings = RF.seed.getDefaultSettings();

      RF.store.applyDriveData({
        settings: demoSettings,
        buildings: demoBuildings,
        properties: demoProperties,
        payments: demoPayments
      });
      RF.drive.pushToDrive(true).catch(() => {});
      if (RF.modals.settings) RF.modals.settings.close();
      render();
      RF.utils.showToast('Dados de demonstração restaurados no Google Drive!', 'success');
      return;
    }

    if (confirm('Deseja restaurar os prédios, andares, imóveis e manutenções de exemplo? Seus dados serão redefinidos.')) {
      RF.store.clearAllStorage();
      RF.store.loadState();
      if (RF.modals.settings) RF.modals.settings.close();
      render();
      RF.utils.showToast('Dados de demonstração restaurados!', 'success');
    }
  }

  function closeModalById(modalId) {
    switch (modalId) {
      case 'driveModal':
        if (RF.modals.drive) RF.modals.drive.close();
        break;
      case 'docPreviewModal':
        RF.modals.propertyDetails.closeDocPreview();
        break;
      case 'paymentEditModal':
        RF.modals.paymentEdit.close();
        break;
      case 'receiptModal':
        RF.modals.receipt.close();
        break;
      case 'settingsModal':
        RF.modals.settings.close();
        break;
      case 'quickUnitsModal':
        RF.modals.buildings.closeQuickUnitsModal();
        break;
      case 'buildingModal':
        RF.modals.buildings.closeBuildingModal();
        break;
      case 'propertyModal':
        RF.modals.propertyForm.close();
        break;
      case 'propertyDetailsModal':
        RF.modals.propertyDetails.close();
        break;
      default:
        break;
    }
  }

  function closeTopmostModal() {
    const priorityOrder = [
      'driveModal',
      'docPreviewModal',
      'paymentEditModal',
      'receiptModal',
      'settingsModal',
      'quickUnitsModal',
      'buildingModal',
      'propertyModal',
      'propertyDetailsModal'
    ];

    for (let i = 0; i < priorityOrder.length; i++) {
      const el = document.getElementById(priorityOrder[i]);
      if (el && el.style.display !== 'none' && el.style.display !== '') {
        closeModalById(priorityOrder[i]);
        return true;
      }
    }
    return false;
  }

  /**
   * Delegação centralizada de cliques para botões gerados dinamicamente nas listas e cards
   */
  function bindDelegatedActions() {
    document.addEventListener('click', (e) => {
      const actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;

      const action = actionEl.dataset.action;
      const id = actionEl.dataset.id;

      switch (action) {
        case 'open-add-property':
          RF.modals.propertyForm.open();
          break;
        case 'edit-property':
          RF.modals.propertyForm.open(id);
          break;
        case 'delete-property':
          RF.modals.propertyForm.remove(id);
          break;
        case 'open-property-details':
          RF.modals.propertyDetails.open(id);
          break;
        case 'add-floor-unit':
          RF.modals.propertyForm.openForFloor(actionEl.dataset.buildingId, actionEl.dataset.floor);
          break;
        case 'go-to-building':
          switchTab('buildings');
          RF.views.buildings.selectBuilding(actionEl.dataset.buildingId);
          break;
        case 'open-building-modal':
          RF.modals.buildings.openBuildingModal();
          break;
        case 'open-quick-units':
          RF.modals.buildings.openQuickUnitsModal();
          break;
        case 'toggle-payment':
          RF.views.payments.togglePaymentStatus(id);
          break;
        case 'edit-payment':
          RF.modals.paymentEdit.open(id);
          break;
        case 'open-receipt':
          RF.modals.receipt.open(id);
          break;
        case 'whatsapp-reminder':
          RF.views.payments.openWhatsAppReminder(id);
          break;
        case 'delete-unit-maint':
          RF.modals.propertyDetails.deleteMaintenance(actionEl.dataset.maintId);
          break;
        case 'delete-bld-maint':
          RF.views.buildings.deleteMaintenance(actionEl.dataset.maintId);
          break;
        case 'preview-custom-doc':
          RF.modals.propertyDetails.openCustomDocPreview(
            actionEl.dataset.docTitle || 'Comprovante',
            actionEl.dataset.docPath || ''
          );
          break;
        case 'open-settings':
          RF.modals.settings.open();
          break;
        case 'open-drive-modal':
          if (RF.modals.drive) RF.modals.drive.open();
          break;
        case 'copy-text': {
          const textToCopy = actionEl.dataset.copyText || '';
          if (textToCopy && navigator.clipboard) {
            navigator.clipboard.writeText(textToCopy).then(() => {
              RF.utils.showToast('Texto copiado para a área de transferência!', 'success');
            }).catch(() => {
              RF.utils.showToast('Não foi possível copiar automaticamente.', 'danger');
            });
          }
          break;
        }
        default:
          break;
      }
    });
  }

  function bindGlobalEvents() {
    // Abas do menu lateral
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
    });

    // Menu mobile + backdrop
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebarBackdrop');
    if (mobileBtn && sidebar) {
      mobileBtn.addEventListener('click', () => {
        const willOpen = !sidebar.classList.contains('mobile-open');
        setMobileSidebarOpen(willOpen);
      });
    }
    if (backdrop) {
      backdrop.addEventListener('click', () => setMobileSidebarOpen(false));
    }

    // Navegação de competência (mês anterior / próximo)
    const prevBtn = document.getElementById('prevMonthBtn');
    const nextBtn = document.getElementById('nextMonthBtn');
    if (prevBtn) prevBtn.addEventListener('click', () => changeMonth(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => changeMonth(1));

    // Restaurar dados de demonstração (dentro de Configurações -> Zona de Perigo)
    const resetBtn = document.getElementById('resetDataBtn');
    if (resetBtn) resetBtn.addEventListener('click', resetToDemoData);

    // Fechar modal clicando fora (backdrop)
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay && overlay.id) {
          closeModalById(overlay.id);
        }
      });
    });

    // Fechar modal ou menu mobile com a tecla Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!closeTopmostModal()) {
          setMobileSidebarOpen(false);
        }
      }
    });
  }

  function init() {
    bindGlobalEvents();
    bindDelegatedActions();

    RF.views.dashboard.bindEvents();
    RF.views.properties.bindEvents();
    RF.views.buildings.bindEvents();
    RF.views.payments.bindEvents();

    RF.modals.propertyForm.bindEvents();
    RF.modals.propertyDetails.bindEvents();
    RF.modals.buildings.bindEvents();
    RF.modals.receipt.bindEvents();
    RF.modals.paymentEdit.bindEvents();
    RF.modals.settings.bindEvents();
    if (RF.modals.drive) RF.modals.drive.bindEvents();

    if (RF.modals.drive && RF.modals.drive.bootstrap) {
      RF.modals.drive.bootstrap();
    } else {
      RF.store.loadState();
      render();
    }
  }

  RF.app = {
    render,
    switchTab,
    changeMonth,
    resetToDemoData
  };

  document.addEventListener('DOMContentLoaded', init);
})(window.RentFlow = window.RentFlow || {});
