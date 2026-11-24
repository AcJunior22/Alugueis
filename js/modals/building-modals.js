/**
 * RentFlow - Modais de Prédio / Condomínio e Gerador Rápido de Quartos em Lote
 */
(function (RF) {
  'use strict';

  /* ==================== MODAL: CADASTRAR / EDITAR PRÉDIO ==================== */

  function openBuildingModal(bldId) {
    const modal = document.getElementById('buildingModal');
    const form = document.getElementById('buildingForm');
    const titleElem = document.getElementById('buildingModalTitle');
    const delBtn = document.getElementById('btnDeleteBuilding');
    if (!modal || !form) return;

    form.reset();
    document.getElementById('buildingId').value = '';

    if (bldId) {
      const bld = RF.store.getBuildingById(bldId);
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
    const modal = document.getElementById('buildingModal');
    if (modal) modal.style.display = 'none';
  }

  function editCurrentBuilding() {
    if (RF.state.activeBuildingId) {
      openBuildingModal(RF.state.activeBuildingId);
    }
  }

  function handleBuildingSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('buildingId').value;
    const name = document.getElementById('bldFormName').value.trim();
    const totalFloors = parseInt(document.getElementById('bldFormFloors').value, 10) || 1;
    const address = document.getElementById('bldFormAddress').value.trim();
    const description = document.getElementById('bldFormDesc').value.trim();

    if (id) {
      const idx = RF.state.buildings.findIndex(b => b.id === id);
      if (idx !== -1) {
        RF.state.buildings[idx].name = name;
        RF.state.buildings[idx].totalFloors = totalFloors;
        RF.state.buildings[idx].address = address;
        RF.state.buildings[idx].description = description;
        RF.utils.showToast('Dados do prédio atualizados com sucesso!', 'success');
      }
    } else {
      const newBld = {
        id: RF.utils.generateId('bld'),
        name,
        totalFloors,
        address,
        description,
        maintenances: []
      };
      RF.state.buildings.push(newBld);
      RF.state.activeBuildingId = newBld.id;
      RF.utils.showToast('Novo prédio cadastrado com sucesso!', 'success');
    }

    RF.store.saveBuildings();
    closeBuildingModal();
    RF.app.render();
  }

  function deleteCurrentBuilding() {
    const targetId = document.getElementById('buildingId').value || RF.state.activeBuildingId;
    const bld = RF.store.getBuildingById(targetId);
    if (!bld) return;

    if (confirm(`Tem certeza que deseja remover o prédio "${bld.name}"? Os quartos vinculados ficarão como imóveis avulsos.`)) {
      (bld.maintenances || []).forEach(m => {
        if (RF.files.isFileRef(m.doc)) RF.files.deleteFile(m.doc);
      });

      RF.state.properties.forEach(p => {
        if (p.buildingId === bld.id) {
          p.buildingId = null;
        }
      });
      RF.store.saveProperties();

      RF.state.buildings = RF.state.buildings.filter(b => b.id !== bld.id);
      RF.state.activeBuildingId = RF.state.buildings[0] ? RF.state.buildings[0].id : null;
      RF.store.saveBuildings();
      closeBuildingModal();
      RF.app.render();
      RF.utils.showToast('Prédio removido.', 'info');
    }
  }

  /* ==================== MODAL: GERADOR RÁPIDO DE QUARTOS EM LOTE ==================== */

  function updateQuickUnitsPreview() {
    const numFloors = Math.max(1, parseInt(document.getElementById('quNumFloors').value, 10) || 1);
    const unitsPerFloor = Math.max(1, parseInt(document.getElementById('quUnitsPerFloor').value, 10) || 1);
    const total = numFloors * unitsPerFloor;

    const preview = document.getElementById('quickUnitsPreviewText');
    if (preview) {
      let detail = '';
      if (numFloors === 1) {
        detail = `1º Andar (Quarto 1 a ${unitsPerFloor})`;
      } else if (numFloors === 2) {
        detail = `1º Andar (Quarto 1 a ${unitsPerFloor}) e 2º Andar (Quarto 1 a ${unitsPerFloor})`;
      } else {
        detail = `do 1º Andar ao ${numFloors}º Andar (Quarto 1 a ${unitsPerFloor} por andar)`;
      }
      preview.textContent = `Serão geradas até ${total} unidades: ${detail}. Quartos já existentes serão preservados.`;
    }
  }

  function openQuickUnitsModal() {
    RF.views.buildings.populateSelects();
    const modal = document.getElementById('quickUnitsModal');
    const sel = document.getElementById('quBuildingSelect');
    if (sel && RF.state.activeBuildingId) {
      sel.value = RF.state.activeBuildingId;
    }
    updateQuickUnitsPreview();
    if (modal) modal.style.display = 'flex';
  }

  function closeQuickUnitsModal() {
    const modal = document.getElementById('quickUnitsModal');
    if (modal) modal.style.display = 'none';
  }

  function handleQuickUnitsGenerate(e) {
    e.preventDefault();
    const buildingId = document.getElementById('quBuildingSelect').value;
    const numFloors = Math.max(1, parseInt(document.getElementById('quNumFloors').value, 10) || 1);
    const unitsPerFloor = Math.max(1, parseInt(document.getElementById('quUnitsPerFloor').value, 10) || 1);
    const unitType = document.getElementById('quUnitType').value || 'Kitnet / Studio';
    const rentValue = parseFloat(document.getElementById('quRentValue').value) || 0;
    const dueDay = parseInt(document.getElementById('quDueDay').value, 10) || 10;

    const bld = RF.store.getBuildingById(buildingId);
    if (!bld) {
      RF.utils.showToast('Selecione um prédio válido.', 'danger');
      return;
    }

    const existingKeys = new Set(
      RF.state.properties
        .filter(p => p.buildingId === buildingId)
        .map(p => `${String(p.floor || '').trim().toLowerCase()}|${String(p.unitNumber || '').trim().toLowerCase()}`)
    );

    let createdCount = 0;
    let skippedCount = 0;
    const timestamp = Date.now();

    for (let f = 1; f <= numFloors; f++) {
      const floorName = `${f}º Andar`;
      for (let u = 1; u <= unitsPerFloor; u++) {
        const unitNumber = `Quarto ${u}`;
        const key = `${floorName.toLowerCase()}|${unitNumber.toLowerCase()}`;
        if (existingKeys.has(key)) {
          skippedCount++;
          continue;
        }
        existingKeys.add(key);

        RF.state.properties.push({
          id: `prop-${timestamp}-${f}-${u}`,
          buildingId,
          floor: floorName,
          unitNumber,
          title: `${unitNumber} - ${floorName}`,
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
          maintenances: [],
          tenantHistory: []
        });
        createdCount++;
      }
    }

    if ((bld.totalFloors || 0) < numFloors) {
      bld.totalFloors = numFloors;
      RF.store.saveBuildings();
    }

    RF.state.activeBuildingId = buildingId;
    RF.store.saveProperties();
    RF.store.ensureCurrentMonthPayments();
    closeQuickUnitsModal();
    RF.app.render();

    if (createdCount === 0) {
      RF.utils.showToast(`Todos os ${skippedCount} quartos já existiam em ${bld.name}.`, 'info');
    } else if (skippedCount > 0) {
      RF.utils.showToast(`${createdCount} quartos criados (${skippedCount} já existentes ignorados).`, 'success');
    } else {
      RF.utils.showToast(`${createdCount} quartos gerados com sucesso para ${bld.name}!`, 'success');
    }
  }

  function bindEvents() {
    const closeBldTop = document.getElementById('closeBuildingModalTopBtn');
    const cancelBld = document.getElementById('cancelBuildingModalBtn');
    const bldForm = document.getElementById('buildingForm');
    const delBldBtn = document.getElementById('btnDeleteBuilding');

    if (closeBldTop) closeBldTop.addEventListener('click', closeBuildingModal);
    if (cancelBld) cancelBld.addEventListener('click', closeBuildingModal);
    if (bldForm) bldForm.addEventListener('submit', handleBuildingSubmit);
    if (delBldBtn) delBldBtn.addEventListener('click', deleteCurrentBuilding);

    const closeQuTop = document.getElementById('closeQuickUnitsTopBtn');
    const cancelQu = document.getElementById('cancelQuickUnitsBtn');
    const quForm = document.getElementById('quickUnitsForm');
    const quFloors = document.getElementById('quNumFloors');
    const quUnits = document.getElementById('quUnitsPerFloor');

    if (closeQuTop) closeQuTop.addEventListener('click', closeQuickUnitsModal);
    if (cancelQu) cancelQu.addEventListener('click', closeQuickUnitsModal);
    if (quForm) quForm.addEventListener('submit', handleQuickUnitsGenerate);
    if (quFloors) quFloors.addEventListener('input', updateQuickUnitsPreview);
    if (quUnits) quUnits.addEventListener('input', updateQuickUnitsPreview);
  }

  RF.modals = RF.modals || {};
  RF.modals.buildings = {
    openBuildingModal,
    closeBuildingModal,
    editCurrentBuilding,
    openQuickUnitsModal,
    closeQuickUnitsModal,
    bindEvents
  };
})(window.RentFlow = window.RentFlow || {});
