const { Router } = require("express")
const multer = require("multer")
const authMiddleware = require("../middlewares/auth.middleware")
const {
    generateReportController,
    getReportController,
    downloadInterviewPdfController,
    downloadResumePdfController,
    getRecentReportsController
} = require("../controllers/interview.controller")

const upload = multer({ storage: multer.memoryStorage() })
const interviewRouter = Router()

interviewRouter.post(
    "/generate-report",
    authMiddleware.authUser,
    upload.single("resume"),
    generateReportController
)

interviewRouter.get(
    "/report/:id",
    authMiddleware.authUser,
    getReportController
)

interviewRouter.get(
    "/report/:id/download-plan",
    authMiddleware.authUser,
    downloadInterviewPdfController
)

interviewRouter.get(
    "/report/:id/ai-resume",
    authMiddleware.authUser,
    downloadResumePdfController
)

interviewRouter.get(
    "/recent-reports",
    authMiddleware.authUser,
    getRecentReportsController
)

module.exports = interviewRouter