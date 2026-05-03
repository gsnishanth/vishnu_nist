// WebCrypto API helpers for ECDSA (NIST P-256)

/**
 * Generates an ECDSA key pair using the NIST P-256 curve.
 * @returns {Promise<CryptoKeyPair>} The generated key pair.
 */
export async function generateKeyPair() {
  return await window.crypto.subtle.generateKey(
    {
      name: "ECDSA",
      namedCurve: "P-256",
    },
    true, // Extractable
    ["sign", "verify"]
  );
}

/**
 * Exports a CryptoKey to an SPKI (public) or PKCS8 (private) PEM string.
 * @param {CryptoKey} key 
 * @returns {Promise<string>}
 */
export async function exportKeyToPEM(key) {
  const format = key.type === "public" ? "spki" : "pkcs8";
  const exported = await window.crypto.subtle.exportKey(format, key);
  const exportedAsString = String.fromCharCode.apply(null, new Uint8Array(exported));
  const exportedAsBase64 = window.btoa(exportedAsString);
  
  const header = `-----BEGIN ${key.type.toUpperCase()} KEY-----\n`;
  const footer = `\n-----END ${key.type.toUpperCase()} KEY-----`;
  
  // Format with 64 characters per line
  const body = exportedAsBase64.match(/.{1,64}/g).join('\n');
  return header + body + footer;
}

/**
 * Signs a message using an ECDSA private key.
 * @param {CryptoKey} privateKey 
 * @param {string} message 
 * @returns {Promise<string>} Base64 encoded signature
 */
export async function signMessage(privateKey, message) {
  const encoder = new TextEncoder();
  const data = encoder.encode(message);
  
  const signature = await window.crypto.subtle.sign(
    {
      name: "ECDSA",
      hash: { name: "SHA-256" },
    },
    privateKey,
    data
  );
  
  const signatureArray = Array.from(new Uint8Array(signature));
  const signatureBase64 = window.btoa(String.fromCharCode.apply(null, signatureArray));
  return signatureBase64;
}

/**
 * Verifies an ECDSA signature.
 * @param {CryptoKey} publicKey 
 * @param {string} signatureBase64 
 * @param {string} message 
 * @returns {Promise<boolean>} True if valid, false otherwise
 */
export async function verifySignature(publicKey, signatureBase64, message) {
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(message);
    
    const signatureString = window.atob(signatureBase64);
    const signatureArray = new Uint8Array(signatureString.length);
    for (let i = 0; i < signatureString.length; i++) {
      signatureArray[i] = signatureString.charCodeAt(i);
    }
    
    return await window.crypto.subtle.verify(
      {
        name: "ECDSA",
        hash: { name: "SHA-256" },
      },
      publicKey,
      signatureArray,
      data
    );
  } catch (err) {
    console.error("Verification error:", err);
    return false;
  }
}
