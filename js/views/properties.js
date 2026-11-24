/**
 * RentFlow - Aba 2: Meus Imóveis (Grade Geral, Agrupamento por Prédio, Busca e Filtros)
 */
(function (RF) {
  'use strict';

  function setViewMode(mode) {
    RF.state.propertiesViewMode = mode;
    const btnFlat = document.getElementById('btnViewModeFlat');
    const btnGrouped = document.getElementById('btnViewModeGrouped');
    if (btnFlat) btnFlat.classList.toggle('active', mode === 'flat');
    if (btnGrouped) btnGrouped.classList.toggle('active', mode === 'grouped');
    render();
  }

  function renderPropertyCardHtml(prop) {
    const { formatCurrency, escapeHtml, getPropertyStatusBadgeHtml } = RF.utils;
    const { rent, condo, iptu, total } = RF.store.getPropertyCharges(prop);
    const maintCount = (prop.maintenances || []).length;
    const statusBadge = getPropertyStatusBadgeHtml(prop.status, false);

    const bld = prop.buildingId ? RF.store.getBuildingById(prop.buildingId) : null;
    const bldTag = bld
      ? `<span class="badge badge-secondary" style="font-size: 0.7rem;">🏢 ${escapeHtml(bld.name)}${prop.floor ? ` • ${escapeHtml(prop.floor)}` : ''}</span>`
      : '';

    return `
      <div class="property-card" id="card-${escapeHtml(prop.id)}">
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
              <span class="prop-total-price">${formatCurrency(total)}</span>
            </div>
            <div class="prop-breakdown-sub">
              Aluguel: ${formatCurrency(rent)}
              ${condo ? `+ Cond.: ${formatCurrency(condo)}` : ''}
              ${iptu ? `+ IPTU: ${formatCurrency(iptu)}` : ''}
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
            <button class="btn btn-primary btn-sm" data-action="open-property-details" data-id="${escapeHtml(prop.id)}" title="Ver ficha completa do morador, documentos e manutenções">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
              <span>Ficha & Manutenções</span>
            </button>
          </div>
          <div class="card-footer-right">
            <button class="btn btn-secondary btn-sm" data-action="edit-property" data-id="${escapeHtml(prop.id)}" title="Editar informações do cadastro">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
            </button>
            <button class="btn btn-secondary btn-sm" data-action="delete-property" data-id="${escapeHtml(prop.id)}" title="Excluir imóvel" style="color: #f87171;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    const container = document.getElementById('propertiesGrid');
    if (!container) return;

    const { escapeHtml } = RF.utils;
    const props = RF.state.properties;

    document.getElementById('count-prop-all').textContent = props.length;
    document.getElementById('count-prop-rented').textContent = props.filter(p => p.status === 'alugado').length;
    document.getElementById('count-prop-available').textContent = props.filter(p => p.status === 'disponivel').length;
    document.getElementById('count-prop-maintenance').textContent = props.filter(p => p.status === 'manutencao').length;

    const search = RF.state.propertySearch;
    const filter = RF.state.propertyFilter;

    const filtered = props.filter(p => {
      if (filter !== 'all' && p.status !== filter) return false;
      if (search) {
        const matchTitle = (p.title || '').toLowerCase().includes(search);
        const matchAddress = (p.address || '').toLowerCase().includes(search);
        const matchTenant = (p.tenantName || '').toLowerCase().includes(search);
        const matchCpf = (p.tenantCpf || '').toLowerCase().includes(search);
        const matchUc = (p.ucNumber || '').toLowerCase().includes(search);
        return matchTitle || matchAddress || matchTenant || matchCpf || matchUc;
      }
      return true;
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 48px 20px; background: var(--bg-card); border-radius: var(--radius-lg); border: 1px dashed var(--border-color);">
          <p style="color: var(--text-secondary); font-size: 1rem; margin-bottom: 12px;">Nenhum imóvel encontrado.</p>
          <button class="btn btn-primary btn-sm" data-action="open-add-property">Cadastrar Imóvel</button>
        </div>`;
      return;
    }

    if (RF.state.propertiesViewMode === 'grouped') {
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

      RF.state.buildings.forEach(bld => {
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
              <button class="btn btn-secondary btn-sm" data-action="go-to-building" data-building-id="${escapeHtml(bld.id)}">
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
      container.innerHTML = filtered.map(renderPropertyCardHtml).join('');
    }
  }

  function bindEvents() {
    const btnFlat = document.getElementById('btnViewModeFlat');
    const btnGrouped = document.getElementById('btnViewModeGrouped');
    if (btnFlat) btnFlat.addEventListener('click', () => setViewMode('flat'));
    if (btnGrouped) btnGrouped.addEventListener('click', () => setViewMode('grouped'));

    document.querySelectorAll('#propertyStatusFilter .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#propertyStatusFilter .seg-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        RF.state.propertyFilter = btn.getAttribute('data-filter');
        render();
      });
    });

    const propSearch = document.getElementById('searchPropertyInput');
    if (propSearch) {
      propSearch.addEventListener('input', (e) => {
        RF.state.propertySearch = e.target.value.toLowerCase().trim();
        render();
      });
    }
  }

  RF.views = RF.views || {};
  RF.views.properties = {
    render,
    setViewMode,
    bindEvents
  };
})(window.RentFlow = window.RentFlow || {});
