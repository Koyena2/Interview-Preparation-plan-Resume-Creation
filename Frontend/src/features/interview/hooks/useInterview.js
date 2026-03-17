import { useState } from "react"
import { generateReport, getReport, downloadInterviewPdf, downloadAiResume, getRecentReports } from "../services/interview.api"

export const useInterview = () => {

    const [report, setReport] = useState(null)
    const [loading, setLoading] = useState(false)
    const [recentReports, setRecentReports] = useState([])

    const handleGenerate = async ({ jobDescription, selfDescription, resume }) => {
        setLoading(true)
        try {
            const data = await generateReport({ jobDescription, selfDescription, resume })
            if (data) setReport(data.report)
            return data?.interviewId || null
        } catch (err) {
            console.log(err)
            return null
        } finally {
            setLoading(false)
        }
    }

    const getReportById = async (id) => {
        setLoading(true)
        try {
            const data = await getReport(id)
            if (data) setReport(data.report)
        } catch (err) {
            console.log(err)
        } finally {
            setLoading(false)
        }
    }

    const getInterviewPdf = async (id) => {
        try {
            const blob = await downloadInterviewPdf(id)
            if (!blob) return
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement("a")
            a.href = url
            a.download = `interview-plan-${id}.pdf`
            a.click()
            window.URL.revokeObjectURL(url)
        } catch (err) {
            console.log(err)
        }
    }

    const getAiResume = async (id) => {
        try {
            const blob = await downloadAiResume(id)
            if (!blob) return
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement("a")
            a.href = url
            a.download = `ai-resume-${id}.pdf`
            a.click()
            window.URL.revokeObjectURL(url)
        } catch (err) {
            console.log(err)
        }
    }

    const fetchRecentReports = async () => {
        try {
            const data = await getRecentReports()
            if (data) setRecentReports(data.reports || [])
        } catch (err) {
            console.log(err)
            setRecentReports([])
        }
    }

    return {
        report,
        loading,
        recentReports,
        handleGenerate,
        getReportById,
        getInterviewPdf,
        getAiResume,
        fetchRecentReports
    }
}