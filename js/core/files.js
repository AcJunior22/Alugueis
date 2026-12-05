/**
 * RentFlow - Armazenamento de Anexos (PDFs e Imagens)
 * Suporta armazenamento local (IndexedDB: idb://) e no Google Drive (gdrive://)
 */
(function (RF) {
  'use strict';

  const DB_NAME = 'rentflow_files_db';
  const DB_VERSION = 1;
  const STORE_NAME = 'files';
  const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15 MB

  let dbPromise = null;
  const driveBlobCache = new Map();

  function isLocalFileRef(val) {
    return typeof val === 'string' && val.startsWith('idb://');
  }

  function isDriveFileRef(val) {
    return typeof val === 'string' && val.startsWith('gdrive://');
  }

  function isFileRef(val) {
    return isLocalFileRef(val) || isDriveFileRef(val);
  }

  function extractDriveFileInfo(ref) {
    if (!isDriveFileRef(ref)) return { fileId: '', fileName: 'documento' };
    const rest = ref.slice(9);
    const slashIdx = rest.indexOf('/');
    if (slashIdx === -1) {
      return { fileId: rest, fileName: 'documento' };
    }
    return {
      fileId: rest.slice(0, slashIdx),
      fileName: rest.slice(slashIdx + 1) || 'documento'
    };
  }

  function extractId(refOrId) {
    if (!refOrId) return '';
    if (isLocalFileRef(refOrId)) return refOrId.slice(6);
    if (isDriveFileRef(refOrId)) return extractDriveFileInfo(refOrId).fileId;
    return String(refOrId);
  }

  function clearDriveCache() {
    driveBlobCache.clear();
  }

  function openDb() {
    if (dbPromise) return dbPromise;

    dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('Armazenamento de arquivos (IndexedDB) indisponível neste navegador.'));
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        dbPromise = null;
        reject(request.error || new Error('Não foi possível abrir o banco de arquivos local.'));
      };
    });

    return dbPromise;
  }

  function saveLocalFile(file) {
    const id = RF.utils.generateId('file');
    const record = {
      id,
      name: file.name || 'documento',
      type: file.type || 'application/octet-stream',
      size: file.size || 0,
      blob: file,
      createdAt: new Date().toISOString()
    };

    return openDb().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(record);

      req.onsuccess = () => resolve(`idb://${id}`);
      req.onerror = () => reject(req.error || new Error('Erro ao salvar arquivo no navegador.'));
    }));
  }

  function getLocalFile(refOrId) {
    const id = extractId(refOrId);
    if (!id) return Promise.resolve(null);

    return openDb().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(id);

      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error || new Error('Erro ao ler arquivo do navegador.'));
    }));
  }

  function saveFile(file) {
    if (!file) {
      return Promise.reject(new Error('Nenhum arquivo selecionado.'));
    }
    if (file.size > MAX_FILE_BYTES) {
      return Promise.reject(new Error('O arquivo excede o limite de 15 MB.'));
    }

    if (RF.drive && RF.drive.isConnected()) {
      return RF.drive.uploadFile(file).then(ref => {
        driveBlobCache.set(ref, {
          name: file.name || 'documento',
          type: file.type || 'application/octet-stream',
          size: file.size || 0,
          blob: file
        });
        return ref;
      });
    }

    return saveLocalFile(file);
  }

  function getFile(refOrId) {
    if (!refOrId) return Promise.resolve(null);

    if (isDriveFileRef(refOrId)) {
      if (driveBlobCache.has(refOrId)) {
        return Promise.resolve(driveBlobCache.get(refOrId));
      }
      if (!RF.drive || !RF.drive.isConnected()) {
        return Promise.reject(new Error('Conecte-se ao Google Drive para visualizar este anexo.'));
      }
      const info = extractDriveFileInfo(refOrId);
      return RF.drive.downloadFile(info.fileId, info.fileName).then(record => {
        if (record) {
          driveBlobCache.set(refOrId, record);
        }
        return record;
      });
    }

    return getLocalFile(refOrId);
  }

  function deleteFile(refOrId) {
    if (!isFileRef(refOrId)) return Promise.resolve();

    if (isDriveFileRef(refOrId)) {
      driveBlobCache.delete(refOrId);
      if (RF.drive && RF.drive.isConnected()) {
        const info = extractDriveFileInfo(refOrId);
        return RF.drive.deleteFile(info.fileId);
      }
      return Promise.resolve();
    }

    const id = extractId(refOrId);
    if (!id) return Promise.resolve();

    return openDb().then((db) => new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);

      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
    })).catch(() => {});
  }

  function migrateLocalFileToDrive(ref) {
    if (!isLocalFileRef(ref)) return Promise.resolve(ref);
    if (!RF.drive || !RF.drive.isConnected()) {
      return Promise.reject(new Error('Google Drive não está conectado.'));
    }

    return getLocalFile(ref).then(record => {
      if (!record || !record.blob) {
        return ref;
      }
      const fileObj = typeof File === 'function'
        ? new File([record.blob], record.name || 'documento', { type: record.type || 'application/octet-stream' })
        : record.blob;
      if (!fileObj.name) {
        fileObj.name = record.name || 'documento';
      }
      return RF.drive.uploadFile(fileObj).then(driveRef => {
        driveBlobCache.set(driveRef, {
          name: record.name || 'documento',
          type: record.type || 'application/octet-stream',
          size: record.size || 0,
          blob: record.blob
        });
        return driveRef;
      });
    });
  }

  function clearAllFiles() {
    clearDriveCache();
    return openDb().then((db) => new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.clear();

      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
    })).catch(() => {});
  }

  RF.files = {
    MAX_FILE_BYTES,
    isFileRef,
    isLocalFileRef,
    isDriveFileRef,
    extractId,
    saveFile,
    getFile,
    deleteFile,
    migrateLocalFileToDrive,
    clearDriveCache,
    clearAllFiles
  };
})(window.RentFlow = window.RentFlow || {});
