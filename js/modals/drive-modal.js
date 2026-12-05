/**
 * RentFlow - Modal de Conexão, Conflitos e Status do Google Drive
 */
(function (RF) {
  'use strict';

  const AUTO_CHECK_COOLDOWN_MS = 15000;
  let lastAutoCheckAt = 0;

  function formatSyncTimestamp(iso) {
    if (!iso) return 'Ainda não sincronizado nesta sessão.';
    try {
      const dt = new Date(iso);
      return `Última sincronização: ${dt.toLocaleDateString('pt-BR')} às ${dt.toLocaleTimeString('pt-BR')}`;
    } catch (err) {
      return `Última sincronização: ${iso}`;
    }
  }

  function updateHeaderStatusPill(snapshot) {
    const btn = document.getElementById('driveStatusBtn');
    const textEl = document.getElementById('driveStatusText');
    if (!btn || !textEl) return;

    const st = snapshot || (RF.drive ? RF.drive.getState() : { syncStatus: 'local' });
    btn.classList.remove('status-local', 'status-synced', 'status-syncing', 'status-conflict', 'status-error');

    if (RF.drive && (st.connected || st.hasSessionFlag)) {
      if (st.syncStatus === 'conflict') {
        btn.classList.add('status-conflict');
        textEl.textContent = 'Conflito Drive';
      } else if (st.syncStatus === 'syncing') {
        btn.classList.add('status-syncing');
        textEl.textContent = 'Salvando Drive...';
      } else if (st.syncStatus === 'error' || !st.connected) {
        btn.classList.add('status-error');
        textEl.textContent = 'Reconectar Drive';
      } else {
        btn.classList.add('status-synced');
        textEl.textContent = 'Drive Sincronizado';
      }
      btn.title = st.user ? `Google Drive: ${st.user.email}` : 'Conectado ao Google Drive';
    } else {
      btn.classList.add('status-local');
      textEl.textContent = 'Modo Local';
      btn.title = 'Dados salvos apenas neste dispositivo. Clique para conectar ao Google Drive.';
    }
  }

  function renderConfigSection() {
    if (!RF.driveConfig) return;
    const cfg = RF.driveConfig.getDriveConfig();
    const input = document.getElementById('cfgGoogleClientId');
    const badge = document.getElementById('driveConfigSourceBadge');
    const info = document.getElementById('driveConfigSourceInfo');
    const clearBtn = document.getElementById('cfgClearDriveConfigBtn');
    const details = document.getElementById('driveConfigDetails');

    if (input) input.value = cfg.googleClientId || '';

    if (badge) {
      if (cfg.source === 'file') {
        badge.className = 'badge badge-success';
        badge.textContent = 'Configurado no projeto';
      } else if (cfg.source === 'localStorage') {
        badge.className = 'badge badge-info';
        badge.textContent = 'Configurado neste navegador';
      } else {
        badge.className = 'badge badge-warning';
        badge.textContent = 'Não configurado';
      }
    }

    if (info) {
      if (cfg.source === 'file') {
        info.textContent = 'O Client ID já está salvo em js/core/drive-config.js (todos os seus aparelhos já podem conectar).';
      } else {
        info.innerHTML = 'Cole o Client ID (Aplicativo da Web) criado no Google Cloud Console (veja o guia em <code>GOOGLE_DRIVE_SETUP.md</code>).';
      }
    }

    if (clearBtn) {
      clearBtn.style.display = cfg.source === 'localStorage' ? 'inline-flex' : 'none';
    }
    if (details && cfg.source === 'none') {
      details.open = true;
    }
  }

  function renderModal() {
    if (!RF.drive) return;
    const st = RF.drive.getState();

    const fileWarn = document.getElementById('driveFileProtocolWarning');
    if (fileWarn) {
      fileWarn.style.display = st.isFileProtocol ? 'block' : 'none';
    }

    const showConnected = st.connected || st.hasSessionFlag;
    const connSec = document.getElementById('driveConnectedSection');
    const discSec = document.getElementById('driveDisconnectedSection');
    if (connSec) connSec.style.display = showConnected ? 'block' : 'none';
    if (discSec) discSec.style.display = showConnected ? 'none' : 'block';

    renderConfigSection();

    if (!showConnected) return;

    const nameEl = document.getElementById('driveUserName');
    const emailEl = document.getElementById('driveUserEmail');
    const badgeEl = document.getElementById('driveSyncStateBadge');
    const reconnectBtn = document.getElementById('driveReconnectBtn');
    const lastSyncEl = document.getElementById('driveLastSyncText');
    const folderLink = document.getElementById('driveOpenFolderLink');
    const conflictBanner = document.getElementById('driveConflictBanner');
    const migrateCard = document.getElementById('driveMigrateCard');

    if (nameEl) nameEl.textContent = (st.user && st.user.name) || 'Conta Google';
    if (emailEl) emailEl.textContent = (st.user && st.user.email) || '—';

    if (badgeEl) {
      if (st.syncStatus === 'conflict') {
        badgeEl.className = 'badge badge-warning';
        badgeEl.textContent = 'Conflito Detectado';
      } else if (st.syncStatus === 'syncing') {
        badgeEl.className = 'badge badge-info';
        badgeEl.textContent = 'Sincronizando...';
      } else if (st.syncStatus === 'error' || !st.connected) {
        badgeEl.className = 'badge badge-danger';
        badgeEl.textContent = 'Sessão Expirada / Erro';
      } else {
        badgeEl.className = 'badge badge-success';
        badgeEl.textContent = 'Sincronizado';
      }
    }

    if (reconnectBtn) {
      reconnectBtn.style.display = (!st.connected || st.syncStatus === 'error') ? 'inline-flex' : 'none';
    }

    if (lastSyncEl) {
      lastSyncEl.textContent = st.lastSyncError
        ? `${formatSyncTimestamp(st.lastSyncAt)} • ${st.lastSyncError}`
        : formatSyncTimestamp(st.lastSyncAt);
    }

    if (folderLink) {
      folderLink.href = st.folderId
        ? `https://drive.google.com/drive/folders/${encodeURIComponent(st.folderId)}`
        : 'https://drive.google.com/drive/my-drive';
    }

    if (conflictBanner) {
      conflictBanner.style.display = st.syncStatus === 'conflict' ? 'block' : 'none';
    }

    if (migrateCard && RF.store && RF.store.hasLocalSavedData) {
      migrateCard.style.display = RF.store.hasLocalSavedData() ? 'block' : 'none';
    }
  }

  function open() {
    const modal = document.getElementById('driveModal');
    if (!modal) return;
    renderModal();
    modal.style.display = 'flex';
  }

  function close() {
    const modal = document.getElementById('driveModal');
    if (modal) modal.style.display = 'none';
  }

  async function handleConnect(isReconnect) {
    if (!RF.drive.isConfigured()) {
      const details = document.getElementById('driveConfigDetails');
      if (details) details.open = true;
      RF.utils.showToast('Informe primeiro o Google OAuth Client ID abaixo.', 'info');
      return;
    }

    const btn = document.getElementById(isReconnect ? 'driveReconnectBtn' : 'driveConnectBtn');
    if (btn) btn.disabled = true;

    try {
      const result = await RF.drive.connect({
        promptMode: isReconnect ? 'consent' : 'select_account consent'
      });

      if (result.reconnected) {
        if (RF.drive.getState().hasPendingChanges) {
          await RF.drive.pushToDrive(false);
        }
        RF.utils.showToast('Sessão Google reconectada!', 'success');
      } else if (!result.existed) {
        const hasLocal = RF.store.hasLocalSavedData && RF.store.hasLocalSavedData();
        if (hasLocal && confirm('Nenhum arquivo do RentFlow foi encontrado ainda no seu Google Drive. Deseja enviar os imóveis, cobranças e anexos salvos localmente neste aparelho para o Drive?')) {
          const stats = await RF.drive.importLocalDataToDrive();
          RF.utils.showToast(`Dados enviados para o Google Drive (${stats.propertiesCount} imóvel(is) e ${stats.migratedFiles} anexo(s))!`, 'success');
        } else {
          if (!hasLocal) {
            RF.store.loadState();
          }
          await RF.drive.pushToDrive(true);
          RF.utils.showToast('Pasta RentFlow criada no seu Google Drive!', 'success');
        }
      } else {
        RF.utils.showToast('Dados carregados do seu Google Drive!', 'success');
      }

      RF.app.render();
      renderModal();
    } catch (err) {
      renderModal();
      RF.utils.showToast(err.message || 'Não foi possível conectar ao Google Drive.', 'danger');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  async function handleDisconnect() {
    if (RF.drive.getState().hasPendingChanges) {
      if (!confirm('Há alterações ainda não enviadas ao Google Drive. Deseja desconectar mesmo assim?')) {
        return;
      }
    }
    await RF.drive.disconnect();
    RF.store.loadState();
    RF.app.render();
    renderModal();
    RF.utils.showToast('Desconectado do Google Drive. Exibindo dados locais.', 'info');
  }

  async function runAutoCheck() {
    if (!RF.drive || !RF.drive.isConnected()) return;
    const now = Date.now();
    if (now - lastAutoCheckAt < AUTO_CHECK_COOLDOWN_MS) return;
    lastAutoCheckAt = now;

    const res = await RF.drive.checkForRemoteUpdates();
    if (res && res.updated) {
      RF.app.render();
      const modal = document.getElementById('driveModal');
      if (modal && modal.style.display === 'flex') {
        renderModal();
      }
      RF.utils.showToast('Atualização recebida do Google Drive!', 'info');
    }
  }

  function bootstrap() {
    if (RF.drive) {
      RF.drive.onStatusChange((snapshot) => {
        updateHeaderStatusPill(snapshot);
        const modal = document.getElementById('driveModal');
        if (modal && modal.style.display === 'flex') {
          renderModal();
        }
      });
    }

    RF.store.loadState();
    RF.app.render();
    updateHeaderStatusPill();
  }

  function bindEvents() {
    const closeTop = document.getElementById('closeDriveModalTopBtn');
    const closeBottom = document.getElementById('closeDriveModalBottomBtn');
    if (closeTop) closeTop.addEventListener('click', close);
    if (closeBottom) closeBottom.addEventListener('click', close);

    const connectBtn = document.getElementById('driveConnectBtn');
    const reconnectBtn = document.getElementById('driveReconnectBtn');
    const disconnectBtn = document.getElementById('driveDisconnectBtn');
    const pullBtn = document.getElementById('drivePullBtn');
    const pushBtn = document.getElementById('drivePushBtn');
    const resolvePullBtn = document.getElementById('driveResolvePullBtn');
    const resolvePushBtn = document.getElementById('driveResolvePushBtn');
    const migrateBtn = document.getElementById('driveMigrateLocalBtn');
    const cfgForm = document.getElementById('driveConfigForm');
    const cfgClearBtn = document.getElementById('cfgClearDriveConfigBtn');

    if (connectBtn) connectBtn.addEventListener('click', () => handleConnect(false));
    if (reconnectBtn) reconnectBtn.addEventListener('click', () => handleConnect(true));
    if (disconnectBtn) disconnectBtn.addEventListener('click', handleDisconnect);

    if (pullBtn) {
      pullBtn.addEventListener('click', async () => {
        if (RF.drive.getState().hasPendingChanges) {
          if (!confirm('Baixar do Drive irá descartar alterações ainda não enviadas nesta sessão. Continuar?')) {
            return;
          }
        }
        try {
          const res = await RF.drive.pullFromDrive();
          RF.app.render();
          renderModal();
          RF.utils.showToast(res.existed ? 'Dados atualizados a partir do Google Drive!' : 'Ainda não há arquivo salvo no Drive.', 'success');
        } catch (err) {
          RF.utils.showToast(err.message || 'Erro ao baixar do Drive.', 'danger');
        }
      });
    }

    if (pushBtn) {
      pushBtn.addEventListener('click', async () => {
        try {
          const res = await RF.drive.pushToDrive(false);
          renderModal();
          if (!res || !res.conflict) {
            RF.utils.showToast('Dados salvos no Google Drive!', 'success');
          }
        } catch (err) {
          // Toast já exibido por pushToDrive
        }
      });
    }

    if (resolvePullBtn) {
      resolvePullBtn.addEventListener('click', async () => {
        try {
          await RF.drive.pullFromDrive();
          RF.app.render();
          renderModal();
          RF.utils.showToast('Versão mais recente do Google Drive carregada!', 'success');
        } catch (err) {
          RF.utils.showToast(err.message || 'Erro ao baixar versão do Drive.', 'danger');
        }
      });
    }

    if (resolvePushBtn) {
      resolvePushBtn.addEventListener('click', async () => {
        if (!confirm('Isso substituirá o arquivo do Google Drive pela versão atual desta tela. Confirmar?')) return;
        try {
          await RF.drive.pushToDrive(true);
          renderModal();
          RF.utils.showToast('Sua versão foi salva no Google Drive!', 'success');
        } catch (err) {
          // Toast já exibido por pushToDrive
        }
      });
    }

    if (migrateBtn) {
      migrateBtn.addEventListener('click', async () => {
        if (!confirm('Enviar os imóveis, prédios, cobranças e anexos salvos localmente neste navegador para o Google Drive? O arquivo do Drive será atualizado com esses dados.')) {
          return;
        }
        migrateBtn.disabled = true;
        migrateBtn.textContent = 'Enviando dados e anexos...';
        try {
          const stats = await RF.drive.importLocalDataToDrive();
          RF.app.render();
          renderModal();
          RF.utils.showToast(`Enviado para o Drive: ${stats.propertiesCount} imóvel(is) e ${stats.migratedFiles} anexo(s)!`, 'success');
        } catch (err) {
          RF.utils.showToast(err.message || 'Erro ao enviar dados locais.', 'danger');
        } finally {
          migrateBtn.disabled = false;
          migrateBtn.textContent = 'Enviar Dados Locais para o Drive';
        }
      });
    }

    if (cfgForm) {
      cfgForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const clientId = document.getElementById('cfgGoogleClientId').value.trim();
        try {
          RF.driveConfig.saveLocalDriveConfig(clientId);
          renderConfigSection();
          updateHeaderStatusPill();
          RF.utils.showToast('Google Client ID salvo! Clique em "Entrar com Google Drive".', 'success');
        } catch (err) {
          RF.utils.showToast(err.message || 'Client ID inválido.', 'danger');
        }
      });
    }

    if (cfgClearBtn) {
      cfgClearBtn.addEventListener('click', () => {
        if (!confirm('Remover o Google Client ID salvo neste navegador?')) return;
        RF.driveConfig.clearLocalDriveConfig();
        renderConfigSection();
        updateHeaderStatusPill();
        RF.utils.showToast('Client ID local removido.', 'info');
      });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        runAutoCheck();
      }
    });
    window.addEventListener('focus', runAutoCheck);
  }

  RF.modals = RF.modals || {};
  RF.modals.drive = {
    bootstrap,
    open,
    close,
    bindEvents,
    updateHeaderStatusPill
  };
})(window.RentFlow = window.RentFlow || {});
