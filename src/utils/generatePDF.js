const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

function generateReportPDF(report, filename = 'interview-report.pdf') {
    return new Promise((resolve, reject) => {
        const outputPath = path.join(__dirname, '../../reports', filename);

        fs.mkdirSync(path.dirname(outputPath), { recursive: true });

        const doc = new PDFDocument({ margin: 50 });
        const stream = fs.createWriteStream(outputPath);

        doc.pipe(stream);

        // ── Header ──
        doc.rect(0, 0, doc.page.width, 80).fill('#1a1a2e');
        doc.fillColor('white').fontSize(24).font('Helvetica-Bold')
            .text('Interview Preparation Report', 50, 25, { align: 'center' });

        doc.moveDown(3);

        // ── Match Score ──
        doc.fillColor('#1a1a2e').fontSize(18).font('Helvetica-Bold')
            .text(`Match Score: ${report.matchScore}%`, { align: 'center' });

        doc.moveDown(1);
        doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#cccccc').stroke();
        doc.moveDown(1);

        // ── Technical Questions ──
        doc.fillColor('#2980b9').fontSize(14).font('Helvetica-Bold').text('Technical Questions');
        doc.moveDown(0.4);
        report.technicalQuestions.forEach((item, i) => {
            doc.fillColor('#111111').fontSize(12).font('Helvetica-Bold')
                .text(`${i + 1}. ${item.question}`, { indent: 15, lineGap: 4 });
            doc.fillColor('#555555').fontSize(11).font('Helvetica')
                .text(`Intention: ${item.intention}`, { indent: 25, lineGap: 3 });
            doc.fillColor('#333333').fontSize(11).font('Helvetica')
                .text(`Answer: ${item.answer}`, { indent: 25, lineGap: 3 });
            doc.moveDown(0.5);
        });
        doc.moveDown(0.8);

        // ── Behavioral Questions ──
        doc.fillColor('#8e44ad').fontSize(14).font('Helvetica-Bold').text('Behavioral Questions');
        doc.moveDown(0.4);
        report.behavioralQuestions.forEach((item, i) => {
            doc.fillColor('#111111').fontSize(12).font('Helvetica-Bold')
                .text(`${i + 1}. ${item.question}`, { indent: 15, lineGap: 4 });
            doc.fillColor('#555555').fontSize(11).font('Helvetica')
                .text(`Intention: ${item.intention}`, { indent: 25, lineGap: 3 });
            doc.fillColor('#333333').fontSize(11).font('Helvetica')
                .text(`Answer: ${item.answer}`, { indent: 25, lineGap: 3 });
            doc.moveDown(0.5);
        });
        doc.moveDown(0.8);

        // ── Skill Gaps ──
        doc.fillColor('#e74c3c').fontSize(14).font('Helvetica-Bold').text('Skill Gaps');
        doc.moveDown(0.4);
        report.skillGaps.forEach((item, i) => {
            doc.fillColor('#333333').fontSize(11).font('Helvetica')
                .text(`${i + 1}. ${item.skill} — Severity: ${item.severity}`, { indent: 15, lineGap: 4 });
            doc.moveDown(0.3);
        });
        doc.moveDown(0.8);

        // ── Preparation Plan ──
        doc.fillColor('#27ae60').fontSize(14).font('Helvetica-Bold').text('Preparation Plan');
        doc.moveDown(0.4);
        report.preparationPlan.forEach((item) => {
            doc.fillColor('#111111').fontSize(12).font('Helvetica-Bold')
                .text(`Day ${item.day}: ${item.focus}`, { indent: 15, lineGap: 4 });
            item.tasks.forEach((task) => {
                doc.fillColor('#333333').fontSize(11).font('Helvetica')
                    .text(`• ${task}`, { indent: 30, lineGap: 3 });
            });
            doc.moveDown(0.5);
        });
        doc.moveDown(0.8);

        // ── Footer ──
        doc.fontSize(9).fillColor('#aaaaaa')
            .text(`Generated on ${new Date().toLocaleString()}`, 50, doc.page.height - 40, {
                align: 'center'
            });

        doc.end();

        stream.on('finish', () => {
            console.log(`📄 PDF saved to: ${outputPath}`);
            resolve(outputPath);
        });
        stream.on('error', reject);
    });
}

function generateResumePDF(resume, filename = 'ai-resume.pdf') {
    return new Promise((resolve, reject) => {
        const outputPath = path.join(__dirname, '../../reports', filename)
        fs.mkdirSync(path.dirname(outputPath), { recursive: true })

        const doc = new PDFDocument({ margin: 50 })
        const stream = fs.createWriteStream(outputPath)
        doc.pipe(stream)

        // ── Header with real name ──
        doc.rect(0, 0, doc.page.width, 90).fill('#0e0f14')

        if (resume.name) {
            doc.fillColor('white').fontSize(22).font('Helvetica-Bold')
                .text(resume.name, 50, 20, { align: 'center' })
        } else {
            doc.fillColor('white').fontSize(22).font('Helvetica-Bold')
                .text('Resume', 50, 20, { align: 'center' })
        }

        // contact info line
        const contactParts = []
        if (resume.email) contactParts.push(resume.email)
        if (resume.phone) contactParts.push(resume.phone)
        if (resume.location) contactParts.push(resume.location)

        if (contactParts.length > 0) {
            doc.fillColor('#aaaaaa').fontSize(10).font('Helvetica')
                .text(contactParts.join('  |  '), 50, 52, { align: 'center' })
        }

        doc.moveDown(3.5)

        // ── Professional Summary ──
        doc.fillColor('#2980b9').fontSize(14).font('Helvetica-Bold')
            .text('Professional Summary')
        doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#2980b9').stroke()
        doc.moveDown(0.5)
        doc.fillColor('#333333').fontSize(11).font('Helvetica')
            .text(resume.professionalSummary, { lineGap: 4 })
        doc.moveDown(1)

        // ── Skills ──
        doc.fillColor('#8e44ad').fontSize(14).font('Helvetica-Bold')
            .text('Skills')
        doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#8e44ad').stroke()
        doc.moveDown(0.5)
        doc.fillColor('#333333').fontSize(11).font('Helvetica')
            .text(resume.skills.join(' • '), { lineGap: 4 })
        doc.moveDown(1)

        // ── Work Experience ──
        doc.fillColor('#27ae60').fontSize(14).font('Helvetica-Bold')
            .text('Work Experience')
        doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#27ae60').stroke()
        doc.moveDown(0.5)
        resume.workExperience.forEach((exp) => {
            doc.fillColor('#111111').fontSize(12).font('Helvetica-Bold')
                .text(`${exp.title} — ${exp.company}`)
            doc.fillColor('#777777').fontSize(10).font('Helvetica')
                .text(exp.duration)
            doc.moveDown(0.3)
            exp.responsibilities.forEach((r) => {
                doc.fillColor('#333333').fontSize(11).font('Helvetica')
                    .text(`• ${r}`, { indent: 15, lineGap: 3 })
            })
            doc.moveDown(0.7)
        })
        doc.moveDown(0.3)

        // ── Education ──
        doc.fillColor('#e67e22').fontSize(14).font('Helvetica-Bold')
            .text('Education')
        doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#e67e22').stroke()
        doc.moveDown(0.5)
        resume.education.forEach((edu) => {
            doc.fillColor('#111111').fontSize(12).font('Helvetica-Bold')
                .text(`${edu.degree}`)
            doc.fillColor('#555555').fontSize(11).font('Helvetica')
                .text(`${edu.institution} — ${edu.year}`)
            doc.moveDown(0.7)
        })

        // ── Projects ──
        doc.fillColor('#e74c3c').fontSize(14).font('Helvetica-Bold')
            .text('Projects')
        doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#e74c3c').stroke()
        doc.moveDown(0.5)
        resume.projects.forEach((proj) => {
            doc.fillColor('#111111').fontSize(12).font('Helvetica-Bold')
                .text(proj.name)
            doc.fillColor('#333333').fontSize(11).font('Helvetica')
                .text(proj.description, { lineGap: 3 })
            doc.fillColor('#777777').fontSize(10).font('Helvetica')
                .text(`Technologies: ${proj.technologies.join(', ')}`)
            doc.moveDown(0.7)
        })

        // ── Footer ──
        doc.fontSize(9).fillColor('#aaaaaa')
            .text(`Generated on ${new Date().toLocaleString()}`, 50, doc.page.height - 40, {
                align: 'center'
            })

        doc.end()
        stream.on('finish', () => {
            console.log(`📄 Resume PDF saved to: ${outputPath}`)
            resolve(outputPath)
        })
        stream.on('error', reject)
    })
}

module.exports = { generateReportPDF, generateResumePDF }

