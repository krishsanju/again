// A simple IndexedDB wrapper
const dbName = 'dating-app-crypto';
const storeName = 'keys';

const openDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(dbName, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(storeName, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const dbRequest = (store, method, ...args) => {
  return new Promise((resolve, reject) => {
    const request = store[method](...args);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const keyAlgo = {
  name: 'ECDH',
  namedCurve: 'P-384',
};

const encryptionAlgo = 'AES-GCM';

const getKeyStorageId = (userId) => (userId ? `userKeyPair:${userId}` : 'userKeyPair');

const storeKeys = async (keyPair, userId) => {
  const db = await openDB();
  const tx = db.transaction(storeName, 'readwrite');
  const store = tx.objectStore(storeName);
  await dbRequest(store, 'put', { id: getKeyStorageId(userId), ...keyPair });
  return new Promise((resolve) => {
    tx.oncomplete = () => resolve();
  });
};

const loadKeys = async (userId) => {
  const db = await openDB();
  const tx = db.transaction(storeName, 'readonly');
  const store = tx.objectStore(storeName);
  const result = await dbRequest(store, 'get', getKeyStorageId(userId));
  return result ? { publicKey: result.publicKey, privateKey: result.privateKey } : null;
};

const generateKeys = async () => {
  return window.crypto.subtle.generateKey(keyAlgo, true, ['deriveKey']);
};

const getOrGenerateKeys = async (userId, expectedPublicKey = null) => {
  let keyPair = await loadKeys(userId);
  if (!keyPair && userId && expectedPublicKey) {
    // Migrate a legacy single-slot keypair only if it matches this user's published public key.
    const legacyKeyPair = await loadKeys(null);
    if (legacyKeyPair?.publicKey) {
      const legacyExported = await exportPublicKey(legacyKeyPair.publicKey);
      if (legacyExported === expectedPublicKey) {
        await storeKeys(legacyKeyPair, userId);
        return legacyKeyPair;
      }
    }
  }
  if (!keyPair) {
    keyPair = await generateKeys();
    await storeKeys(keyPair, userId);
  }
  return keyPair;
};

const exportPublicKey = async (publicKey) => {
  const jwk = await window.crypto.subtle.exportKey('jwk', publicKey);
  return JSON.stringify(jwk);
};

const importPublicKey = async (publicKeyStr) => {
  if (!publicKeyStr) return null;
  try {
    const jwk = JSON.parse(publicKeyStr);
    return window.crypto.subtle.importKey('jwk', jwk, keyAlgo, true, []);
  } catch (e) {
    console.error('Failed to import public key:', e);
    return null;
  }
};

const deriveSharedSecret = async (privateKey, peerPublicKey) => {
  return window.crypto.subtle.deriveKey(
    { name: 'ECDH', public: peerPublicKey },
    privateKey,
    { name: encryptionAlgo, length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
};

const encryptMessage = async (sharedKey, plaintext) => {
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const encodedText = new TextEncoder().encode(plaintext);
  const ciphertext = await window.crypto.subtle.encrypt(
    { name: encryptionAlgo, iv },
    sharedKey,
    encodedText
  );

  // Prepend IV to ciphertext for decryption.
  const ivAndCiphertext = new Uint8Array(iv.length + ciphertext.byteLength);
  ivAndCiphertext.set(iv);
  ivAndCiphertext.set(new Uint8Array(ciphertext), iv.length);

  // Return as base64 string for easy transport without spreading large buffers on the call stack
  let binary = '';
  for (let i = 0; i < ivAndCiphertext.length; i += 1) {
    binary += String.fromCharCode(ivAndCiphertext[i]);
  }
  return btoa(binary);
};

const tryDecryptMessage = async (sharedKey, base64Ciphertext) => {
  try {
    const raw = atob(base64Ciphertext);
    const ivAndCiphertext = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i += 1) {
      ivAndCiphertext[i] = raw.charCodeAt(i);
    }
    const iv = ivAndCiphertext.slice(0, 12);
    const ciphertext = ivAndCiphertext.slice(12);

    const decrypted = await window.crypto.subtle.decrypt(
      { name: encryptionAlgo, iv },
      sharedKey,
      ciphertext
    );

    return { ok: true, plaintext: new TextDecoder().decode(decrypted) };
  } catch (e) {
    console.error('Decryption failed:', e);
    return { ok: false, plaintext: '...Could not decrypt message...' };
  }
};

const decryptMessage = async (sharedKey, base64Ciphertext) => {
  const result = await tryDecryptMessage(sharedKey, base64Ciphertext);
  return result.plaintext;
};

const cryptoService = {
  getOrGenerateKeys,
  exportPublicKey,
  importPublicKey,
  deriveSharedSecret,
  encryptMessage,
  decryptMessage,
  tryDecryptMessage,
};

export default cryptoService;