/**
 * Sistema de Votación Escolar - Configuración de Firebase
 * Client SDK para sincronización en tiempo real
 */

// ============================================
// CONFIGURACIÓN DE FIREBASE
// ============================================

// NOTA: Reemplace estos valores con los de su proyecto de Firebase
// Para crear un proyecto:
// 1. Vaya a https://console.firebase.google.com/
// 2. Cree un nuevo proyecto
// 3. Active "Realtime Database"
// 4. Vaya a Configuración > Cuentas de servicio > Generar nueva clave privada
// 5. Descargue el archivo y úselo en server.js

const firebaseConfig = {
    // EJEMPLO - Reemplace con sus valores reales:
    apiKey: "AIzaSyB...",
    authDomain: "su-proyecto.firebaseapp.com",
    databaseURL: "https://su-proyecto-default-rtdb.firebaseio.com",
    projectId: "su-proyecto",
    storageBucket: "su-proyecto.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abc123..."
};

// Bandera para modo demo
let isDemoMode = true;
let firebaseApp = null;
let database = null;

// Intentar inicializar Firebase
try {
    if (firebaseConfig.apiKey && firebaseConfig.apiKey !== "AIzaSyB...") {
        // Firebase está configurado
        firebaseApp = firebase.initializeApp(firebaseConfig);
        database = firebaseApp.database();
        isDemoMode = false;
        console.log('✅ Firebase inicializado correctamente');
        console.log('📡 Modo: PRODUCCIÓN (sincronización en tiempo real)');
    } else {
        console.log('⚠️ Firebase no configurado');
        console.log('📝 Modo: DEMO (sin sincronización entre dispositivos)');
        console.log('');
        console.log('Para habilitar sincronización:');
        console.log('1. Cree un proyecto en https://console.firebase.google.com/');
        console.log('2. Active Realtime Database');
        console.log('3. Actualize firebase-config.js con sus credenciales');
        console.log('');
    }
} catch (error) {
    console.error('Error inicializando Firebase:', error);
    isDemoMode = true;
}

// ============================================
// MODO DEMO - SIMULACIÓN DE FIREBASE
// ============================================

class DemoDatabase {
    constructor() {
        this.data = {
            config: {
                electionStatus: 'active',
                electionTitle: 'Elección de Personero Estudiantil',
                schoolName: 'Colegio Demo',
                createdAt: new Date().toISOString()
            },
            candidates: {},
            students: {},
            votes: {},
            adminLogs: {}
        };
        
        this.listeners = {};
        this.listenerId = 0;
    }
    
    // Referencia a un path específico
    ref(path) {
        return new DemoRef(path, this);
    }
    
    // Generar ID único
    generateId() {
        return 'id_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    }
}

class DemoRef {
    constructor(path, db) {
        this.path = path;
        this.db = db;
    }
    
    // Obtener datos una vez
    once(eventType) {
        let data = this.db.data;
        const parts = this.path.split('/');
        
        for (const part of parts) {
            if (part && data[part] !== undefined) {
                data = data[part];
            } else {
                data = null;
                break;
            }
        }
        
        return Promise.resolve({
            val: () => data,
            exists: () => data !== null
        });
    }
    
    // Establecer datos
    set(data) {
        this._setPath(data);
        this._notifyListeners();
        return Promise.resolve();
    }
    
    // Actualizar datos
    update(updates) {
        const current = this._getPath();
        Object.assign(current, updates);
        this._notifyListeners();
        return Promise.resolve();
    }
    
    // Push (agregar con ID único)
    push() {
        const key = this.db.generateId();
        return {
            key: key,
            set: (data) => {
                const path = this.path + '/' + key;
                const ref = new DemoRef(path, this.db);
                if (typeof data === 'object' && data !== null) {
                    data.id = key;
                }
                ref.set(data);
                return Promise.resolve();
            }
        };
    }
    
    // Transacción (para contadores)
    transaction(updateFn) {
        const current = this._getPath() || 0;
        const result = updateFn(current);
        if (result !== null) {
            this._setPath(result);
            this._notifyListeners();
        }
        return Promise.resolve({ committed: true, snapshot: { val: () => result } });
    }
    
    // Escuchar cambios
    on(eventType, callback) {
        const id = ++this.db.listenerId;
        const path = this.path;
        
        if (!this.db.listeners[path]) {
            this.db.listeners[path] = [];
        }
        
        this.db.listeners[path].push({
            id: id,
            callback: callback,
            eventType: eventType
        });
        
        // Ejecutar callback inmediatamente con datos actuales
        this.once(eventType).then(snapshot => {
            callback(snapshot);
        });
        
        return id;
    }
    
    // Dejar de escuchar
    off(eventType, callback) {
        const listeners = this.db.listeners[this.path] || [];
        const index = listeners.findIndex(l => l.callback === callback);
        if (index !== -1) {
            listeners.splice(index, 1);
        }
    }
    
    // Eliminar nodo
    remove() {
        this._removePath();
        this._notifyListeners();
        return Promise.resolve();
    }
    
    // Métodos auxiliares
    _getPath() {
        let data = this.db.data;
        const parts = this.path.split('/');
        
        for (const part of parts) {
            if (part && data[part] !== undefined) {
                data = data[part];
            } else {
                return undefined;
            }
        }
        
        return data;
    }
    
    _setPath(value) {
        let data = this.db.data;
        const parts = this.path.split('/');
        
        for (let i = 0; i < parts.length - 1; i++) {
            const part = parts[i];
            if (!data[part]) {
                data[part] = {};
            }
            data = data[part];
        }
        
        data[parts[parts.length - 1]] = value;
    }
    
    _removePath() {
        let data = this.db.data;
        const parts = this.path.split('/');
        
        for (let i = 0; i < parts.length - 1; i++) {
            if (data[parts[i]] !== undefined) {
                data = data[parts[i]];
            } else {
                return;
            }
        }
        
        delete data[parts[parts.length - 1]];
    }
    
    _notifyListeners() {
        const listeners = this.db.listeners[this.path] || [];
        const snapshot = {
            val: () => this._getPath(),
            exists: () => this._getPath() !== undefined
        };
        
        listeners.forEach(listener => {
            try {
                listener.callback(snapshot);
            } catch (error) {
                console.error('Error en listener:', error);
            }
        });
    }
}

// ============================================
// API UNIFICADA
// ============================================

let db = null;

if (!isDemoMode && database) {
    // Usar Firebase real
    db = database;
} else {
    // Usar modo demo
    db = new DemoDatabase();
    console.log('🗳️  Sistema funcionando en modo DEMO');
    console.log('   Los datos se almacenan localmente en esta pestaña');
    console.log('   Para sincronización entre dispositivos, configure Firebase\n');
}

// Funciones de conveniencia
const FirebaseAPI = {
    // Obtener referencia
    ref: (path) => db.ref(path),
    
    // Configuración
    getConfig: async () => {
        const snapshot = await db.ref('config').once('value');
        return snapshot.val() || {};
    },
    
    updateConfig: async (updates) => {
        await db.ref('config').update(updates);
    },
    
    // Candidatos
    getCandidates: async () => {
        const snapshot = await db.ref('candidates').once('value');
        const data = snapshot.val() || {};
        return Object.values(data);
    },
    
    addCandidate: async (candidate) => {
        const ref = db.ref('candidates').push();
        await ref.set({
            ...candidate,
            id: ref.key,
            voteCount: 0,
            createdAt: new Date().toISOString()
        });
        return ref.key;
    },
    
    updateCandidate: async (id, updates) => {
        await db.ref(`candidates/${id}`).update(updates);
    },
    
    deleteCandidate: async (id) => {
        await db.ref(`candidates/${id}`).remove();
    },
    
    // Estudiantes
    getStudents: async () => {
        const snapshot = await db.ref('students').once('value');
        const data = snapshot.val() || {};
        return Object.values(data);
    },
    
    addStudent: async (student) => {
        const ref = db.ref('students').push();
        await ref.set({
            ...student,
            id: ref.key,
            hasVoted: false,
            votedAt: null,
            createdAt: new Date().toISOString()
        });
        return ref.key;
    },
    
    updateStudent: async (id, updates) => {
        await db.ref(`students/${id}`).update(updates);
    },
    
    // Votos
    castVote: async (studentCode, candidateId) => {
        // Usar transacción para actualizar contadores atómicamente
        const candidateRef = db.ref(`candidates/${candidateId}`);
        
        await candidateRef.transaction((current) => {
            if (current === null) return current;
            return {
                ...current,
                voteCount: (current.voteCount || 0) + 1
            };
        });
        
        // Registrar el voto
        await db.ref('votes').push().set({
            studentCode: studentCode,
            candidateId: candidateId,
            timestamp: new Date().toISOString()
        });
        
        return true;
    },
    
    // Escuchar cambios en candidatos (para actualización en tiempo real)
    onCandidatesChange: (callback) => {
        return db.ref('candidates').on('value', callback);
    },
    
    // Escuchar cambios en configuración
    onConfigChange: (callback) => {
        return db.ref('config').on('value', callback);
    },
    
    // Obtener estadísticas
    getStats: async () => {
        const [studentsSnap, candidatesSnap, votesSnap, configSnap] = await Promise.all([
            db.ref('students').once('value'),
            db.ref('candidates').once('value'),
            db.ref('votes').once('value'),
            db.ref('config').once('value')
        ]);
        
        const students = studentsSnap.val() || {};
        const candidates = candidatesSnap.val() || {};
        const votes = votesSnap.val() || {};
        
        const studentsArray = Object.values(students);
        const candidatesArray = Object.values(candidates);
        const votesArray = Object.values(votes);
        
        // Calcular participación por grado
        const participationByGrade = {};
        studentsArray.forEach(s => {
            const grade = s.grade;
            if (!participationByGrade[grade]) {
                participationByGrade[grade] = { total: 0, voted: 0 };
            }
            participationByGrade[grade].total++;
            if (s.hasVoted) {
                participationByGrade[grade].voted++;
            }
        });
        
        return {
            totalStudents: studentsArray.length,
            totalVotes: votesArray.length,
            totalCandidates: candidatesArray.length,
            participationByGrade,
            candidates: candidatesArray.sort((a, b) => b.voteCount - a.voteCount)
        };
    },
    
    // Verificar código de estudiante
    verifyStudentCode: async (code) => {
        const snapshot = await db.ref('students').once('value');
        const students = snapshot.val() || {};
        
        for (const id in students) {
            if (students[id].accessCode === code) {
                return {
                    found: true,
                    student: students[id],
                    id: id
                };
            }
        }
        
        return { found: false };
    },
    
    // Generar códigos masivos
    generateCodes: async (grade, course, count) => {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        const newStudents = [];
        
        // Obtener códigos existentes
        const snapshot = await db.ref('students').once('value');
        const existingStudents = snapshot.val() || {};
        const existingCodes = Object.values(existingStudents).map(s => s.accessCode);
        
        let generated = 0;
        let attempts = 0;
        const maxAttempts = count * 10;
        
        while (generated < count && attempts < maxAttempts) {
            attempts++;
            let code = '';
            for (let i = 0; i < 6; i++) {
                code += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            
            if (!existingCodes.includes(code)) {
                const ref = db.ref('students').push();
                await ref.set({
                    grade: parseInt(grade),
                    course: parseInt(course),
                    accessCode: code,
                    hasVoted: false,
                    votedAt: null,
                    createdAt: new Date().toISOString()
                });
                
                existingCodes.push(code);
                newStudents.push({ code, grade, course });
                generated++;
            }
        }
        
        return newStudents;
    },
    
    // Reiniciar votación
    resetVoting: async () => {
        // Resetear estudiantes
        const studentsSnap = await db.ref('students').once('value');
        const students = studentsSnap.val() || {};
        
        for (const id in students) {
            await db.ref(`students/${id}`).update({
                hasVoted: false,
                votedAt: null
            });
        }
        
        // Resetear candidatos
        const candidatesSnap = await db.ref('candidates').once('value');
        const candidates = candidatesSnap.val() || {};
        
        for (const id in candidates) {
            await db.ref(`candidates/${id}`).update({ voteCount: 0 });
        }
        
        // Eliminar votos
        await db.ref('votes').remove();
    }
};

// Exportar para uso global
window.FirebaseAPI = FirebaseAPI;
window.db = db;
window.isDemoMode = isDemoMode;
