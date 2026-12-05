/**
 * RentFlow - Modal de Ficha Completa, Manutenções, Histórico de Inquilinos e Visualizador de Documentos
 */
(function (RF) {
  'use strict';

  let activeObjectUrl = null;

  function revokeActiveObjectUrl() {
    if (activeObjectUrl) {
      URL.revokeObjectURL(activeObjectUrl);
      activeObjectUrl = null;
    }
  }

  function switchTab(tab) {
    const isFicha = tab === 'ficha';
    const isMaint = tab === 'maint';
    const isHistory = tab === 'history';

    document.getElementById('pillTabFicha').classList.toggle('active', isFicha);
    document.getElementById('pillTabMaint').classList.toggle('active', isMaint);
    document.getElementById('pillTabHistory').classList.toggle('active', isHistory);

    document.getElementById('detailsTabFichaContent').style.display = isFicha ? 'block' : 'none';
    document.getElementById('detailsTabMaintContent').style.display = isMaint ? 'block' : 'none';
    document.getElementById('detailsTabHistoryContent').style.display = isHistory ? 'block' : 'none';
  }

  function renderMaintenanceList(prop) {
    const listContainer = document.getElementById('maintListContainer');
    const countSpan = document.getElementById('detailsMaintCount');
    const totalCostDiv = document.getElementById('dMaintTotalCost');
    if (!listContainer || !countSpan || !totalCostDiv) return;

    const { formatCurrency, renderMaintenanceListHtml } = RF.utils;
    const maints = prop.maintenances || [];
    countSpan.textContent = maints.length;
    totalCostDiv.textContent = formatCurrency(RF.store.getMaintenancesTotal(maints));

    listContainer.innerHTML = renderMaintenanceListHtml(maints, {
      idPrefix: 'maint',
      responsiblePrefix: 'Pago por:',
      docTitle: 'Comprovante de Reparo',
      deleteAction: 'delete-unit-maint',
      emptyText: 'Nenhum reparo ou manutenção registrado para este imóvel até o momento.'
    });
  }

  function renderTenantHistory(prop) {
    const container = document.getElementById('tenantHistoryListContainer');
    const countSpan = document.getElementById('detailsHistoryCount');
    if (!container || !countSpan) return;

    const { formatDateDisplay, formatPhone, escapeHtml } = RF.utils;
    const history = Array.isArray(prop.tenantHistory) ? prop.tenantHistory : [];
    countSpan.textContent = history.length;

    if (history.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 32px; background: var(--bg-surface); border: 1px dashed var(--border-color); border-radius: var(--radius-md); color: var(--text-muted);">
          Nenhum inquilino anterior registrado neste imóvel ainda. Quando um morador desocupar ou for substituído, o histórico aparecerá aqui automaticamente.
        </div>
      `;
      return;
    }

    container.innerHTML = history.map(h => `
      <div class="history-item-card">
        <div>
          <div class="history-item-title">${escapeHtml(h.tenantName || 'Locatário')}</div>
          <div class="history-item-meta">
            ${h.tenantCpf ? `CPF: ${escapeHtml(h.tenantCpf)} • ` : ''}
            ${h.tenantPhone ? `Tel: ${escapeHtml(formatPhone(h.tenantPhone))} • ` : ''}
            ${h.contractNumber ? `Contrato: ${escapeHtml(h.contractNumber)}` : ''}
          </div>
          <div class="history-item-meta">
            Período: ${h.moveInDate ? formatDateDisplay(h.moveInDate) : '—'} até ${h.moveOutDate ? formatDateDisplay(h.moveOutDate) : '—'}
          </div>
        </div>
        <div style="text-align: right;">
          <span class="badge badge-secondary">${escapeHtml(h.reason || 'Encerrado')}</span>
          <div class="history-item-meta">Arquivado em ${formatDateDisplay(h.archivedAt)}</div>
        </div>
      </div>
    `).join('');
  }

  function updateMaintDocBadge(docVal, fileName) {
    const statusEl = document.getElementById('maintDocStatus');
    const clearBtn = document.getElementById('maintDocClearBtn');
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

  function open(propId) {
    const prop = RF.store.getPropertyById(propId);
    if (!prop) return;

    const { formatCurrency, formatDateDisplay, formatPhone } = RF.utils;
    const { rent, condo, iptu } = RF.store.getPropertyCharges(prop);

    RF.state.activePropertyDetailsId = propId;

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

    document.getElementById('dPropUc').textContent = prop.ucNumber || 'Não informada';
    document.getElementById('dPropRent').textContent = formatCurrency(rent);
    document.getElementById('dPropCondo').textContent = formatCurrency(condo);
    document.getElementById('dPropIptu').textContent = formatCurrency(iptu);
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

    renderMaintenanceList(prop);
    renderTenantHistory(prop);
    switchTab('ficha');

    document.getElementById('propertyDetailsModal').style.display = 'flex';
  }

  function close() {
    document.getElementById('propertyDetailsModal').style.display = 'none';
    RF.state.activePropertyDetailsId = null;
  }

  function editFromDetails() {
    const propId = RF.state.activePropertyDetailsId;
    close();
    if (propId) {
      RF.modals.propertyForm.open(propId);
    }
  }

  function toggleNewMaintForm() {
    const panel = document.getElementById('newMaintPanel');
    if (!panel) return;
    const isHidden = panel.style.display === 'none';
    panel.style.display = isHidden ? 'block' : 'none';

    if (isHidden) {
      document.getElementById('maintDate').value = RF.utils.getTodayIso();
      updateMaintDocBadge(document.getElementById('maintDoc').value);
    }
  }

  function handleNewMaintenance(e) {
    e.preventDefault();
    const prop = RF.store.getPropertyById(RF.state.activePropertyDetailsId);
    if (!prop) return;

    if (!prop.maintenances) prop.maintenances = [];

    const newMaint = {
      id: RF.utils.generateId('maint'),
      date: document.getElementById('maintDate').value,
      description: document.getElementById('maintDesc').value.trim(),
      cost: parseFloat(document.getElementById('maintCost').value) || 0,
      responsible: document.getElementById('maintResponsible').value,
      status: document.getElementById('maintStatus').value,
      doc: document.getElementById('maintDoc').value.trim()
    };

    prop.maintenances.push(newMaint);
    RF.store.saveProperties();

    document.getElementById('newMaintForm').reset();
    updateMaintDocBadge('');
    document.getElementById('newMaintPanel').style.display = 'none';

    renderMaintenanceList(prop);
    RF.app.render();
    RF.utils.showToast('Reparo registrado com sucesso!', 'success');
  }

  function deleteMaintenance(maintId) {
    const prop = RF.store.getPropertyById(RF.state.activePropertyDetailsId);
    if (!prop || !prop.maintenances) return;

    if (confirm('Deseja remover este registro de manutenção?')) {
      const target = prop.maintenances.find(m => m.id === maintId);
      if (target && RF.files.isFileRef(target.doc)) {
        RF.files.deleteFile(target.doc);
      }
      prop.maintenances = prop.maintenances.filter(m => m.id !== maintId);
      RF.store.saveProperties();
      renderMaintenanceList(prop);
      RF.app.render();
      RF.utils.showToast('Registro de manutenção removido.', 'info');
    }
  }

  /* ==================== VISUALIZADOR DE DOCUMENTOS ==================== */

  function openCustomDocPreview(title, docPath, docRef) {
    const { escapeHtml } = RF.utils;
    revokeActiveObjectUrl();

    document.getElementById('docPreviewTitle').textContent = title;
    document.getElementById('docPreviewSub').textContent = docRef || 'Documento cadastrado';

    const container = document.getElementById('docViewerContent');
    if (!container) return;

    const modal = document.getElementById('docPreviewModal');

    if (docPath && RF.files.isFileRef(docPath)) {
      const isDrive = RF.files.isDriveFileRef && RF.files.isDriveFileRef(docPath);
      container.innerHTML = `<p style="color: var(--text-secondary);">${isDrive ? 'Carregando arquivo do Google Drive...' : 'Carregando arquivo do armazenamento local...'}</p>`;
      modal.style.display = 'flex';

      RF.files.getFile(docPath).then(record => {
        if (!record || !record.blob) {
          container.innerHTML = isDrive
            ? `
              <h4 style="color: var(--text-primary);">Arquivo não encontrado no Google Drive</h4>
              <p style="font-size: 0.85rem; color: var(--text-muted);">
                O anexo não foi encontrado na pasta <code>RentFlow/anexos</code> do seu Google Drive ou foi removido.
              </p>`
            : `
              <h4 style="color: var(--text-primary);">Arquivo não encontrado neste navegador</h4>
              <p style="font-size: 0.85rem; color: var(--text-muted);">
                Anexos locais são armazenados no IndexedDB deste dispositivo e não são transferidos em backups JSON.
              </p>`;
          return;
        }

        const objUrl = URL.createObjectURL(record.blob);
        activeObjectUrl = objUrl;
        const mime = record.type || '';
        const nameLower = (record.name || '').toLowerCase();
        const isImage = mime.startsWith('image/');
        const isPdf = mime === 'application/pdf' || nameLower.endsWith('.pdf');

        let previewHtml = '';
        if (isImage) {
          previewHtml = `<img class="doc-preview-img" src="${objUrl}" alt="${escapeHtml(record.name)}">`;
        } else if (isPdf) {
          previewHtml = `<iframe class="doc-preview-frame" src="${objUrl}" title="${escapeHtml(record.name)}"></iframe>`;
        } else {
          previewHtml = `<p style="color: var(--text-secondary);">Arquivo: <strong>${escapeHtml(record.name)}</strong></p>`;
        }

        container.innerHTML = `
          ${previewHtml}
          <div style="display: flex; gap: 10px; flex-wrap: wrap; justify-content: center;">
            <a class="btn btn-primary btn-sm" href="${objUrl}" target="_blank" rel="noopener noreferrer">Abrir em Nova Aba</a>
            <a class="btn btn-secondary btn-sm" href="${objUrl}" download="${escapeHtml(record.name || 'documento')}">Baixar Arquivo</a>
          </div>
        `;
      }).catch(() => {
        container.innerHTML = '<p style="color: #f87171;">Não foi possível carregar o arquivo anexado.</p>';
      });
      return;
    }

    if (docPath && /^https?:\/\//i.test(docPath)) {
      container.innerHTML = `
        <div class="doc-viewer-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        </div>
        <h4 style="font-size: 1.05rem; font-weight: 700; color: var(--text-primary);">${escapeHtml(title)}</h4>
        <p style="font-size: 0.85rem; color: var(--text-secondary); word-break: break-all;">${escapeHtml(docPath)}</p>
        <a class="btn btn-primary btn-sm" href="${escapeHtml(docPath)}" target="_blank" rel="noopener noreferrer">Abrir Link Externo</a>
      `;
    } else if (docPath) {
      container.innerHTML = `
        <div class="doc-viewer-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        </div>
        <div>
          <h4 style="font-size: 1.05rem; font-weight: 700; color: var(--text-primary); margin-bottom: 4px;">${escapeHtml(title)}</h4>
          <p style="font-size: 0.85rem; color: var(--text-secondary); word-break: break-all; background: var(--bg-card); padding: 8px 12px; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle); margin-top: 8px;">
            ${escapeHtml(docPath)}
          </p>
          <p style="font-size: 0.78rem; color: var(--text-muted); margin-top: 8px;">
            Navegadores bloqueiam a abertura direta de caminhos locais do computador (<code>C:\\...</code>) por segurança. Você pode copiar o caminho abaixo ou editar o cadastro para anexar o arquivo direto pelo botão <strong>Anexar</strong>.
          </p>
        </div>
        <div style="display: flex; gap: 10px; margin-top: 6px;">
          <button type="button" class="btn btn-primary btn-sm" data-action="copy-text" data-copy-text="${escapeHtml(docPath)}">
            Copiar Caminho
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
            Para anexar o PDF ou imagem, clique em <em>"Editar Dados Cadastrais"</em> e use o botão <strong>Anexar</strong>.
          </p>
        </div>
      `;
    }

    modal.style.display = 'flex';
  }

  function openDocPreview(type) {
    const prop = RF.store.getPropertyById(RF.state.activePropertyDetailsId);
    if (!prop) return;

    const isContract = type === 'contrato';
    const title = isContract ? 'Contrato de Locação' : 'Comprovante de Renda';
    const docPath = isContract ? prop.contractDoc : prop.incomeProofDoc;
    const docRef = isContract ? prop.contractNumber : prop.incomeProof;

    openCustomDocPreview(title, docPath, docRef);
  }

  function closeDocPreview() {
    revokeActiveObjectUrl();
    const modal = document.getElementById('docPreviewModal');
    if (modal) modal.style.display = 'none';
  }

  function bindEvents() {
    const closeTop = document.getElementById('closeDetailsModalBtn');
    const closeBottom = document.getElementById('btnCloseDetailsBottom');
    if (closeTop) closeTop.addEventListener('click', close);
    if (closeBottom) closeBottom.addEventListener('click', close);

    const btnEdit = document.getElementById('btnEditPropertyFromDetails');
    if (btnEdit) btnEdit.addEventListener('click', editFromDetails);

    const tabFicha = document.getElementById('pillTabFicha');
    const tabMaint = document.getElementById('pillTabMaint');
    const tabHistory = document.getElementById('pillTabHistory');
    if (tabFicha) tabFicha.addEventListener('click', () => switchTab('ficha'));
    if (tabMaint) tabMaint.addEventListener('click', () => switchTab('maint'));
    if (tabHistory) tabHistory.addEventListener('click', () => switchTab('history'));

    const btnToggleMaint = document.getElementById('btnToggleNewMaint');
    if (btnToggleMaint) btnToggleMaint.addEventListener('click', toggleNewMaintForm);

    const newMaintForm = document.getElementById('newMaintForm');
    if (newMaintForm) newMaintForm.addEventListener('submit', handleNewMaintenance);

    const maintFileInput = document.getElementById('maintDocFileInput');
    const maintDocInput = document.getElementById('maintDoc');
    const maintClearBtn = document.getElementById('maintDocClearBtn');

    if (maintFileInput && maintDocInput) {
      maintFileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        RF.files.saveFile(file).then(ref => {
          maintDocInput.value = ref;
          updateMaintDocBadge(ref, file.name);
          RF.utils.showToast('Arquivo anexado ao reparo.', 'success');
        }).catch(err => {
          RF.utils.showToast(err.message || 'Erro ao anexar arquivo.', 'danger');
        }).finally(() => {
          maintFileInput.value = '';
        });
      });
    }

    if (maintClearBtn && maintDocInput) {
      maintClearBtn.addEventListener('click', () => {
        if (RF.files.isFileRef(maintDocInput.value)) {
          RF.files.deleteFile(maintDocInput.value);
        }
        maintDocInput.value = '';
        updateMaintDocBadge('');
      });
    }

    const btnContractDoc = document.getElementById('btnViewContractDoc');
    const btnIncomeDoc = document.getElementById('btnViewIncomeDoc');
    if (btnContractDoc) btnContractDoc.addEventListener('click', () => openDocPreview('contrato'));
    if (btnIncomeDoc) btnIncomeDoc.addEventListener('click', () => openDocPreview('comprovante'));

    const closeDocTop = document.getElementById('closeDocPreviewTopBtn');
    const closeDocBottom = document.getElementById('closeDocPreviewBottomBtn');
    if (closeDocTop) closeDocTop.addEventListener('click', closeDocPreview);
    if (closeDocBottom) closeDocBottom.addEventListener('click', closeDocPreview);
  }

  RF.modals = RF.modals || {};
  RF.modals.propertyDetails = {
    open,
    close,
    deleteMaintenance,
    openCustomDocPreview,
    closeDocPreview,
    bindEvents
  };
})(window.RentFlow = window.RentFlow || {});
