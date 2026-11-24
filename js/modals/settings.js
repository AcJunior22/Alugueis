/**
 * RentFlow - Modal de Configurações do Locador, Pix e Backup/Restauração JSON
 */
(function (RF) {
  'use strict';

  function applySettingsToUI() {
    const settings = RF.state.settings || {};
    const name = settings.landlordName || 'Antonio';
    const role = settings.landlordRole || 'Proprietário';

    const avatarEl = document.getElementById('sidebarUserAvatar');
    const nameEl = document.getElementById('sidebarUserName');
    const roleEl = document.getElementById('sidebarUserRole');

    if (avatarEl) avatarEl.textContent = RF.utils.getInitials(name);
    if (nameEl) nameEl.textContent = name;
    if (roleEl) roleEl.textContent = role;
  }

  function open() {
    const modal = document.getElementById('settingsModal');
    if (!modal) return;

    const settings = RF.state.settings || {};
    document.getElementById('setLandlordName').value = settings.landlordName || 'Antonio';
    document.getElementById('setLandlordRole').value = settings.landlordRole || 'Proprietário';
    document.getElementById('setLandlordDoc').value = settings.landlordDoc || '';
    document.getElementById('setCity').value = settings.city || 'São Paulo';
    document.getElementById('setPixKey').value = settings.pixKey || '';

    modal.style.display = 'flex';
  }

  function close() {
    const modal = document.getElementById('settingsModal');
    if (modal) modal.style.display = 'none';
  }

  function handleSave(e) {
    e.preventDefault();
    RF.state.settings = {
      landlordName: document.getElementById('setLandlordName').value.trim() || 'Antonio',
      landlordRole: document.getElementById('setLandlordRole').value.trim() || 'Proprietário',
      landlordDoc: document.getElementById('setLandlordDoc').value.trim(),
      city: document.getElementById('setCity').value.trim() || 'São Paulo',
      pixKey: document.getElementById('setPixKey').value.trim()
    };
    RF.store.saveSettings();
    applySettingsToUI();
    close();
    RF.utils.showToast('Configurações salvas com sucesso!', 'success');
  }

  function handleExportBackup() {
    try {
      const payload = RF.store.exportBackupData();
      const json = JSON.stringify(payload, null, 2);
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = `rentflow-backup-${RF.utils.getTodayIso()}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);
      RF.utils.showToast('Backup JSON exportado com sucesso!', 'success');
    } catch (err) {
      RF.utils.showToast('Erro ao gerar arquivo de backup.', 'danger');
    }
  }

  function handleImportFile(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        const propCount = Array.isArray(parsed.properties) ? parsed.properties.length : 0;
        const bldCount = Array.isArray(parsed.buildings) ? parsed.buildings.length : 0;

        if (!confirm(`Importar backup com ${bldCount} prédio(s) e ${propCount} imóvel(is)? Os dados atuais serão substituídos.`)) {
          return;
        }

        RF.store.importBackupData(parsed);
        applySettingsToUI();
        close();
        RF.app.render();
        RF.utils.showToast('Backup importado e restaurado com sucesso!', 'success');
      } catch (err) {
        RF.utils.showToast(err.message || 'Arquivo de backup inválido.', 'danger');
      } finally {
        e.target.value = '';
      }
    };
    reader.onerror = () => {
      RF.utils.showToast('Não foi possível ler o arquivo selecionado.', 'danger');
      e.target.value = '';
    };
    reader.readAsText(file, 'utf-8');
  }

  function bindEvents() {
    const closeTop = document.getElementById('closeSettingsTopBtn');
    const cancelBtn = document.getElementById('cancelSettingsBtn');
    const form = document.getElementById('settingsForm');
    const exportBtn = document.getElementById('btnExportBackup');
    const triggerImportBtn = document.getElementById('btnTriggerImportBackup');
    const importInput = document.getElementById('importBackupInput');

    if (closeTop) closeTop.addEventListener('click', close);
    if (cancelBtn) cancelBtn.addEventListener('click', close);
    if (form) form.addEventListener('submit', handleSave);
    if (exportBtn) exportBtn.addEventListener('click', handleExportBackup);
    if (triggerImportBtn && importInput) {
      triggerImportBtn.addEventListener('click', () => importInput.click());
      importInput.addEventListener('change', handleImportFile);
    }
  }

  RF.modals = RF.modals || {};
  RF.modals.settings = {
    open,
    close,
    applySettingsToUI,
    bindEvents
  };
})(window.RentFlow = window.RentFlow || {});
