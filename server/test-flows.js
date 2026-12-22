import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const BASE_URL = 'http://127.0.0.1:5000/api';

async function run() {
  await (await import('./config/db.js')).default();
  console.log('--- Step 1: Register/Login Test User ---');
  const userPayload = {
    name: 'Voice Tester',
    email: `tester_${Date.now()}@example.com`,
    password: 'Password123!',
    confirmPassword: 'Password123!',
  };

  const regRes = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userPayload),
  });
  const regData = await regRes.json();
  if (!regData.success) {
    throw new Error(`Register failed: ${regData.message}`);
  }
  const token = regData.token;
  console.log('✓ Test user registered & authenticated.');

  console.log('\n--- Step 2: Create Job Description ---');
  const jdRes = await fetch(`${BASE_URL}/jobs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      title: 'Senior Full Stack Engineer',
      company: 'Tech Innovations Inc',
      rawText: `We are looking for a Senior Full Stack Engineer.
Required Skills: React, Node.js, Express, MongoDB, Docker, Kubernetes, AWS.
Responsibilities: Design microservices, build responsive React frontends, optimize database performance.`,
    }),
  });
  const jdData = await jdRes.json();
  if (!jdData.success) throw new Error(`Create JD failed: ${jdData.message}`);
  const jobId = jdData.job._id;
  console.log(`✓ Job Description created: "${jdData.job.title}"`);

  console.log('\n--- Step 3: Create Resume ---');
  const Resume = (await import('./models/Resume.js')).default;
  const resume = await Resume.create({
    userId: regData.user.id,
    originalName: 'test_resume.txt',
    fileType: 'txt',
    fileSize: 1024,
    extractedText: `Experienced Full Stack Developer with 4 years of experience building web applications using React, Node.js, Express, JavaScript, HTML, CSS, and MongoDB. Strong background in REST APIs and frontend design. Seeking to expand into Cloud infrastructure and containerization.`,
    skillsDetected: ['React', 'Node.js', 'Express', 'MongoDB', 'JavaScript', 'REST APIs'],
  });
  console.log(`✓ Resume created with skills: ${resume.skillsDetected.join(', ')}`);

  console.log('\n--- Step 4: Run Skill Gap Analysis with Gemini 3.6 Flash ---');
  const gapRes = await fetch(`${BASE_URL}/gap/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      resumeId: resume._id,
      jobDescriptionId: jobId,
    }),
  });
  const gapData = await gapRes.json();
  if (!gapData.success) throw new Error(`Skill Gap failed: ${gapData.message}`);
  console.log(`✓ Skill Gap Analysis successful!`);
  console.log(`  Match Score: ${gapData.skillGap.matchScore}%`);
  console.log(`  Present Skills: ${gapData.skillGap.presentSkills?.slice(0, 4).join(', ')}...`);
  console.log(`  Missing Skills: ${gapData.skillGap.missingSkills?.slice(0, 4).join(', ')}...`);
  console.log(`  Summary: ${gapData.skillGap.summary?.slice(0, 80)}...`);

  console.log('\n--- Step 5: Start Mock Interview (First Question by Gemini) ---');
  const intStartRes = await fetch(`${BASE_URL}/interview/start`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      jobDescriptionId: jobId,
      resumeId: resume._id,
      jobRole: 'Senior Full Stack Engineer',
      targetQuestionsCount: 3,
    }),
  });
  const intStartData = await intStartRes.json();
  if (!intStartData.success) throw new Error(`Start Interview failed: ${intStartData.message}`);
  const interviewId = intStartData.interviewId;
  const q1 = intStartData.question;
  console.log(`✓ Interview started!`);
  console.log(`  Q1: "${q1.questionText}"`);
  console.log(`  Category: ${q1.category}, Target Skill: ${q1.targetSkill}`);

  console.log('\n--- Step 6: Submit Answer & Evaluate via Gemini 3.6 Flash ---');
  const answerPayload = {
    answerText: 'In React, the virtual DOM is a lightweight JavaScript representation of the actual DOM. When state changes, React creates a new virtual DOM tree, diffs it with the previous tree using its reconciliation algorithm, and calculates the minimal set of real DOM mutations needed. This avoids expensive layout recalculations in the browser.',
  };

  const ansRes = await fetch(`${BASE_URL}/interview/${interviewId}/answer`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(answerPayload),
  });
  const ansData = await ansRes.json();
  if (!ansData.success) throw new Error(`Submit Answer failed: ${ansData.message}`);
  console.log(`✓ Answer evaluated by Gemini!`);
  console.log(`  Score: ${ansData.currentEvaluation.score}/100`);
  console.log(`  Feedback: ${ansData.currentEvaluation.feedback?.slice(0, 80)}...`);
  console.log(`  Strengths: ${ansData.currentEvaluation.strengths?.slice(0, 2).join(', ')}`);

  console.log('\n--- Step 7: Next Adaptive Question Generated ---');
  if (ansData.nextQuestion) {
    console.log(`✓ Next Adaptive Question Generated!`);
    console.log(`  Q2: "${ansData.nextQuestion.questionText}"`);
    console.log(`  Category: ${ansData.nextQuestion.category}, Target Skill: ${ansData.nextQuestion.targetSkill}`);
    console.log(`  Reason: ${ansData.nextQuestion.focusReason}`);
  }

  console.log('\n=============================================');
  console.log('🎉 ALL INTEGRATION FLOWS VERIFIED SUCCESSFULLY!');
  console.log('=============================================');
  process.exit(0);
}

run().catch((err) => {
  console.error('FAILED:', err);
  process.exit(1);
});
