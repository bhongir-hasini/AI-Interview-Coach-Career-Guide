import { callGemini } from '../config/gemini.js';

/**
 * Parses skills and executive summary from resume text
 */
export const extractSkillsFromResume = async (resumeText) => {
  const prompt = `
You are an expert technical recruiter and resume analyzer.
Analyze the following resume text and extract technical skills, tools, frameworks, languages, soft skills, and a concise professional summary.

RESUME TEXT:
"""
${resumeText.slice(0, 10000)}
"""

Return ONLY a valid JSON object matching this schema:
{
  "skills": ["Skill1", "Skill2", "Skill3"],
  "summary": "Concise 2-3 sentence professional summary"
}
`;

  return await callGemini(prompt, { json: true });
};

/**
 * Performs deep Skill-Gap Analysis comparing candidate Resume against target Job Description
 */
export const analyzeSkillGap = async (resumeText, jdText) => {
  const prompt = `
You are a Principal Technical Interviewer and Senior Talent Assessor.
Conduct an objective, rigorous skill-gap analysis comparing the candidate's resume against the target Job Description (JD).

CANDIDATE RESUME:
"""
${resumeText.slice(0, 9000)}
"""

TARGET JOB DESCRIPTION:
"""
${jdText.slice(0, 9000)}
"""

EVALUATION RULES:
1. Identify concrete skills explicitly or implicitly present in the resume that align with the JD.
2. Identify required or preferred skills from the JD that are MISSING or weakly demonstrated in the resume.
3. Calculate an honest 'matchScore' from 0 to 100 representing overall readiness.
4. Highlight 'criticalGaps' (the top 3-5 missing skills that are non-negotiable for this job).
5. Categorize skills into logical groups (e.g., "Languages & Runtimes", "Frameworks & Libraries", "Cloud & DevOps", "Databases", "System Design & Architecture", "Soft Skills").
6. Provide an executive summary and strategic recommendations for bridging the gap.

Return ONLY a valid JSON object matching this exact JSON schema:
{
  "matchScore": 75,
  "presentSkills": ["React", "Node.js", "Express", "MongoDB", "REST APIs"],
  "missingSkills": ["Docker", "Kubernetes", "AWS ECS", "Kafka", "CI/CD"],
  "criticalGaps": ["AWS", "Docker", "System Design"],
  "skillCategories": [
    {
      "category": "Frontend",
      "present": ["React", "JavaScript", "HTML/CSS"],
      "missing": ["TypeScript", "Next.js"]
    },
    {
      "category": "Backend & Cloud",
      "present": ["Node.js", "Express"],
      "missing": ["Docker", "AWS", "Microservices"]
    }
  ],
  "summary": "Clear executive assessment of candidate fit for this specific position.",
  "recommendations": [
    "Build a containerized microservice on AWS to demonstrate cloud deployment skills",
    "Focus interview preparation on distributed systems and concurrency"
  ]
}
`;

  return await callGemini(prompt, { json: true });
};

/**
 * Generates the first mock interview question tailored to the role, JD, and skill gaps
 */
export const generateFirstQuestion = async ({ jobRole, jdText, resumeText, missingSkills }) => {
  const prompt = `
You are an expert technical interviewer conducting a mock interview for the position: "${jobRole}".

CONTEXT:
Job Description Highlights:
"""
${jdText ? jdText.slice(0, 4000) : 'Standard ' + jobRole + ' requirements'}
"""

Candidate Resume Highlights:
"""
${resumeText ? resumeText.slice(0, 4000) : 'General candidate profile'}
"""

Identified Skill Gaps / Missing Competencies:
${Array.isArray(missingSkills) ? missingSkills.join(', ') : 'General competencies'}

TASK:
Generate the FIRST interview question.
It should be an engaging, realistic interview question relevant to the role. It can be a technical icebreaker or a question testing core fundamentals required for this role.

Return ONLY a valid JSON object matching this schema:
{
  "questionText": "The exact wording of the question to present to the candidate",
  "category": "Technical", // Options: "Technical", "System Design", "Behavioral", "Situational", "Resume-based"
  "targetSkill": "Name of the skill or concept tested (e.g. JavaScript Event Loop, React State, Docker)",
  "difficulty": "Intermediate", // Options: "Entry", "Intermediate", "Advanced"
  "focusReason": "Brief explanation of why this question is crucial for this job"
}
`;

  return await callGemini(prompt, { json: true });
};

/**
 * Evaluates candidate's answer to an interview question
 */
export const evaluateAnswer = async ({ jobRole, questionText, category, targetSkill, answerText }) => {
  const prompt = `
You are a senior hiring manager and tech lead evaluating a candidate's answer during a mock interview for the role of "${jobRole}".

QUESTION ASKED:
"${questionText}"

CATEGORY: ${category || 'Technical'}
TARGET SKILL: ${targetSkill || 'General'}

CANDIDATE'S ANSWER:
"""
${answerText || 'No answer provided'}
"""

EVALUATION CRITERIA:
1. Relevance & Directness: Did the candidate answer what was asked?
2. Technical Correctness & Depth: Are technical statements accurate, modern, and backed with proper reasoning?
3. Completeness & Structure: Did the candidate articulate problem, solution, edge cases, or trade-offs?
4. Communication Clarity: Is the explanation concise and professional?
5. Job Relevance: Would this answer pass a real interview for ${jobRole}?

SCORING RULES:
- If the answer is completely empty, gibberish, or irrelevant: Score 0 - 25.
- If the answer is superficial with major gaps: Score 26 - 59.
- If the answer is reasonable with minor omissions: Score 60 - 79.
- If the answer is thorough, correct, and well-structured: Score 80 - 100.
- Mark 'isWeakArea' as true if score is below 65, or if the candidate showed fundamental misconceptions.

Return ONLY a valid JSON object matching this schema:
{
  "score": 75,
  "feedback": "Comprehensive, constructive paragraph analyzing the candidate's answer.",
  "strengths": ["Clear explanation of asynchronous promises", "Good mention of error handling"],
  "weaknesses": ["Missed explaining how the microtask queue operates", "Did not mention race conditions"],
  "improvement": "Actionable tip on how to elevate this answer to top-tier senior level.",
  "isWeakArea": false
}
`;

  return await callGemini(prompt, { json: true });
};

/**
 * Generates an adaptive next question based on candidate's track record so far
 */
export const generateAdaptiveNextQuestion = async ({
  jobRole,
  jdText,
  resumeText,
  missingSkills,
  currentQuestionIndex,
  targetQuestionsCount,
  previousQuestions,
}) => {
  const historySummary = previousQuestions.map((q, idx) => {
    return `
Q${idx + 1}: "${q.questionText}" [Target Skill: ${q.targetSkill}]
Candidate Answer: "${q.answerText ? q.answerText.slice(0, 300) : 'None'}"
Evaluation: Score ${q.evaluation?.score || 0}/100, WeakArea: ${q.evaluation?.isWeakArea ? 'YES' : 'NO'}
Feedback: "${q.evaluation?.feedback || 'N/A'}"
`;
  }).join('\n');

  // Identify weak areas so far
  const weakQuestions = previousQuestions.filter(q => q.evaluation?.isWeakArea || (q.evaluation?.score && q.evaluation.score < 65));
  const recentQuestion = previousQuestions[previousQuestions.length - 1];

  const prompt = `
You are an adaptive AI technical interviewer for the role: "${jobRole}".
You are conducting question #${currentQuestionIndex + 1} of ${targetQuestionsCount}.

INTERVIEW CONTEXT:
Job Description:
"""
${jdText ? jdText.slice(0, 3000) : 'Standard ' + jobRole}
"""

Missing Skills from Initial Gap Analysis:
${Array.isArray(missingSkills) ? missingSkills.join(', ') : 'None specified'}

INTERVIEW HISTORY SO FAR:
${historySummary}

ADAPTIVE LOGIC INSTRUCTIONS:
1. Review how the candidate performed on recent questions:
   - IF the candidate struggled on recent questions (Score < 65 or identified weak area in "${recentQuestion?.targetSkill || 'previous topic'}"):
     -> Generate a follow-up or related fundamental question to test their underlying comprehension or give them a chance to demonstrate practical understanding of this weak area.
   - IF the candidate performed strongly on recent questions:
     -> Challenge the candidate with a question testing another key skill from the Job Description or one of the missing skills (${Array.isArray(missingSkills) ? missingSkills.slice(0, 3).join(', ') : 'core skill'}).
2. Ensure questions vary appropriately across Technical, System Design, Scenario, or Behavioral as appropriate for the question number.
3. Make the question distinct from previously asked questions. Do NOT repeat questions!

Return ONLY a valid JSON object matching this schema:
{
  "questionText": "The exact wording of the question",
  "category": "Technical", // "Technical", "System Design", "Behavioral", "Situational"
  "targetSkill": "Skill being tested",
  "difficulty": "Intermediate", // "Entry", "Intermediate", "Advanced"
  "focusReason": "Why this specific question was chosen based on candidate's performance or JD requirements"
}
`;

  return await callGemini(prompt, { json: true });
};

/**
 * Generates final comprehensive interview performance report
 */
export const generateFinalInterviewSummary = async ({ jobRole, questions }) => {
  const interviewSummary = questions.map((q, idx) => {
    return `
Question ${idx + 1} (${q.category} - ${q.targetSkill}): "${q.questionText}"
Answer: "${q.answerText || 'No answer'}"
Score: ${q.evaluation?.score || 0}/100
Strengths: ${q.evaluation?.strengths?.join(', ') || 'None'}
Weaknesses: ${q.evaluation?.weaknesses?.join(', ') || 'None'}
`;
  }).join('\n');

  const prompt = `
You are the Head of Technical Assessment.
Analyze the complete transcript and scores of this mock interview for the role of "${jobRole}".

FULL INTERVIEW TRANSCRIPT:
${interviewSummary}

TASK:
Produce a comprehensive final performance evaluation.
1. Determine overall strong areas and weak areas based on the questions answered.
2. Provide a skill-by-skill breakdown with score (0-100) and status ("Strong", "Moderate", "Needs Improvement").
3. Provide a motivating, insightful executive summary debriefing the candidate.
4. Provide 3-5 prioritized recommendations for how the candidate can ace real interviews for ${jobRole}.

Return ONLY a valid JSON object matching this schema:
{
  "strongAreas": ["JavaScript Fundamentals", "Problem Solving"],
  "weakAreas": ["Distributed Systems", "SQL Query Optimization"],
  "skillBreakdown": [
    {
      "skill": "JavaScript Core",
      "score": 85,
      "status": "Strong"
    },
    {
      "skill": "System Architecture",
      "score": 55,
      "status": "Needs Improvement"
    }
  ],
  "finalSummary": "Detailed multi-sentence executive summary analyzing the candidate's readiness for this position.",
  "recommendations": [
    "Study database indexing strategies and execution plans",
    "Practice behavioral STAR format answers when discussing past project challenges"
  ]
}
`;

  return await callGemini(prompt, { json: true });
};

/**
 * Generates a personalized Week-by-Week Career Roadmap
 */
export const generateCareerRoadmap = async ({ targetRole, jdText, resumeText, missingSkills, weakInterviewAreas, interviewScore }) => {
  const prompt = `
You are a Principal Career Coach and Technical Curriculum Architect.
Generate a tailored 4-week Career Acceleration Roadmap for a candidate targeting the position: "${targetRole}".

CANDIDATE CONTEXT:
Job Description:
"""
${jdText ? jdText.slice(0, 3000) : targetRole + ' requirements'}
"""

Resume Skills / Background:
"""
${resumeText ? resumeText.slice(0, 3000) : 'Candidate background'}
"""

Missing Skills (from Skill Gap):
${Array.isArray(missingSkills) ? missingSkills.join(', ') : 'General skills to improve'}

Weak Areas from Mock Interview:
${Array.isArray(weakInterviewAreas) ? weakInterviewAreas.join(', ') : 'None logged'}

Mock Interview Overall Score: ${interviewScore !== undefined ? interviewScore : 'N/A'}/100

ROADMAP STRUCTURE REQUIREMENTS:
1. Plan must be realistic, highly actionable, structured into 4 sequential weeks.
2. Week 1: Core Fundamentals & Immediate Skill Gaps.
3. Week 2: Intermediate Concepts, Hands-on Tooling & Deep Dives.
4. Week 3: Project Milestone / Hands-on Portfolio Deliverable showcasing the target skills.
5. Week 4: Final Interview Mastery, System Design/Behavioral Drill-downs, and Production Readiness.
6. Each week MUST contain:
   - Week title & focus area
   - 2-4 concrete learning objectives
   - Specific skills to master
   - 2-3 hands-on practice activities
   - A tangible project milestone or deliverable
   - Interview prep focus for that week
   - Curated resources (names and types e.g. Documentation, Tutorial)

Return ONLY a valid JSON object matching this schema:
{
  "targetRole": "${targetRole}",
  "currentReadinessScore": 65,
  "summary": "Inspiring, realistic overview of the transition roadmap to land this ${targetRole} job.",
  "weeks": [
    {
      "weekNumber": 1,
      "title": "Mastering Core Foundations & Missing Prereqs",
      "focusArea": "Docker and Containerization Basics",
      "learningObjectives": [
        "Understand container virtualization vs virtual machines",
        "Write production-ready multi-stage Dockerfiles"
      ],
      "skillsToMaster": ["Docker", "Linux CLI", "Container Networking"],
      "practiceActivities": [
        "Containerize an existing Node.js application with MongoDB",
        "Configure Docker Compose for multi-container development environment"
      ],
      "projectMilestone": {
        "title": "Containerized Service Prototype",
        "description": "Create a fully dockerized microservice with health checks.",
        "deliverable": "GitHub repo with Dockerfile and docker-compose.yml"
      },
      "interviewPrepFocus": "Explaining container lifecycle and Docker image layering",
      "recommendedResources": [
        { "name": "Official Docker Documentation", "type": "Documentation", "link": "https://docs.docker.com" },
        { "name": "Docker Best Practices Guide", "type": "Tutorial", "link": "https://docs.docker.com/develop/develop-images/dockerfile_best-practices/" }
      ]
    },
    {
      "weekNumber": 2,
      "title": "Cloud Infrastructure & CI/CD Pipelines",
      "focusArea": "AWS Fundamentals & GitHub Actions",
      "learningObjectives": [
        "Deploy containerized workloads to cloud services",
        "Automate build, test, and deploy workflows"
      ],
      "skillsToMaster": ["AWS ECS/EC2", "GitHub Actions", "IAM"],
      "practiceActivities": [
        "Create a CI pipeline that runs linting and automated unit tests on push",
        "Provision a secure AWS cloud instance or serverless container"
      ],
      "projectMilestone": {
        "title": "Automated Cloud Deployment",
        "description": "Continuous deployment pipeline pushing container to cloud registry.",
        "deliverable": "Working CI/CD pipeline on GitHub"
      },
      "interviewPrepFocus": "Walking through your CI/CD pipeline architecture",
      "recommendedResources": [
        { "name": "AWS Architecture Center", "type": "Documentation", "link": "https://aws.amazon.com/architecture/" }
      ]
    },
    {
      "weekNumber": 3,
      "title": "End-to-End Capstone Project Implementation",
      "focusArea": "Real-World Portfolio Project",
      "learningObjectives": [
        "Integrate full-stack architecture with modern cloud patterns",
        "Implement rate limiting, caching, and robust error handling"
      ],
      "skillsToMaster": ["Redis Caching", "API Security", "Monitoring"],
      "practiceActivities": [
        "Benchmark API response times before and after caching",
        "Set up structured logging and observability"
      ],
      "projectMilestone": {
        "title": "Production-Grade Capstone Application",
        "description": "Full-stack application running with database, caching, and CI/CD.",
        "deliverable": "Live demo link & documentation on GitHub"
      },
      "interviewPrepFocus": "Defending architecture decisions, bottlenecks, and scaling trade-offs",
      "recommendedResources": [
        { "name": "System Design Primer", "type": "Practice", "link": "https://github.com/donnemartin/system-design-primer" }
      ]
    },
    {
      "weekNumber": 4,
      "title": "Interview Simulation & Final Readiness",
      "focusArea": "Technical & Behavioral Mock Interviews",
      "learningObjectives": [
        "Perfect STAR method behavioral responses",
        "Master high-pressure live coding and system design whiteboard challenges"
      ],
      "skillsToMaster": ["STAR Methodology", "System Design Trade-offs", "Negotiation"],
      "practiceActivities": [
        "Complete 3 full-length timed mock interviews on this platform",
        "Conduct peer or recorded technical presentation of your capstone project"
      ],
      "projectMilestone": {
        "title": "Polished Interview Portfolio & Pitch",
        "description": "Resume updated with new projects + 60-second elevator pitch.",
        "deliverable": "Updated resume highlighting completed skills and capstone"
      },
      "interviewPrepFocus": "Comprehensive mock interview simulation and answering tough edge-case questions",
      "recommendedResources": [
        { "name": "Tech Interview Handbook", "type": "Guide", "link": "https://www.techinterviewhandbook.org" }
      ]
    }
  ]
}
`;

  return await callGemini(prompt, { json: true });
};
