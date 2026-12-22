import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { fetchInterviewResult } from '../services/interviewService';
import { Card, CardBody, CardHeader } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { ProgressBar } from '../components/common/ProgressBar';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { SkillBarChart } from '../components/charts/SkillBarChart';
import {
  Award,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  Compass,
  FileCheck,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  LayoutDashboard,
} from 'lucide-react';

export const InterviewResults = () => {
  const { id } = useParams();
  const [interview, setInterview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedIndex, setExpandedIndex] = useState(0);

  const navigate = useNavigate();

  useEffect(() => {
    loadResult();
  }, [id]);

  const loadResult = async () => {
    setIsLoading(true);
    try {
      const res = await fetchInterviewResult(id);
      if (res.success && res.interview) {
        setInterview(res.interview);
      }
    } catch (err) {
      setError('Failed to retrieve interview results.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Generating your final interview performance debrief..." />;
  }

  if (error || !interview) {
    return (
      <div className="space-y-4">
        <ErrorAlert message={error || 'Interview report not found.'} />
        <Link to="/dashboard">
          <Button variant="outline">Back to Dashboard</Button>
        </Link>
      </div>
    );
  }

  const overallScore = interview.overallScore ?? interview.averageScore ?? 0;

  const getScoreColor = () => {
    if (overallScore >= 75) return 'text-emerald-400 border-emerald-500/30 bg-emerald-950/40';
    if (overallScore >= 50) return 'text-amber-400 border-amber-500/30 bg-amber-950/40';
    return 'text-rose-400 border-rose-500/30 bg-rose-950/40';
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="glass-panel rounded-2xl p-6 md:p-8 border border-blue-500/20 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-purple/20 text-brand-purple border border-purple-500/30">
                Official Debrief
              </span>
              <span className="text-xs text-slate-400">
                Completed on {new Date(interview.createdAt).toLocaleDateString()}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white">
              Mock Interview Results: {interview.jobRole}
            </h1>
            <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
              {interview.finalSummary ||
                `Completed ${interview.questions?.length || 0} questions testing key competencies for this position.`}
            </p>
          </div>

          {/* Large Overall Score Card */}
          <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-dark-900 border border-slate-700 min-w-[170px] shadow-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Final Score
            </span>
            <div className={`text-5xl font-black ${
              overallScore >= 75
                ? 'text-emerald-400'
                : overallScore >= 50
                ? 'text-amber-400'
                : 'text-rose-400'
            }`}>
              {overallScore}%
            </div>
            <span className="text-[10px] text-slate-500 mt-1">
              {overallScore >= 75 ? 'Strong Hire' : overallScore >= 50 ? 'Promising Fit' : 'Needs Preparation'}
            </span>
          </div>
        </div>

        <div className="mt-6">
          <ProgressBar value={overallScore} label="Overall Mastery" size="md" />
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-dark-900 border border-slate-800">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Sparkles className="w-4 h-4 text-brand-purple" />
          <span>Transform this interview evaluation into a personalized learning path:</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/roadmap">
            <Button variant="purple" size="sm" icon={Compass}>
              Generate Career Roadmap
            </Button>
          </Link>
          <Link to="/mock-interview">
            <Button variant="outline" size="sm" icon={RotateCcw}>
              Retake Interview
            </Button>
          </Link>
        </div>
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strong Areas */}
        <Card className="border-emerald-900/30">
          <CardHeader
            title="Demonstrated Strengths"
            subtitle="Areas where your answers exhibited mastery"
          />
          <CardBody className="space-y-3">
            {interview.strongAreas && interview.strongAreas.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {interview.strongAreas.map((area, idx) => (
                  <Badge key={idx} variant="emerald" icon={CheckCircle2}>
                    {area}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">No standout strengths detected.</p>
            )}
          </CardBody>
        </Card>

        {/* Weak Areas */}
        <Card className="border-rose-900/30">
          <CardHeader
            title="Areas to Fortify"
            subtitle="Identified weak points or misconceptions to address"
          />
          <CardBody className="space-y-3">
            {interview.weakAreas && interview.weakAreas.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {interview.weakAreas.map((area, idx) => (
                  <Badge key={idx} variant="rose" icon={AlertTriangle}>
                    {area}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">No critical weak areas identified.</p>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Skill Breakdown Chart */}
      {interview.skillBreakdown && interview.skillBreakdown.length > 0 && (
        <Card>
          <CardHeader
            title="Competency & Skill-wise Performance"
            subtitle="Granular evaluation score across specific competencies tested"
          />
          <CardBody>
            <SkillBarChart data={interview.skillBreakdown} />
          </CardBody>
        </Card>
      )}

      {/* Question-by-Question Detailed Review */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <FileCheck className="w-5 h-5 text-brand-blue" />
          Question-by-Question Evaluation Breakdown
        </h3>

        {interview.questions && interview.questions.map((q, idx) => {
          const isExpanded = expandedIndex === idx;
          const qScore = q.evaluation?.score ?? 0;

          return (
            <Card key={idx} className="border-slate-800 transition-colors">
              <div
                onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                className="p-4 md:p-5 flex items-center justify-between gap-4 cursor-pointer select-none"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-dark-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-300">
                    Q{idx + 1}
                  </span>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-100 line-clamp-1">
                      {q.questionText}
                    </h4>
                    <span className="text-[11px] text-slate-400">
                      {q.category} • Target Skill: {q.targetSkill}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                    qScore >= 75
                      ? 'text-emerald-400 bg-emerald-950/40 border border-emerald-800/40'
                      : qScore >= 50
                      ? 'text-amber-400 bg-amber-950/40 border border-amber-800/40'
                      : 'text-rose-400 bg-rose-950/40 border border-rose-800/40'
                  }`}>
                    {qScore}/100
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </div>

              {isExpanded && (
                <CardBody className="border-t border-slate-800 p-5 pt-4 space-y-4 bg-dark-950/30">
                  {/* Question full text */}
                  <div>
                    <span className="text-xs font-semibold text-slate-400 block mb-1">
                      Full Question:
                    </span>
                    <p className="text-sm text-slate-200 font-medium">{q.questionText}</p>
                  </div>

                  {/* Candidate Answer */}
                  <div>
                    <span className="text-xs font-semibold text-slate-400 block mb-1">
                      Your Answer:
                    </span>
                    <div className="p-3.5 rounded-xl bg-dark-900 border border-slate-800 text-xs text-slate-300 italic whitespace-pre-wrap leading-relaxed">
                      "{q.answerText || 'No answer recorded.'}"
                    </div>
                  </div>

                  {/* AI Feedback */}
                  {q.evaluation?.feedback && (
                    <div>
                      <span className="text-xs font-semibold text-slate-400 block mb-1">
                        AI Detailed Feedback:
                      </span>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {q.evaluation.feedback}
                      </p>
                    </div>
                  )}

                  {/* Strengths & Weaknesses Grid for this question */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                    {q.evaluation?.strengths?.length > 0 && (
                      <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-900/30 text-xs text-slate-300">
                        <span className="font-bold text-emerald-400 block mb-1">Strengths:</span>
                        <ul className="list-disc list-inside space-y-1 text-[11px]">
                          {q.evaluation.strengths.map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {q.evaluation?.weaknesses?.length > 0 && (
                      <div className="p-3 rounded-lg bg-rose-950/20 border border-rose-900/30 text-xs text-slate-300">
                        <span className="font-bold text-rose-400 block mb-1">Weaknesses:</span>
                        <ul className="list-disc list-inside space-y-1 text-[11px]">
                          {q.evaluation.weaknesses.map((w, i) => (
                            <li key={i}>{w}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Pro-Tip Improvement */}
                  {q.evaluation?.improvement && (
                    <div className="p-3 rounded-lg bg-purple-950/30 border border-purple-800/40 text-xs text-purple-200">
                      <strong>Suggestion: </strong> {q.evaluation.improvement}
                    </div>
                  )}
                </CardBody>
              )}
            </Card>
          );
        })}
      </div>

      {/* Strategic Next Steps */}
      {interview.recommendations && interview.recommendations.length > 0 && (
        <Card className="border-blue-500/30">
          <CardHeader
            title="Actionable Next Steps"
            subtitle="Prioritized recommendations for real-world interviews"
          />
          <CardBody className="space-y-3">
            <ul className="space-y-2 text-xs text-slate-300">
              {interview.recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      )}
    </div>
  );
};
