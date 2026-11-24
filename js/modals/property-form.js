/**
 * RentFlow - Modal de Cadastro e Edição de Imóvel, Morador e Fiador
 */
(function (RF) {
  'use strict';

  function updateDocFieldBadge(inputId, statusId, clearBtnId, fileName) {
    const input = document.getElementById(inputId);
    const statusEl = document.getElementById(statusId);
    const clearBtn = document.getElementById(clearBtnId);
    const val = input ? input.value.trim() : '';
    const isIdb = RF.files.isFileRef(val);

    if (statusEl) {
      if (isIdb) {
        statusEl.style.display = 'inline-flex';
        statusEl.textContent = `📎 Arquivo anexado${fileName ? `: ${fileName}` : ''}`;
      } else {
        statusEl.style.display = 'none';
        statusEl.textContent = '';
      }
    }
    if (clearBtn) {
      clearBtn.style.display = val ? 'inline-flex' : 'none';
    }
  }

  function open(propId) {
    RF.views.buildings.populateSelects();

    const modal = document.getElementById('propertyModal');
    const form = document.getElementById('propertyForm');
    const titleElem = document.getElementById('propertyModalTitle');
    if (!modal || !form) return;

    form.reset();
    document.getElementById('propertyId').value = '';
    document.getElementById('propBuildingId').value = '';
    document.getElementById('propFloor').value = '';
    document.getElementById('propUnitNumber').value = '';

    if (propId) {
      const prop = RF.store.getPropertyById(propId);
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

      // Dados do Morador
      document.getElementById('propTenantName').value = prop.tenantName || '';
      document.getElementById('propTenantPhone').value = prop.tenantPhone || '';
      document.getElementById('propTenantRg').value = prop.tenantRg || '';
      document.getElementById('propTenantCpf').value = prop.tenantCpf || '';
      document.getElementById('propMoveInDate').value = prop.moveInDate || '';
      document.getElementById('propMoveOutDate').value = prop.moveOutDate || '';

      // Documentos
      document.getElementById('propContractNumber').value = prop.contractNumber || '';
      document.getElementById('propContractDoc').value = prop.contractDoc || '';
      document.getElementById('propIncomeProof').value = prop.incomeProof || '';
      document.getElementById('propIncomeProofDoc').value = prop.incomeProofDoc || '';

      // Fiador
      document.getElementById('propGuarantorName').value = prop.guarantorName || '';
      document.getElementById('propGuarantorCpf').value = prop.guarantorCpf || '';
      document.getElementById('propGuarantorPhone').value = prop.guarantorPhone || '';

      document.getElementById('tenantSection').style.display = prop.status === 'alugado' ? 'block' : 'none';
    } else {
      titleElem.textContent = 'Cadastrar Novo Imóvel';
      document.getElementById('propDueDay').value = 10;
      document.getElementById('tenantSection').style.display = 'block';
    }

    updateDocFieldBadge('propContractDoc', 'propContractDocStatus', 'propContractDocClearBtn');
    updateDocFieldBadge('propIncomeProofDoc', 'propIncomeProofDocStatus', 'propIncomeProofDocClearBtn');

    modal.style.display = 'flex';
  }

  function openForFloor(buildingId, floorName) {
    open();
    const bld = RF.store.getBuildingById(buildingId);
    document.getElementById('propBuildingId').value = buildingId;
    document.getElementById('propFloor').value = floorName;
    document.getElementById('propType').value = 'Kitnet / Studio';
    if (bld) {
      document.getElementById('propAddress').value = `${bld.address || ''} - ${floorName}`;
    }
  }

  function close() {
    const modal = document.getElementById('propertyModal');
    if (modal) modal.style.display = 'none';
  }

  function handleBuildingSelect(bldId) {
    if (!bldId) return;
    const bld = RF.store.getBuildingById(bldId);
    if (!bld) return;
    const addressInput = document.getElementById('propAddress');
    if (addressInput && !addressInput.value.trim()) {
      addressInput.value = bld.address || '';
    }
  }

  function buildTenantArchiveEntry(prev, reason) {
    return {
      id: RF.utils.generateId('hist'),
      tenantName: prev.tenantName || '',
      tenantCpf: prev.tenantCpf || '',
      tenantPhone: prev.tenantPhone || '',
      contractNumber: prev.contractNumber || '',
      moveInDate: prev.moveInDate || '',
      moveOutDate: prev.moveOutDate || '',
      archivedAt: RF.utils.getTodayIso(),
      reason
    };
  }

  function handleSubmit(e) {
    e.preventDefault();

    const id = document.getElementById('propertyId').value;
    const status = document.getElementById('propStatus').value;
    const isRented = status === 'alugado';

    const payload = {
      title: document.getElementById('propTitle').value.trim(),
      type: document.getElementById('propType').value,
      buildingId: document.getElementById('propBuildingId').value || null,
      floor: document.getElementById('propFloor').value.trim() || null,
      unitNumber: document.getElementById('propUnitNumber').value.trim() || null,
      address: document.getElementById('propAddress').value.trim(),
      ucNumber: document.getElementById('propUcNumber').value.trim(),
      rentValue: parseFloat(document.getElementById('propRentValue').value) || 0,
      condoValue: parseFloat(document.getElementById('propCondoValue').value) || 0,
      iptuValue: parseFloat(document.getElementById('propIptuValue').value) || 0,
      dueDay: parseInt(document.getElementById('propDueDay').value, 10) || 10,
      status,
      tenantName: isRented ? document.getElementById('propTenantName').value.trim() : '',
      tenantPhone: isRented ? document.getElementById('propTenantPhone').value.trim() : '',
      tenantRg: isRented ? document.getElementById('propTenantRg').value.trim() : '',
      tenantCpf: isRented ? document.getElementById('propTenantCpf').value.trim() : '',
      moveInDate: isRented ? document.getElementById('propMoveInDate').value : '',
      moveOutDate: isRented ? document.getElementById('propMoveOutDate').value : '',
      contractNumber: isRented ? document.getElementById('propContractNumber').value.trim() : '',
      contractDoc: isRented ? document.getElementById('propContractDoc').value.trim() : '',
      incomeProof: isRented ? document.getElementById('propIncomeProof').value.trim() : '',
      incomeProofDoc: isRented ? document.getElementById('propIncomeProofDoc').value.trim() : '',
      guarantorName: isRented ? document.getElementById('propGuarantorName').value.trim() : '',
      guarantorCpf: isRented ? document.getElementById('propGuarantorCpf').value.trim() : '',
      guarantorPhone: isRented ? document.getElementById('propGuarantorPhone').value.trim() : ''
    };

    if (id) {
      const idx = RF.state.properties.findIndex(p => p.id === id);
      if (idx !== -1) {
        const prev = RF.state.properties[idx];
        const prevMaintenances = prev.maintenances || [];
        const tenantHistory = Array.isArray(prev.tenantHistory) ? [...prev.tenantHistory] : [];

        const hadTenant = prev.status === 'alugado' && Boolean((prev.tenantName || '').trim());
        const statusChangedOut = !isRented;
        const tenantChanged = isRented && (
          (payload.tenantName && payload.tenantName !== prev.tenantName) ||
          (payload.tenantCpf && prev.tenantCpf && payload.tenantCpf !== prev.tenantCpf)
        );

        if (hadTenant && (statusChangedOut || tenantChanged)) {
          const reason = statusChangedOut
            ? `Imóvel alterado para ${status === 'disponivel' ? 'Disponível' : 'Em Manutenção'}`
            : 'Substituição de locatário';
          tenantHistory.unshift(buildTenantArchiveEntry(prev, reason));
        }

        if (!isRented) {
          RF.store.removeUnpaidCurrentPayment(id);
        }

        RF.state.properties[idx] = Object.assign({ id }, payload, {
          maintenances: prevMaintenances,
          tenantHistory
        });
        RF.utils.showToast('Dados cadastrais atualizados com sucesso!', 'success');
      }
    } else {
      const newProp = Object.assign({ id: RF.utils.generateId('prop') }, payload, {
        maintenances: [],
        tenantHistory: []
      });
      RF.state.properties.push(newProp);
      RF.utils.showToast('Novo imóvel cadastrado!', 'success');
    }

    RF.store.saveProperties();
    RF.store.ensureCurrentMonthPayments();
    close();
    RF.app.render();

    if (id && RF.state.activePropertyDetailsId === id) {
      RF.modals.propertyDetails.open(id);
    }
  }

  function remove(propId) {
    const prop = RF.store.getPropertyById(propId);
    if (!prop) return;

    if (confirm(`Tem certeza que deseja remover o imóvel "${prop.title}"?`)) {
      if (RF.files.isFileRef(prop.contractDoc)) RF.files.deleteFile(prop.contractDoc);
      if (RF.files.isFileRef(prop.incomeProofDoc)) RF.files.deleteFile(prop.incomeProofDoc);
      (prop.maintenances || []).forEach(m => {
        if (RF.files.isFileRef(m.doc)) RF.files.deleteFile(m.doc);
      });

      RF.store.removePropertyPayments(propId);
      RF.state.properties = RF.state.properties.filter(p => p.id !== propId);
      RF.store.saveProperties();
      RF.app.render();
      RF.utils.showToast('Imóvel removido.', 'info');
    }
  }

  function bindDocUpload(fileInputId, textInputId, statusId, clearBtnId) {
    const fileInput = document.getElementById(fileInputId);
    const textInput = document.getElementById(textInputId);
    const clearBtn = document.getElementById(clearBtnId);

    if (fileInput && textInput) {
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        RF.files.saveFile(file).then(ref => {
          textInput.value = ref;
          updateDocFieldBadge(textInputId, statusId, clearBtnId, file.name);
          RF.utils.showToast('Documento anexado com sucesso.', 'success');
        }).catch(err => {
          RF.utils.showToast(err.message || 'Erro ao anexar arquivo.', 'danger');
        }).finally(() => {
          fileInput.value = '';
        });
      });
    }

    if (clearBtn && textInput) {
      clearBtn.addEventListener('click', () => {
        if (RF.files.isFileRef(textInput.value)) {
          RF.files.deleteFile(textInput.value);
        }
        textInput.value = '';
        updateDocFieldBadge(textInputId, statusId, clearBtnId);
      });
    }
  }

  function bindEvents() {
    const openBtn = document.getElementById('openAddPropertyBtn');
    if (openBtn) openBtn.addEventListener('click', () => open());

    const closeBtn = document.getElementById('closePropertyModalBtn');
    if (closeBtn) closeBtn.addEventListener('click', close);

    const cancelBtn = document.getElementById('cancelPropertyModalBtn');
    if (cancelBtn) cancelBtn.addEventListener('click', close);

    const form = document.getElementById('propertyForm');
    if (form) form.addEventListener('submit', handleSubmit);

    const propStatusSelect = document.getElementById('propStatus');
    if (propStatusSelect) {
      propStatusSelect.addEventListener('change', (e) => {
        const tenantSec = document.getElementById('tenantSection');
        if (tenantSec) {
          tenantSec.style.display = e.target.value === 'alugado' ? 'block' : 'none';
        }
      });
    }

    const propBldSelect = document.getElementById('propBuildingId');
    if (propBldSelect) {
      propBldSelect.addEventListener('change', (e) => handleBuildingSelect(e.target.value));
    }

    // Máscaras automáticas
    const cpfEl = document.getElementById('propTenantCpf');
    if (cpfEl) {
      cpfEl.addEventListener('input', (e) => {
        e.target.value = RF.utils.maskCpfInput(e.target.value);
      });
    }

    ['propTenantPhone', 'propGuarantorPhone'].forEach(phoneId => {
      const el = document.getElementById(phoneId);
      if (el) {
        el.addEventListener('input', (e) => {
          e.target.value = RF.utils.maskPhoneInput(e.target.value);
        });
      }
    });

    bindDocUpload('propContractFileInput', 'propContractDoc', 'propContractDocStatus', 'propContractDocClearBtn');
    bindDocUpload('propIncomeProofFileInput', 'propIncomeProofDoc', 'propIncomeProofDocStatus', 'propIncomeProofDocClearBtn');
  }

  RF.modals = RF.modals || {};
  RF.modals.propertyForm = {
    open,
    openForFloor,
    close,
    remove,
    bindEvents
  };
})(window.RentFlow = window.RentFlow || {});
