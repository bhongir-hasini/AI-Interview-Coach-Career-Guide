import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { analyzeSkillGap, fetchLatestSkillGap } from '../services/gapService';
import { fetchResumes } from '../services/resumeService';
import { fetchJobs } from '../services/jobService';
import { Card, CardBody, CardHeader } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { ProgressBar } from '../components/common/ProgressBar';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { EmptyState } from '../components/common/EmptyState';
import {
  GitCompare,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  Mic,
  FileText,
  Briefcase,
  Layers,
  Zap,
} from 'lucide-react';

export const SkillGap = () => {
  const [skillGap, setSkillGap] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [jobs, setJobs] = useState([]);

  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [selectedJobId, setSelectedJobId] = useState('');

  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [resumesRes, jobsRes, gapRes] = await Promise.all([
        fetchResumes(),
        fetchJobs(),
        fetchLatestSkillGap(),
      ]);

      if (resumesRes.success && resumesRes.resumes) {
        setResumes(resumesRes.resumes);
        if (resumesRes.resumes.length > 0) {
          setSelectedResumeId(resumesRes.resumes[0]._id);
        }
      }

      if (jobsRes.success && jobsRes.jobs) {
        setJobs(jobsRes.jobs);
        if (jobsRes.jobs.length > 0) {
          setSelectedJobId(jobsRes.jobs[0]._id);
        }
      }

      if (gapRes.success && gapRes.skillGap) {
        setSkillGap(gapRes.skillGap);
      }
    } catch (err) {
      setError('Failed to load comparison data.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRunAnalysis = async () => {
    if (!selectedResumeId && resumes.length === 0) {
      setError('Please upload a resume first.');
      return;
    }
    if (!selectedJobId && jobs.length === 0) {
      setError('Please provide a job description first.');
      return;
    }

    setIsAnalyzing(true);
    setError('');

    try {
      const res = await analyzeSkillGap({
        resumeId: selectedResumeId || resumes[0]?._id,
        jobDescriptionId: selectedJobId || jobs[0]?._id,
      });

      if (res.success && res.skillGap) {
        setSkillGap(res.skillGap);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Skill gap analysis failed. Please verify your Gemini API key.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading your resume and job requirements..." />;
  }

  const hasPrereqs = resumes.length > 0 && jobs.length > 0;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 text-xs text-brand-blue font-semibold uppercase tracking-wider">
            <GitCompare className="w-4 h-4" /> Step 3: Comparative Analysis
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            Skill Gap Analysis
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Evaluate your resume against the target Job Description with Gemini AI to identify matched competencies, critical gaps, and match score.
          </p>
        </div>

        {skillGap && (
          <Button
            variant="primary"
            size="lg"
            icon={Mic}
            onClick={() => navigate('/mock-interview')}
            className="shadow-lg shadow-blue-500/20"
          >
            Launch Mock Interview
          </Button>
        )}
      </div>

      {error && <ErrorAlert message={error} onDismiss={() => setError('')} />}

      {/* Selectors and Trigger Bar */}
      <Card className="border-slate-800">
        <CardBody className="p-5 md:p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            {/* Resume Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-brand-blue" /> Select Resume
              </label>
              <select
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                disabled={resumes.length === 0}
                className="w-full px-3.5 py-2.5 bg-dark-900 border border-slate-700/80 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-brand-blue"
              >
                {resumes.length === 0 ? (
                  <option>No resumes uploaded</option>
                ) : (
                  resumes.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.originalName} ({new Date(r.createdAt).toLocaleDateString()})
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Job Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-brand-purple" /> Select Target Job
              </label>
              <select
                value={selectedJobId}
                onChange={(e) => setSelectedJobId(e.target.value)}
                disabled={jobs.length === 0}
                className="w-full px-3.5 py-2.5 bg-dark-900 border border-slate-700/80 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-brand-blue"
              >
                {jobs.length === 0 ? (
                  <option>No job descriptions saved</option>
                ) : (
                  jobs.map((j) => (
                    <option key={j._id} value={j._id}>
                      {j.title} {j.company ? `(${j.company})` : ''}
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Run Button */}
            <div>
              <Button
                variant="purple"
                size="md"
                className="w-full h-[42px]"
                isLoading={isAnalyzing}
                disabled={!hasPrereqs}
                onClick={handleRunAnalysis}
                icon={Zap}
              >
                {isAnalyzing ? 'Gemini Analyzing Gaps...' : 'Run Analysis'}
              </Button>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Empty State if prerequisites are missing */}
      {!hasPrereqs ? (
        <EmptyState
          icon={GitCompare}
          title="Prerequisites Needed for Analysis"
          description="To analyze your skill gap, you must have at least one uploaded resume and one target Job Description."
          actionLabel={resumes.length === 0 ? 'Upload Resume' : 'Enter Job Description'}
          onAction={() => navigate(resumes.length === 0 ? '/resume' : '/jobs')}
        />
      ) : isAnalyzing ? (
        <LoadingSpinner
          message="Gemini is comparing your resume against the Job Description..."
          submessage="Detecting matched competencies, missing prerequisites, and computing readiness score."
        />
      ) : skillGap ? (
        /* Results View */
        <div className="space-y-6">
          {/* Top Score Banner */}
          <div className="glass-panel rounded-2xl p-6 md:p-8 border border-slate-700/80 relative overflow-hidden">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-2">
                  <Badge variant="blue">Target Role: {skillGap.targetRole || 'Engineering'}</Badge>
                  <span className="text-xs text-slate-400">
                    Analyzed on {new Date(skillGap.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-white">
                  Match Readiness Score
                </h2>
                <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                  {skillGap.summary}
                </p>
              </div>

              {/* Score Circular / Large Badge */}
              <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-dark-900 border border-slate-700 min-w-[170px] shadow-2xl">
                <div className={`text-5xl font-black ${
                  skillGap.matchScore >= 75
                    ? 'text-emerald-400'
                    : skillGap.matchScore >= 50
                    ? 'text-amber-400'
                    : 'text-rose-400'
                }`}>
                  {skillGap.matchScore}%
                </div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mt-1">
                  Overall Match
                </span>
              </div>
            </div>

            <div className="mt-6">
              <ProgressBar
                value={skillGap.matchScore}
                label="Target Job Alignment"
                size="md"
              />
            </div>
          </div>

          {/* Present vs Missing Skills Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Present Skills */}
            <Card className="border-emerald-900/30">
              <CardHeader
                title={`Present Skills (${skillGap.presentSkills?.length || 0})`}
                subtitle="Competencies confirmed from your resume matching the JD"
              />
              <CardBody>
                {skillGap.presentSkills && skillGap.presentSkills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {skillGap.presentSkills.map((skill, idx) => (
                      <Badge key={idx} variant="emerald" icon={CheckCircle2}>
                        {skill}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">No matching skills detected.</p>
                )}
              </CardBody>
            </Card>

            {/* Missing Skills */}
            <Card className="border-rose-900/30">
              <CardHeader
                title={`Missing Skills & Gaps (${skillGap.missingSkills?.length || 0})`}
                subtitle="Key requirements from the JD not clearly demonstrated on your resume"
              />
              <CardBody>
                {skillGap.missingSkills && skillGap.missingSkills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {skillGap.missingSkills.map((skill, idx) => (
                      <Badge key={idx} variant="rose" icon={AlertTriangle}>
                        {skill}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">No skill gaps identified!</p>
                )}
              </CardBody>
            </Card>
          </div>

          {/* Categorized Skills Breakdown */}
          {skillGap.skillCategories && skillGap.skillCategories.length > 0 && (
            <Card>
              <CardHeader
                title="Categorized Skill Breakdown"
                subtitle="Domain-by-domain evaluation of strengths and gaps"
              />
              <CardBody className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {skillGap.skillCategories.map((cat, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-dark-850/80 border border-slate-800 space-y-3"
                  >
                    <div className="flex items-center gap-2 font-bold text-xs text-slate-200 uppercase tracking-wider">
                      <Layers className="w-3.5 h-3.5 text-brand-blue" />
                      {cat.category}
                    </div>

                    {/* Present */}
                    <div>
                      <span className="text-[10px] text-emerald-400 font-semibold uppercase block mb-1">
                        Present:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {cat.present && cat.present.length > 0 ? (
                          cat.present.map((p, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded text-[11px] bg-emerald-950/50 text-emerald-300 border border-emerald-800/40"
                            >
                              {p}
                            </span>
                          ))
                        ) : (
                          <span className="text-[11px] text-slate-500 italic">None</span>
                        )}
                      </div>
                    </div>

                    {/* Missing */}
                    <div>
                      <span className="text-[10px] text-rose-400 font-semibold uppercase block mb-1">
                        Missing:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {cat.missing && cat.missing.length > 0 ? (
                          cat.missing.map((m, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded text-[11px] bg-rose-950/50 text-rose-300 border border-rose-800/40"
                            >
                              {m}
                            </span>
                          ))
                        ) : (
                          <span className="text-[11px] text-slate-500 italic">None</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </CardBody>
            </Card>
          )}

          {/* AI Strategic Recommendations & Call to Action */}
          <Card className="border-blue-500/30">
            <CardHeader
              title="Strategic Recommendations"
              subtitle="Actionable steps to bridge your gaps and prepare for interviews"
            />
            <CardBody className="space-y-4">
              <ul className="space-y-2.5 text-xs text-slate-300">
                {skillGap.recommendations?.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-slate-400">
                  Ready to test your knowledge against these missing skills?
                </span>
                <Button
                  variant="primary"
                  icon={Mic}
                  onClick={() => navigate('/mock-interview')}
                >
                  Start Adaptive Mock Interview Now
                </Button>
              </div>
            </CardBody>
          </Card>
        </div>
      ) : (
        <EmptyState
          icon={GitCompare}
          title="No Skill Gap Analysis Yet"
          description="Click 'Run Analysis' above to compare your resume against the target Job Description."
          actionLabel="Run Analysis"
          onAction={handleRunAnalysis}
        />
      )}
    </div>
  );
};
