/**
 * RentFlow - Cliente Google Drive (OAuth 2.0 GIS + Drive API v3 + Detecção de Conflitos)
 */
(function (RF) {
  'use strict';

  const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
  const SCOPES = [
    DRIVE_SCOPE,
    'https://www.googleapis.com/auth/userinfo.email',
    'https://www.googleapis.com/auth/userinfo.profile'
  ].join(' ');

  const DRIVE_FILES_API = 'https://www.googleapis.com/drive/v3/files';
  const DRIVE_UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3/files';
  const USERINFO_API = 'https://www.googleapis.com/oauth2/v3/userinfo';
  const SAVE_DEBOUNCE_MS = 1200;

  const driveState = {
    configured: false,
    gisAvailable: false,
    connected: false,
    user: null,
    folderId: null,
    attachmentsFolderId: null,
    remoteFileId: null,
    remoteModifiedTime: null,
    remoteRevision: 0,
    syncStatus: 'local', // 'local' | 'synced' | 'syncing' | 'conflict' | 'error'
    lastSyncAt: null,
    lastSyncError: '',
    hasPendingChanges: false
  };

  let accessToken = '';
  let tokenExpiresAt = 0;
  let tokenClient = null;
  let tokenClientSignature = '';
  let saveTimer = null;
  let pushQueue = Promise.resolve();
  let suppressSchedule = false;
  let needsConsentPrompt = false;

  const statusListeners = new Set();

  function notifyStatusChange() {
    const snapshot = getState();
    statusListeners.forEach(cb => {
      try {
        cb(snapshot);
      } catch (err) {
        console.error('Erro em listener do Google Drive:', err);
      }
    });
  }

  function onStatusChange(cb) {
    if (typeof cb === 'function') {
      statusListeners.add(cb);
    }
    return () => statusListeners.delete(cb);
  }

  function refreshAvailability() {
    driveState.configured = Boolean(RF.driveConfig && RF.driveConfig.isConfigured());
    driveState.gisAvailable = Boolean(
      window.google &&
      window.google.accounts &&
      window.google.accounts.oauth2 &&
      typeof window.google.accounts.oauth2.initTokenClient === 'function'
    );
  }

  function getState() {
    refreshAvailability();
    return {
      configured: driveState.configured,
      gisAvailable: driveState.gisAvailable,
      connected: isConnected(),
      hasSessionFlag: driveState.connected,
      user: driveState.user ? Object.assign({}, driveState.user) : null,
      folderId: driveState.folderId,
      attachmentsFolderId: driveState.attachmentsFolderId,
      remoteFileId: driveState.remoteFileId,
      remoteModifiedTime: driveState.remoteModifiedTime,
      remoteRevision: driveState.remoteRevision,
      syncStatus: driveState.syncStatus,
      lastSyncAt: driveState.lastSyncAt,
      lastSyncError: driveState.lastSyncError,
      hasPendingChanges: driveState.hasPendingChanges,
      isFileProtocol: window.location.protocol === 'file:'
    };
  }

  function isConfigured() {
    return Boolean(RF.driveConfig && RF.driveConfig.isConfigured());
  }

  function isConnected() {
    return Boolean(accessToken && driveState.connected && Date.now() < tokenExpiresAt);
  }

  function clearPendingTimer() {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
  }

  function handleExpiredToken() {
    accessToken = '';
    tokenExpiresAt = 0;
    driveState.syncStatus = 'error';
    driveState.lastSyncError = 'Sessão do Google expirou. Clique em Reconectar para continuar sincronizando.';
    notifyStatusChange();
  }

  async function driveFetch(url, options) {
    if (!accessToken) {
      throw new Error('Não conectado ao Google Drive.');
    }
    if (Date.now() >= tokenExpiresAt) {
      handleExpiredToken();
      throw new Error('Sessão do Google expirou. Reconecte sua conta para salvar.');
    }

    const opts = Object.assign({}, options);
    const headers = new Headers(opts.headers || {});
    headers.set('Authorization', `Bearer ${accessToken}`);
    opts.headers = headers;

    const res = await fetch(url, opts);
    if (res.status === 401) {
      handleExpiredToken();
      throw new Error('Sessão do Google expirou. Clique em Reconectar.');
    }
    return res;
  }

  async function parseDriveError(res, fallbackMsg) {
    try {
      const data = await res.json();
      if (data && data.error && data.error.message) {
        const msg = String(data.error.message);
        if (msg.toLowerCase().includes('insufficient authentication scopes')) {
          return 'Permissão insuficiente para o Google Drive. Na janela do Google, marque a caixinha de acesso ao Google Drive e confirme se o escopo ".../auth/drive.file" está adicionado no Google Cloud Console.';
        }
        return msg;
      }
    } catch (err) {
      // Ignora erro de parse
    }
    return `${fallbackMsg} (HTTP ${res.status})`;
  }

  function hasGrantedDriveScope(tokenResponse) {
    if (!tokenResponse) return false;
    try {
      if (
        window.google &&
        window.google.accounts &&
        window.google.accounts.oauth2 &&
        typeof window.google.accounts.oauth2.hasGrantedAllScopes === 'function'
      ) {
        return window.google.accounts.oauth2.hasGrantedAllScopes(tokenResponse, DRIVE_SCOPE);
      }
    } catch (err) {
      // Fallback para leitura manual da string de escopos
    }
    const granted = String(tokenResponse.scope || '').split(/\s+/).filter(Boolean);
    return granted.includes(DRIVE_SCOPE);
  }

  function requestAccessToken(promptMode) {
    return new Promise((resolve, reject) => {
      if (window.location.protocol === 'file:') {
        reject(new Error('O login do Google não funciona abrindo o arquivo direto (file://). Publique no GitHub Pages/Vercel ou abra via servidor local (http://localhost).'));
        return;
      }

      refreshAvailability();
      if (!driveState.configured) {
        reject(new Error('Client ID do Google ainda não configurado.'));
        return;
      }
      if (!driveState.gisAvailable) {
        reject(new Error('Serviço de login do Google (GIS) não carregou. Verifique sua internet ou desative bloqueadores.'));
        return;
      }

      const cfg = RF.driveConfig.getDriveConfig();
      const sig = `${cfg.googleClientId}|${SCOPES}`;

      if (!tokenClient || tokenClientSignature !== sig) {
        tokenClientSignature = sig;
        tokenClient = window.google.accounts.oauth2.initTokenClient({
          client_id: cfg.googleClientId,
          scope: SCOPES,
          include_granted_scopes: true,
          callback: () => {}
        });
      }

      tokenClient.callback = (tokenResponse) => {
        if (!tokenResponse || tokenResponse.error) {
          const errDesc = tokenResponse && (tokenResponse.error_description || tokenResponse.error);
          reject(new Error(errDesc || 'Autorização Google cancelada.'));
          return;
        }
        if (!hasGrantedDriveScope(tokenResponse)) {
          needsConsentPrompt = true;
          reject(new Error('Permissão do Google Drive não concedida. Clique novamente em Conectar e marque a caixinha que autoriza o acesso ao Google Drive.'));
          return;
        }
        needsConsentPrompt = false;
        accessToken = tokenResponse.access_token;
        const expiresSec = Math.max(60, Number(tokenResponse.expires_in) || 3500);
        tokenExpiresAt = Date.now() + (expiresSec - 45) * 1000;
        resolve(accessToken);
      };

      tokenClient.error_callback = (err) => {
        reject(new Error((err && err.message) || 'Janela de login Google fechada ou bloqueada.'));
      };

      tokenClient.requestAccessToken({ prompt: promptMode || '' });
    });
  }

  async function fetchUserInfo() {
    const res = await driveFetch(USERINFO_API);
    if (!res.ok) {
      throw new Error(await parseDriveError(res, 'Não foi possível obter os dados da conta Google'));
    }
    const info = await res.json();
    driveState.user = {
      email: info.email || '',
      name: info.name || info.email || 'Conta Google',
      picture: info.picture || ''
    };
    return driveState.user;
  }

  /* ==================== PASTAS & ARQUIVO DE DADOS ==================== */

  function escapeDriveQueryValue(val) {
    return String(val || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  }

  async function findOrCreateFolder(name, parentId) {
    const safeName = escapeDriveQueryValue(name);
    let q = `name = '${safeName}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
    if (parentId) {
      q += ` and '${escapeDriveQueryValue(parentId)}' in parents`;
    } else {
      q += ` and 'root' in parents`;
    }

    const searchUrl = `${DRIVE_FILES_API}?q=${encodeURIComponent(q)}&fields=files(id,name)&pageSize=5&spaces=drive`;
    const searchRes = await driveFetch(searchUrl);
    if (!searchRes.ok) {
      throw new Error(await parseDriveError(searchRes, `Erro ao buscar pasta "${name}"`));
    }
    const searchData = await searchRes.json();
    if (Array.isArray(searchData.files) && searchData.files.length > 0) {
      return searchData.files[0].id;
    }

    const metadata = {
      name,
      mimeType: 'application/vnd.google-apps.folder'
    };
    if (parentId) {
      metadata.parents = [parentId];
    }

    const createRes = await driveFetch(`${DRIVE_FILES_API}?fields=id,name`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json;charset=utf-8' },
      body: JSON.stringify(metadata)
    });
    if (!createRes.ok) {
      throw new Error(await parseDriveError(createRes, `Erro ao criar pasta "${name}"`));
    }
    const created = await createRes.json();
    return created.id;
  }

  async function ensureAppFolders() {
    const cfg = RF.driveConfig.getDriveConfig();
    const rootFolderId = await findOrCreateFolder(cfg.folderName, null);
    const attachmentsId = await findOrCreateFolder(cfg.attachmentsFolderName, rootFolderId);
    driveState.folderId = rootFolderId;
    driveState.attachmentsFolderId = attachmentsId;
    return { rootFolderId, attachmentsId };
  }

  async function findDataFile(folderId) {
    const cfg = RF.driveConfig.getDriveConfig();
    const q = `'${escapeDriveQueryValue(folderId)}' in parents and name = '${escapeDriveQueryValue(cfg.dataFileName)}' and trashed = false`;
    const url = `${DRIVE_FILES_API}?q=${encodeURIComponent(q)}&fields=files(id,name,modifiedTime)&orderBy=modifiedTime desc&pageSize=5&spaces=drive`;
    const res = await driveFetch(url);
    if (!res.ok) {
      throw new Error(await parseDriveError(res, 'Erro ao procurar arquivo de dados no Drive'));
    }
    const data = await res.json();
    return Array.isArray(data.files) && data.files.length > 0 ? data.files[0] : null;
  }

  function buildMultipartBody(metadata, contentBlobOrString, contentType) {
    const boundary = `rf_boundary_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    const metaPart = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n`;
    const mediaHeader = `--${boundary}\r\nContent-Type: ${contentType || 'application/octet-stream'}\r\n\r\n`;
    const closing = `\r\n--${boundary}--`;
    const body = new Blob([metaPart, mediaHeader, contentBlobOrString, closing]);
    return {
      boundary,
      body
    };
  }

  async function pullFromDrive() {
    if (!driveState.folderId) {
      await ensureAppFolders();
    }

    driveState.syncStatus = 'syncing';
    driveState.lastSyncError = '';
    notifyStatusChange();

    try {
      const fileMeta = await findDataFile(driveState.folderId);
      if (!fileMeta) {
        driveState.remoteFileId = null;
        driveState.remoteModifiedTime = null;
        driveState.remoteRevision = 0;
        driveState.hasPendingChanges = false;
        driveState.syncStatus = 'synced';
        driveState.lastSyncAt = new Date().toISOString();
        notifyStatusChange();
        return { existed: false };
      }

      const contentRes = await driveFetch(`${DRIVE_FILES_API}/${encodeURIComponent(fileMeta.id)}?alt=media`);
      if (!contentRes.ok) {
        throw new Error(await parseDriveError(contentRes, 'Erro ao baixar dados do Google Drive'));
      }
      const parsed = await contentRes.json();

      driveState.remoteFileId = fileMeta.id;
      driveState.remoteModifiedTime = fileMeta.modifiedTime || null;
      driveState.remoteRevision = (parsed && parsed._syncMeta && Number(parsed._syncMeta.revision)) || 1;
      driveState.hasPendingChanges = false;
      driveState.syncStatus = 'synced';
      driveState.lastSyncAt = new Date().toISOString();

      suppressSchedule = true;
      try {
        if (RF.store && RF.store.applyDriveData) {
          RF.store.applyDriveData(parsed);
        }
      } finally {
        suppressSchedule = false;
      }

      notifyStatusChange();
      return { existed: true, fileMeta };
    } catch (err) {
      driveState.syncStatus = 'error';
      driveState.lastSyncError = err.message || 'Falha ao baixar dados do Google Drive.';
      notifyStatusChange();
      throw err;
    }
  }

  function buildPayloadForDrive() {
    const base = RF.store && RF.store.exportBackupData
      ? RF.store.exportBackupData()
      : {
          app: 'RentFlow',
          version: 2,
          exportedAt: new Date().toISOString(),
          settings: RF.state.settings || {},
          buildings: RF.state.buildings || [],
          properties: RF.state.properties || [],
          payments: RF.state.payments || {}
        };

    base._syncMeta = {
      revision: (driveState.remoteRevision || 0) + 1,
      updatedAt: new Date().toISOString()
    };
    return base;
  }

  async function getRemoteFileMetadata(fileId) {
    const url = `${DRIVE_FILES_API}/${encodeURIComponent(fileId)}?fields=id,modifiedTime,trashed`;
    const res = await driveFetch(url);
    if (res.status === 404) {
      return null;
    }
    if (!res.ok) {
      throw new Error(await parseDriveError(res, 'Erro ao verificar versão no Google Drive'));
    }
    const meta = await res.json();
    return meta && !meta.trashed ? meta : null;
  }

  function enqueuePush(taskFn) {
    pushQueue = pushQueue.then(taskFn);
    return pushQueue;
  }

  function pushToDrive(forceOverwrite) {
    clearPendingTimer();
    return enqueuePush(async () => {
      if (!isConnected()) {
        throw new Error('Sessão do Google Drive inativa ou expirada.');
      }
      if (!driveState.folderId) {
        await ensureAppFolders();
      }

      driveState.syncStatus = 'syncing';
      driveState.lastSyncError = '';
      notifyStatusChange();

      try {
        // Verifica se outro dispositivo alterou o arquivo no Drive antes de sobrescrever
        if (driveState.remoteFileId && !forceOverwrite) {
          const remoteMeta = await getRemoteFileMetadata(driveState.remoteFileId);
          if (!remoteMeta) {
            driveState.remoteFileId = null;
            driveState.remoteModifiedTime = null;
          } else if (
            driveState.remoteModifiedTime &&
            remoteMeta.modifiedTime &&
            remoteMeta.modifiedTime !== driveState.remoteModifiedTime
          ) {
            driveState.syncStatus = 'conflict';
            driveState.hasPendingChanges = true;
            driveState.lastSyncError = 'Outro dispositivo salvou uma versão mais recente no Google Drive.';
            notifyStatusChange();
            if (RF.utils && RF.utils.showToast) {
              RF.utils.showToast('Conflito detectado no Google Drive! Abra "Google Drive" no topo para escolher qual versão manter.', 'warning');
            }
            return { conflict: true };
          }
        }

        const payload = buildPayloadForDrive();
        const json = JSON.stringify(payload, null, 2);

        let resultMeta;
        if (driveState.remoteFileId) {
          const res = await driveFetch(`${DRIVE_UPLOAD_API}/${encodeURIComponent(driveState.remoteFileId)}?uploadType=media&fields=id,modifiedTime`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json;charset=utf-8' },
            body: json
          });
          if (!res.ok) {
            throw new Error(await parseDriveError(res, 'Erro ao atualizar arquivo no Google Drive'));
          }
          resultMeta = await res.json();
        } else {
          const cfg = RF.driveConfig.getDriveConfig();
          const metadata = {
            name: cfg.dataFileName,
            parents: [driveState.folderId],
            mimeType: 'application/json'
          };
          const { boundary, body } = buildMultipartBody(metadata, json, 'application/json; charset=UTF-8');
          const res = await driveFetch(`${DRIVE_UPLOAD_API}?uploadType=multipart&fields=id,modifiedTime`, {
            method: 'POST',
            headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
            body
          });
          if (!res.ok) {
            throw new Error(await parseDriveError(res, 'Erro ao criar arquivo no Google Drive'));
          }
          resultMeta = await res.json();
        }

        driveState.remoteFileId = resultMeta.id;
        driveState.remoteModifiedTime = resultMeta.modifiedTime || null;
        driveState.remoteRevision = payload._syncMeta.revision;
        driveState.hasPendingChanges = false;
        driveState.syncStatus = 'synced';
        driveState.lastSyncAt = new Date().toISOString();
        notifyStatusChange();
        return { conflict: false, fileMeta: resultMeta };
      } catch (err) {
        driveState.syncStatus = 'error';
        driveState.hasPendingChanges = true;
        driveState.lastSyncError = err.message || 'Erro ao salvar no Google Drive.';
        notifyStatusChange();
        if (RF.utils && RF.utils.showToast) {
          RF.utils.showToast(`Falha ao salvar no Google Drive: ${driveState.lastSyncError}`, 'danger');
        }
        throw err;
      }
    });
  }

  function scheduleSave() {
    if (!driveState.connected || suppressSchedule) return;

    driveState.hasPendingChanges = true;
    if (driveState.syncStatus !== 'conflict') {
      driveState.syncStatus = 'syncing';
    }
    driveState.lastSyncError = '';
    notifyStatusChange();

    clearPendingTimer();
    saveTimer = setTimeout(() => {
      saveTimer = null;
      if (driveState.syncStatus === 'conflict') return;
      pushToDrive(false).catch(() => {
        // Erro já tratado e sinalizado em pushToDrive
      });
    }, SAVE_DEBOUNCE_MS);
  }

  async function checkForRemoteUpdates() {
    if (
      !isConnected() ||
      driveState.hasPendingChanges ||
      driveState.syncStatus === 'syncing' ||
      driveState.syncStatus === 'conflict'
    ) {
      return { updated: false };
    }

    try {
      if (!driveState.folderId) {
        await ensureAppFolders();
      }
      if (!driveState.remoteFileId) {
        const found = await findDataFile(driveState.folderId);
        if (found) {
          await pullFromDrive();
          return { updated: true };
        }
        return { updated: false };
      }

      const meta = await getRemoteFileMetadata(driveState.remoteFileId);
      if (meta && meta.modifiedTime && meta.modifiedTime !== driveState.remoteModifiedTime) {
        await pullFromDrive();
        return { updated: true };
      }
      return { updated: false };
    } catch (err) {
      return { updated: false, error: err };
    }
  }

  /* ==================== CONEXÃO & DESCONEXÃO ==================== */

  async function connect(options) {
    const opts = options || {};
    const wasAlreadyConnected = driveState.connected;
    const promptMode = opts.promptMode !== undefined
      ? opts.promptMode
      : (needsConsentPrompt ? 'consent' : '');

    await requestAccessToken(promptMode);

    try {
      await fetchUserInfo();
      await ensureAppFolders();

      driveState.connected = true;
      driveState.lastSyncError = '';

      if (wasAlreadyConnected && driveState.hasPendingChanges) {
        // Reconexão após expiração de token: preserva alterações em memória e tenta enviar
        notifyStatusChange();
        return { reconnected: true, existed: Boolean(driveState.remoteFileId) };
      }

      const pullResult = await pullFromDrive();
      notifyStatusChange();
      return { reconnected: false, existed: pullResult.existed };
    } catch (err) {
      if (!wasAlreadyConnected) {
        accessToken = '';
        tokenExpiresAt = 0;
        driveState.connected = false;
        driveState.user = null;
        driveState.folderId = null;
        driveState.attachmentsFolderId = null;
        driveState.syncStatus = 'local';
        driveState.lastSyncError = err.message || '';
        notifyStatusChange();
      }
      throw err;
    }
  }

  async function disconnect() {
    clearPendingTimer();
    const tokenToRevoke = accessToken;

    accessToken = '';
    tokenExpiresAt = 0;
    driveState.connected = false;
    driveState.user = null;
    driveState.folderId = null;
    driveState.attachmentsFolderId = null;
    driveState.remoteFileId = null;
    driveState.remoteModifiedTime = null;
    driveState.remoteRevision = 0;
    driveState.syncStatus = 'local';
    driveState.lastSyncAt = null;
    driveState.lastSyncError = '';
    driveState.hasPendingChanges = false;

    if (RF.files && RF.files.clearDriveCache) {
      RF.files.clearDriveCache();
    }

    if (
      tokenToRevoke &&
      window.google &&
      window.google.accounts &&
      window.google.accounts.oauth2 &&
      typeof window.google.accounts.oauth2.revoke === 'function'
    ) {
      try {
        window.google.accounts.oauth2.revoke(tokenToRevoke, () => {});
      } catch (err) {
        // Ignora erro ao revogar token
      }
    }

    notifyStatusChange();
  }

  /* ==================== MIGRAÇÃO LOCAL -> DRIVE ==================== */

  async function migrateAttachmentsInPayload(payload) {
    let migratedFiles = 0;
    let failedFiles = 0;

    if (!RF.files || !RF.files.isLocalFileRef || !RF.files.migrateLocalFileToDrive) {
      return { migratedFiles, failedFiles };
    }

    const migrateRef = async (ref) => {
      if (!RF.files.isLocalFileRef(ref)) return ref;
      try {
        const driveRef = await RF.files.migrateLocalFileToDrive(ref);
        migratedFiles++;
        return driveRef;
      } catch (err) {
        failedFiles++;
        console.warn('Falha ao migrar anexo local para o Drive:', ref, err);
        return ref;
      }
    };

    const buildings = Array.isArray(payload.buildings) ? payload.buildings : [];
    for (let i = 0; i < buildings.length; i++) {
      const maints = Array.isArray(buildings[i].maintenances) ? buildings[i].maintenances : [];
      for (let j = 0; j < maints.length; j++) {
        if (maints[j].doc) {
          maints[j].doc = await migrateRef(maints[j].doc);
        }
      }
    }

    const properties = Array.isArray(payload.properties) ? payload.properties : [];
    for (let i = 0; i < properties.length; i++) {
      if (properties[i].contractDoc) {
        properties[i].contractDoc = await migrateRef(properties[i].contractDoc);
      }
      if (properties[i].incomeProofDoc) {
        properties[i].incomeProofDoc = await migrateRef(properties[i].incomeProofDoc);
      }
      const maints = Array.isArray(properties[i].maintenances) ? properties[i].maintenances : [];
      for (let j = 0; j < maints.length; j++) {
        if (maints[j].doc) {
          maints[j].doc = await migrateRef(maints[j].doc);
        }
      }
    }

    return { migratedFiles, failedFiles };
  }

  async function importLocalDataToDrive() {
    if (!isConnected()) {
      throw new Error('Conecte-se ao Google Drive antes de enviar dados locais.');
    }
    const localPayload = RF.store && RF.store.readLocalBackupPayload
      ? RF.store.readLocalBackupPayload()
      : null;

    if (!localPayload) {
      throw new Error('Não há dados salvos localmente neste navegador.');
    }

    const cloned = JSON.parse(JSON.stringify(localPayload));
    const fileStats = await migrateAttachmentsInPayload(cloned);

    suppressSchedule = true;
    try {
      RF.store.applyDriveData(cloned);
    } finally {
      suppressSchedule = false;
    }

    await pushToDrive(true);

    return {
      buildingsCount: (cloned.buildings || []).length,
      propertiesCount: (cloned.properties || []).length,
      migratedFiles: fileStats.migratedFiles,
      failedFiles: fileStats.failedFiles
    };
  }

  /* ==================== ANEXOS NO GOOGLE DRIVE ==================== */

  function sanitizeFilename(name) {
    const raw = String(name || 'arquivo').trim();
    const dotIdx = raw.lastIndexOf('.');
    const base = dotIdx > 0 ? raw.slice(0, dotIdx) : raw;
    const ext = dotIdx > 0 ? raw.slice(dotIdx).toLowerCase().replace(/[^a-z0-9.]/g, '') : '';

    const cleanBase = base
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 60) || 'documento';

    return `${cleanBase}${ext}`;
  }

  async function uploadFile(file) {
    if (!isConnected()) {
      throw new Error('Conecte-se ao Google Drive para enviar arquivos.');
    }
    if (!driveState.attachmentsFolderId) {
      await ensureAppFolders();
    }

    const safeName = sanitizeFilename(file.name);
    const metadata = {
      name: `${Date.now().toString(36)}_${safeName}`,
      parents: [driveState.attachmentsFolderId]
    };

    const { boundary, body } = buildMultipartBody(
      metadata,
      file,
      file.type || 'application/octet-stream'
    );

    const res = await driveFetch(`${DRIVE_UPLOAD_API}?uploadType=multipart&fields=id,name,mimeType,size`, {
      method: 'POST',
      headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
      body
    });

    if (!res.ok) {
      throw new Error(await parseDriveError(res, 'Erro ao enviar anexo para o Google Drive'));
    }

    const created = await res.json();
    return `gdrive://${created.id}/${safeName}`;
  }

  async function downloadFile(fileId, fallbackName) {
    if (!isConnected()) {
      throw new Error('Conecte-se ao Google Drive para visualizar este anexo.');
    }

    const res = await driveFetch(`${DRIVE_FILES_API}/${encodeURIComponent(fileId)}?alt=media`);
    if (res.status === 404) {
      return null;
    }
    if (!res.ok) {
      throw new Error(await parseDriveError(res, 'Erro ao baixar anexo do Google Drive'));
    }

    const blob = await res.blob();
    const displayName = fallbackName || 'documento';
    const lower = displayName.toLowerCase();
    let mimeType = blob.type || '';
    if (!mimeType || mimeType === 'application/octet-stream') {
      if (lower.endsWith('.pdf')) mimeType = 'application/pdf';
      else if (lower.endsWith('.png')) mimeType = 'image/png';
      else if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) mimeType = 'image/jpeg';
      else if (lower.endsWith('.webp')) mimeType = 'image/webp';
      else if (lower.endsWith('.gif')) mimeType = 'image/gif';
    }

    return {
      name: displayName,
      type: mimeType || 'application/octet-stream',
      size: blob.size || 0,
      blob
    };
  }

  async function deleteFile(fileId) {
    if (!isConnected() || !fileId) return;
    try {
      await driveFetch(`${DRIVE_FILES_API}/${encodeURIComponent(fileId)}`, {
        method: 'DELETE'
      });
    } catch (err) {
      console.warn('Não foi possível remover anexo do Google Drive:', err);
    }
  }

  RF.drive = {
    getState,
    isConfigured,
    isConnected,
    onStatusChange,
    connect,
    disconnect,
    pullFromDrive,
    pushToDrive,
    scheduleSave,
    checkForRemoteUpdates,
    importLocalDataToDrive,
    uploadFile,
    downloadFile,
    deleteFile
  };
})(window.RentFlow = window.RentFlow || {});
