//  src/utils/sanitizer.js
/**
 * Membersihkan freetext dari spasi berlebih dan membatasi panjang karakter
 * (Tidak menggunakan HTML escape ganda agar karakter khusus tidak rusak di React)
 * @param {string} input
 * @param {number} maxLength
 * @returns {string}
 */
const sanitizeText = (input, maxLength = 1000) => {
  if (!input || typeof input !== 'string') return '';

  let clean = input.trim();

  if (clean.length > maxLength) {
    clean = clean.substring(0, maxLength);
  }

  return clean;
};

module.exports = { sanitizeText };