
// =====================================
// CIPHERLAB - VERNAM ONE-TIME PAD
// =====================================

// Convert bytes into Base64
function toBase64(bytes) {
    let binary = "";

    for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
    }

    return btoa(binary);
}

// Convert Base64 into bytes
function fromBase64(value) {
    const binary = atob(value.trim());
    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }

    return bytes;
}

// XOR operation
function xorEncrypt(data, key) {
    const result = new Uint8Array(data.length);

    for (let i = 0; i < data.length; i++) {
        result[i] = data[i] ^ key[i];
    }

    return result;
}

// =====================================
// ENCRYPTION
// =====================================

function encryptMessage() {
    try {
        const message =
            document.getElementById("plainText").value;

        if (!message) {
            alert("Please enter a message first!");
            return;
        }

        const encoder = new TextEncoder();
        const plaintext = encoder.encode(message);

        // Generate a cryptographically secure random key
        const key = new Uint8Array(plaintext.length);
        crypto.getRandomValues(key);

        // Encrypt using XOR
        const ciphertext = xorEncrypt(plaintext, key);

        const encodedKey = toBase64(key);
        const encodedCipher = toBase64(ciphertext);

        document.getElementById("generatedKey").value =
            encodedKey;

        document.getElementById("cipherText").value =
            encodedCipher;

        document.getElementById("inputKey").value =
            encodedKey;

        document.getElementById("inputCipher").value =
            encodedCipher;

        document.getElementById("decryptedText").value = "";

    } catch (error) {
        alert("Encryption error: " + error.message);
    }
}

// =====================================
// DECRYPTION
// =====================================

function decryptMessage() {
    try {
        const cipherInput =
            document.getElementById("inputCipher").value;

        const keyInput =
            document.getElementById("inputKey").value;

        if (!cipherInput.trim() || !keyInput.trim()) {
            alert("Enter both ciphertext and secret key!");
            return;
        }

        const ciphertext = fromBase64(cipherInput);
        const key = fromBase64(keyInput);

        if (ciphertext.length !== key.length) {
            alert("Ciphertext and key lengths must match!");
            return;
        }

        const plaintext = xorEncrypt(ciphertext, key);

        const decoder = new TextDecoder("utf-8", {
            fatal: true
        });

        const originalMessage = decoder.decode(plaintext);

        document.getElementById("decryptedText").value =
            originalMessage;

    } catch (error) {
        alert("Decryption failed. Check your ciphertext and key.");
    }
}

// =====================================
// KEY REUSE ATTACK DEMONSTRATION
// =====================================

function runReuseDemo() {
    try {
        const encoder = new TextEncoder();

        const message1 =
            document.getElementById("messageOne").value;

        const message2 =
            document.getElementById("messageTwo").value;

        if (!message1 || !message2) {
            alert("Please enter both messages!");
            return;
        }

        const plaintext1 = encoder.encode(message1);
        const plaintext2 = encoder.encode(message2);

        if (plaintext1.length !== plaintext2.length) {
            alert("Both messages must have equal BYTE lengths!");
            return;
        }

        // One key intentionally reused in this demonstration
        const reusedKey = new Uint8Array(plaintext1.length);
        crypto.getRandomValues(reusedKey);

        const ciphertext1 =
            xorEncrypt(plaintext1, reusedKey);

        const ciphertext2 =
            xorEncrypt(plaintext2, reusedKey);

        const xorResult =
            xorEncrypt(ciphertext1, ciphertext2);

        const expectedResult =
            xorEncrypt(plaintext1, plaintext2);

        const verified = xorResult.every(
            (byte, index) => byte === expectedResult[index]
        );

        document.getElementById("attackCipherOne").value =
            toBase64(ciphertext1);

        document.getElementById("attackCipherTwo").value =
            toBase64(ciphertext2);

        document.getElementById("attackXorResult").value =
            toBase64(xorResult);

        document.getElementById("attackExplanation").innerHTML = `
            <h3>Demonstration Complete!</h3>
            <p><strong>Same key reused:</strong> Yes</p>
            <p><strong>Message 1:</strong> ${plaintext1.length} bytes</p>
            <p><strong>Message 2:</strong> ${plaintext2.length} bytes</p>
            <p><strong>Mathematical verification:</strong>
                ${verified ? "Successful" : "Failed"}</p>
            <p><strong>Formula:</strong> C1 XOR C2 = P1 XOR P2</p>
            <p>The common key cancels out when both ciphertexts
            are XORed.</p>
            <p><strong>Security lesson:</strong>
            Never reuse a One-Time Pad key.</p>
        `;

    } catch (error) {
        alert("Simulation failed: " + error.message);
    }
}
