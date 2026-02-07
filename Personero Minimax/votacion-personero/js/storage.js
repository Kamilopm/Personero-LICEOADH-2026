/**
 * Sistema de Votación - Módulo de Almacenamiento
 * Maneja la persistencia de datos usando localStorage
 */

const Storage = {
    // Claves de almacenamiento
    KEYS: {
        CANDIDATES: 'voting_candidates',
        STUDENTS: 'voting_students',
        VOTES: 'voting_votes',
        SETTINGS: 'voting_settings',
        ADMIN_CODE: 'voting_admin_code',
        CURRENT_SESSION: 'voting_current_session'
    },

    /**
     * Inicializa el almacenamiento si no existe
     */
    init: function() {
        if (!localStorage.getItem(this.KEYS.SETTINGS)) {
            this.saveSettings(this.getDefaultSettings());
        }
        if (!localStorage.getItem(this.KEYS.ADMIN_CODE)) {
            this.setAdminCode('ADMIN2026');
        }
        console.log('Sistema de almacenamiento inicializado');
    },

    /**
     * Configuración por defecto
     */
    getDefaultSettings: function() {
        return {
            schoolName: 'Colegio',
            electionTitle: 'Elección de Personero Estudiantil',
            electionYear: new Date().getFullYear(),
            logo: null,
            votingOpen: false,
            createdAt: new Date().toISOString()
        };
    },

    // ==================== CANDIDATOS ====================

    /**
     * Obtiene todos los candidatos
     */
    getCandidates: function() {
        const data = localStorage.getItem(this.KEYS.CANDIDATES);
        return data ? JSON.parse(data) : [];
    },

    /**
     * Guarda un candidato (nuevo o actualizado)
     */
    saveCandidate: function(candidate) {
        const candidates = this.getCandidates();
        
        if (candidate.id) {
            // Actualizar candidato existente
            const index = candidates.findIndex(c => c.id === candidate.id);
            if (index !== -1) {
                candidates[index] = candidate;
            }
        } else {
            // Nuevo candidato
            candidate.id = this.generateId();
            candidate.votes = 0;
            candidate.createdAt = new Date().toISOString();
            candidates.push(candidate);
        }
        
        localStorage.setItem(this.KEYS.CANDIDATES, JSON.stringify(candidates));
        return candidate;
    },

    /**
     * Elimina un candidato
     */
    deleteCandidate: function(id) {
        let candidates = this.getCandidates();
        candidates = candidates.filter(c => c.id !== id);
        localStorage.setItem(this.KEYS.CANDIDATES, JSON.stringify(candidates));
    },

    /**
     * Obtiene un candidato por ID
     */
    getCandidateById: function(id) {
        const candidates = this.getCandidates();
        return candidates.find(c => c.id === id);
    },

    /**
     * Obtiene el conteo de candidatos
     */
    getCandidatesCount: function() {
        return this.getCandidates().length;
    },

    // ==================== ESTUDIANTES ====================

    /**
     * Obtiene todos los estudiantes
     */
    getStudents: function() {
        const data = localStorage.getItem(this.KEYS.STUDENTS);
        return data ? JSON.parse(data) : [];
    },

    /**
     * Guarda un estudiante
     */
    saveStudent: function(student) {
        const students = this.getStudents();
        
        // Verificar si ya existe
        const existing = students.find(s => s.code === student.code);
        if (existing) {
            return existing;
        }
        
        student.id = this.generateId();
        student.hasVoted = false;
        student.votedAt = null;
        student.createdAt = new Date().toISOString();
        
        students.push(student);
        localStorage.setItem(this.KEYS.STUDENTS, JSON.stringify(students));
        return student;
    },

    /**
     * Genera múltiples códigos de estudiantes
     */
    generateStudentCodes: function(grade, course, count) {
        const students = [];
        const existingCodes = this.getStudents().map(s => s.code);
        
        for (let i = 1; i <= count; i++) {
            let code;
            let attempts = 0;
            
            do {
                const randomNum = Math.floor(Math.random() * 900) + 100; // 100-999
                code = `${grade}${course}${randomNum}`;
                attempts++;
            } while (existingCodes.includes(code) && attempts < 100);
            
            if (!existingCodes.includes(code)) {
                students.push({
                    code: code,
                    grade: parseInt(grade),
                    course: parseInt(course),
                    number: i
                });
            }
        }
        
        // Guardar todos los estudiantes
        students.forEach(s => this.saveStudent(s));
        
        return students;
    },

    /**
     * Obtiene estudiante por código
     */
    getStudentByCode: function(code) {
        const students = this.getStudents();
        return students.find(s => s.code === code);
    },

    /**
     * Verifica si un código es válido
     */
    isValidCode: function(code) {
        const student = this.getStudentByCode(code);
        return student !== undefined && !student.hasVoted;
    },

    /**
     * Marca un estudiante como votó
     */
    markStudentAsVoted: function(code) {
        const students = this.getStudents();
        const index = students.findIndex(s => s.code === code);
        
        if (index !== -1) {
            students[index].hasVoted = true;
            students[index]. votedAt = new Date().toISOString();
            localStorage.setItem(this.KEYS.STUDENTS, JSON.stringify(students));
            return true;
        }
        return false;
    },

    /**
     * Obtiene estudiantes por grado
     */
    getStudentsByGrade: function(grade) {
        const students = this.getStudents();
        if (grade === 'all') return students;
        return students.filter(s => s.grade === parseInt(grade));
    },

    /**
     * Obtiene conteo de estudiantes
     */
    getStudentsCount: function() {
        return this.getStudents().length;
    },

    // ==================== VOTOS ====================

    /**
     * Obtiene todos los votos
     */
    getVotes: function() {
        const data = localStorage.getItem(this.KEYS.VOTES);
        return data ? JSON.parse(data) : [];
    },

    /**
     * Registra un voto
     */
    vote: function(studentCode, candidateId) {
        const votes = this.getVotes();
        
        // Verificar que el estudiante no haya votado
        const existingVote = votes.find(v => v.studentCode === studentCode);
        if (existingVote) {
            throw new Error('El estudiante ya ha votado');
        }
        
        const vote = {
            id: this.generateId(),
            studentCode: studentCode,
            candidateId: candidateId,
            timestamp: new Date().toISOString(),
            hash: this.generateVoteHash(studentCode, candidateId)
        };
        
        votes.push(vote);
        localStorage.setItem(this.KEYS.VOTES, JSON.stringify(votes));
        
        // Actualizar contador del candidato
        this.updateCandidateVotes(candidateId);
        
        // Marcar estudiante como voted
        this.markStudentAsVoted(studentCode);
        
        return vote;
    },

    /**
     * Actualiza el contador de votos de un candidato
     */
    updateCandidateVotes: function(candidateId) {
        const votes = this.getVotes();
        const candidateVotes = votes.filter(v => v.candidateId === candidateId).length;
        
        const candidates = this.getCandidates();
        const index = candidates.findIndex(c => c.id === candidateId);
        
        if (index !== -1) {
            candidates[index].votes = candidateVotes;
            localStorage.setItem(this.KEYS.CANDIDATES, JSON.stringify(candidates));
        }
    },

    /**
     * Recalcula todos los votos
     */
    recalculateVotes: function() {
        const candidates = this.getCandidates();
        const votes = this.getVotes();
        
        // Resetear contadores
        candidates.forEach(c => c.votes = 0);
        
        // Recalcular
        votes.forEach(v => {
            const candidate = candidates.find(c => c.id === v.candidateId);
            if (candidate) {
                candidate.votes++;
            }
        });
        
        localStorage.setItem(this.KEYS.CANDIDATES, JSON.stringify(candidates));
    },

    /**
     * Obtiene total de votos
     */
    getTotalVotes: function() {
        return this.getVotes().length;
    },

    /**
     * Obtiene votos por candidato
     */
    getVotesByCandidate: function(candidateId) {
        return this.getVotes().filter(v => v.candidateId === candidateId).length;
    },

    /**
     * Obtiene participación por grado
     */
    getParticipationByGrade: function() {
        const students = this.getStudents();
        const votes = this.getVotes();
        const votedCodes = votes.map(v => v.studentCode);
        
        const grades = {};
        
        students.forEach(s => {
            const grade = s.grade;
            if (!grades[grade]) {
                grades[grade] = { total: 0, voted: 0 };
            }
            grades[grade].total++;
            if (votedCodes.includes(s.code)) {
                grades[grade].voted++;
            }
        });
        
        return grades;
    },

    // ==================== CONFIGURACIÓN ====================

    /**
     * Obtiene la configuración
     */
    getSettings: function() {
        const data = localStorage.getItem(this.KEYS.SETTINGS);
        return data ? JSON.parse(data) : this.getDefaultSettings();
    },

    /**
     * Guarda la configuración
     */
    saveSettings: function(settings) {
        localStorage.setItem(this.KEYS.SETTINGS, JSON.stringify(settings));
    },

    /**
     * Actualiza configuración específica
     */
    updateSettings: function(updates) {
        const current = this.getSettings();
        const newSettings = { ...current, ...updates, updatedAt: new Date().toISOString() };
        this.saveSettings(newSettings);
    },

    // ==================== ADMIN ====================

    /**
     * Establece el código de administrador
     */
    setAdminCode: function(code) {
        localStorage.setItem(this.KEYS.ADMIN_CODE, code);
    },

    /**
     * Verifica el código de administrador
     */
    verifyAdminCode: function(code) {
        const stored = localStorage.getItem(this.KEYS.ADMIN_CODE);
        return stored === code;
    },

    /**
     * Cambia el código de administrador
     */
    changeAdminCode: function(newCode) {
        this.setAdminCode(newCode);
    },

    // ==================== UTILIDADES ====================

    /**
     * Genera un ID único
     */
    generateId: function() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    /**
     * Genera un hash para el voto (simulado)
     */
    generateVoteHash: function(studentCode, candidateId) {
        const data = studentCode + candidateId + Date.now();
        let hash = 0;
        for (let i = 0; i < data.length; i++) {
            const char = data.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash).toString(16).toUpperCase();
    },

    /**
     * Genera un código aleatorio para estudiante
     */
    generateRandomCode: function(grade, course) {
        const randomNum = Math.floor(Math.random() * 900) + 100;
        return `${grade}${course}${randomNum}`;
    },

    /**
     * Limpia todos los datos
     */
    clearAll: function() {
        Object.values(this.KEYS).forEach(key => {
            localStorage.removeItem(key);
        });
    },

    /**
     * Exporta todos los datos
     */
    exportData: function() {
        return {
            settings: this.getSettings(),
            candidates: this.getCandidates(),
            students: this.getStudents(),
            votes: this.getVotes(),
            exportedAt: new Date().toISOString()
        };
    },

    /**
     * Importa datos
     */
    importData: function(data) {
        if (data.settings) this.saveSettings(data.settings);
        if (data.candidates) localStorage.setItem(this.KEYS.CANDIDATES, JSON.stringify(data.candidates));
        if (data.students) localStorage.setItem(this.KEYS.STUDENTS, JSON.stringify(data.students));
        if (data.votes) localStorage.setItem(this.KEYS.VOTES, JSON.stringify(data.votes));
    },

    /**
     * Reinicia la votación
     */
    resetVoting: function() {
        // Limpiar solo votos y estado de estudiantes
        localStorage.removeItem(this.KEYS.VOTES);
        
        const students = this.getStudents();
        students.forEach(s => {
            s.hasVoted = false;
            s.votedAt = null;
        });
        localStorage.setItem(this.KEYS.STUDENTS, JSON.stringify(students));
        
        // Resetear contadores de candidatos
        const candidates = this.getCandidates();
        candidates.forEach(c => c.votes = 0);
        localStorage.setItem(this.KEYS.CANDIDATES, JSON.stringify(candidates));
    }
};

// Inicializar al cargar el módulo
Storage.init();
