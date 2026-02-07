/**
 * Sistema de Votación - Módulo de Votación
 * Maneja todo el proceso de votación de estudiantes
 */

const Voting = {
    // Estado actual de la votación
    currentStep: 1,
    currentStudent: null,
    selectedCandidate: null,
    
    /**
     * Inicializa el módulo de votación
     */
    init: function() {
        this.bindEvents();
    },

    /**
     * Asocia los eventos del formulario de login
     */
    bindEvents: function() {
        const form = document.getElementById('student-login-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }
    },

    /**
     * Maneja el login del estudiante
     */
    handleLogin: function() {
        const codeInput = document.getElementById('student-code');
        const code = codeInput.value.trim().toUpperCase();
        
        if (!code) {
            this.showError('Por favor ingresa tu código de votación');
            return;
        }
        
        // Validar formato del código
        if (!SecurityUtils.validateStudentCodeFormat(code)) {
            this.showError('Formato de código inválido. Verifica e intenta nuevamente.');
            return;
        }
        
        // Verificar código en la base de datos
        const student = Storage.getStudentByCode(code);
        
        if (!student) {
            this.showError('El código no existe. Verifica e intenta nuevamente.');
            return;
        }
        
        if (student.hasVoted) {
            this.showError('Este código ya fue utilizado para votar.');
            return;
        }
        
        // Código válido - iniciar proceso de votación
        this.currentStudent = student;
        this.currentStep = 1;
        this.selectedCandidate = null;
        
        // Limpiar input
        codeInput.value = '';
        
        // Ir al paso 1 de votación
        this.goToVotingStep(1);
    },

    /**
     * Muestra la pantalla de votación
     */
    goToVotingStep: function(step) {
        this.currentStep = step;
        
        // Ocultar todas las pantallas
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        
        // Mostrar pantalla de votación
        document.getElementById('voting-screen').classList.add('active');
        
        // Ocultar todos los pasos
        document.querySelectorAll('.voting-step').forEach(s => s.classList.remove('active'));
        
        // Mostrar paso actual
        const stepElement = document.getElementById(`voting-step-${step}`);
        if (stepElement) {
            stepElement.classList.add('active');
        }
        
        // Actualizar indicador de progreso
        this.updateProgressIndicator();
        
        // Cargar contenido específico del paso
        if (step === 2) {
            this.loadCandidatesForVoting();
        } else if (step === 3) {
            this.loadSelectedCandidate();
        }
    },

    /**
     * Actualiza el indicador de progreso
     */
    updateProgressIndicator: function() {
        const stepIndicator = document.getElementById('step-indicator');
        const progressFill = document.getElementById('progress-fill');
        
        if (stepIndicator) {
            stepIndicator.textContent = `Paso ${this.currentStep} de 4`;
        }
        
        if (progressFill) {
            const percentage = (this.currentStep / 4) * 100;
            progressFill.style.width = `${percentage}%`;
        }
    },

    /**
     * Avanza al siguiente paso de votación
     */
    nextStep: function() {
        if (this.currentStep < 4) {
            this.goToVotingStep(this.currentStep + 1);
        }
    },

    /**
     * Retrocede al paso anterior
     */
    prevStep: function() {
        if (this.currentStep > 1) {
            this.goToVotingStep(this.currentStep - 1);
        }
    },

    /**
     * Carga los candidatos para la pantalla de votación
     */
    loadCandidatesForVoting: function() {
        const container = document.getElementById('candidates-voting');
        if (!container) return;
        
        const candidates = Storage.getCandidates();
        
        if (candidates.length === 0) {
            container.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 40px;">
                    <p style="color: #666; font-size: 18px;">No hay candidatos registrados.</p>
                    <p style="color: #999;">Contacta al administrador del sistema.</p>
                </div>
            `;
            return;
        }
        
        // Ordenar candidatos por número
        const sortedCandidates = [...candidates].sort((a, b) => {
            if (a.number && b.number) return a.number - b.number;
            return a.name.localeCompare(b.name);
        });
        
        let html = '';
        
        sortedCandidates.forEach(candidate => {
            const photo = candidate.photo || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="0 0 150 150"><rect fill="%23ddd" width="150" height="150"/><text fill="%23999" x="50%" y="50%" text-anchor="middle" dy=".3em" font-size="40">👤</text></svg>';
            
            html += `
                <div class="candidate-voting-card" data-id="${candidate.id}" onclick="Voting.selectCandidate('${candidate.id}')">
                    <img src="${photo}" alt="${candidate.name}" class="photo">
                    <div class="info">
                        <p class="name">${candidate.name}</p>
                        <span class="number">${candidate.number || '-'}</span>
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    },

    /**
     * Selecciona un candidato
     */
    selectCandidate: function(candidateId) {
        // Quitar selección anterior
        document.querySelectorAll('.candidate-voting-card').forEach(card => {
            card.classList.remove('selected');
        });
        
        // Marcar nuevo candidato como seleccionado
        const selectedCard = document.querySelector(`.candidate-voting-card[data-id="${candidateId}"]`);
        if (selectedCard) {
            selectedCard.classList.add('selected');
        }
        
        this.selectedCandidate = Storage.getCandidateById(candidateId);
        
        // Auto-avanzar al siguiente paso después de un breve delay
        setTimeout(() => {
            this.goToVotingStep(3);
        }, 300);
    },

    /**
     * Carga la información del candidato seleccionado
     */
    loadSelectedCandidate: function() {
        if (!this.selectedCandidate) return;
        
        const photoEl = document.getElementById('selected-candidate-photo');
        const nameEl = document.getElementById('selected-candidate-name');
        
        if (photoEl) {
            photoEl.src = this.selectedCandidate.photo || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="0 0 150 150"><rect fill="%23ddd" width="150" height="150"/><text fill="%23999" x="50%" y="50%" text-anchor="middle" dy=".3em" font-size="40">👤</text></svg>';
        }
        
        if (nameEl) {
            nameEl.textContent = this.selectedCandidate.name;
        }
    },

    /**
     * Confirma el voto
     */
    confirmVote: function() {
        if (!this.selectedCandidate || !this.currentStudent) {
            this.showError('Error: No hay candidato seleccionado');
            return;
        }
        
        try {
            // Registrar el voto
            Storage.vote(this.currentStudent.code, this.selectedCandidate.id);
            
            // Ir a pantalla de éxito
            this.goToVotingStep(4);
            
            // Actualizar estadísticas si el panel de admin está abierto
            if (typeof Admin !== 'undefined') {
                Admin.updateDashboard();
            }
            
        } catch (error) {
            this.showError(error.message || 'Error al registrar el voto. Intenta nuevamente.');
        }
    },

    /**
     * Cancela la votación
     */
    cancelVoting: function() {
        this.currentStudent = null;
        this.selectedCandidate = null;
        this.currentStep = 1;
        
        showScreen('welcome-screen');
    },

    /**
     * Finaliza la votación (después del mensaje de éxito)
     */
    endVoting: function() {
        this.currentStudent = null;
        this.selectedCandidate = null;
        this.currentStep = 1;
        
        showScreen('welcome-screen');
    },

    /**
     * Muestra pantalla de error
     */
    showError: function(message) {
        const errorTitle = document.getElementById('error-title');
        const errorMessage = document.getElementById('error-message');
        
        if (errorTitle) errorTitle.textContent = 'Código Inválido';
        if (errorMessage) errorMessage.textContent = message;
        
        showScreen('error-screen');
    },

    /**
     * Verifica si el código ya fue usado
     */
    isCodeUsed: function(code) {
        const student = Storage.getStudentByCode(code);
        return student && student.hasVoted;
    },

    /**
     * Obtiene estadísticas de la votación actual
     */
    getStats: function() {
        const votes = Storage.getVotes();
        const students = Storage.getStudents();
        
        return {
            totalVotes: votes.length,
            totalStudents: students.length,
            participation: students.length > 0 ? ((votes.length / students.length) * 100).toFixed(2) : 0,
            votesByHour: this.getVotesByHour()
        };
    },

    /**
     * Obtiene distribución de votos por hora
     */
    getVotesByHour: function() {
        const votes = Storage.getVotes();
        const distribution = {};
        
        votes.forEach(vote => {
            const hour = new Date(vote.timestamp).getHours();
            const hourKey = `${hour}:00`;
            distribution[hourKey] = (distribution[hourKey] || 0) + 1;
        });
        
        return distribution;
    },

    /**
     * Resetea el estado de votación para un código específico
     * (Útil para testing o corrección de errores)
     */
    resetVoteForCode: function(code) {
        const students = Storage.getStudents();
        const index = students.findIndex(s => s.code === code);
        
        if (index !== -1) {
            students[index].hasVoted = false;
            students[index].votedAt = null;
            localStorage.setItem(Storage.KEYS.STUDENTS, JSON.stringify(students));
            
            // También remover el voto
            const votes = Storage.getVotes();
            const filteredVotes = votes.filter(v => v.studentCode !== code);
            localStorage.setItem(Storage.KEYS.VOTES, JSON.stringify(filteredVotes));
            
            // Recalcular votos de candidatos
            Storage.recalculateVotes();
            
            return true;
        }
        
        return false;
    }
};

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    Voting.init();
});
