const { generateInterviewReport, generateResume } = require("../services/ai.service")
const { generateReportPDF, generateResumePDF } = require("../utils/generatePDF")
const InterviewReport = require("../models/interviewReport.model")
const pdfParse = require("pdf-parse")
const fs = require("fs")

async function generateReportController(req, res) {
    try {
        const { selfDescription, jobDescription } = req.body
        const resumeFile = req.file

        let resume = selfDescription || ""

        if (resumeFile) {
            try {
                const pdfData = await pdfParse(resumeFile.buffer)  // ✅ extract real text from PDF
                resume = pdfData.text
                if (selfDescription) {
                    resume += `\n\nAdditional self description: ${selfDescription}`
                }
                console.log("📄 PDF text extracted successfully, length:", resume.length)
            } catch (err) {
                console.log("⚠️ PDF parse failed, falling back to self description:", err.message)
                resume = selfDescription || ""
            }
        }

        if (!jobDescription) {
            return res.status(400).json({ message: "Please provide jobDescription" })
        }

        if (!resume) {
            return res.status(400).json({ message: "Please provide resume or selfDescription" })
        }

        const report = await generateInterviewReport({
            resume,
            selfDescription: selfDescription || "",
            jobDescription
        })

        console.log("🔍 Report from Gemini:", JSON.stringify(report, null, 2))

        const interview = await InterviewReport.create({
            jobDescription,
            resume,                              // ✅ now stores actual PDF text
            setDescription: selfDescription,
            title: report.title || "Interview Plan",
            matchScore: report.matchScore,
            technicalQuestions: report.technicalQuestions,
            behavioralQuestions: report.behavioralQuestions,
            skillsGaps: report.skillGaps.map(gap => ({
                skills: gap.skill,
                severity: gap.severity
            })),
            preparationPlan: report.preparationPlan
        })

        console.log("📋 Interview Report Generated! ID:", interview._id)

        await generateReportPDF(report)

        return res.status(200).json({
            message: "Interview report generated successfully",
            interviewId: interview._id,
            report
        })

    } catch (error) {
        console.error("❌ Controller error:", error.message)
        console.error("❌ Full error:", error)
        return res.status(500).json({
            message: error.message || "Failed to generate interview report"
        })
    }
}

async function getReportController(req, res) {
    try {
        const interview = await InterviewReport.findById(req.params.id)

        if (!interview) {
            return res.status(404).json({ message: "Report not found" })
        }

        return res.status(200).json({
            message: "Report fetched successfully",
            report: {
                title: interview.title,
                matchScore: interview.matchScore,
                technicalQuestions: interview.technicalQuestions,
                behavioralQuestions: interview.behavioralQuestions,
                skillGaps: interview.skillsGaps.map(gap => ({
                    skill: gap.skills,
                    severity: gap.severity
                })),
                preparationPlan: interview.preparationPlan
            }
        })

    } catch (error) {
        console.error("Controller error:", error.message)
        return res.status(500).json({ message: "Failed to fetch report" })
    }
}

async function downloadInterviewPdfController(req, res) {
    try {
        const interview = await InterviewReport.findById(req.params.id)

        if (!interview) {
            return res.status(404).json({ message: "Report not found" })
        }

        const report = {
            matchScore: interview.matchScore,
            technicalQuestions: interview.technicalQuestions,
            behavioralQuestions: interview.behavioralQuestions,
            skillGaps: interview.skillsGaps.map(gap => ({
                skill: gap.skills,
                severity: gap.severity
            })),
            preparationPlan: interview.preparationPlan
        }

        const pdfPath = await generateReportPDF(report, `interview-${req.params.id}.pdf`)
        res.download(pdfPath, `interview-plan-${req.params.id}.pdf`)

    } catch (error) {
        console.error("Controller error:", error.message)
        return res.status(500).json({ message: "Failed to download interview plan" })
    }
}

async function downloadResumePdfController(req, res) {
    try {
        const interview = await InterviewReport.findById(req.params.id)

        if (!interview) {
            return res.status(404).json({ message: "Report not found" })
        }

        console.log("🤖 Generating AI resume...")

        // ✅ pass the full resume text (which now contains real PDF content)
        const resumeData = await generateResume({
            selfDescription: interview.resume || interview.setDescription || "",
            jobDescription: interview.jobDescription
        })

        console.log("📄 Resume data from AI:", JSON.stringify(resumeData, null, 2))

        const pdfPath = await generateResumePDF(resumeData, `resume-${req.params.id}.pdf`)
        res.download(pdfPath, `ai-resume-${req.params.id}.pdf`)

    } catch (error) {
        console.error("Controller error:", error.message)
        return res.status(500).json({ message: "Failed to generate resume" })
    }
}

async function getRecentReportsController(req, res) {
    try {
        const reports = await InterviewReport.find()
            .sort({ createdAt: -1 })
            .limit(6)
            .select("title matchScore createdAt")

        return res.status(200).json({
            message: "Recent reports fetched successfully",
            reports
        })
    } catch (error) {
        console.error("Controller error:", error.message)
        return res.status(500).json({ message: "Failed to fetch recent reports" })
    }
}

module.exports = {
    generateReportController,
    getReportController,
    downloadInterviewPdfController,
    downloadResumePdfController,
    getRecentReportsController
}