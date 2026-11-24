/**
 * RentFlow - Aba 4: Prédios, Andares, Quartos e Manutenção Estrutural
 */
(function (RF) {
  'use strict';

  function populateSelects() {
    const { escapeHtml } = RF.utils;
    const buildings = RF.state.buildings;
    const activeId = RF.state.activeBuildingId;

    const bldSelect = document.getElementById('buildingSelect');
    const propBldSelect = document.getElementById('propBuildingId');
    const quBldSelect = document.getElementById('quBuildingSelect');
    const payBldFilter = document.getElementById('paymentBuildingFilter');

    if (bldSelect) {
      bldSelect.innerHTML = buildings.map(b => `
        <option value="${escapeHtml(b.id)}" ${b.id === activeId ? 'selected' : ''}>🏢 ${escapeHtml(b.name)}</option>
      `).join('');
    }

    if (propBldSelect) {
      const currentVal = propBldSelect.value;
      propBldSelect.innerHTML = `
        <option value="">Nenhum (Imóvel Avulso)</option>
        ${buildings.map(b => `<option value="${escapeHtml(b.id)}">🏢 ${escapeHtml(b.name)}</option>`).join('')}
      `;
      if (currentVal) propBldSelect.value = currentVal;
    }

    if (quBldSelect) {
      quBldSelect.innerHTML = buildings.map(b => `
        <option value="${escapeHtml(b.id)}" ${b.id === activeId ? 'selected' : ''}>🏢 ${escapeHtml(b.name)}</option>
      `).join('');
    }

    if (payBldFilter) {
      const selected = RF.state.paymentBuildingFilter || 'all';
      payBldFilter.innerHTML = `
        <option value="all">Todos os imóveis</option>
        <option value="unassigned">Imóveis Avulsos</option>
        ${buildings.map(b => `<option value="${escapeHtml(b.id)}">🏢 ${escapeHtml(b.name)}</option>`).join('')}
      `;
      const hasOption = Array.from(payBldFilter.options).some(opt => opt.value === selected);
      payBldFilter.value = hasOption ? selected : 'all';
      if (!hasOption) RF.state.paymentBuildingFilter = 'all';
    }
  }

  function selectBuilding(bldId) {
    RF.state.activeBuildingId = bldId;
    render();
  }

  function switchSubTab(tab) {
    RF.state.activeBuildingSubTab = tab;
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

  function renderFloors(currentBld, bldUnits) {
    const container = document.getElementById('buildingFloorsContainer');
    if (!container) return;

    const { formatCurrency, formatPhone, escapeHtml, getPropertyStatusBadgeHtml } = RF.utils;

    const floorSet = new Set();
    const totalF = parseInt(currentBld.totalFloors, 10) || 1;
    for (let i = 1; i <= totalF; i++) {
      floorSet.add(`${i}º Andar`);
    }
    bldUnits.forEach(u => {
      if (u.floor) floorSet.add(u.floor);
    });

    const sortedFloors = Array.from(floorSet).sort((a, b) => {
      const numA = parseInt(a.replace(/\D/g, ''), 10) || 999;
      const numB = parseInt(b.replace(/\D/g, ''), 10) || 999;
      return numA - numB;
    });

    if (sortedFloors.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 40px; background: var(--bg-card); border-radius: var(--radius-lg); border: 1px dashed var(--border-color);">
          <p style="color: var(--text-secondary); margin-bottom: 12px;">Nenhum quarto cadastrado neste prédio ainda.</p>
          <button type="button" class="btn btn-primary btn-sm" data-action="open-quick-units">Gerar Quartos em Lote</button>
        </div>`;
      return;
    }

    container.innerHTML = sortedFloors.map(floorName => {
      const unitsOnFloor = bldUnits.filter(u => (u.floor || '1º Andar') === floorName);
      const rentedOnFloor = unitsOnFloor.filter(u => u.status === 'alugado');
      const floorRevenue = rentedOnFloor.reduce((acc, u) => acc + RF.store.getPropertyCharges(u).total, 0);
      const floorNumber = floorName.replace(/\D/g, '') || '•';

      let unitsHtml = '';
      if (unitsOnFloor.length === 0) {
        unitsHtml = `
          <div style="grid-column: 1 / -1; text-align: center; padding: 24px; color: var(--text-muted); font-size: 0.85rem; border: 1px dashed var(--border-subtle); border-radius: var(--radius-md);">
            Nenhum quarto cadastrado no ${escapeHtml(floorName)} ainda.
          </div>
        `;
      } else {
        const sortedUnits = [...unitsOnFloor].sort((a, b) => {
          const nA = parseInt((a.unitNumber || a.title || '').replace(/\D/g, ''), 10) || 0;
          const nB = parseInt((b.unitNumber || b.title || '').replace(/\D/g, ''), 10) || 0;
          return nA - nB;
        });

        unitsHtml = sortedUnits.map(prop => {
          const { total } = RF.store.getPropertyCharges(prop);
          const maintCount = (prop.maintenances || []).length;
          const badge = getPropertyStatusBadgeHtml(prop.status, true);
          const displayName = prop.unitNumber ? prop.unitNumber : prop.title;

          return `
            <div class="unit-card status-${escapeHtml(prop.status)}" id="unit-${escapeHtml(prop.id)}">
              <div class="unit-card-header">
                <div>
                  <div class="unit-card-title">${escapeHtml(displayName)}</div>
                  <span class="unit-card-sub">${escapeHtml(prop.title !== displayName ? prop.title : (prop.type || 'Quarto'))}</span>
                </div>
                ${badge}
              </div>

              <div class="unit-card-body">
                <div class="unit-card-price">
                  ${formatCurrency(total)} <span>/ mês</span>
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
                <button type="button" class="btn btn-primary btn-sm" data-action="open-property-details" data-id="${escapeHtml(prop.id)}" title="Ficha do morador, documentos e manutenções do quarto">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
                  <span>Ficha & Reparos</span>
                </button>
                <div style="display: flex; gap: 4px;">
                  <button type="button" class="btn btn-secondary btn-sm" data-action="edit-property" data-id="${escapeHtml(prop.id)}" title="Editar dados do quarto">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                  </button>
                  <button type="button" class="btn btn-secondary btn-sm" data-action="delete-property" data-id="${escapeHtml(prop.id)}" title="Excluir quarto" style="color: #f87171;">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
                  </button>
                </div>
              </div>
            </div>
          `;
        }).join('');
      }

      return `
        <div class="floor-block" id="floor-${escapeHtml(floorName.replace(/\s+/g, '-'))}">
          <div class="floor-header">
            <div class="floor-header-left">
              <span class="floor-badge-icon">${escapeHtml(floorNumber)}</span>
              <div>
                <span class="floor-title">${escapeHtml(floorName)}</span>
                <span class="floor-stats-badge">${unitsOnFloor.length} quartos • ${rentedOnFloor.length} alugados</span>
              </div>
            </div>
            <div class="floor-header-right">
              <span class="floor-revenue">Receita: <strong>${formatCurrency(floorRevenue)}</strong>/mês</span>
              <button type="button" class="btn btn-secondary btn-sm" data-action="add-floor-unit" data-building-id="${escapeHtml(currentBld.id)}" data-floor="${escapeHtml(floorName)}">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
                <span>Adicionar Quarto</span>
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

  function renderMaintenances(currentBld) {
    const totalCostDiv = document.getElementById('bldMaintTotalCost');
    const listContainer = document.getElementById('buildingMaintListContainer');
    if (!totalCostDiv || !listContainer) return;

    const { formatCurrency, renderMaintenanceListHtml } = RF.utils;
    const maints = currentBld.maintenances || [];
    totalCostDiv.textContent = formatCurrency(RF.store.getMaintenancesTotal(maints));

    listContainer.innerHTML = renderMaintenanceListHtml(maints, {
      idPrefix: 'bmaint',
      responsiblePrefix: 'Responsável:',
      docTitle: 'Comprovante de Reparo Predial',
      deleteAction: 'delete-bld-maint',
      emptyText: 'Nenhum reparo ou manutenção estrutural registrado para este prédio até o momento.'
    });
  }

  function render() {
    const container = document.getElementById('buildingFloorsContainer');
    const select = document.getElementById('buildingSelect');
    if (!container || !select) return;

    const { formatCurrency } = RF.utils;
    const buildings = RF.state.buildings;
    const overviewCard = document.getElementById('buildingOverviewCard');

    if (buildings.length === 0) {
      if (overviewCard) overviewCard.style.display = 'none';
      container.innerHTML = `
        <div style="text-align: center; padding: 48px 20px; background: var(--bg-card); border-radius: var(--radius-lg); border: 1px dashed var(--border-color);">
          <p style="color: var(--text-secondary); font-size: 1.1rem; margin-bottom: 16px;">Nenhum prédio cadastrado ainda.</p>
          <button type="button" class="btn btn-primary" data-action="open-building-modal">+ Cadastrar Primeiro Prédio</button>
        </div>`;
      return;
    }

    if (overviewCard) overviewCard.style.display = 'block';

    if (!RF.state.activeBuildingId || !buildings.some(b => b.id === RF.state.activeBuildingId)) {
      RF.state.activeBuildingId = buildings[0].id;
    }

    select.value = RF.state.activeBuildingId;

    const currentBld = RF.store.getBuildingById(RF.state.activeBuildingId);
    if (!currentBld) return;

    document.getElementById('bldHeaderName').textContent = currentBld.name;
    document.getElementById('bldHeaderAddress').textContent = currentBld.address || 'Endereço não informado';
    document.getElementById('bldHeaderDesc').textContent = currentBld.description || 'Prédio residencial';
    document.getElementById('bldHeaderFloorsCount').textContent = `${currentBld.totalFloors || 1} Andar(es)`;

    const bldUnits = RF.state.properties.filter(p => p.buildingId === currentBld.id);
    const rentedUnits = bldUnits.filter(p => p.status === 'alugado');
    const occupancyPct = bldUnits.length > 0 ? Math.round((rentedUnits.length / bldUnits.length) * 100) : 0;
    const bldRevenue = rentedUnits.reduce((acc, p) => acc + RF.store.getPropertyCharges(p).total, 0);
    const bldMaints = currentBld.maintenances || [];
    const bldMaintTotal = RF.store.getMaintenancesTotal(bldMaints);

    document.getElementById('bldKpiUnits').textContent = bldUnits.length;
    document.getElementById('bldKpiOccupancy').textContent = `${occupancyPct}% (${rentedUnits.length}/${bldUnits.length})`;
    document.getElementById('bldKpiRevenue').textContent = formatCurrency(bldRevenue);
    document.getElementById('bldKpiMaintenance').textContent = formatCurrency(bldMaintTotal);

    document.getElementById('bldCountUnitsBadge').textContent = bldUnits.length;
    document.getElementById('bldCountMaintBadge').textContent = bldMaints.length;

    renderFloors(currentBld, bldUnits);
    renderMaintenances(currentBld);
  }

  function updateBldMaintDocBadge(docVal, fileName) {
    const statusEl = document.getElementById('bldMaintDocStatus');
    const clearBtn = document.getElementById('bldMaintDocClearBtn');
    const isIdb = RF.files.isFileRef(docVal);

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
      clearBtn.style.display = docVal ? 'inline-flex' : 'none';
    }
  }

  function toggleNewMaintForm() {
    const panel = document.getElementById('newBuildingMaintPanel');
    if (!panel) return;
    const isHidden = panel.style.display === 'none';
    panel.style.display = isHidden ? 'block' : 'none';
    if (isHidden) {
      document.getElementById('bldMaintDate').value = RF.utils.getTodayIso();
      updateBldMaintDocBadge(document.getElementById('bldMaintDoc').value);
    }
  }

  function handleNewMaintenance(e) {
    e.preventDefault();
    const currentBld = RF.store.getBuildingById(RF.state.activeBuildingId);
    if (!currentBld) return;

    if (!currentBld.maintenances) currentBld.maintenances = [];

    const newMaint = {
      id: RF.utils.generateId('bmaint'),
      date: document.getElementById('bldMaintDate').value,
      description: document.getElementById('bldMaintDesc').value.trim(),
      cost: parseFloat(document.getElementById('bldMaintCost').value) || 0,
      responsible: document.getElementById('bldMaintResponsible').value,
      status: document.getElementById('bldMaintStatus').value,
      doc: document.getElementById('bldMaintDoc').value.trim()
    };

    currentBld.maintenances.push(newMaint);
    RF.store.saveBuildings();

    document.getElementById('newBuildingMaintForm').reset();
    updateBldMaintDocBadge('');
    document.getElementById('newBuildingMaintPanel').style.display = 'none';

    RF.app.render();
    RF.utils.showToast('Manutenção do prédio registrada com sucesso!', 'success');
  }

  function deleteMaintenance(maintId) {
    const currentBld = RF.store.getBuildingById(RF.state.activeBuildingId);
    if (!currentBld || !currentBld.maintenances) return;

    if (confirm('Deseja remover este registro de manutenção predial?')) {
      const target = currentBld.maintenances.find(m => m.id === maintId);
      if (target && RF.files.isFileRef(target.doc)) {
        RF.files.deleteFile(target.doc);
      }
      currentBld.maintenances = currentBld.maintenances.filter(m => m.id !== maintId);
      RF.store.saveBuildings();
      RF.app.render();
      RF.utils.showToast('Registro de manutenção do prédio removido.', 'info');
    }
  }

  function bindEvents() {
    const bldSelect = document.getElementById('buildingSelect');
    if (bldSelect) {
      bldSelect.addEventListener('change', (e) => selectBuilding(e.target.value));
    }

    const btnQuickUnits = document.getElementById('btnQuickUnitsModal');
    if (btnQuickUnits) {
      btnQuickUnits.addEventListener('click', () => RF.modals.buildings.openQuickUnitsModal());
    }

    const btnEditBld = document.getElementById('btnEditCurrentBuilding');
    if (btnEditBld) {
      btnEditBld.addEventListener('click', () => RF.modals.buildings.editCurrentBuilding());
    }

    const btnNewBld = document.getElementById('btnOpenNewBuildingModal');
    if (btnNewBld) {
      btnNewBld.addEventListener('click', () => RF.modals.buildings.openBuildingModal());
    }

    const tabFloorsBtn = document.getElementById('bldTabFloorsBtn');
    const tabMaintBtn = document.getElementById('bldTabMaintBtn');
    if (tabFloorsBtn) tabFloorsBtn.addEventListener('click', () => switchSubTab('floors'));
    if (tabMaintBtn) tabMaintBtn.addEventListener('click', () => switchSubTab('maint'));

    const btnToggleMaint = document.getElementById('btnToggleNewBldMaint');
    if (btnToggleMaint) btnToggleMaint.addEventListener('click', toggleNewMaintForm);

    const bldMaintForm = document.getElementById('newBuildingMaintForm');
    if (bldMaintForm) bldMaintForm.addEventListener('submit', handleNewMaintenance);

    const bldFileInput = document.getElementById('bldMaintDocFileInput');
    const bldDocInput = document.getElementById('bldMaintDoc');
    const bldClearBtn = document.getElementById('bldMaintDocClearBtn');

    if (bldFileInput && bldDocInput) {
      bldFileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        RF.files.saveFile(file).then(ref => {
          bldDocInput.value = ref;
          updateBldMaintDocBadge(ref, file.name);
          RF.utils.showToast('Arquivo anexado à manutenção.', 'success');
        }).catch(err => {
          RF.utils.showToast(err.message || 'Erro ao anexar arquivo.', 'danger');
        }).finally(() => {
          bldFileInput.value = '';
        });
      });
    }

    if (bldClearBtn && bldDocInput) {
      bldClearBtn.addEventListener('click', () => {
        if (RF.files.isFileRef(bldDocInput.value)) {
          RF.files.deleteFile(bldDocInput.value);
        }
        bldDocInput.value = '';
        updateBldMaintDocBadge('');
      });
    }
  }

  RF.views = RF.views || {};
  RF.views.buildings = {
    render,
    populateSelects,
    selectBuilding,
    switchSubTab,
    deleteMaintenance,
    bindEvents
  };
})(window.RentFlow = window.RentFlow || {});
