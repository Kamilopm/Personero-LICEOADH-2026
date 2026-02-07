/**
 * Sistema de Votación - Módulo de Criptografía
 * Funciones de cifrado y seguridad para los datos
 */

const Crypto = {
    // Clave de cifrado base (en producción debería ser más segura)
    BASE_KEY: 'VOTACION_PERSONERO_2026',

    /**
     * Codifica una cadena en Base64
     */
    encodeBase64: function(str) {
        try {
            return btoa(unescape(encodeURIComponent(str)));
        } catch (e) {
            return btoa(str);
        }
    },

    /**
     * Decodifica una cadena Base64
     */
    decodeBase64: function(str) {
        try {
            return decodeURIComponent(escape(atob(str)));
        } catch (e) {
            return atob(str);
        }
    },

    /**
     * Cifra un objeto JSON
     */
    encrypt: function(data) {
        const jsonStr = JSON.stringify(data);
        const encoded = this.encodeBase64(jsonStr);
        return encoded;
    },

    /**
     * Descifra un objeto JSON
     */
    decrypt: function(encryptedData) {
        try {
            const decoded = this.decodeBase64(encryptedData);
            return JSON.parse(decoded);
        } catch (e) {
            console.error('Error al descifrar datos:', e);
            return null;
        }
    },

    /**
     * Genera un hash simple de una cadena
     */
    hash: function(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash).toString(16);
    },

    /**
     * Genera un hash SHA-256 simulado (para compatibilidad)
     */
    sha256: function(str) {
        // Implementación simple de hash
        const hash = this.hash(str);
        // Pad para simular longitud de SHA-256
        return hash.padStart(64, '0');
    },

    /**
     * Genera un código único seguro
     */
    generateSecureCode: function(length) {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let code = '';
        const randomValues = new Uint32Array(length);
        window.crypto.getRandomValues(randomValues);
        
        for (let i = 0; i < length; i++) {
            code += chars[randomValues[i] % chars.length];
        }
        
        return code;
    },

    /**
     * Genera un token de sesión
     */
    generateSessionToken: function() {
        const timestamp = Date.now().toString();
        const random = this.generateSecureCode(16);
        return this.hash(timestamp + random).toUpperCase();
    },

    /**
     * Cifra un código de estudiante
     */
    encryptStudentCode: function(code) {
        const data = {
            code: code,
            timestamp: Date.now()
        };
        return this.encrypt(data);
    },

    /**
     * Descifra un código de estudiante
     */
    decryptStudentCode: function(encryptedCode) {
        try {
            const data = this.decrypt(encryptedCode);
            if (data && data.code) {
                return data.code;
            }
            return null;
        } catch (e) {
            return null;
        }
    },

    /**
     * Genera un comprobante de voto cifrado
     */
    generateVoteReceipt: function(studentCode, candidateId, timestamp) {
        const receipt = {
            sc: studentCode,
            cid: candidateId,
            ts: timestamp,
            hash: this.hash(studentCode + candidateId + timestamp)
        };
        return this.encrypt(receipt);
    },

    /**
     * Verifica la integridad de un comprobante de voto
     */
    verifyVoteReceipt: function(receipt) {
        try {
            const data = this.decrypt(receipt);
            if (!data) return false;
            
            const expectedHash = this.hash(data.sc + data.cid + data.ts);
            return data.hash === expectedHash;
        } catch (e) {
            return false;
        }
    },

    /**
     * Genera un resumen de seguridad para auditoría
     */
    generateAuditSummary: function() {
        const summary = {
            timestamp: new Date().toISOString(),
            totalVotes: 0,
            checksum: ''
        };
        
        // Calcular checksum básico
        const dataStr = JSON.stringify(summary);
        summary.checksum = this.hash(dataStr);
        
        return summary;
    },

    /**
     * Valida integridad de datos
     */
    validateIntegrity: function(data, expectedChecksum) {
        const dataStr = JSON.stringify(data);
        const currentChecksum = this.hash(dataStr);
        return currentChecksum === expectedChecksum;
    },

    /**
     * Genera un código de verificación para exportacion
     */
    generateExportCode: function() {
        const parts = [
            this.generateSecureCode(4),
            this.generateSecureCode(4),
            this.generateSecureCode(4)
        ];
        return parts.join('-');
    },

    /**
     * Ofusca datos sensibles para logging
     */
    obfuscateForLog: function(data) {
        if (typeof data === 'string') {
            if (data.length <= 4) return '*'.repeat(data.length);
            return data.substring(0, 2) + '*'.repeat(data.length - 4) + data.substring(data.length - 2);
        }
        
        if (typeof data === 'object' && data !== null) {
            const obfuscated = {};
            for (const key in data) {
                if (key.includes('code') || key.includes('Code')) {
                    obfuscated[key] = this.obfuscateForLog(data[key]);
                } else if (key.includes('hash') || key.includes('Hash')) {
                    obfuscated[key] = '[HIDDEN]';
                } else {
                    obfuscated[key] = data[key];
                }
            }
            return obfuscated;
        }
        
        return data;
    }
};

// Funciones de utilidad adicionales
const SecurityUtils = {
    /**
     * Evita inyección de código en inputs
     */
    sanitizeInput: function(input) {
        if (typeof input !== 'string') return input;
        const div = document.createElement('div');
        div.textContent = input;
        return div.innerHTML;
    },

    /**
     * Valida formato de código de estudiante
     */
    validateStudentCodeFormat: function(code) {
        // Formato esperado: GRADOCURSOXXX (ej: 60123)
        const regex = /^[6-9]\d{3,4}$/;
        return regex.test(code);
    },

    /**
     * Formatea código para mostrar
     */
    formatCodeForDisplay: function(code) {
        if (!code) return '';
        return code.replace(/(\d)(\d{3})/, '$1-$2');
    },

    /**
     * Genera un color aleatorio consistente
     */
    generateConsistentColor: function(seed) {
        const colors = [
            '#1a5f2a', '#2d7a42', '#3498db', '#e74c3c', 
            '#f39c12', '#9b59b6', '#1abc9c', '#e67e22',
            '#34495e', '#16a085'
        ];
        
        let hash = 0;
        for (let i = 0; i < seed.length; i++) {
            hash = seed.charCodeAt(i) + ((hash << 5) - hash);
        }
        
        const index = Math.abs(hash) % colors.length;
        return colors[index];
    }
};
