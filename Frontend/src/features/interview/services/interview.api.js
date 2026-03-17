import axios from "axios"

const api = axios.create({
    baseURL: "http://localhost:3000",
    withCredentials: true
})

export async function generateReport({ jobDescription, selfDescription, resume }) {
    try {
        const formData = new FormData()
        formData.append("jobDescription", jobDescription)
        if (selfDescription) formData.append("selfDescription", selfDescription)
        if (resume) formData.append("resume", resume)

        const response = await api.post("/api/interview/generate-report", formData, {
            headers: { "Content-Type": "multipart/form-data" }
        })
        return response.data
    } catch (err) {
        console.log(err)
    }
}

export async function getReport(id) {
    try {
        const response = await api.get(`/api/interview/report/${id}`)
        return response.data
    } catch (err) {
        console.log(err)
    }
}

export async function downloadInterviewPdf(id) {
    try {
        const response = await api.get(`/api/interview/report/${id}/download-plan`, {
            responseType: "blob"
        })
        return response.data
    } catch (err) {
        console.log(err)
    }
}

export async function downloadAiResume(id) {
    try {
        const response = await api.get(`/api/interview/report/${id}/ai-resume`, {
            responseType: "blob"
        })
        return response.data
    } catch (err) {
        console.log(err)
    }
}

export async function getRecentReports() {
    try {
        const response = await api.get("/api/interview/recent-reports")
        return response.data
    } catch (err) {
        console.log(err)
    }
}