/**
 * RentFlow - Configuração da Sincronização com Google Drive
 *
 * Cole seu Client ID OAuth 2.0 (Aplicativo da Web) do Google Cloud Console abaixo
 * para que todos os seus computadores e celulares conectem automaticamente,
 * ou informe-o pela tela "Google Drive" dentro do próprio aplicativo.
 */
(function (RF) {
  'use strict';

  const GDRIVE_CONFIG_STORAGE_KEY = 'rentflow_gdrive_config_v1';

  const driveConfig = {
    googleClientId: '887023432271-5295mv0a1ii3bl7tmsj9mppio7f0h766.apps.googleusercontent.com',
    folderName: 'RentFlow',
    dataFileName: 'rentflow-data.json',
    attachmentsFolderName: 'anexos'
  };

  function readLocalDriveConfig() {
    try {
      const raw = localStorage.getItem(GDRIVE_CONFIG_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      return {
        googleClientId: String(parsed.googleClientId || '').trim()
      };
    } catch (err) {
      return null;
    }
  }

  /**
   * Retorna a configuração efetiva (drive-config.js tem prioridade sobre localStorage)
   */
  function getDriveConfig() {
    const inlineId = String(driveConfig.googleClientId || '').trim();
    if (inlineId) {
      return {
        googleClientId: inlineId,
        folderName: driveConfig.folderName || 'RentFlow',
        dataFileName: driveConfig.dataFileName || 'rentflow-data.json',
        attachmentsFolderName: driveConfig.attachmentsFolderName || 'anexos',
        source: 'file'
      };
    }

    const stored = readLocalDriveConfig();
    if (stored && stored.googleClientId) {
      return {
        googleClientId: stored.googleClientId,
        folderName: driveConfig.folderName || 'RentFlow',
        dataFileName: driveConfig.dataFileName || 'rentflow-data.json',
        attachmentsFolderName: driveConfig.attachmentsFolderName || 'anexos',
        source: 'localStorage'
      };
    }

    return {
      googleClientId: '',
      folderName: driveConfig.folderName || 'RentFlow',
      dataFileName: driveConfig.dataFileName || 'rentflow-data.json',
      attachmentsFolderName: driveConfig.attachmentsFolderName || 'anexos',
      source: 'none'
    };
  }

  function isConfigured() {
    return Boolean(getDriveConfig().googleClientId);
  }

  function saveLocalDriveConfig(clientId) {
    const cleanId = String(clientId || '').trim();
    if (!cleanId) {
      throw new Error('Informe o Client ID do Google OAuth.');
    }
    if (!cleanId.includes('.apps.googleusercontent.com')) {
      throw new Error('Client ID inválido. Ele normalmente termina com ".apps.googleusercontent.com".');
    }
    localStorage.setItem(GDRIVE_CONFIG_STORAGE_KEY, JSON.stringify({
      googleClientId: cleanId
    }));
  }

  function clearLocalDriveConfig() {
    localStorage.removeItem(GDRIVE_CONFIG_STORAGE_KEY);
  }

  RF.driveConfig = Object.assign(driveConfig, {
    GDRIVE_CONFIG_STORAGE_KEY,
    getDriveConfig,
    isConfigured,
    saveLocalDriveConfig,
    clearLocalDriveConfig
  });
})(window.RentFlow = window.RentFlow || {});
