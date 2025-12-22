const crypto = require('crypto');

// Plaintext license that unlocks full functionality.
// Can be overridden via env vars so it is not hardcoded for production.
const LICENSE_PLAINTEXT = process.env.LICENSE_KEY || 'CHATAPP-PRO-2025';
const LICENSE_WRAP_PASSWORD = process.env.LICENSE_WRAP_PASSWORD || 'demo-passphrase-123';
const PBKDF2_ITERATIONS = parseInt(process.env.LICENSE_PBKDF2_ITERATIONS || '150000', 10);

// Demo limits (applied while license is not active)
const DEMO_MAX_ROOMS = parseInt(process.env.DEMO_MAX_ROOMS || '2', 10);
const DEMO_MAX_MESSAGES_PER_ROOM = parseInt(process.env.DEMO_MAX_MESSAGES || '50', 10);

function wrapLicenseKey(licenseKey, passphrase) {
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const key = crypto.pbkdf2Sync(passphrase, salt, PBKDF2_ITERATIONS, 32, 'sha256');
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(licenseKey, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    ciphertext: ciphertext.toString('base64'),
    iv: iv.toString('base64'),
    salt: salt.toString('base64'),
    tag: tag.toString('base64'),
    iterations: PBKDF2_ITERATIONS
  };
}

function unwrapLicenseKey(encrypted, passphrase) {
  const { ciphertext, iv, salt, tag, iterations } = encrypted || {};
  if (!ciphertext || !iv || !salt || !tag) {
    throw new Error('Encrypted blob is incomplete');
  }
  const key = crypto.pbkdf2Sync(passphrase, Buffer.from(salt, 'base64'), iterations || PBKDF2_ITERATIONS, 32, 'sha256');
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(iv, 'base64'));
  decipher.setAuthTag(Buffer.from(tag, 'base64'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(ciphertext, 'base64')),
    decipher.final()
  ]);
  return decrypted.toString('utf8');
}

// In-memory license state
const state = {
  encryptedKey: wrapLicenseKey(LICENSE_PLAINTEXT, LICENSE_WRAP_PASSWORD),
  active: false,
  activatedAt: null,
  activatedBy: null, // optional username if needed later
  licenseValue: null
};

function activateLicense(passphrase) {
  try {
    const licenseValue = unwrapLicenseKey(state.encryptedKey, passphrase);
    state.active = true;
    state.licenseValue = licenseValue;
    state.activatedAt = new Date().toISOString();
    state.activatedBy = 'manual-passphrase';
    return { ok: true, licenseValue };
  } catch (e) {
    return { ok: false, error: 'Невірна секретна фраза або пошкоджений ключ' };
  }
}

function isLicenseActive() {
  return state.active;
}

function getLicenseStatus() {
  return {
    active: state.active,
    activatedAt: state.activatedAt,
    activatedBy: state.activatedBy,
    demoLimits: {
      maxRooms: DEMO_MAX_ROOMS,
      maxMessagesPerRoom: DEMO_MAX_MESSAGES_PER_ROOM
    },
    encryptedKey: state.encryptedKey
  };
}

function canCreateRoom(currentRooms) {
  if (state.active) return true;
  return currentRooms < DEMO_MAX_ROOMS;
}

function canSendMessage(currentRoomMessages) {
  if (state.active) return true;
  return currentRoomMessages < DEMO_MAX_MESSAGES_PER_ROOM;
}

module.exports = {
  activateLicense,
  isLicenseActive,
  getLicenseStatus,
  canCreateRoom,
  canSendMessage
};

