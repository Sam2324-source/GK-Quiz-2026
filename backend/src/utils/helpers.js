const crypto = require("crypto");

function generateCertificateId() {
  const id = crypto.randomUUID().split("-")[0].toUpperCase();
  return `GK2026-${id}`;
}

function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

module.exports = { generateCertificateId, shuffleArray };
