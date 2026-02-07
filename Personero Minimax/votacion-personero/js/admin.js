/**
 * Sistema de Votación - Módulo de Administración
 * Maneja el panel de administración del sistema
 */

const Admin = {
    isLoggedIn: false,
    currentTab: 'dashboard',
    
    /**
     * Inicializa el módulo de administración
     */
    init: function() {
        this.bindEvents();
        this.loadSettings();
    },

    /**
     * Asocia los eventos de la interfaz de administración
     */
    bindEvents: function() {
        // Login de administrador
        const loginForm = document.getElementById('admin-login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        // Navegación por tabs
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.target.dataset.tab;
                if (tab) {
                    this.switchTab(tab);
                }
            });
        });

        // Formulario de candidatos
        const candidateForm = document.getElementById('candidate-form');
        if (candidateForm) {
            candidateForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveCandidate();
            });
        }

        // Generación de códigos
        const generateCodesForm = document.getElementById('generate-codes-form');
        if (generateCodesForm) {
            generateCodesForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.generateCodes();
            });
        }

        // Generación de carnés
        const generateCardsForm = document.getElementById('generate-cards-form');
        if (generateCardsForm) {
            generateCardsForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.generateIdCards();
            });
        }

        // Configuración
        const settingsForm = document.getElementById('settings-form');
        if (settingsForm) {
            settingsForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveSettings();
            });
        }

        // Subida de logo
        const logoUpload = document.getElementById('school-logo-upload');
        if (logoUpload) {
            logoUpload.addEventListener('change', (e) => {
                this.handleLogoUpload(e);
            });
        }

        // Foto de candidato
        const photoPreview = document.getElementById('photo-preview');
        if (photoPreview) {
            photoPreview.addEventListener('click', () => {
                document.getElementById('candidate-photo').click();
            });
        }

        const candidatePhoto = document.getElementById('candidate-photo');
        if (candidatePhoto) {
            candidatePhoto.addEventListener('change', (e) => {
                this.handleCandidatePhotoUpload(e);
            });
        }
    },

    /**
     * Maneja el login de administrador
     */
    handleLogin: function() {
        const codeInput = document.getElementById('admin-code');
        const code = codeInput.value;
        
        if (Storage.verifyAdminCode(code)) {
            this.isLoggedIn = true;
            codeInput.value = '';
            
            // Mostrar panel de administración
            document.getElementById('login-admin').classList.remove('active');
            document.getElementById('admin-panel').classList.add('active');
            
            // Cargar dashboard
            this.updateDashboard();
            
            // Mostrar notificación
            this.showNotification('Bienvenido al panel de administración', 'success');
        } else {
            this.showNotification('Código de administrador incorrecto', 'error');
            
            // Vibrar en dispositivos móviles
            if (navigator.vibrate) {
                navigator.vibrate(200);
            }
        }
    },

    /**
     * Cierra la sesión de administrador
     */
    logoutAdmin: function() {
        this.isLoggedIn = false;
        document.getElementById('admin-panel').classList.remove('active');
        showScreen('welcome-screen');
    },

    /**
     * Cambia entre tabs
     */
    switchTab: function(tabName) {
        this.currentTab = tabName;
        
        // Actualizar navegación
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.tab === tabName) {
                btn.classList.add('active');
            }
        });
        
        // Actualizar contenido
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });
        
        const tabContent = document.getElementById(`tab-${tabName}`);
        if (tabContent) {
            tabContent.classList.add('active');
        }
        
        // Cargar datos específicos del tab
        this.loadTabData(tabName);
    },

    /**
     * Carga datos específicos del tab
     */
    loadTabData: function(tabName) {
        switch (tabName) {
            case 'dashboard':
                this.updateDashboard();
                break;
            case 'candidates':
                this.loadCandidates();
                break;
            case 'students':
                this.loadStudentsCodes();
                break;
            case 'reports':
                this.loadReports();
                break;
        }
    },

    /**
     * Actualiza el dashboard
     */
    updateDashboard: function() {
        const stats = Charts.getQuickStats();
        
        // Actualizar contadores
        document.getElementById('total-students').textContent = stats.totalStudents;
        document.getElementById('total-votes').textContent = stats.totalVotes;
        document.getElementById('participation-percent').textContent = `${stats.participation}%`;
        document.getElementById('total-candidates').textContent = Storage.getCandidatesCount();
        
        // Actualizar gráficos
        Charts.updateDashboardCharts();
    },

    /**
     * Carga la lista de candidatos
     */
    loadCandidates: function() {
        const container = document.getElementById('candidates-list');
        if (!container) return;
        
        const candidates = Storage.getCandidates();
        
        if (candidates.length === 0) {
            container.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #666;">
                    <p style="font-size: 18px; margin-bottom: 10px;">No hay candidatos registrados</p>
                    <p>Agrega el primer candidato usando el botón de arriba</p>
                </div>
            `;
            return;
        }
        
        // Ordenar por número
        const sortedCandidates = [...candidates].sort((a, b) => {
            if (a.number && b.number) return a.number - b.number;
            return a.name.localeCompare(b.name);
        });
        
        let html = '';
        
        sortedCandidates.forEach(candidate => {
            const photo = candidate.photo || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect fill="%23ddd" width="200" height="200"/><text fill="%23999" x="50%" y="50%" text-anchor="middle" dy=".3em" font-size="60">👤</text></svg>';
            
            html += `
                <div class="candidate-card" data-id="${candidate.id}">
                    <div class="candidate-photo">
                        <img src="${photo}" alt="${candidate.name}">
                    </div>
                    <div class="candidate-info">
                        <h4 class="candidate-name">${candidate.name}</h4>
                        <p class="candidate-grade">${this.getGradeName(candidate.grade)}</p>
                        <span class="candidate-votes">${candidate.votes} votos</span>
                    </div>
                    <div class="candidate-actions">
                        <button class="btn btn-small btn-edit" onclick="Admin.editCandidate('${candidate.id}')">✏️</button>
                        <button class="btn btn-small btn-delete" onclick="Admin.deleteCandidate('${candidate.id}')">🗑️</button>
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    },

    /**
     * Abre el modal para agregar/editar candidato
     */
    openCandidateModal: function(candidateId = null) {
        const modal = document.getElementById('candidate-modal');
        const form = document.getElementById('candidate-form');
        const title = document.getElementById('modal-title');
        
        // Resetear formulario
        form.reset();
        document.getElementById('candidate-id').value = '';
        document.getElementById('photo-preview').innerHTML = `
            <span class="placeholder">📷</span>
            <span class="text">Click para subir foto</span>
        `;
        
        if (candidateId) {
            // Modo edición
            const candidate = Storage.getCandidateById(candidateId);
            if (candidate) {
                title.textContent = 'Editar Candidato';
                document.getElementById('candidate-id').value = candidate.id;
                document.getElementById('candidate-name').value = candidate.name;
                document.getElementById('candidate-grade').value = candidate.grade;
                document.getElementById('candidate-number').value = candidate.number || '';
                
                if (candidate.photo) {
                    document.getElementById('photo-preview').innerHTML = `
                        <img src="${candidate.photo}" alt="Foto" style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px;">
                    `;
                }
            }
        } else {
            // Modo nuevo
            title.textContent = 'Agregar Candidato';
            
            // Sugerir siguiente número
            const candidates = Storage.getCandidates();
            const nextNumber = candidates.length + 1;
            document.getElementById('candidate-number').value = nextNumber;
        }
        
        modal.classList.add('active');
    },

    /**
     * Cierra el modal de candidato
     */
    closeCandidateModal: function() {
        document.getElementById('candidate-modal').classList.remove('active');
    },

    /**
     * Guarda un candidato (nuevo o actualizado)
     */
    saveCandidate: function() {
        const id = document.getElementById('candidate-id').value;
        const name = document.getElementById('candidate-name').value.trim();
        const grade = document.getElementById('candidate-grade').value;
        const number = document.getElementById('candidate-number').value;
        const photoEl = document.getElementById('photo-preview img');
        const photo = photoEl ? photoEl.src : null;
        
        if (!name) {
            this.showNotification('Por favor ingresa el nombre del candidato', 'error');
            return;
        }
        
        if (!grade) {
            this.showNotification('Por favor selecciona el grado del candidato', 'error');
            return;
        }
        
        const candidate = {
            id: id || null,
            name: name,
            grade: parseInt(grade),
            number: parseInt(number) || null,
            photo: photo
        };
        
        try {
            Storage.saveCandidate(candidate);
            this.closeCandidateModal();
            this.loadCandidates();
            this.showNotification(id ? 'Candidato actualizado exitosamente' : 'Candidato agregado exitosamente', 'success');
        } catch (error) {
            this.showNotification('Error al guardar el candidato', 'error');
        }
    },

    /**
     * Edita un candidato
     */
    editCandidate: function(id) {
        this.openCandidateModal(id);
    },

    /**
     * Elimina un candidato
     */
    deleteCandidate: function(id) {
        if (confirm('¿Estás seguro de eliminar este candidato? Esta acción no se puede deshacer.')) {
            Storage.deleteCandidate(id);
            this.loadCandidates();
            this.showNotification('Candidato eliminado', 'success');
        }
    },

    /**
     * Genera códigos de estudiantes
     */
    generateCodes: function() {
        const grade = document.getElementById('grade-select').value;
        const course = document.getElementById('course-select').value;
        const numStudents = parseInt(document.getElementById('num-students').value);
        
        if (numStudents < 1 || numStudents > 50) {
            this.showNotification('El número de estudiantes debe estar entre 1 y 50', 'error');
            return;
        }
        
        const students = Storage.generateStudentCodes(grade, course, numStudents);
        this.showNotification(`Se generaron ${students.length} códigos para ${this.getGradeName(grade)}-${course}`, 'success');
        
        // Recargar lista de códigos
        this.loadStudentsCodes();
    },

    /**
     * Genera carnés en PDF
     */
    generateIdCards: function() {
        const grade = document.getElementById('cards-grade').value;
        const students = Storage.getStudentsByGrade(grade);
        
        if (students.length === 0) {
            this.showNotification('No hay códigos generados para el grado seleccionado', 'error');
            return;
        }
        
        PDFGenerator.generateIdCardsPDF(students);
    },

    /**
     * Genera todos los carnés
     */
    generateAllIdCards: function() {
        const students = Storage.getStudents();
        
        if (students.length === 0) {
            this.showNotification('No hay códigos generados', 'error');
            return;
        }
        
        PDFGenerator.generateIdCardsPDF(students);
    },

    /**
     * Carga la lista de códigos de estudiantes
     */
    loadStudentsCodes: function() {
        const students = Storage.getStudents();
        const tbody = document.getElementById('codes-tbody');
        
        if (!tbody) return;
        
        // Ordenar por código
        const sortedStudents = [...students].sort((a, b) => {
            return a.code.localeCompare(b.code);
        });
        
        let html = '';
        
        sortedStudents.forEach(student => {
            const statusClass = student.hasVoted ? 'status-used' : 'status-pending';
            const statusText = student.hasVoted ? 'Utilizado' : 'Pendiente';
            
            html += `
                <tr>
                    <td><strong>${student.code}</strong></td>
                    <td>${this.getGradeName(student.grade)}-${student.course}</td>
                    <td><span class="${statusClass}">${statusText}</span></td>
                    <td>
                        ${student.hasVoted ? 
                            `<button class="btn btn-small btn-warning" onclick="Admin.resetVote('${student.code}')">Resetear</button>` : 
                            `<button class="btn btn-small btn-danger" onclick="Admin.deleteCode('${student.code}')">Eliminar</button>`
                        }
                    </td>
                </tr>
            `;
        });
        
        tbody.innerHTML = html || '<tr><td colspan="4" style="text-align: center;">No hay códigos generados</td></tr>';
    },

    /**
     * Elimina un código
     */
    deleteCode: function(code) {
        if (confirm(`¿Eliminar el código ${code}?`)) {
            const students = Storage.getStudents();
            const filtered = students.filter(s => s.code !== code);
            localStorage.setItem(Storage.KEYS.STUDENTS, JSON.stringify(filtered));
            this.loadStudentsCodes();
            this.showNotification('Código eliminado', 'success');
        }
    },

    /**
     * Resetea el voto de un código
     */
    resetVote: function(code) {
        if (confirm(`¿Resetear el voto del código ${code}?`)) {
            Voting.resetVoteForCode(code);
            this.loadStudentsCodes();
            this.updateDashboard();
            this.showNotification('Voto reseteado', 'success');
        }
    },

    /**
     * Carga la configuración
     */
    loadSettings: function() {
        const settings = Storage.getSettings();
        
        if (settings) {
            document.getElementById('school-name').value = settings.schoolName || '';
            document.getElementById('election-title').value = settings.electionTitle || '';
            document.getElementById('election-year').value = settings.electionYear || new Date().getFullYear();
            
            // Mostrar logo si existe
            if (settings.logo) {
                document.getElementById('logo-preview').innerHTML = `
                    <img src="${settings.logo}" alt="Logo" style="max-width: 200px; border-radius: 8px;">
                `;
            }
        }
    },

    /**
     * Guarda la configuración
     */
    saveSettings: function() {
        const settings = {
            schoolName: document.getElementById('school-name').value,
            electionTitle: document.getElementById('election-title').value,
            electionYear: parseInt(document.getElementById('election-year').value),
            logo: document.getElementById('logo-preview img')?.src || null
        };
        
        const newPassword = document.getElementById('new-admin-password').value;
        if (newPassword) {
            Storage.changeAdminCode(newPassword);
        }
        
        Storage.saveSettings(settings);
        this.showNotification('Configuración guardada exitosamente', 'success');
    },

    /**
     * Maneja la subida del logo
     */
    handleLogoUpload: function(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            document.getElementById('logo-preview').innerHTML = `
                <img src="${e.target.result}" alt="Logo" style="max-width: 200px; border-radius: 8px;">
            `;
        };
        reader.readAsDataURL(file);
    },

    /**
     * Maneja la subida de foto de candidato
     */
    handleCandidatePhotoUpload: function(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            document.getElementById('photo-preview').innerHTML = `
                <img src="${e.target.result}" alt="Foto" style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px;">
            `;
        };
        reader.readAsDataURL(file);
    },

    /**
     * Genera el reporte final
     */
    generateFinalReport: function() {
        PDFGenerator.generateResultsReport();
    },

    /**
     * Genera el acta de votación
     */
    generateVotingRecord: function() {
        PDFGenerator.generateVotingRecord();
    },

    /**
     * Exporta los datos
     */
    exportData: function() {
        PDFGenerator.exportToCSV();
        this.showNotification('Datos exportados', 'success');
    },

    /**
     * Resetea la votación
     */
    resetVoting: function() {
        if (confirm('¿Estás seguro de reiniciar la votación? Esto eliminará todos los votos emitidos.')) {
            Storage.resetVoting();
            this.updateDashboard();
            this.loadStudentsCodes();
            this.showNotification('Votación reiniciada', 'success');
        }
    },

    /**
     * Exporta los resultados
     */
    exportResults: function() {
        PDFGenerator.generateResultsReport();
    },

    /**
     * Carga los reportes
     */
    loadReports: function() {
        // Por ahora solo mostrar placeholder
        const preview = document.getElementById('report-preview');
        if (preview) {
            preview.innerHTML = `
                <div style="text-align: center; padding: 40px; color: #666;">
                    <p>Selecciona una opción de reporte para generar el documento</p>
                </div>
            `;
        }
    },

    /**
     * Muestra notificación
     */
    showNotification: function(message, type = 'info') {
        // Crear elemento de notificación
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 9999;
            animation: slideIn 0.3s ease;
            background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Eliminar después de 3 segundos
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100px)';
            notification.style.transition = 'all 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    },

    /**
     * Obtiene el nombre del grado
     */
    getGradeName: function(grade) {
        const names = {
            6: 'Sexto',
            7: 'Séptimo',
            8: 'Octavo',
            9: 'Noveno',
            10: 'Décimo',
            11: 'Undécimo'
        };
        return names[grade] || `Grado ${grade}`;
    }
};

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    Admin.init();
});
