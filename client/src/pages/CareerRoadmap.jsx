import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  fetchLatestRoadmap,
  generatePersonalizedRoadmap,
} from '../services/roadmapService';
import { Card, CardBody, CardHeader } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { ProgressBar } from '../components/common/ProgressBar';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { EmptyState } from '../components/common/EmptyState';
import {
  Compass,
  CheckCircle2,
  Calendar,
  Sparkles,
  BookOpen,
  Code2,
  Briefcase,
  HelpCircle,
  ExternalLink,
  RotateCcw,
  Target,
  FolderGit2,
} from 'lucide-react';

export const CareerRoadmap = () => {
  const [roadmap, setRoadmap] = useState(null);
  const [canGenerate, setCanGenerate] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [activeWeek, setActiveWeek] = useState(1);

  const navigate = useNavigate();

  useEffect(() => {
    loadRoadmap();
  }, []);

  const loadRoadmap = async () => {
    setIsLoading(true);
    try {
      const res = await fetchLatestRoadmap();
      if (res.success) {
        setRoadmap(res.roadmap);
        setCanGenerate(res.canGenerate);
      }
    } catch (err) {
      setError('Failed to load career roadmap.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError('');

    try {
      const res = await generatePersonalizedRoadmap();
      if (res.success && res.roadmap) {
        setRoadmap(res.roadmap);
        setActiveWeek(1);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to generate career roadmap. Please ensure your Gemini API key is configured.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Checking your personalized career roadmap..." />;
  }

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 text-xs text-brand-purple font-semibold uppercase tracking-wider">
            <Compass className="w-4 h-4" /> Strategic Career Path
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            Personalized Career Roadmap
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            A milestone-driven curriculum generated from your resume, Job Description gaps, and mock interview weak areas.
          </p>
        </div>

        {roadmap && (
          <Button
            variant="outline"
            size="sm"
            icon={RotateCcw}
            isLoading={isGenerating}
            onClick={handleGenerate}
          >
            Update Roadmap
          </Button>
        )}
      </div>

      {error && <ErrorAlert message={error} onDismiss={() => setError('')} />}

      {/* CASE 1: NO ROADMAP & CANNOT GENERATE YET (Empty State) */}
      {!roadmap && !canGenerate && (
        <EmptyState
          icon={Compass}
          title="No Personalized Roadmap Available Yet"
          description="Complete a skill-gap analysis or mock interview to generate your roadmap. Our AI requires your resume and target job requirements to generate a tailored curriculum."
          actionLabel="Go to Skill Gap Analysis"
          onAction={() => navigate('/skill-gap')}
        />
      )}

      {/* CASE 2: USER HAS SUFFICIENT DATA BUT HASN'T GENERATED YET */}
      {!roadmap && canGenerate && (
        <Card className="border-purple-500/30 text-center p-8 md:p-12">
          <CardBody className="space-y-4 max-w-md mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-brand-purple/20 border border-purple-500/40 flex items-center justify-center text-brand-purple mx-auto shadow-lg shadow-purple-500/10">
              <Sparkles className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white">
              Data Ready for Synthesis
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              We have detected your profile data, target requirements, and interview track record. Click below to generate your customized 4-week learning acceleration plan.
            </p>
            <div className="pt-2">
              <Button
                variant="purple"
                size="lg"
                className="w-full"
                isLoading={isGenerating}
                onClick={handleGenerate}
                icon={Compass}
              >
                {isGenerating
                  ? 'Gemini Generating Curriculum...'
                  : 'Generate My Personalized Roadmap'}
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      {/* CASE 3: ROADMAP EXISTS AND IS LOADED */}
      {roadmap && (
        <div className="space-y-6">
          {/* Executive Overview Banner */}
          <div className="glass-panel rounded-2xl p-6 md:p-8 border border-purple-500/20 relative overflow-hidden">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-2">
                  <Badge variant="purple">Target: {roadmap.targetRole}</Badge>
                  <span className="text-xs text-slate-400">
                    {roadmap.targetDurationWeeks || 4}-Week Plan
                  </span>
                </div>
                <h2 className="text-xl md:text-2xl font-bold text-white">
                  Curriculum Overview
                </h2>
                <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                  {roadmap.summary}
                </p>
              </div>

              {/* Readiness Score Card */}
              <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-dark-900 border border-purple-900/50 min-w-[160px] shadow-2xl">
                <span className="text-xs font-semibold uppercase tracking-wider text-purple-300 mb-1">
                  Starting Readiness
                </span>
                <div className="text-4xl font-black text-brand-purple">
                  {roadmap.currentReadinessScore || 65}%
                </div>
                <span className="text-[10px] text-slate-400 mt-1">Initial assessment</span>
              </div>
            </div>

            <div className="mt-6">
              <ProgressBar
                value={roadmap.currentReadinessScore || 65}
                label="Baseline Candidate Readiness"
                size="md"
              />
            </div>
          </div>

          {/* Week Selector Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {roadmap.weeks && roadmap.weeks.map((week) => (
              <button
                key={week.weekNumber}
                onClick={() => setActiveWeek(week.weekNumber)}
                className={`p-3.5 rounded-xl text-left border transition-all ${
                  activeWeek === week.weekNumber
                    ? 'bg-gradient-to-r from-brand-purple/20 to-brand-blue/20 border-purple-500/50 text-white shadow-lg shadow-purple-500/10'
                    : 'bg-dark-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-brand-purple">
                  Week {week.weekNumber}
                </div>
                <div className="text-xs font-semibold truncate text-slate-200 mt-0.5">
                  {week.focusArea || week.title}
                </div>
              </button>
            ))}
          </div>

          {/* Active Week Details Card */}
          {(() => {
            const currentWeekPlan = roadmap.weeks?.find(
              (w) => w.weekNumber === activeWeek
            ) || roadmap.weeks?.[0];

            if (!currentWeekPlan) return null;

            return (
              <Card className="border-slate-800 space-y-6 p-6 md:p-8 animate-fadeIn">
                {/* Week Header */}
                <div className="pb-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-brand-purple">
                      Week {currentWeekPlan.weekNumber} Milestone
                    </span>
                    <h3 className="text-xl md:text-2xl font-bold text-white mt-1">
                      {currentWeekPlan.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Core Focus: <strong className="text-slate-200">{currentWeekPlan.focusArea}</strong>
                    </p>
                  </div>

                  <Badge variant="blue" icon={Target}>
                    Week {currentWeekPlan.weekNumber} of {roadmap.weeks?.length || 4}
                  </Badge>
                </div>

                {/* Grid of Learning Objectives & Skills to Master */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Learning Objectives */}
                  <div className="p-4 rounded-xl bg-dark-850/80 border border-slate-800 space-y-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-brand-blue" /> Key Learning Objectives
                    </h4>
                    <ul className="space-y-2 text-xs text-slate-300">
                      {currentWeekPlan.learningObjectives?.map((obj, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Skills to Master */}
                  <div className="p-4 rounded-xl bg-dark-850/80 border border-slate-800 space-y-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                      <Code2 className="w-4 h-4 text-brand-purple" /> Specific Competencies
                    </h4>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {currentWeekPlan.skillsToMaster?.map((skill, i) => (
                        <Badge key={i} variant="purple">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Practical Hands-On Activities */}
                <div className="p-4 rounded-xl bg-dark-850/80 border border-slate-800 space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" /> Recommended Practice Activities
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-300">
                    {currentWeekPlan.practiceActivities?.map((act, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Project Milestone Deliverable */}
                {currentWeekPlan.projectMilestone && (
                  <div className="p-5 rounded-xl bg-gradient-to-r from-blue-950/30 to-purple-950/30 border border-blue-500/30 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-blue">
                      <FolderGit2 className="w-4 h-4" /> Capstone Deliverable: {currentWeekPlan.projectMilestone.title}
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {currentWeekPlan.projectMilestone.description}
                    </p>
                    {currentWeekPlan.projectMilestone.deliverable && (
                      <div className="text-xs text-slate-400 pt-1">
                        <strong className="text-slate-200">Outcome: </strong>
                        {currentWeekPlan.projectMilestone.deliverable}
                      </div>
                    )}
                  </div>
                )}

                {/* Interview Prep Focus Callout */}
                {currentWeekPlan.interviewPrepFocus && (
                  <div className="p-4 rounded-xl bg-dark-900 border border-slate-800 text-xs text-slate-300 flex items-start gap-3">
                    <Briefcase className="w-4 h-4 text-brand-purple shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-slate-100">Interview Readiness Drill: </strong>
                      {currentWeekPlan.interviewPrepFocus}
                    </div>
                  </div>
                )}

                {/* Recommended Resources */}
                {currentWeekPlan.recommendedResources && currentWeekPlan.recommendedResources.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                      Curated Learning Resources
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {currentWeekPlan.recommendedResources.map((res, i) => (
                        <div
                          key={i}
                          className="p-3 rounded-lg bg-dark-900 border border-slate-800 text-xs flex items-center justify-between gap-2"
                        >
                          <span className="font-medium text-slate-200 truncate">
                            {res.name}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-dark-800 text-slate-400 shrink-0">
                            {res.type || 'Guide'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            );
          })()}
        </div>
      )}
    </div>
  );
};
