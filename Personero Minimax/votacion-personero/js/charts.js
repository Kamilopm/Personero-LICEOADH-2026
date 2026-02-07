/**
 * Sistema de Votación - Módulo de Gráficos
 * Genera gráficos interactivos para los reportes
 */

const Charts = {
    // Colores para los gráficos
    COLORS: [
        '#1a5f2a', '#2d7a42', '#3498db', '#e74c3c', 
        '#f39c12', '#9b59b6', '#1abc9c', '#e67e22',
        '#34495e', '#16a085', '#c0392b', '#27ae60'
    ],

    /**
     * Genera un gráfico de barras horizontales
     */
    createBarChart: function(containerId, data, options = {}) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const {
            title = '',
            labelKey = 'label',
            valueKey = 'value',
            color = '#1a5f2a',
            showValues = true,
            animate = true
        } = options;

        const maxValue = Math.max(...data.map(d => d[valueKey]));
        
        let html = '<div class="bar-chart">';
        
        data.forEach((item, index) => {
            const percentage = maxValue > 0 ? (item[valueKey] / maxValue) * 100 : 0;
            const barColor = Array.isArray(color) ? color[index % color.length] : color;
            const displayValue = item[valueKey].toLocaleString();
            
            html += `
                <div class="bar-item">
                    <span class="bar-label">${item[labelKey]}</span>
                    <div class="bar-track">
                        <div class="bar-fill ${animate ? 'animate' : ''}" 
                             style="width: ${percentage}%; background: ${barColor}">
                            ${showValues ? `<span class="bar-value">${displayValue}</span>` : ''}
                        </div>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
    },

    /**
     * Genera un gráfico de torta
     */
    createPieChart: function(containerId, data, options = {}) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const {
            title = '',
            labelKey = 'label',
            valueKey = 'value',
            showLegend = true,
            showPercentages = true
        } = options;

        const total = data.reduce((sum, item) => sum + item[valueKey], 0);
        
        // Calcular ángulos para el gráfico de torta usando SVG
        let currentAngle = 0;
        const svgSize = 200;
        const center = svgSize / 2;
        const radius = 80;
        
        let svgPaths = '';
        
        data.forEach((item, index) => {
            const value = item[valueKey];
            const percentage = total > 0 ? (value / total) * 100 : 0;
            const angle = total > 0 ? (value / total) * 360 : 0;
            
            // Calcular coordenadas del arco
            const startAngle = (currentAngle - 90) * (Math.PI / 180);
            const endAngle = (currentAngle + angle - 90) * (Math.PI / 180);
            
            const x1 = center + radius * Math.cos(startAngle);
            const y1 = center + radius * Math.sin(startAngle);
            const x2 = center + radius * Math.cos(endAngle);
            const y2 = center + radius * Math.sin(endAngle);
            
            const largeArcFlag = angle > 180 ? 1 : 0;
            
            const pathData = `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
            
            svgPaths += `<path d="${pathData}" fill="${this.COLORS[index % this.COLORS.length]}" 
                              data-label="${item[labelKey]}" 
                              data-value="${value}"
                              data-percentage="${percentage.toFixed(1)}"
                              style="transition: transform 0.2s;"
                              onmouseover="this.style.transform='scale(1.02)'"
                              onmouseout="this.style.transform='scale(1)'"/>`;
            
            currentAngle += angle;
        });
        
        let html = `
            <div class="pie-chart-container">
                <svg class="pie-chart" viewBox="0 0 ${svgSize} ${svgSize}">
                    ${svgPaths}
                </svg>
        `;
        
        if (showLegend) {
            html += '<div class="pie-legend">';
            data.forEach((item, index) => {
                const percentage = total > 0 ? ((item[valueKey] / total) * 100).toFixed(1) : 0;
                html += `
                    <div class="legend-item">
                        <span class="legend-color" style="background: ${this.COLORS[index % this.COLORS.length]}"></span>
                        <span>${item[labelKey]}: ${showPercentages ? percentage + '%' : item[valueKey]}</span>
                    </div>
                `;
            });
            html += '</div>';
        }
        
        html += '</div>';
        container.innerHTML = html;
    },

    /**
     * Genera gráfico de participación por curso
     */
    createParticipationChart: function(containerId, gradeData) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const grades = [6, 7, 8, 9, 10, 11];
        const gradeNames = {
            6: 'Sexto',
            7: 'Séptimo',
            8: 'Octavo',
            9: 'Noveno',
            10: 'Décimo',
            11: 'Undécimo'
        };

        const data = grades.map(grade => ({
            label: gradeNames[grade],
            voted: gradeData[grade]?.voted || 0,
            total: gradeData[grade]?.total || 0
        }));

        // Calcular porcentajes
        const maxTotal = Math.max(...data.map(d => d.total));
        
        let html = '<div class="participation-chart">';
        
        data.forEach((item, index) => {
            const percentage = item.total > 0 ? (item.voted / item.total) * 100 : 0;
            const remaining = 100 - percentage;
            
            html += `
                <div class="grade-row">
                    <span class="grade-label">${item.label}</span>
                    <div class="grade-bar-container" style="display: flex; gap: 2px;">
                        <div class="grade-bar" style="width: ${percentage}%; background: #27ae60;">
                            ${item.voted > 0 ? item.voted : ''}
                        </div>
                        ${remaining > 0 ? `
                            <div class="grade-bar" style="width: ${remaining}%; background: #e0e0e0; color: #666;">
                                ${item.total - item.voted > 0 ? (item.total - item.voted) : ''}
                            </div>
                        ` : ''}
                    </div>
                    <span style="margin-left: 10px; font-size: 11px; color: #666;">
                        ${percentage.toFixed(0)}%
                    </span>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
    },

    /**
     * Genera visualización de resultados para pantalla pública
     */
    createPublicResultsChart: function(containerId, candidates) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const sortedCandidates = [...candidates].sort((a, b) => b.votes - a.votes);
        const totalVotes = sortedCandidates.reduce((sum, c) => sum + c.votes, 0);
        
        if (sortedCandidates.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #666;">No hay candidatos registrados</p>';
            return;
        }

        let html = '<div class="public-chart">';
        
        sortedCandidates.forEach((candidate, index) => {
            const percentage = totalVotes > 0 ? ((candidate.votes / totalVotes) * 100).toFixed(1) : 0;
            const isWinner = index === 0 && totalVotes > 0;
            
            html += `
                <div class="public-candidate-result ${isWinner ? 'winner' : ''}">
                    <img src="${candidate.photo || 'images/default-candidate.png'}" alt="${candidate.name}">
                    <div class="info">
                        <p class="name">${candidate.name} ${isWinner ? '🎉' : ''}</p>
                        <p class="votes">${candidate.votes} votos</p>
                    </div>
                    <div class="percentage">
                        ${percentage}%
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
    },

    /**
     * Genera gráfico de dona (moderno)
     */
    createDonutChart: function(containerId, data, options = {}) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const {
            labelKey = 'label',
            valueKey = 'value',
            centerText = '',
            centerSubtext = ''
        } = options;

        const total = data.reduce((sum, item) => sum + item[valueKey], 0);
        
        // CrearSVG
        const svgSize = 220;
        const center = svgSize / 2;
        const outerRadius = 100;
        const innerRadius = 65;
        
        let currentAngle = 0;
        let paths = '';
        let cumulativePercentages = [];
        
        data.forEach((item, index) => {
            const percentage = total > 0 ? (item[valueKey] / total) * 100 : 0;
            const angle = total > 0 ? (item[valueKey] / total) * 360 : 0;
            
            cumulativePercentages.push({
                label: item[labelKey],
                value: item[valueKey],
                percentage: percentage,
                color: this.COLORS[index % this.COLORS.length]
            });
            
            const startAngle = (currentAngle - 90) * (Math.PI / 180);
            const endAngle = (currentAngle + angle - 90) * (Math.PI / 180);
            
            const x1 = center + outerRadius * Math.cos(startAngle);
            const y1 = center + outerRadius * Math.sin(startAngle);
            const x2 = center + outerRadius * Math.cos(endAngle);
            const y2 = center + outerRadius * Math.sin(endAngle);
            
            // Coordenadas para radio interior
            const ix1 = center + innerRadius * Math.cos(startAngle);
            const iy1 = center + innerRadius * Math.sin(startAngle);
            const ix2 = center + innerRadius * Math.cos(endAngle);
            const iy2 = center + innerRadius * Math.sin(endAngle);
            
            const largeArcFlag = angle > 180 ? 1 : 0;
            
            paths += `<path d="M ${x1} ${y1} A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${x2} ${y2} L ${ix2} ${iy2} A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${ix1} ${iy1} Z" 
                          fill="${this.COLORS[index % this.COLORS.length]}"
                          class="donut-segment"
                          data-tooltip="${item[labelKey]}: ${percentage.toFixed(1)}%"/>`;
            
            currentAngle += angle;
        });
        
        let html = `
            <div class="donut-container">
                <svg viewBox="0 0 ${svgSize} ${svgSize}" class="donut-chart">
                    ${paths}
                </svg>
                <div class="donut-center">
                    <span class="donut-center-text">${centerText || total}</span>
                    <span class="donut-center-subtext">${centerSubtext || 'Total'}</span>
                </div>
            </div>
        `;
        
        // Agregar leyenda
        html += '<div class="donut-legend">';
        cumulativePercentages.forEach(item => {
            html += `
                <div class="legend-item">
                    <span class="legend-color" style="background: ${item.color}"></span>
                    <span>${item.label}: ${item.percentage.toFixed(1)}%</span>
                </div>
            `;
        });
        html += '</div>';
        
        // Agregar estilos si no existen
        if (!document.getElementById('donut-styles')) {
            const styles = document.createElement('style');
            styles.id = 'donut-styles';
            styles.textContent = `
                .donut-container {
                    position: relative;
                    display: flex;
                    justify-content: center;
                    margin: 20px 0;
                }
                
                .donut-chart {
                    width: 200px;
                    height: 200px;
                }
                
                .donut-segment {
                    transition: transform 0.2s ease;
                    cursor: pointer;
                }
                
                .donut-segment:hover {
                    transform: scale(1.03);
                    transform-origin: center;
                }
                
                .donut-center {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    text-align: center;
                }
                
                .donut-center-text {
                    display: block;
                    font-size: 32px;
                    font-weight: bold;
                    color: #1a5f2a;
                }
                
                .donut-center-subtext {
                    display: block;
                    font-size: 12px;
                    color: #666;
                }
                
                .donut-legend {
                    display: flex;
                    flex-wrap: wrap;
                    justify-content: center;
                    gap: 15px;
                    margin-top: 20px;
                }
            `;
            document.head.appendChild(styles);
        }
        
        container.innerHTML = html;
    },

    /**
     * Actualiza los gráficos del dashboard
     */
    updateDashboardCharts: function() {
        const candidates = Storage.getCandidates();
        const participationByGrade = Storage.getParticipationByGrade();
        
        // Preparar datos para gráfico de candidatos
        const candidateData = candidates.map(c => ({
            label: c.name.length > 15 ? c.name.substring(0, 15) + '...' : c.name,
            value: c.votes
        }));
        
        // Crear gráfico de candidatos
        this.createBarChart('results-chart', candidateData, {
            labelKey: 'label',
            valueKey: 'value',
            color: this.COLORS,
            showValues: true,
            animate: true
        });
        
        // Crear gráfico de participación
        this.createParticipationChart('participation-chart', participationByGrade);
    },

    /**
     * Genera estadísticas rápidas
     */
    getQuickStats: function() {
        const candidates = Storage.getCandidates();
        const students = Storage.getStudents();
        const votes = Storage.getVotes();
        
        const totalStudents = students.length;
        const totalVotes = votes.length;
        const totalCandidates = candidates.length;
        const participation = totalStudents > 0 ? ((totalVotes / totalStudents) * 100).toFixed(1) : 0;
        
        return {
            totalStudents,
            totalVotes,
            totalCandidates,
            participation,
            blankVotes: totalStudents - totalVotes,
            invalidVotes: 0
        };
    }
};

// Funciones adicionales para gráficos
const ChartHelpers = {
    /**
     * Formatea números grandes
     */
    formatNumber: function(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        }
        if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    },

    /**
     * Calcula el ángulo entre dos puntos
     */
    getAngle: function(cx, cy, ex, ey) {
        const dy = ey - cy;
        const dx = ex - cx;
        let theta = Math.atan2(dy, dx);
        theta *= 180 / Math.PI;
        return theta;
    },

    /**
     * Convierte grados a radianes
     */
    degToRad: function(deg) {
        return deg * (Math.PI / 180);
    }
};
