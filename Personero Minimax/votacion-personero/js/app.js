/**
 * Sistema de Votación - Aplicación Principal
 * Punto de entrada principal de la aplicación
 */

const App = {
    /**
     * Inicializa la aplicación
     */
    init: function() {
        console.log('Inicializando Sistema de Votación...');
        
        // Configurar navegación de pantallas
        this.setupScreenNavigation();
        
        // Configurar eventos globales
        this.setupGlobalEvents();
        
        // Inicializar módulos
        this.initializeModules();
        
        // Configurar Service Worker para funcionalidad offline
        this.setupServiceWorker();
        
        // Configurar modo pantalla completa
        this.setupFullscreen();
        
        console.log('Sistema de Votación inicializado correctamente');
    },

    /**
     * Configura la navegación entre pantallas
     */
    setupScreenNavigation: function() {
        // Las funciones de navegación ya están definidas globalmente
        // Esta función es para configuraciones adicionales si se necesitan
    },

    /**
     * Configura eventos globales
     */
    setupGlobalEvents: function() {
        // Prevenir navegación hacia atrás en móviles
        window.addEventListener('beforeunload', (e) => {
            // Solo preguntar si hay una sesión activa
            if (Voting.currentStudent) {
                e.preventDefault();
                e.returnValue = '';
            }
        });

        // Manejarresize de ventana
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                // Recalcular layouts si es necesario
                this.handleResize();
            }, 250);
        });

        // Prevenir acciones no deseadas en dispositivos táctiles
        document.addEventListener('contextmenu', (e) => {
            // Permitir menú contextual en áreas específicas si es necesario
            // Por ahora, deshabilitar para mayor seguridad
            // e.preventDefault();
        });
    },

    /**
     * Inicializa todos los módulos
     */
    initializeModules: function() {
        // El almacenamiento ya está inicializado en storage.js
        // Los otros módulos se inicializan en sus propios archivos
        
        // Configurar página de resultados públicos si existe
        this.updatePublicResults();
    },

    /**
     * Configura el Service Worker para funcionalidad offline
     */
    setupServiceWorker: function() {
        // Registrar Service Worker si está disponible
        if ('serviceWorker' in navigator) {
            // El manifest ya está referenciado en el HTML
            // El service worker se registrará cuando se cree el archivo
        }
    },

    /**
     * Configura el modo pantalla completa
     */
    setupFullscreen: function() {
        // Crear botón de pantalla completa en el header de administración
        const adminHeader = document.querySelector('.admin-header');
        if (adminHeader) {
            const fullscreenBtn = document.createElement('button');
            fullscreenBtn.className = 'btn btn-small btn-secondary';
            fullscreenBtn.innerHTML = '⛶ Pantalla Completa';
            fullscreenBtn.style.marginLeft = '10px';
            fullscreenBtn.onclick = () => this.toggleFullscreen();
            
            const headerRight = adminHeader.querySelector('.header-right');
            if (headerRight) {
                headerRight.appendChild(fullscreenBtn);
            }
        }
    },

    /**
     * Alterna pantalla completa
     */
    toggleFullscreen: function() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log(`Error al activar pantalla completa: ${err.message}`);
            });
        } else {
            document.exitFullscreen();
        }
    },

    /**
     * Maneja el redimensionamiento de la ventana
     */
    handleResize: function() {
        // Actualizar gráficos si es necesario
        if (document.getElementById('admin-panel').classList.contains('active')) {
            Charts.updateDashboardCharts();
        }
    },

    /**
     * Actualiza los resultados públicos
     */
    updatePublicResults: function() {
        const candidates = Storage.getCandidates();
        const students = Storage.getStudents();
        const votes = Storage.getVotes();
        
        // Actualizar contadores
        const totalVotes = votes.length;
        const totalStudents = students.length;
        const participation = totalStudents > 0 ? ((totalVotes / totalStudents) * 100).toFixed(1) : 0;
        
        const totalVotesEl = document.getElementById('public-total-votes');
        const participationEl = document.getElementById('public-participation');
        
        if (totalVotesEl) totalVotesEl.textContent = totalVotes;
        if (participationEl) participationEl.textContent = `${participation}%`;
        
        // Actualizar gráfico público
        const publicChartEl = document.getElementById('public-results-chart');
        if (publicChartEl) {
            Charts.createPublicResultsChart('public-results-chart', candidates);
        }
    },

    /**
     * Maneja errores globales
     */
    handleError: function(error, source) {
        console.error(`Error en ${source}:`, error);
        
        // Mostrar mensaje de error amigable
        const errorMessage = document.getElementById('error-message');
        if (errorMessage) {
            errorMessage.textContent = 'Ha ocurrido un error. Por favor, recarga la página e intenta nuevamente.';
        }
    },

    /**
     * Configura las opciones de accesibilidad
     */
    setupAccessibility: function() {
        // Añadir atributos ARIA donde sea necesario
        document.querySelectorAll('.btn').forEach(btn => {
            if (!btn.getAttribute('aria-label')) {
                const text = btn.textContent.trim();
                btn.setAttribute('aria-label', text);
            }
        });

        // Configurar navegación por teclado
        document.addEventListener('keydown', (e) => {
            // Escape para cerrar modales
            if (e.key === 'Escape') {
                const modal = document.querySelector('.modal.active');
                if (modal) {
                    modal.classList.remove('active');
                }
            }
        });
    },

    /**
     * Obtiene información del sistema
     */
    getSystemInfo: function() {
        return {
            userAgent: navigator.userAgent,
            language: navigator.language,
            online: navigator.onLine,
            storage: this.getStorageEstimate(),
            screen: {
                width: window.screen.width,
                height: window.screen.height,
                availWidth: window.screen.availWidth,
                availHeight: window.screen.availHeight
            }
        };
    },

    /**
     * Obtiene estimación del almacenamiento
     */
    getStorageEstimate: function() {
        if (navigator.storage && navigator.storage.estimate) {
            return navigator.storage.estimate().then(estimate => {
                return {
                    quota: estimate.quota,
                    usage: estimate.usage,
                    usagePercent: ((estimate.usage / estimate.quota) * 100).toFixed(2)
                };
            }).catch(() => {
                return null;
            });
        }
        return null;
    }
};

/**
 * Funciones globales de navegación de pantallas
 */

// Mostrar una pantalla específica
function showScreen(screenId) {
    // Ocultar todas las pantallas
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    
    // Mostrar la pantalla solicitada
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        targetScreen.classList.add('active');
        
        // Actualizar resultados públicos si es esa pantalla
        if (screenId === 'view-results') {
            App.updatePublicResults();
        }
    }
}

/**
 * Funciones globales de votación (para compatibilidad)
 */

// Avanzar al siguiente paso de votación
function nextVotingStep(step) {
    Voting.goToVotingStep(step);
}

// Confirmar el voto
function confirmVote() {
    Voting.confirmVote();
}

// Cancelar la votación
function cancelVoting() {
    Voting.cancelVoting();
}

// Finalizar la votación
function endVoting() {
    Voting.endVoting();
}

/**
 * Funciones globales de administración
 */

// Exportar resultados
function exportResults() {
    PDFGenerator.generateResultsReport();
}

// Generar todos los carnés
function generateAllIdCards() {
    const students = Storage.getStudents();
    if (students.length === 0) {
        Admin.showNotification('No hay códigos generados', 'error');
        return;
    }
    PDFGenerator.generateIdCardsPDF(students);
}

// Reiniciar votación
function resetVoting() {
    Admin.resetVoting();
}

// Abrir modal de candidato
function openCandidateModal(candidateId = null) {
    Admin.openCandidateModal(candidateId);
}

// Cerrar modal de candidato
function closeCandidateModal() {
    Admin.closeCandidateModal();
}

// Navegación de páginas
let currentPage = 1;
const itemsPerPage = 20;

function prevPage() {
    if (currentPage > 1) {
        currentPage--;
        updateCodesTable();
    }
}

function nextPage() {
    const students = Storage.getStudents();
    const totalPages = Math.ceil(students.length / itemsPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        updateCodesTable();
    }
}

function updateCodesTable() {
    const students = Storage.getStudents();
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const pageStudents = students.slice(start, end);
    
    const tbody = document.getElementById('codes-tbody');
    if (!tbody) return;
    
    let html = '';
    
    pageStudents.forEach(student => {
        const statusClass = student.hasVoted ? 'status-used' : 'status-pending';
        const statusText = student.hasVoted ? 'Utilizado' : 'Pendiente';
        
        html += `
            <tr>
                <td><strong>${student.code}</strong></td>
                <td>${Admin.getGradeName(student.grade)}-${student.course}</td>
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
    
    tbody.innerHTML = html;
    
    // Actualizar información de página
    const pageInfo = document.getElementById('page-info');
    const totalPages = Math.ceil(students.length / itemsPerPage);
    if (pageInfo) {
        pageInfo.textContent = `Página ${currentPage} de ${totalPages || 1}`;
    }
}

// Generar reporte final
function generateFinalReport() {
    PDFGenerator.generateResultsReport();
}

// Generar acta de votación
function generateVotingRecord() {
    PDFGenerator.generateVotingRecord();
}

// Exportar datos
function exportData() {
    PDFGenerator.exportToCSV();
}

// Cerrar sesión de administrador
function logoutAdmin() {
    Admin.logoutAdmin();
}

// Inicializar aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    App.init();
    App.setupAccessibility();
});

// Manejar errores no capturados
window.addEventListener('error', (event) => {
    App.handleError(event.error, 'Global Error Handler');
});

window.addEventListener('unhandledrejection', (event) => {
    App.handleError(event.reason, 'Unhandled Promise Rejection');
});
