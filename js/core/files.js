/**
 * RentFlow - Armazenamento Local de Anexos (PDFs e Imagens) via IndexedDB
 */
(function (RF) {
  'use strict';

  const DB_NAME = 'rentflow_files_db';
  const DB_VERSION = 1;
  const STORE_NAME = 'files';
  const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15 MB

  let dbPromise = null;

  function isFileRef(val) {
    return typeof val === 'string' && val.startsWith('idb://');
  }

  function extractId(refOrId) {
    if (!refOrId) return '';
    return isFileRef(refOrId) ? refOrId.slice(6) : String(refOrId);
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

  function saveFile(file) {
    if (!file) {
      return Promise.reject(new Error('Nenhum arquivo selecionado.'));
    }
    if (file.size > MAX_FILE_BYTES) {
      return Promise.reject(new Error('O arquivo excede o limite de 15 MB.'));
    }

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

  function getFile(refOrId) {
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

  function deleteFile(refOrId) {
    if (!isFileRef(refOrId)) return Promise.resolve();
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

  function clearAllFiles() {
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
    extractId,
    saveFile,
    getFile,
    deleteFile,
    clearAllFiles
  };
})(window.RentFlow = window.RentFlow || {});
