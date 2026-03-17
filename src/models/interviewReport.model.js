const mongoose = require('mongoose');

/**
 * - job description schema: string
 * - resume text: string
 * - Self description: string
 * -match score : number
 * - Technical questions :
 *           [{
 *           questions : "",
 *           intensions :"",
 *           answers: "",   
 *      }]
 * - Behavioral questions : [
 * {
 *           questions : "",
 *           intensions :"",
 *           answers: "",
 *              }
 * ]
 * 
 * -Skills gaps : [{
 *       skills : "",
 *       severity : {
 *       type: string,
 *        enum : ["low", "medium" , "high"]
 * }
 * }]
 * 
 * -preparation plan :[{
 *      day : numer
 *      focus: string
 *      tasks: [String]
 * }]
 */
const technicalQuestionSchema = new mongoose.Schema({
   question: {
     type: String,
     required: [ true, "Technical question is required" ]
   },
   intention: {
    type: String,
    required: [ true, "Intention is required"]
   } ,
   answer: {
      type: String,
      default: ""
   }
}, {
    _id: false
})

const behavioralQuestionSchema = new mongoose.Schema({
    question: {
     type: String,
     required: [ true, "Technical question is required" ]
   },
   intention: {
    type: String,
    required: [ true, "Intention is required"]
   } ,
   answer: {
      type: String,
      default: ""
   }
},{
    _id: false
})

const skillsGapSchema = new mongoose.Schema({
    skills: {
        type: String,
        required: [ true, "Skills is required"]
    },
    severity: {
        type: String,
        enum: ["low", "medium", "high"],
        required: [ true, "Severity id required"]
    }
}, {
     _id: false
})

const preparationPlanSchema = new mongoose.Schema({
    day:{
        type: Number,
        required: [ true, "Day is required" ]
    },
    focus: {
        type: String,
        required: [ true, "Focus is required" ]
    },
    tasks: [ {
        type: String,
        required: [ true, "Task is required"]
    } ]
})

const interviewReportSchema = new mongoose.Schema({
    jobDescription: {
        type: String,
        required: [ true, "Job description is required" ]
    },
    resume: {
        type: String,
    },
    setDescription: {
        type: String,
    },
    matchScore: {
        type: Number,
        min: 0,
        max: 100,
    },
    technicalQuestions: [technicalQuestionSchema ],
    behavioralQuestions: [behavioralQuestionSchema],
    skillsGaps: [skillsGapSchema],
    preparationPlan: [preparationPlanSchema]
}, {
     timestamps: true
})

const interviewReportModel = mongoose.model("InterviewReport", interviewReportSchema);

module.exports = interviewReportModel;