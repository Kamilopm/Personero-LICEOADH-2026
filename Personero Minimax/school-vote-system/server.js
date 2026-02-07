/**
 * Sistema de Votación Escolar - Servidor Principal
 * Node.js + Express + Firebase Admin SDK
 * 
 * Este servidor maneja las operaciones administrativas y sirve los archivos estáticos.
 * La sincronización en tiempo real se maneja directamente con Firebase Client SDK.
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const PDFDocument = require('pdfkit');
const admin = require('firebase-admin');
const http = require('http');

// Inicializar aplicación Express
const app = express();
const server = http.createServer(app);

// Configuración de middlewares
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// ============================================
// CONFIGURACIÓN DE FIREBASE (ADMIN SDK)
// ============================================

// NOTA: Para producción, reemplace con su archivo de credenciales de servicio
// Descargue el archivo serviceAccountKey.json desde la consola de Firebase
// Console Firebase > Configuración del proyecto > Cuentas de servicio > Generar nueva clave privada

let serviceAccount;
try {
    serviceAccount = require('./serviceAccountKey.json');
} catch (e) {
    console.log('⚠️  Archivo de credenciales no encontrado.');
    console.log('   Para producción, agregue su archivo serviceAccountKey.json de Firebase.');
    console.log('   El sistema funcionará en modo DEMO sin persistencia de datos.\n');
}

// Inicializar Firebase Admin si hay credenciales
let db = null;
if (serviceAccount) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        databaseURL: 'https://' + serviceAccount.project_id + '.firebaseio.com'
    });
    db = admin.database();
} else {
    console.log('📝 Modo DEMO habilitado. Los datos no se guardarán permanentemente.');
    console.log('   Para habilitar persistencia, configure las credenciales de Firebase.\n');
}

// Variable para modo demo (datos en memoria)
const demoData = {
    config: {
        electionStatus: 'active',
        electionTitle: 'Elección de Personero Estudiantil',
        schoolName: 'Colegio Demo'
    },
    candidates: {},
    students: {},
    votes: {},
    adminLogs: []
};

// Referencia a la base de datos (usa demo si no hay Firebase)
function getDbRef(refPath) {
    if (db) {
        return db.ref(refPath);
    } else {
        // Modo demo con datos en memoria
        return {
            once: async (eventType) => {
                let data = demoData;
                const pathParts = refPath.split('/');
                for (const part of pathParts) {
                    if (part && data[part] !== undefined) {
                        data = data[part];
                    }
                }
                return { val: () => data };
            },
            set: async (data) => {
                let target = demoData;
                const pathParts = refPath.split('/');
                for (const part of pathParts.slice(0, -1)) {
                    if (part && target[part] === undefined) {
                        target[part] = {};
                    }
                    target = target[part];
                }
                const lastKey = pathParts[pathParts.length - 1];
                target[lastKey] = data;
                return Promise.resolve();
            },
            update: async (data) => {
                let target = demoData;
                const pathParts = refPath.split('/');
                for (const part of pathParts) {
                    if (part && target[part] !== undefined) {
                        target = target[part];
                    }
                }
                Object.assign(target, data);
                return Promise.resolve();
            },
            push: () => ({
                set: async (data) => {
                    const key = 'key_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
                    data.id = key;
                    demoData.votes[key] = data;
                    return Promise.resolve();
                }
            }),
            transaction: async (updateFn) => {
                const snapshot = await { val: () => demoData.candidates }();
                const result = updateFn(snapshot);
                if (result !== null) {
                    demoData.candidates = result;
                }
                return Promise.resolve({ committed: true });
            },
            on: (eventType, callback) => {
                // Simular listener en modo demo
                callback({ val: () => demoData.candidates });
            },
            off: () => {}
        };
    }
}

// ============================================
// UTILIDADES
// ============================================

/**
 * Genera un código de acceso aleatorio de 6 caracteres
 */
function generateAccessCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

/**
 * Genera un ID único
 */
function generateId() {
    return 'id_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

/**
 * Registra una acción en el log de administración
 */
async function logAdminAction(action, details) {
    const logRef = getDbRef('adminLogs');
    await logRef.push().set({
        action,
        details,
        timestamp: new Date().toISOString()
    });
}

// ============================================
// API RUTAS - CONFIGURACIÓN
// ============================================

/**
 * GET /api/config - Obtiene la configuración actual
 */
app.get('/api/config', async (req, res) => {
    try {
        const snapshot = await getDbRef('config').once('value');
        const config = snapshot.val() || demoData.config;
        res.json(config);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/config - Actualiza la configuración
 */
app.post('/api/config', async (req, res) => {
    try {
        const { schoolName, electionTitle, electionStatus } = req.body;
        const configRef = getDbRef('config');
        
        const updates = {};
        if (schoolName) updates.schoolName = schoolName;
        if (electionTitle) updates.electionTitle = electionTitle;
        if (electionStatus) updates.electionStatus = electionStatus;
        
        await configRef.update(updates);
        await logAdminAction('CONFIG_UPDATE', updates);
        
        res.json({ success: true, message: 'Configuración actualizada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// API RUTAS - CANDIDATOS
// ============================================

/**
 * GET /api/candidates - Obtiene todos los candidatos
 */
app.get('/api/candidates', async (req, res) => {
    try {
        const snapshot = await getDbRef('candidates').once('value');
        const candidates = snapshot.val() || {};
        
        // Convertir a array
        const candidatesArray = Object.values(candidates);
        res.json(candidatesArray);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/candidates - Agrega un nuevo candidato
 */
app.post('/api/candidates', async (req, res) => {
    try {
        const { name, grade, photo, number } = req.body;
        
        if (!name || !grade) {
            return res.status(400).json({ error: 'Nombre y grado son requeridos' });
        }
        
        const candidateRef = getDbRef('candidates');
        const newCandidate = {
            id: generateId(),
            name,
            grade: parseInt(grade),
            photo: photo || null,
            number: number || null,
            voteCount: 0,
            createdAt: new Date().toISOString()
        };
        
        await candidateRef.push().set(newCandidate);
        await logAdminAction('CANDIDATE_ADD', { candidateId: newCandidate.id, name });
        
        res.json({ success: true, candidate: newCandidate });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * PUT /api/candidates/:id - Actualiza un candidato
 */
app.put('/api/candidates/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, grade, photo, number } = req.body;
        
        const candidateRef = getDbRef(`candidates/${id}`);
        const snapshot = await candidateRef.once('value');
        const existing = snapshot.val();
        
        if (!existing) {
            return res.status(404).json({ error: 'Candidato no encontrado' });
        }
        
        const updates = {};
        if (name) updates.name = name;
        if (grade) updates.grade = parseInt(grade);
        if (photo !== undefined) updates.photo = photo;
        if (number !== undefined) updates.number = parseInt(number);
        
        await candidateRef.update(updates);
        await logAdminAction('CANDIDATE_UPDATE', { candidateId: id, updates });
        
        res.json({ success: true, message: 'Candidato actualizado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * DELETE /api/candidates/:id - Elimina un candidato
 */
app.delete('/api/candidates/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const candidateRef = getDbRef(`candidates/${id}`);
        await candidateRef.set(null);
        await logAdminAction('CANDIDATE_DELETE', { candidateId: id });
        
        res.json({ success: true, message: 'Candidato eliminado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// API RUTAS - ESTUDIANTES Y CÓDIGOS
// ============================================

/**
 * GET /api/students - Obtiene todos los estudiantes
 */
app.get('/api/students', async (req, res) => {
    try {
        const snapshot = await getDbRef('students').once('value');
        const students = snapshot.val() || {};
        const studentsArray = Object.values(students);
        res.json(studentsArray);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/students/generate - Genera códigos para estudiantes
 */
app.post('/api/students/generate', async (req, res) => {
    try {
        const { grade, course, count } = req.body;
        
        if (!grade || !course || !count || count < 1 || count > 100) {
            return res.status(400).json({ 
                error: 'Parámetros inválidos. Grade y course son requeridos, count debe ser 1-100' 
            });
        }
        
        const studentsRef = getDbRef('students');
        const snapshot = await studentsRef.once('value');
        const existingStudents = snapshot.val() || {};
        
        // Obtener códigos existentes
        const existingCodes = Object.values(existingStudents).map(s => s.accessCode);
        
        const newStudents = [];
        let generated = 0;
        let attempts = 0;
        const maxAttempts = count * 10;
        
        while (generated < count && attempts < maxAttempts) {
            attempts++;
            const code = generateAccessCode();
            
            if (!existingCodes.includes(code)) {
                const newStudent = {
                    id: generateId(),
                    grade: parseInt(grade),
                    course: parseInt(course),
                    accessCode: code,
                    hasVoted: false,
                    votedAt: null,
                    createdAt: new Date().toISOString()
                };
                
                await studentsRef.push().set(newStudent);
                existingCodes.push(code);
                newStudents.push(newStudent);
                generated++;
            }
        }
        
        await logAdminAction('CODES_GENERATE', { grade, course, count: generated });
        
        res.json({ 
            success: true, 
            generated: newStudents.length,
            students: newStudents 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * DELETE /api/students - Elimina todos los estudiantes
 */
app.delete('/api/students', async (req, res) => {
    try {
        await getDbRef('students').set(null);
        await logAdminAction('STUDENTS_CLEAR', {});
        
        res.json({ success: true, message: 'Todos los estudiantes eliminados' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// API RUTAS - VOTACIÓN
// ============================================

/**
 * POST /api/vote - Emite un voto
 * Esta ruta es principalmente para verificación. 
 * Los votos reales se registran directamente en Firebase Client SDK.
 */
app.post('/api/vote/verify', async (req, res) => {
    try {
        const { accessCode, candidateId } = req.body;
        
        if (!accessCode || !candidateId) {
            return res.status(400).json({ error: 'Código de acceso y candidato son requeridos' });
        }
        
        // Verificar estudiante
        const studentsRef = getDbRef('students');
        const studentsSnapshot = await studentsRef.once('value');
        const students = studentsSnapshot.val() || {};
        
        let studentFound = null;
        let studentId = null;
        
        for (const id in students) {
            if (students[id].accessCode === accessCode) {
                studentFound = students[id];
                studentId = id;
                break;
            }
        }
        
        if (!studentFound) {
            return res.status(404).json({ error: 'Código de acceso no encontrado' });
        }
        
        if (studentFound.hasVoted) {
            return res.status(409).json({ error: 'Este código ya fue utilizado para votar' });
        }
        
        // Verificar candidato
        const candidatesRef = getDbRef('candidates');
        const candidatesSnapshot = await candidatesRef.once('value');
        const candidates = candidatesSnapshot.val() || {};
        
        if (!candidates[candidateId]) {
            return res.status(404).json({ error: 'Candidato no encontrado' });
        }
        
        res.json({ 
            success: true, 
            verified: true,
            student: {
                grade: studentFound.grade,
                course: studentFound.course
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/stats - Obtiene estadísticas completas
 */
app.get('/api/stats', async (req, res) => {
    try {
        const [studentsSnap, candidatesSnap, votesSnap] = await Promise.all([
            getDbRef('students').once('value'),
            getDbRef('candidates').once('value'),
            getDbRef('votes').once('value')
        ]);
        
        const students = studentsSnap.val() || {};
        const candidates = candidatesSnap.val() || {};
        const votes = votesSnap.val() || {};
        
        const studentsArray = Object.values(students);
        const candidatesArray = Object.values(candidates);
        const votesArray = Object.values(votes);
        
        const totalStudents = studentsArray.length;
        const totalVotes = votesArray.length;
        const participation = totalStudents > 0 ? ((totalVotes / totalStudents) * 100) : 0;
        
        // Participacion por grado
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
        
        res.json({
            totalStudents,
            totalVotes,
            totalCandidates: candidatesArray.length,
            participation: participation.toFixed(2),
            participationByGrade,
            candidates: candidatesArray.sort((a, b) => b.voteCount - a.voteCount)
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// API RUTAS - PDFs
// ============================================

/**
 * POST /api/pdf/id-cards - Genera PDF con carnés de estudiantes
 */
app.post('/api/pdf/id-cards', async (req, res) => {
    try {
        const { grade } = req.body;
        
        const studentsRef = getDbRef('students');
        const studentsSnap = await studentsRef.once('value');
        let students = studentsSnap.val() || {};
        
        // Filtrar por grado si se especifica
        if (grade && grade !== 'all') {
            const filtered = {};
            for (const id in students) {
                if (students[id].grade === parseInt(grade)) {
                    filtered[id] = students[id];
                }
            }
            students = filtered;
        }
        
        const studentsArray = Object.values(students);
        
        if (studentsArray.length === 0) {
            return res.status(400).json({ error: 'No hay estudiantes para generar carnés' });
        }
        
        // Configurar respuesta como PDF
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=carnes-votacion-${grade || 'todos'}.pdf`);
        
        // Crear documento PDF
        const doc = new PDFDocument({ margin: 20, size: 'A4' });
        doc.pipe(res);
        
        // Configuración para carnés
        const cardWidth = 180;
        const cardHeight = 100;
        const cardsPerRow = 2;
        const marginX = 20;
        const marginY = 20;
        const gap = 10;
        
        let currentX = marginX;
        let currentY = marginY;
        let cardCount = 0;
        
        // Ordenar por grado y curso
        studentsArray.sort((a, b) => {
            if (a.grade !== b.grade) return a.grade - b.grade;
            return a.course - b.course;
        });
        
        studentsArray.forEach((student, index) => {
            // Nueva página si es necesario
            if (cardCount > 0 && cardCount % 6 === 0) {
                doc.addPage();
                currentY = marginY;
            }
            
            // Calcular posición
            const posIndex = cardCount % 6;
            const row = Math.floor(posIndex / cardsPerRow);
            const col = posIndex % cardsPerRow;
            
            currentX = marginX + col * (cardWidth + gap);
            currentY = marginY + row * (cardHeight + gap + 10);
            
            // Dibujar carné
            drawIdCard(doc, currentX, currentY, cardWidth, cardHeight, student, index + 1);
            
            cardCount++;
        });
        
        doc.end();
        
        await logAdminAction('PDF_GENERATED', { type: 'id-cards', grade, count: studentsArray.length });
        
    } catch (error) {
        console.error('Error generando PDF:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * Dibuja un carné de votación
 */
function drawIdCard(doc, x, y, width, height, student, number) {
    // Borde del carné
    doc.rect(x, y, width, height)
       .strokeColor('#1a5f2a')
       .lineWidth(2)
       .stroke();
    
    // Encabezado
    doc.fillColor('#1a5f2a')
       .fontSize(10)
       .font('Helvetica-Bold')
       .text('CREDENCIAL DE VOTACIÓN', x + 10, y + 8, { width: width - 20, align: 'center' });
    
    // Línea separadora
    doc.strokeColor('#cccccc')
       .lineWidth(1)
       .moveTo(x + 10, y + 25)
       .lineTo(x + width - 10, y + 25)
       .stroke();
    
    // Grado y curso
    const gradeNames = { 6: 'Sexto', 7: 'Séptimo', 8: 'Octavo', 9: 'Noveno', 10: 'Décimo', 11: 'Undécimo' };
    doc.fillColor('#666666')
       .fontSize(9)
       .font('Helvetica')
       .text(`${gradeNames[student.grade] || 'Grado ' + student.grade} - Curso ${student.course}`, 
             x + 10, y + 30, { width: width - 20, align: 'center' });
    
    // Código de acceso (muy visible)
    doc.fillColor('#1a5f2a')
       .fontSize(22)
       .font('Courier-Bold')
       .text(student.accessCode, x + 10, y + 50, { width: width - 20, align: 'center' });
    
    // Etiqueta código
    doc.fillColor('#666666')
       .fontSize(7)
       .font('Helvetica')
       .text('CÓDIGO DE ACCESO', x + 10, y + 78, { width: width - 20, align: 'center' });
    
    // Número de carné
    doc.fontSize(6)
       .text(`#${number}`, x + 10, y + height - 8, { width: width - 20, align: 'right' });
}

/**
 * POST /api/pdf/results - Genera PDF con resultados
 */
app.post('/api/pdf/results', async (req, res) => {
    try {
        const configSnap = await getDbRef('config').once('value');
        const config = configSnap.val() || {};
        
        const statsSnap = await getDbRef('stats').once('value');
        const stats = statsSnap.val() || {};
        
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=resultados-votacion.pdf');
        
        const doc = new PDFDocument({ size: 'A4', margin: 50 });
        doc.pipe(res);
        
        // Título
        doc.fillColor('#1a5f2a')
           .fontSize(24)
           .font('Helvetica-Bold')
           .text(config.schoolName || 'Colegio', { align: 'center' });
        
        doc.fontSize(16)
           .font('Helvetica')
           .text(config.electionTitle || 'Elección de Personero', { align: 'center' });
        
        doc.fontSize(12)
           .text(`Fecha: ${new Date().toLocaleDateString('es-CO')}`, { align: 'center' });
        
        doc.moveDown(2);
        
        // Resumen
        doc.fontSize(14)
           .font('Helvetica-Bold')
           .text('RESULTADOS DE LA VOTACIÓN');
        
        doc.moveDown();
        
        doc.fontSize(11)
           .font('Helvetica')
           .text(`Total de estudiantes habilitados: ${stats.totalStudents || 0}`);
        doc.text(`Votos emitidos: ${stats.totalVotes || 0}`);
        doc.text(`Participación: ${stats.participation || 0}%`);
        
        doc.moveDown();
        
        // Tabla de candidatos
        if (stats.candidates && stats.candidates.length > 0) {
            doc.fontSize(14)
               .font('Helvetica-Bold')
               .text('RESULTADOS POR CANDIDATO');
            
            doc.moveDown(0.5);
            
            // Encabezados
            const startX = 50;
            const colWidths = [200, 100, 100];
            
            doc.fontSize(10)
               .font('Helvetica-Bold')
               .text('Candidato', startX, doc.y, { width: colWidths[0] })
               .text('Votos', startX + colWidths[0], doc.y - doc.currentLineHeight(), { width: colWidths[1] })
               .text('Porcentaje', startX + colWidths[0] + colWidths[1], doc.y - doc.currentLineHeight(), { width: colWidths[2] });
            
            doc.moveDown(0.3);
            doc.strokeColor('#cccccc').lineWidth(1)
               .moveTo(startX, doc.y)
               .lineTo(550, doc.y)
               .stroke();
            doc.moveDown(0.5);
            
            // Datos
            doc.font('Helvetica');
            let totalVotes = stats.totalVotes || 1;
            
            stats.candidates.forEach((candidate, index) => {
                const percentage = ((candidate.voteCount / totalVotes) * 100).toFixed(1);
                const isWinner = index === 0 && candidate.voteCount > 0;
                
                if (isWinner) {
                    doc.fillColor('#1a5f2a').font('Helvetica-Bold');
                } else {
                    doc.fillColor('#333333').font('Helvetica');
                }
                
                doc.text(`${index + 1}. ${candidate.name}`, startX, doc.y, { width: colWidths[0] })
                   .text(candidate.voteCount.toString(), startX + colWidths[0], doc.y - doc.currentLineHeight(), { width: colWidths[1] })
                   .text(`${percentage}%`, startX + colWidths[0] + colWidths[1], doc.y - doc.currentLineHeight(), { width: colWidths[2] });
                
                doc.moveDown(0.3);
            });
        }
        
        // Firmas
        doc.moveDown(3);
        doc.fillColor('#333333').fontSize(10);
        doc.text('_______________________________________', 80, doc.y);
        doc.text('         _______________________', 300, doc.y - 15);
        
        doc.moveDown(0.3);
        doc.text('Presidente Comisión Electoral', 80, doc.y);
        doc.text('Secretario', 300, doc.y);
        
        doc.end();
        
        await logAdminAction('PDF_GENERATED', { type: 'results' });
        
    } catch (error) {
        console.error('Error generando PDF de resultados:', error);
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// API RUTAS - ADMINISTRACIÓN
// ============================================

/**
 * POST /api/admin/reset-votes - Reinicia todos los votos
 */
app.post('/api/admin/reset-votes', async (req, res) => {
    try {
        const { adminCode, confirm } = req.body;
        
        if (adminCode !== 'ADMIN2026') {
            return res.status(401).json({ error: 'Código de administrador inválido' });
        }
        
        if (!confirm) {
            return res.status(400).json({ error: 'Confirmación requerida' });
        }
        
        // Resetear estudiantes
        const studentsRef = getDbRef('students');
        const studentsSnap = await studentsRef.once('value');
        const students = studentsSnap.val() || {};
        
        for (const id in students) {
            await getDbRef(`students/${id}`).update({
                hasVoted: false,
                votedAt: null
            });
        }
        
        // Resetear candidatos
        const candidatesRef = getDbRef('candidates');
        const candidatesSnap = await candidatesRef.once('value');
        const candidates = candidatesSnap.val() || {};
        
        for (const id in candidates) {
            await getDbRef(`candidates/${id}`).update({ voteCount: 0 });
        }
        
        // Eliminar votos
        await getDbRef('votes').set(null);
        
        await logAdminAction('VOTES_RESET', {});
        
        res.json({ success: true, message: 'Votos reiniciados correctamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/admin/export - Exporta todos los datos
 */
app.post('/api/admin/export', async (req, res) => {
    try {
        const [configSnap, studentsSnap, candidatesSnap, votesSnap] = await Promise.all([
            getDbRef('config').once('value'),
            getDbRef('students').once('value'),
            getDbRef('candidates').once('value'),
            getDbRef('votes').once('value')
        ]);
        
        const data = {
            config: configSnap.val(),
            students: studentsSnap.val(),
            candidates: candidatesSnap.val(),
            votes: votesSnap.val(),
            exportedAt: new Date().toISOString()
        };
        
        res.json(data);
        
        await logAdminAction('DATA_EXPORT', {});
        
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// RUTAS DE PÁGINA
// ============================================

// Servir la aplicación principal
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ============================================
// INICIO DEL SERVIDOR
// ============================================

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log('╔═══════════════════════════════════════════════════════════╗');
    console.log('║     SISTEMA DE VOTACIÓN ESCOLAR - SERVIDOR INICIADO       ║');
    console.log('╠═══════════════════════════════════════════════════════════╣');
    console.log(`║  Puerto: ${PORT}`);
    console.log(`║  Modo: ${db ? 'PRODUCCIÓN' : 'DEMO (sin persistencia)'}`);
    console.log('║                                                           ║');
    console.log('║  Accede desde tu navegador:                               ║');
    console.log(`║  http://localhost:${PORT}`);
    console.log('╚═══════════════════════════════════════════════════════════╝');
    console.log('');
});

// Manejo de cierre graceful
process.on('SIGTERM', () => {
    console.log('Cerrando servidor...');
    server.close(() => {
        console.log('Servidor cerrado');
        process.exit(0);
    });
});
