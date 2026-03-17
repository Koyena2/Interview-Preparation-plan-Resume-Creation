console.log("✅ ai.service.js loaded!")

const { GoogleGenAI } = require("@google/genai")

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY
})

async function generateInterviewReport({ resume, selfDescription, jobDescription }) {

    const prompt = `
        You are an AI technical interviewer.
        Analyze the candidate's resume, self description, and job description.

        Return ONLY a valid JSON object with exactly this structure, no extra text:
        {
            "matchScore": <number between 0 and 100>,
            "technicalQuestions": [
                { 
                    "question": "specific technical question here", 
                    "intention": "why the interviewer asks this question", 
                    "answer": "detailed model answer covering all key concepts and points the candidate should mention"
                },
                { 
                    "question": "specific technical question here", 
                    "intention": "why the interviewer asks this question", 
                    "answer": "detailed model answer covering all key concepts and points the candidate should mention"
                },
                { 
                    "question": "specific technical question here", 
                    "intention": "why the interviewer asks this question", 
                    "answer": "detailed model answer covering all key concepts and points the candidate should mention"
                },
                { 
                    "question": "specific technical question here", 
                    "intention": "why the interviewer asks this question", 
                    "answer": "detailed model answer covering all key concepts and points the candidate should mention"
                },
                { 
                    "question": "specific technical question here", 
                    "intention": "why the interviewer asks this question", 
                    "answer": "detailed model answer covering all key concepts and points the candidate should mention"
                }
            ],
            "behavioralQuestions": [
                { 
                    "question": "specific behavioral question here", 
                    "intention": "why the interviewer asks this question", 
                    "answer": "how to answer using STAR method - Situation, Task, Action, Result with example points"
                },
                { 
                    "question": "specific behavioral question here", 
                    "intention": "why the interviewer asks this question", 
                    "answer": "how to answer using STAR method - Situation, Task, Action, Result with example points"
                },
                { 
                    "question": "specific behavioral question here", 
                    "intention": "why the interviewer asks this question", 
                    "answer": "how to answer using STAR method - Situation, Task, Action, Result with example points"
                }
            ],
            "skillGaps": [
                { "skill": "skill name", "severity": "low" },
                { "skill": "skill name", "severity": "medium" },
                { "skill": "skill name", "severity": "high" }
            ],
            "preparationPlan": [
                { "day": 1, "focus": "focus topic", "tasks": ["task 1", "task 2"] },
                { "day": 2, "focus": "focus topic", "tasks": ["task 1", "task 2"] },
                { "day": 3, "focus": "focus topic", "tasks": ["task 1", "task 2"] },
                { "day": 4, "focus": "focus topic", "tasks": ["task 1", "task 2"] },
                { "day": 5, "focus": "focus topic", "tasks": ["task 1", "task 2"] }
            ]
        }

        Rules:
        - answer field must NEVER be empty string, always provide a detailed model answer
        - For technical questions, answer should cover key concepts, code examples if relevant
        - For behavioral questions, answer should suggest STAR method approach with specific points
        - severity must be exactly "low", "medium", or "high"
        - Return ONLY the JSON, no markdown, no explanation

        Resume: ${resume}
        Self Description: ${selfDescription}
        Job Description: ${jobDescription}
    `

    try {
        console.log("🤖 Calling Gemini 2.5 Flash...")
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json"
            }
        })

        console.log("✅ Gemini responded successfully!")
        console.log("🔍 Raw response:", response.text)
        const parsed = JSON.parse(response.text)
        return parsed

    } catch (error) {
        console.error("❌ Full error:", JSON.stringify(error, null, 2))
        console.error("❌ Error message:", error.message)
        console.error("❌ Error status:", error.status)

        if (error.status === 429) {
            console.error("⚠️ Rate limit hit.")
            throw new Error("AI service is currently rate limited. Please try again in a few minutes.")
        }
        if (error.status === 400) {
            console.error("❌ Bad request:", error.message)
            throw new Error("Invalid request to AI service. Please check your configuration.")
        }

        console.error("❌ Error generating interview report:", error)
        throw new Error("Failed to generate interview report. Please try again.")
    }
}

async function generateResume({ selfDescription, jobDescription }) {
    const prompt = `
      You are a professional resume writer.
        
        IMPORTANT RULES:
        - ONLY use personal information (name, contact, education, work experience) that is explicitly mentioned in the candidate's self description
        - NEVER invent or fabricate personal details, names, companies, degrees, or dates
        - ONLY tailor the professional summary and skills section to match the job description
        - If a field has no real data from the candidate, leave it as an empty array or empty string
        - Do NOT generate fake work experience or education

        Based on the candidate's self description, create a tailored resume.

        Return ONLY a valid JSON object with exactly this structure, no extra text:
        {
            "name": "candidate's real name from self description, or empty string if not mentioned",
            "email": "candidate's real email, or empty string if not mentioned",
            "phone": "candidate's real phone, or empty string if not mentioned",
            "location": "candidate's real location, or empty string if not mentioned",
            "professionalSummary": "A 3-4 sentence professional summary tailored to match the job description using candidate's real background",
            "skills": ["only real skills mentioned by candidate, tailored/ordered to match job requirements"],
            "workExperience": [
                {
                    "title": "real job title from candidate's background",
                    "company": "real company name from candidate's background",
                    "duration": "real duration from candidate's background",
                    "responsibilities": ["real responsibility", "rewritten to match job description keywords"]
                }
            ],
            "education": [
                {
                    "degree": "real degree from candidate's background",
                    "institution": "real institution from candidate's background",
                    "year": "real graduation year from candidate's background"
                }
            ],
            "projects": [
                {
                    "name": "real project name from candidate's background",
                    "description": "real description, rewritten to highlight relevance to job",
                    "technologies": ["real technologies used"]
                }
            ]
        }

        Rules:
        - Return ONLY the JSON, no markdown, no explanation
        - severity must be exactly "low", "medium", or "high"
        - Only tailor: professionalSummary, skills order, responsibilities wording, project descriptions
        - Never change: name, email, phone, company names, institution names, degrees, dates

        Self Description / Resume: ${selfDescription}
        Job Description: ${jobDescription}
    `  

    try {
        console.log("🤖 Generating AI Resume...")
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json"
            }
        })

        console.log("✅ Resume generated successfully!")
        const parsed = JSON.parse(response.text)
        return parsed

    } catch (error) {
        console.error("❌ Error generating resume:", error.message)
        throw new Error("Failed to generate resume. Please try again.")
    }
}

module.exports = { generateInterviewReport, generateResume }