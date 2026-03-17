import React, { useState, useEffect } from 'react'
import "../../style/home.scss"
import { useInterview } from "../../hooks/useInterview.js"
import { useNavigate } from "react-router-dom"

const Home = () => {
  const [jobDesc, setJobDesc] = useState("")
  const [selfDescription, setSelfDescription] = useState("")
  const [resume, setResume] = useState(null)
  const [fileName, setFileName] = useState("")

  const { handleGenerate, loading, recentReports, fetchRecentReports } = useInterview()
  const navigate = useNavigate()

  useEffect(() => {
    fetchRecentReports()
  }, [])

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setResume(file)
      setFileName(file.name)
    }
  }

  const handleSubmit = async () => {
    if (!jobDesc.trim()) {
      alert("Please enter a job description")
      return
    }
    if (!resume && !selfDescription.trim()) {
      alert("Please upload a resume or enter a self description")
      return
    }

    const interviewId = await handleGenerate({
      jobDescription: jobDesc,
      selfDescription,
      resume
    })

    if (interviewId) {
      navigate(`/interview/${interviewId}`)
    }
  }

  if (loading) {
    return (
      <main className='loading-screen'>
        <h1>Loading your interview plan...</h1>
      </main>
    )
  }

  return (
    <main className='home'>
      <div className="hero">
        <h1>Create your custom <span className="accent">interview plan</span></h1>
        <p>Let our AI analyze the job requirements and your unique profile to build a winning strategy.</p>
      </div>

      <div className="interview-grid">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Target job description</span>
            <span className="badge badge-req">Required</span>
          </div>
          <textarea
            name="jobDescription"
            id="jobDescription"
            rows={13}
            placeholder={"Paste the full job description here...\ne.g. 'Senior Frontend Engineer at Google requires proficiency in React, TypeScript...'"}
            value={jobDesc}
            onChange={(e) => setJobDesc(e.target.value)}
            maxLength={5000}
          />
          <div className="char-count">{jobDesc.length} / 5000 chars</div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Your profile</span>
          </div>

          <p className="section-label">
            Upload resume <span className="badge badge-best">Best results</span>
          </p>
          <label className="upload-zone" htmlFor="resume">
            <div className="upload-icon">&#8593;</div>
            {fileName ? (
              <>
                <strong>{fileName}</strong>
                <small>File selected ✓</small>
              </>
            ) : (
              <>
                <strong>Click to upload or drag &amp; drop</strong>
                <small>PDF or DOCX (Max 8MB)</small>
              </>
            )}
          </label>
          <input
            hidden
            type="file"
            name="resume"
            id="resume"
            accept=".pdf,.docx"
            onChange={handleFileChange}
          />

          <div className="divider">OR</div>

          <p className="section-label">Quick self-description</p>
          <textarea
            name="selfDescription"
            id="selfDescription"
            rows={4}
            placeholder="Briefly describe your experience, key skills, and years of experience if you don't have a resume handy..."
            value={selfDescription}
            onChange={(e) => setSelfDescription(e.target.value)}
          />

          <div className="hint">
            Either a <strong>Resume</strong> or a <strong>Self Description</strong> is required to generate a personalized plan.
          </div>
        </div>
      </div>

      <div className="page-footer">
        <span className="footer-note">AI-powered strategy generation · Approx 30s</span>
        <button
          className="generate-btn"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "Generating..." : "★ Generate my interview strategy"}
        </button>
      </div>

      {/* ── Recent Reports Section ── */}
      {recentReports?.length > 0 && (
        <section className="recent-reports">
          <h2 className="recent-reports__title">My Recent Interview Plans</h2>
          <div className="recent-reports__grid">
            {recentReports.map((item) => (
              <div
                key={item._id}
                className="report-card"
                onClick={() => navigate(`/interview/${item._id}`)}
              >
                <h3 className="report-card__title">{item.title || "Interview Plan"}</h3>
                <p className="report-card__date">
                  Generated on {new Date(item.createdAt).toLocaleDateString("en-US", {
                    month: "numeric",
                    day: "numeric",
                    year: "numeric"
                  })}
                </p>
                <p className="report-card__score">Match Score: {item.matchScore}%</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}

export default Home