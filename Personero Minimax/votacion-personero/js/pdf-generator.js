/**
 * Sistema de Votación - Generador de PDF
 * Genera documentos PDF para carnés y reportes
 */

const PDFGenerator = {
    /**
     * Genera un PDF con carnés de estudiantes
     */
    generateIdCardsPDF: function(students, options = {}) {
        const settings = Storage.getSettings();
        const schoolName = settings.schoolName || 'Colegio';
        const logo = settings.logo;
        
        // Crear contenido HTML para impresión
        const htmlContent = this.buildIdCardsHTML(students, {
            schoolName,
            logo,
            electionTitle: settings.electionTitle
        });
        
        // Abrir ventana de impresión
        this.printHTML(htmlContent, 'Carnés de Votación');
    },

    /**
     * Construye el HTML para los carnés
     */
    buildIdCardsHTML: function(students, options) {
        const { schoolName, logo, electionTitle } = options;
        const cardsPerPage = 6; // 2 columnas x 3 filas
        
        // Organizar en páginas
        const pages = [];
        for (let i = 0; i < students.length; i += cardsPerPage) {
            const pageStudents = students.slice(i, i + cardsPerPage);
            pages.push(pageStudents);
        }
        
        let html = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>${electionTitle} - Carnés</title>
                <style>
                    * {
                        margin: 0;
                        padding: 0;
                        box-sizing: border-box;
                    }
                    
                    body {
                        font-family: Arial, sans-serif;
                        font-size: 12px;
                    }
                    
                    .print-page {
                        display: grid;
                        grid-template-columns: repeat(2, 1fr);
                        gap: 15px;
                        padding: 20px;
                        page-break-after: always;
                    }
                    
                    .print-page:last-child {
                        page-break-after: avoid;
                    }
                    
                    .id-card {
                        border: 2px solid #1a5f2a;
                        border-radius: 10px;
                        padding: 15px;
                        width: 100%;
                        max-width: 400px;
                        margin: 0 auto;
                        background: white;
                    }
                    
                    .card-header {
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        border-bottom: 1px solid #1a5f2a;
                        padding-bottom: 10px;
                        margin-bottom: 10px;
                    }
                    
                    .card-logo {
                        width: 40px;
                        height: 40px;
                        object-fit: contain;
                    }
                    
                    .card-title {
                        flex: 1;
                    }
                    
                    .card-title h3 {
                        font-size: 11px;
                        color: #1a5f2a;
                        margin: 0;
                    }
                    
                    .card-title p {
                        font-size: 9px;
                        color: #666;
                        margin: 2px 0 0;
                    }
                    
                    .card-body {
                        text-align: center;
                    }
                    
                    .card-label {
                        font-size: 10px;
                        color: #666;
                        margin-bottom: 5px;
                    }
                    
                    .card-code {
                        font-size: 24px;
                        font-weight: bold;
                        color: #1a5f2a;
                        letter-spacing: 3px;
                        padding: 10px;
                        background: #f5f5f5;
                        border-radius: 5px;
                        display: inline-block;
                        min-width: 150px;
                    }
                    
                    .card-info {
                        margin-top: 10px;
                        font-size: 10px;
                        color: #666;
                    }
                    
                    .card-footer {
                        margin-top: 10px;
                        padding-top: 10px;
                        border-top: 1px dotted #ccc;
                        text-align: center;
                        font-size: 9px;
                        color: #999;
                    }
                    
                    @media print {
                        body {
                            -webkit-print-color-adjust: exact;
                            print-color-adjust: exact;
                        }
                        
                        .print-page {
                            page-break-after: always;
                        }
                        
                        .no-print {
                            display: none;
                    }
                    
                    .print-controls {
                        position: fixed;
                        top: 10px;
                        right: 10px;
                        background: white;
                        padding: 10px;
                        border-radius: 8px;
                        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
                        z-index: 1000;
                    }
                    
                    .print-controls button {
                        padding: 8px 16px;
                        margin-left: 5px;
                        cursor: pointer;
                    }
                </style>
            </head>
            <body>
                <div class="print-controls no-print">
                    <button onclick="window.print()" class="btn btn-primary">🖨️ Imprimir</button>
                    <button onclick="window.close()" class="btn btn-secondary">❌ Cerrar</button>
                </div>
        `;
        
        pages.forEach((pageStudents, pageIndex) => {
            html += `<div class="print-page">`;
            
            pageStudents.forEach(student => {
                html += `
                    <div class="id-card">
                        <div class="card-header">
                            ${logo ? `<img src="${logo}" class="card-logo" alt="Logo">` : ''}
                            <div class="card-title">
                                <h3>${schoolName}</h3>
                                <p>${electionTitle}</p>
                            </div>
                        </div>
                        <div class="card-body">
                            <p class="card-label">CÓDIGO DE VOTACIÓN</p>
                            <p class="card-code">${student.code}</p>
                            <div class="card-info">
                                <p>Grado: ${this.getGradeName(student.grade)} - Curso: ${student.course}</p>
                                <p>Número: ${student.number || '--'}</p>
                            </div>
                        </div>
                        <div class="card-footer">
                            Este código es personal e intransferible<br>
                            Preséntalo en la mesa de votación
                        </div>
                    </div>
                `;
            });
            
            html += `</div>`;
        });
        
        html += `
            </body>
            </html>
        `;
        
        return html;
    },

    /**
     * Genera el reporte final de resultados
     */
    generateResultsReport: function() {
        const settings = Storage.getSettings();
        const candidates = Storage.getCandidates();
        const students = Storage.getStudents();
        const votes = Storage.getVotes();
        
        const totalVotes = votes.length;
        const totalStudents = students.length;
        const participation = totalStudents > 0 ? ((totalVotes / totalStudents) * 100).toFixed(2) : 0;
        
        // Ordenar candidatos por votos
        const sortedCandidates = [...candidates].sort((a, b) => b.votes - a.votes);
        const winner = sortedCandidates[0];
        
        let html = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Resultados - ${settings.electionTitle}</title>
                <style>
                    * {
                        margin: 0;
                        padding: 0;
                        box-sizing: border-box;
                    }
                    
                    body {
                        font-family: Arial, sans-serif;
                        font-size: 12px;
                        line-height: 1.5;
                        color: #333;
                        padding: 20px;
                    }
                    
                    .report {
                        max-width: 800px;
                        margin: 0 auto;
                        background: white;
                    }
                    
                    .report-header {
                        text-align: center;
                        padding: 30px;
                        border-bottom: 3px solid #1a5f2a;
                        margin-bottom: 30px;
                    }
                    
                    .report-header img {
                        max-width: 100px;
                        margin-bottom: 15px;
                    }
                    
                    .report-header h1 {
                        color: #1a5f2a;
                        font-size: 24px;
                        margin-bottom: 5px;
                    }
                    
                    .report-header h2 {
                        color: #666;
                        font-size: 16px;
                        font-weight: normal;
                    }
                    
                    .report-meta {
                        text-align: center;
                        color: #666;
                        font-size: 12px;
                        margin-bottom: 30px;
                    }
                    
                    .summary-section {
                        margin-bottom: 30px;
                    }
                    
                    .summary-section h3 {
                        color: #1a5f2a;
                        border-bottom: 2px solid #1a5f2a;
                        padding-bottom: 10px;
                        margin-bottom: 15px;
                    }
                    
                    .stats-grid {
                        display: grid;
                        grid-template-columns: repeat(4, 1fr);
                        gap: 15px;
                        margin-bottom: 20px;
                    }
                    
                    .stat-box {
                        background: #f5f5f5;
                        padding: 15px;
                        border-radius: 8px;
                        text-align: center;
                    }
                    
                    .stat-box .value {
                        font-size: 28px;
                        font-weight: bold;
                        color: #1a5f2a;
                    }
                    
                    .stat-box .label {
                        font-size: 11px;
                        color: #666;
                        margin-top: 5px;
                    }
                    
                    .results-table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-top: 15px;
                    }
                    
                    .results-table th,
                    .results-table td {
                        padding: 12px;
                        text-align: left;
                        border-bottom: 1px solid #ddd;
                    }
                    
                    .results-table th {
                        background: #1a5f2a;
                        color: white;
                    }
                    
                    .results-table tr:nth-child(even) {
                        background: #f9f9f9;
                    }
                    
                    .results-table .winner {
                        background: #e8f5e9;
                    }
                    
                    .percentage-bar {
                        width: 100%;
                        height: 20px;
                        background: #e0e0e0;
                        border-radius: 10px;
                        overflow: hidden;
                    }
                    
                    .percentage-fill {
                        height: 100%;
                        background: linear-gradient(90deg, #1a5f2a, #2d7a42);
                        display: flex;
                        align-items: center;
                        justify-content: flex-end;
                        padding-right: 8px;
                        color: white;
                        font-size: 10px;
                        font-weight: bold;
                    }
                    
                    .winner-badge {
                        display: inline-block;
                        background: #f39c12;
                        color: white;
                        padding: 2px 8px;
                        border-radius: 12px;
                        font-size: 10px;
                        margin-left: 5px;
                    }
                    
                    .winner-section {
                        background: #e8f5e9;
                        padding: 20px;
                        border-radius: 10px;
                        text-align: center;
                        margin-bottom: 30px;
                    }
                    
                    .winner-section h3 {
                        color: #1a5f2a;
                        margin-bottom: 10px;
                    }
                    
                    .winner-name {
                        font-size: 28px;
                        font-weight: bold;
                        color: #1a5f2a;
                    }
                    
                    .winner-votes {
                        color: #666;
                        margin-top: 5px;
                    }
                    
                    .participation-chart {
                        margin: 20px 0;
                    }
                    
                    .grade-row {
                        display: flex;
                        align-items: center;
                        margin-bottom: 10px;
                    }
                    
                    .grade-label {
                        width: 80px;
                        font-size: 12px;
                    }
                    
                    .grade-bar-container {
                        flex: 1;
                        height: 25px;
                        background: #e0e0e0;
                        border-radius: 5px;
                        overflow: hidden;
                    }
                    
                    .grade-bar {
                        height: 100%;
                        background: #1a5f2a;
                        display: flex;
                        align-items: center;
                        justify-content: flex-end;
                        padding-right: 8px;
                        color: white;
                        font-size: 11px;
                        font-weight: bold;
                    }
                    
                    .report-footer {
                        margin-top: 40px;
                        padding-top: 20px;
                        border-top: 1px solid #ddd;
                        text-align: center;
                        color: #666;
                        font-size: 11px;
                    }
                    
                    @media print {
                        body {
                            padding: 0;
                        }
                        
                        .no-print {
                            display: none;
                        }
                        
                        .print-btn {
                            position: fixed;
                            top: 20px;
                            right: 20px;
                            padding: 10px 20px;
                            background: #1a5f2a;
                            color: white;
                            border: none;
                            border-radius: 5px;
                            cursor: pointer;
                            z-index: 1000;
                        }
                    }
                </style>
            </head>
            <body>
                <button class="print-btn no-print" onclick="window.print()">🖨️ Imprimir Reporte</button>
                
                <div class="report">
                    <div class="report-header">
                        ${settings.logo ? `<img src="${settings.logo}" alt="Logo">` : ''}
                        <h1>${settings.schoolName}</h1>
                        <h2>${settings.electionTitle} - ${settings.electionYear}</h2>
                    </div>
                    
                    <div class="report-meta">
                        <p>Fecha de generación: ${new Date().toLocaleString('es-CO')}</p>
                    </div>
                    
                    ${winner ? `
                    <div class="winner-section">
                        <h3>🎉 GANADOR 🎉</h3>
                        <p class="winner-name">${winner.name}</p>
                        <p class="winner-votes">${winner.votes} votos (${totalVotes > 0 ? ((winner.votes / totalVotes) * 100).toFixed(2) : 0}%)</p>
                    </div>
                    ` : ''}
                    
                    <div class="summary-section">
                        <h3>📊 Resumen de Votación</h3>
                        <div class="stats-grid">
                            <div class="stat-box">
                                <div class="value">${totalStudents}</div>
                                <div class="label">Total Estudiantes</div>
                            </div>
                            <div class="stat-box">
                                <div class="value">${totalVotes}</div>
                                <div class="label">Votos Emitidos</div>
                            </div>
                            <div class="stat-box">
                                <div class="value">${participation}%</div>
                                <div class="label">Participación</div>
                            </div>
                            <div class="stat-box">
                                <div class="value">${candidates.length}</div>
                                <div class="label">Candidatos</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="summary-section">
                        <h3>📋 Resultados por Candidato</h3>
                        <table class="results-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Candidato</th>
                                    <th>Grado</th>
                                    <th>Votos</th>
                                    <th>Porcentaje</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${sortedCandidates.map((c, i) => `
                                    <tr class="${i === 0 ? 'winner' : ''}">
                                        <td>${i + 1}${i === 0 ? '<span class="winner-badge">GANADOR</span>' : ''}</td>
                                        <td>${c.name}</td>
                                        <td>${this.getGradeName(c.grade)}</td>
                                        <td>${c.votes}</td>
                                        <td>
                                            <div class="percentage-bar">
                                                <div class="percentage-fill" style="width: ${totalVotes > 0 ? (c.votes / totalVotes) * 100 : 0}%">
                                                    ${totalVotes > 0 ? ((c.votes / totalVotes) * 100).toFixed(1) : 0}%
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                    
                    <div class="summary-section">
                        <h3>📈 Participación por Grado</h3>
                        <div class="participation-chart">
                            ${this.generateParticipationChartHTML()}
                        </div>
                    </div>
                    
                    <div class="report-footer">
                        <p>Reporte generado automáticamente por el Sistema de Votación</p>
                        <p>Firma del responsável: ____________________________</p>
                        <p>Fecha: ____________________________</p>
                    </div>
                </div>
            </body>
            </html>
        `;
        
        this.printHTML(html, `Resultados_${settings.electionYear}`);
    },

    /**
     * Genera el acta de votación
     */
    generateVotingRecord: function() {
        const settings = Storage.getSettings();
        const candidates = Storage.getCandidates();
        const students = Storage.getStudents();
        const votes = Storage.getVotes();
        
        const totalVotes = votes.length;
        const totalStudents = students.length;
        const participation = totalStudents > 0 ? ((totalVotes / totalStudents) * 100).toFixed(2) : 0;
        
        const sortedCandidates = [...candidates].sort((a, b) => b.votes - a.votes);
        
        let html = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Acta de Votación</title>
                <style>
                    * {
                        margin: 0;
                        padding: 0;
                        box-sizing: border-box;
                    }
                    
                    body {
                        font-family: 'Times New Roman', serif;
                        font-size: 12px;
                        line-height: 1.6;
                        padding: 40px;
                        max-width: 800px;
                        margin: 0 auto;
                    }
                    
                    .acta {
                        border: 2px solid #333;
                        padding: 40px;
                    }
                    
                    .acta-header {
                        text-align: center;
                        margin-bottom: 30px;
                        border-bottom: 1px solid #333;
                        padding-bottom: 20px;
                    }
                    
                    .acta-header h1 {
                        font-size: 18px;
                        text-transform: uppercase;
                        margin-bottom: 10px;
                    }
                    
                    .acta-header h2 {
                        font-size: 14px;
                        font-weight: normal;
                    }
                    
                    .acta-content {
                        margin-bottom: 30px;
                    }
                    
                    .acta-section {
                        margin-bottom: 25px;
                    }
                    
                    .acta-section h3 {
                        font-size: 14px;
                        margin-bottom: 10px;
                        text-decoration: underline;
                    }
                    
                    .acta-table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-top: 10px;
                    }
                    
                    .acta-table th,
                    .acta-table td {
                        border: 1px solid #333;
                        padding: 8px;
                        text-align: left;
                    }
                    
                    .acta-table th {
                        background: #f0f0f0;
                    }
                    
                    .total-row {
                        font-weight: bold;
                        background: #f0f0f0;
                    }
                    
                    .firma {
                        margin-top: 50px;
                        display: flex;
                        justify-content: space-around;
                    }
                    
                    .firma-box {
                        text-align: center;
                        width: 200px;
                    }
                    
                    .firma-line {
                        border-top: 1px solid #333;
                        margin-top: 40px;
                        padding-top: 5px;
                    }
                    
                    @media print {
                        body {
                            padding: 0;
                        }
                        
                        .print-btn {
                            position: fixed;
                            top: 20px;
                            right: 20px;
                            padding: 10px 20px;
                            background: #1a5f2a;
                            color: white;
                            border: none;
                            border-radius: 5px;
                            cursor: pointer;
                        }
                    }
                </style>
            </head>
            <body>
                <button class="print-btn" onclick="window.print()">🖨️ Imprimir Acta</button>
                
                <div class="acta">
                    <div class="acta-header">
                        <h1>${settings.schoolName}</h1>
                        <h2>ACTA DE ESCRUTINIO</h2>
                        <h2>${settings.electionTitle}</h2>
                        <h2>Año ${settings.electionYear}</h2>
                    </div>
                    
                    <div class="acta-content">
                        <div class="acta-section">
                            <h3>1. INFORMACIÓN GENERAL</h3>
                            <p><strong>Fecha de la jornada:</strong> ${new Date().toLocaleDateString('es-CO')}</p>
                            <p><strong>Total de estudiantes habilitados:</strong> ${totalStudents}</p>
                            <p><strong>Total de votos emitidos:</strong> ${totalVotes}</p>
                            <p><strong>Porcentaje de participación:</strong> ${participation}%</p>
                            <p><strong>Votos nulos:</strong> 0</p>
                            <p><strong>Votos en blanco:</strong> ${totalStudents - totalVotes}</p>
                        </div>
                        
                        <div class="acta-section">
                            <h3>2. RESULTADOS POR CANDIDATO</h3>
                            <table class="acta-table">
                                <thead>
                                    <tr>
                                        <th>Orden</th>
                                        <th>Nombre del Candidato</th>
                                        <th>Grado</th>
                                        <th>Votos</th>
                                        <th>Firma</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${sortedCandidates.map((c, i) => `
                                        <tr>
                                            <td>${i + 1}</td>
                                            <td>${c.name}</td>
                                            <td>${this.getGradeName(c.grade)}</td>
                                            <td>${c.votes}</td>
                                            <td></td>
                                        </tr>
                                    `).join('')}
                                    <tr class="total-row">
                                        <td colspan="3">TOTAL</td>
                                        <td>${totalVotes}</td>
                                        <td></td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        
                        <div class="acta-section">
                            <h3>3. DECLARACIÓN</h3>
                            <p>Los abajo firmantes, miembros de la comisión electoral, declaran que los resultados aquí consignados reflejan fielmente el conteo de los votos emitidos en la jornada electoral del día de la fecha.</p>
                        </div>
                    </div>
                    
                    <div class="firma">
                        <div class="firma-box">
                            <p>Presidente de la Comisión</p>
                            <div class="firma-line">Nombre y Firma</div>
                        </div>
                        <div class="firma-box">
                            <p>Secretario de la Comisión</p>
                            <div class="firma-line">Nombre y Firma</div>
                        </div>
                        <div class="firma-box">
                            <p>Vocal de la Comisión</p>
                            <div class="firma-line">Nombre y Firma</div>
                        </div>
                    </div>
                </div>
            </body>
            </html>
        `;
        
        this.printHTML(html, 'Acta_Escrutinio');
    },

    /**
     * Genera el HTML del gráfico de participación
     */
    generateParticipationChartHTML: function() {
        const participation = Storage.getParticipationByGrade();
        let html = '';
        
        const grades = [6, 7, 8, 9, 10, 11];
        
        grades.forEach(grade => {
            const data = participation[grade] || { total: 0, voted: 0 };
            const percentage = data.total > 0 ? ((data.voted / data.total) * 100) : 0;
            
            html += `
                <div class="grade-row">
                    <span class="grade-label">${this.getGradeName(grade)}</span>
                    <div class="grade-bar-container">
                        <div class="grade-bar" style="width: ${percentage}%">
                            ${data.voted}/${data.total} (${percentage.toFixed(1)}%)
                        </div>
                    </div>
                </div>
            `;
        });
        
        return html;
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
    },

    /**
     * Imprime contenido HTML
     */
    printHTML: function(htmlContent, title) {
        const printWindow = window.open('', '_blank');
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        printWindow.title = title;
        
        // Esperar a que cargue la imagen (si hay alguna)
        printWindow.onload = function() {
            // El usuario puede imprimir manualmente o usar el botón
        };
    },

    /**
     * Exporta datos a CSV
     */
    exportToCSV: function() {
        const candidates = Storage.getCandidates();
        const students = Storage.getStudents();
        const votes = Storage.getVotes();
        
        let csv = 'CÓDIGO,ESTUDIANTE,CANDIDATO,VOTO,FECHA\n';
        
        votes.forEach(vote => {
            const student = students.find(s => s.code === vote.studentCode);
            const candidate = candidates.find(c => c.id === vote.candidateId);
            
            csv += `${vote.studentCode},${student ? 'Sí' : 'No'},${candidate ? candidate.name : 'N/A'},${vote.candidateId},${vote.timestamp}\n`;
        });
        
        // Descargar archivo
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `votacion_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
    }
};
