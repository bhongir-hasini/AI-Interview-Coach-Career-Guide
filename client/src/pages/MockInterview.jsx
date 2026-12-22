import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { startMockInterview, submitInterviewAnswer } from '../services/interviewService';
import { fetchJobs } from '../services/jobService';
import { fetchResumes } from '../services/resumeService';
import { QuestionCard } from '../components/interview/QuestionCard';
import { FeedbackCard } from '../components/interview/FeedbackCard';
import { VoiceRecorder } from '../components/interview/VoiceRecorder';
import { Card, CardBody, CardHeader } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { ProgressBar } from '../components/common/ProgressBar';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorAlert } from '../components/common/ErrorAlert';
import {
  Mic,
  Send,
  Sparkles,
  ArrowRight,
  HelpCircle,
  Briefcase,
  Layers,
  Award,
} from 'lucide-react';

export const MockInterview = () => {
  // Setup state
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [questionCount, setQuestionCount] = useState(5);

  // Active interview state
  const [interviewSession, setInterviewSession] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answerText, setAnswerText] = useState('');

  // Evaluation state
  const [currentEvaluation, setCurrentEvaluation] = useState(null);
  const [isCompleted, setIsCompleted] = useState(false);

  // UI state
  const [isLoadingPrereqs, setIsLoadingPrereqs] = useState(true);
  const [isStarting, setIsStarting] = useState(false);
  const [isSubmittingAnswer, setIsSubmittingAnswer] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    loadPrerequisites();
  }, []);

  const loadPrerequisites = async () => {
    setIsLoadingPrereqs(true);
    try {
      const res = await fetchJobs();
      if (res.success && res.jobs) {
        setJobs(res.jobs);
        if (res.jobs.length > 0) {
          setSelectedJobId(res.jobs[0]._id);
          setTargetRole(res.jobs[0].title);
        }
      }
    } catch (err) {
      console.warn('Could not pre-load jobs:', err.message);
    } finally {
      setIsLoadingPrereqs(false);
    }
  };

  const handleStartSession = async (e) => {
    e.preventDefault();
    setIsStarting(true);
    setError('');

    try {
      const res = await startMockInterview({
        jobDescriptionId: selectedJobId || undefined,
        jobRole: targetRole || 'Full Stack Engineer',
        targetQuestionsCount: Number(questionCount) || 5,
      });

      if (res.success) {
        setInterviewSession({
          id: res.interviewId,
          jobRole: res.jobRole,
          targetQuestionsCount: res.targetQuestionsCount,
        });
        setCurrentQuestion(res.question);
        setCurrentIndex(0);
        setCurrentEvaluation(null);
        setAnswerText('');
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to initialize interview. Please check your Gemini API key.'
      );
    } finally {
      setIsStarting(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answerText.trim()) {
      setError('Please provide an answer before submitting (you can type or speak your response).');
      return;
    }

    setIsSubmittingAnswer(true);
    setError('');

    try {
      const res = await submitInterviewAnswer(interviewSession.id, answerText);

      if (res.success) {
        setCurrentEvaluation(res.currentEvaluation);
        setIsCompleted(res.isCompleted);

        if (res.isCompleted) {
          // Interview completed
          setInterviewSession((prev) => ({
            ...prev,
            status: 'completed',
          }));
        } else {
          // Store next question to advance on user confirmation
          setInterviewSession((prev) => ({
            ...prev,
            nextQuestion: res.nextQuestion,
            currentQuestionIndex: res.currentQuestionIndex,
          }));
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Answer evaluation failed. Please try again.'
      );
    } finally {
      setIsSubmittingAnswer(false);
    }
  };

  const handleContinue = () => {
    if (isCompleted) {
      navigate(`/mock-interview/result/${interviewSession.id}`);
    } else if (interviewSession?.nextQuestion) {
      setCurrentQuestion(interviewSession.nextQuestion);
      setCurrentIndex(interviewSession.currentQuestionIndex);
      setCurrentEvaluation(null);
      setAnswerText('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (isLoadingPrereqs) {
    return <LoadingSpinner message="Setting up mock interview room..." />;
  }

  return (
    <div className="space-y-8 animate-fadeIn max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1 text-xs text-brand-blue font-semibold uppercase tracking-wider">
          <Mic className="w-4 h-4" /> Step 4: Adaptive Simulation
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
          AI Adaptive Mock Interview
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Practice interactive technical and behavioral questions calibrated to your target role and resume gaps. Gemini dynamically adapts subsequent questions to your weak areas.
        </p>
      </div>

      {error && <ErrorAlert message={error} onDismiss={() => setError('')} />}

      {/* PHASE 1: CONFIGURATION (if interview not started) */}
      {!interviewSession ? (
        <Card className="border-slate-800">
          <CardHeader
            title="Configure Interview Session"
            subtitle="Tailor the questions to a specific Job Description and target role"
          />
          <CardBody className="p-6 md:p-8">
            <form onSubmit={handleStartSession} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Target Role */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Target Role Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Senior Full Stack Developer, DevOps Engineer"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className="w-full px-4 py-2.5 bg-dark-900 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-blue"
                  />
                </div>

                {/* Target JD */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Reference Job Description
                  </label>
                  <select
                    value={selectedJobId}
                    onChange={(e) => {
                      setSelectedJobId(e.target.value);
                      const found = jobs.find((j) => j._id === e.target.value);
                      if (found) setTargetRole(found.title);
                    }}
                    className="w-full px-4 py-2.5 bg-dark-900 border border-slate-700/80 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-brand-blue"
                  >
                    {jobs.length === 0 ? (
                      <option value="">General Assessment (No JD selected)</option>
                    ) : (
                      jobs.map((j) => (
                        <option key={j._id} value={j._id}>
                          {j.title} {j.company ? `(${j.company})` : ''}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              {/* Number of Questions */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Number of Interview Questions
                </label>
                <div className="flex gap-3">
                  {[3, 5, 7, 10].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setQuestionCount(num)}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
                        questionCount === num
                          ? 'bg-brand-blue text-white shadow-md shadow-blue-500/20 border border-blue-400/40'
                          : 'bg-dark-900 text-slate-400 border border-slate-800 hover:text-white'
                      }`}
                    >
                      {num} Questions
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  isLoading={isStarting}
                  icon={Mic}
                >
                  {isStarting ? 'Generating First Question with Gemini...' : 'Start Mock Interview Now'}
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      ) : (
        /* PHASE 2: LIVE INTERVIEW QUESTIONS & ANSWERS */
        <div className="space-y-6">
          {/* Progress Tracker */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-slate-400 font-medium">
              <span>Interview Session: <strong className="text-slate-200">{interviewSession.jobRole}</strong></span>
              <span>Question {currentIndex + 1} of {interviewSession.targetQuestionsCount}</span>
            </div>
            <ProgressBar
              value={currentIndex + (currentEvaluation ? 1 : 0.5)}
              max={interviewSession.targetQuestionsCount}
              showPercentage={false}
              size="sm"
            />
          </div>

          {/* Current Question Display */}
          <QuestionCard
            question={currentQuestion}
            currentIndex={currentIndex}
            totalQuestions={interviewSession.targetQuestionsCount}
          />

          {/* IF NO EVALUATION SHOWN YET: ANSWER INPUT BOX */}
          {!currentEvaluation ? (
            <div className="space-y-4">
              {/* Voice Recorder Widget with Audio Playback */}
              <VoiceRecorder
                key={currentIndex}
                onTranscriptApply={(text) => {
                  setAnswerText(text);
                }}
              />

              {/* Answer Text Area */}
              <div className="glass-panel rounded-2xl p-5 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-brand-blue" /> Your Answer
                  </label>
                  <span className="text-[11px] text-slate-500">
                    {answerText.length} characters
                  </span>
                </div>

                <textarea
                  rows={6}
                  placeholder="Type your answer clearly, or use the voice recording feature above..."
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  className="w-full p-4 bg-dark-900 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-blue leading-relaxed font-sans"
                />

                <div className="flex justify-between items-center pt-2">
                  <span className="text-xs text-slate-400 hidden sm:inline">
                    Take your time. Thorough and structured answers receive better evaluations.
                  </span>
                  <Button
                    variant="primary"
                    size="md"
                    isLoading={isSubmittingAnswer}
                    onClick={handleSubmitAnswer}
                    icon={Send}
                    className="w-full sm:w-auto"
                  >
                    {isSubmittingAnswer ? 'Gemini Evaluating Answer...' : 'Submit Answer'}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            /* IF EVALUATION READY: SHOW FEEDBACK CARD */
            <FeedbackCard
              evaluation={currentEvaluation}
              isLastQuestion={isCompleted}
              onContinue={handleContinue}
            />
          )}
        </div>
      )}
    </div>
  );
};
