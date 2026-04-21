/**
 * StealthACK Encryption Module
 * Uses Web Crypto API for End-to-End Encryption (E2EE)
 * Generates an ECDH key pair, exports public key for server.
 * Uses AES-GCM for message encryption with derived shared keys.
 */

export async function generateKeyPair() {
    const keyPair = await window.crypto.subtle.generateKey(
        {
            name: "ECDH",
            namedCurve: "P-256", // standard curve
        },
        true, // extractable
        ["deriveKey", "deriveBits"]
    );
    return keyPair;
}

export async function exportPublicKey(key: CryptoKey): Promise<string> {
    const exported = await window.crypto.subtle.exportKey("spki", key);
    const exportedAsString = String.fromCharCode.apply(null, Array.from(new Uint8Array(exported)));
    const exportedAsBase64 = window.btoa(exportedAsString);
    return exportedAsBase64;
}

export async function importPublicKey(pem: string): Promise<CryptoKey> {
    const binaryDerString = window.atob(pem);
    const binaryDer = new Uint8Array(binaryDerString.length);
    for (let i = 0; i < binaryDerString.length; i++) {
        binaryDer[i] = binaryDerString.charCodeAt(i);
    }

    return await window.crypto.subtle.importKey(
        "spki",
        binaryDer.buffer,
        {
            name: "ECDH",
            namedCurve: "P-256",
        },
        true,
        []
    );
}

export async function deriveSharedSecret(privateKey: CryptoKey, publicKey: CryptoKey): Promise<CryptoKey> {
    return await window.crypto.subtle.deriveKey(
        {
            name: "ECDH",
            public: publicKey,
        },
        privateKey,
        {
            name: "AES-GCM",
            length: 256,
        },
        false,
        ["encrypt", "decrypt"]
    );
}

export async function encryptMessage(sharedSecret: CryptoKey, message: string): Promise<{ ciphertext: string; iv: string }> {
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encodedMessage = new TextEncoder().encode(message);

    const encrypted = await window.crypto.subtle.encrypt(
        {
            name: "AES-GCM",
            iv: iv,
        },
        sharedSecret,
        encodedMessage
    );

    const ciphertextBuffer = new Uint8Array(encrypted);
    const ciphertextBase64 = window.btoa(String.fromCharCode.apply(null, Array.from(ciphertextBuffer)));
    const ivBase64 = window.btoa(String.fromCharCode.apply(null, Array.from(iv)));

    return {
        ciphertext: ciphertextBase64,
        iv: ivBase64,
    };
}

export async function decryptMessage(sharedSecret: CryptoKey, ciphertextBase64: string, ivBase64: string): Promise<string> {
    const ciphertextString = window.atob(ciphertextBase64);
    const ciphertextBuffer = new Uint8Array(ciphertextString.length);
    for (let i = 0; i < ciphertextString.length; i++) {
        ciphertextBuffer[i] = ciphertextString.charCodeAt(i);
    }

    const ivString = window.atob(ivBase64);
    const ivBuffer = new Uint8Array(ivString.length);
    for (let i = 0; i < ivString.length; i++) {
        ivBuffer[i] = ivString.charCodeAt(i);
    }

    const decrypted = await window.crypto.subtle.decrypt(
        {
            name: "AES-GCM",
            iv: ivBuffer,
        },
        sharedSecret,
        ciphertextBuffer
    );

    return new TextDecoder().decode(decrypted);
}
