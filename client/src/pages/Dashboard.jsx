import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchDashboardData } from '../services/dashboardService';
import { Card, CardBody, CardHeader } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { ProgressBar } from '../components/common/ProgressBar';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { EmptyState } from '../components/common/EmptyState';
import { ScoreChart } from '../components/charts/ScoreChart';
import { SkillBarChart } from '../components/charts/SkillBarChart';
import {
  BrainCircuit,
  FileText,
  Briefcase,
  GitCompare,
  Mic,
  ArrowRight,
  TrendingUp,
  Award,
  AlertTriangle,
  Compass,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

export const Dashboard = () => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setIsLoading(true);
    try {
      const res = await fetchDashboardData();
      setData(res);
    } catch (err) {
      setError('Failed to load dashboard metrics. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Aggregating your career profile & metrics..." />;
  }

  if (error) {
    return <ErrorAlert message={error} onDismiss={() => setError('')} />;
  }

  const { stats, userName, hasData, scoreHistory, skillPerformance, recentInterviews, weakSkills, recommendations, latestGap, roadmapSummary } = data || {};

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Welcome Banner */}
      <div className="glass-panel rounded-2xl p-6 md:p-8 border border-blue-500/20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-blue/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-purple/20 text-brand-purple border border-purple-500/30">
                AI Career Coach
              </span>
              <span className="text-xs text-slate-400">Personalized Workspace</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Welcome back, {userName || 'Candidate'}!
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Analyze your resume, target skill gaps against real job descriptions, and master your technical interviews with adaptive Gemini coaching.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link to="/mock-interview">
              <Button variant="primary" icon={Mic}>
                Start Mock Interview
              </Button>
            </Link>
            <Link to="/skill-gap">
              <Button variant="outline" icon={GitCompare}>
                Skill Gap Analysis
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* NEW USER EMPTY STATE */}
      {!hasData ? (
        <EmptyState
          icon={BrainCircuit}
          title="Ready to Build Your Career Profile?"
          description="Complete your first skill-gap analysis or mock interview to start building your career profile. Upload your resume and target Job Description to get started."
          actionLabel="Upload Resume to Begin"
          onAction={() => navigate('/resume')}
          actionIcon={FileText}
        />
      ) : (
        <>
          {/* Key Metric Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {/* Total Interviews */}
            <Card className="p-4 border-slate-800">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>Interviews</span>
                <Mic className="w-4 h-4 text-brand-blue" />
              </div>
              <div className="text-2xl font-black text-slate-100">{stats?.totalInterviews || 0}</div>
              <span className="text-[10px] text-slate-400">Completed sessions</span>
            </Card>

            {/* Average Score */}
            <Card className="p-4 border-slate-800">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>Avg Score</span>
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-black text-slate-100">{stats?.averageScore || 0}%</div>
              <span className="text-[10px] text-slate-400">Overall interview average</span>
            </Card>

            {/* Highest Score */}
            <Card className="p-4 border-slate-800">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>Best Score</span>
                <Award className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-2xl font-black text-slate-100">{stats?.highestScore || 0}%</div>
              <span className="text-[10px] text-slate-400">Peak performance</span>
            </Card>

            {/* Latest Score */}
            <Card className="p-4 border-slate-800">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>Latest Score</span>
                <Award className="w-4 h-4 text-brand-purple" />
              </div>
              <div className="text-2xl font-black text-slate-100">{stats?.latestScore || 0}%</div>
              <span className="text-[10px] text-slate-400">Most recent interview</span>
            </Card>

            {/* Current Match */}
            <Card className="p-4 border-slate-800">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>JD Match</span>
                <GitCompare className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-black text-slate-100">{stats?.matchScore || 0}%</div>
              <span className="text-[10px] text-slate-400">Resume readiness</span>
            </Card>

            {/* Missing Skills */}
            <Card className="p-4 border-slate-800">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>Skill Gaps</span>
                <AlertTriangle className="w-4 h-4 text-rose-400" />
              </div>
              <div className="text-2xl font-black text-slate-100">{stats?.missingSkillsCount || 0}</div>
              <span className="text-[10px] text-slate-400">Skills to bridge</span>
            </Card>
          </div>

          {/* Visual Analytics Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Score Progression */}
            <Card>
              <CardHeader
                title="Interview Score Progression"
                subtitle="Historical trend across completed mock interview sessions"
                action={
                  <Link to="/history" className="text-xs text-brand-blue hover:underline">
                    View History
                  </Link>
                }
              />
              <CardBody>
                <ScoreChart data={scoreHistory} />
              </CardBody>
            </Card>

            {/* Chart 2: Skill Readiness / Performance */}
            <Card>
              <CardHeader
                title="Skill Readiness & Competencies"
                subtitle="Evaluated technical skills and match status"
                action={
                  <Link to="/skill-gap" className="text-xs text-brand-purple hover:underline">
                    Full Breakdown
                  </Link>
                }
              />
              <CardBody>
                <SkillBarChart data={skillPerformance} />
              </CardBody>
            </Card>
          </div>

          {/* Middle Row: Weak Skills + Recommended Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Current Weak Skills */}
            <Card>
              <CardHeader
                title="Identified Weak Areas & Skill Gaps"
                subtitle="High-priority topics where recent answers or resume scored low"
              />
              <CardBody className="space-y-3">
                {weakSkills && weakSkills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {weakSkills.map((skill, idx) => (
                      <Badge key={idx} variant="rose" icon={AlertTriangle}>
                        {skill}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">
                    No critical weak skills logged yet. Great job!
                  </p>
                )}
                <div className="pt-3 border-t border-slate-800 text-xs text-slate-400">
                  Adaptive mock interviews automatically target these areas in future questions.
                </div>
              </CardBody>
            </Card>

            {/* Strategic Recommendations */}
            <Card>
              <CardHeader
                title="AI Strategic Recommendations"
                subtitle="Personalized action steps generated from your profile"
              />
              <CardBody>
                {recommendations && recommendations.length > 0 ? (
                  <ul className="space-y-2.5 text-xs text-slate-300">
                    {recommendations.slice(0, 3).map((rec, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <Sparkles className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500 italic">
                    Complete more mock interviews to unlock targeted recommendations.
                  </p>
                )}
              </CardBody>
            </Card>
          </div>

          {/* Bottom Row: Career Roadmap Teaser & Recent Interviews */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Career Roadmap Preview */}
            <Card className="lg:col-span-1 border-purple-500/20">
              <CardHeader
                title="Career Roadmap"
                subtitle="Personalized milestone curriculum"
                action={
                  <Link to="/roadmap">
                    <Button variant="ghost" size="sm" icon={ArrowRight}>
                      View
                    </Button>
                  </Link>
                }
              />
              <CardBody className="space-y-4">
                {roadmapSummary ? (
                  <>
                    <div>
                      <span className="text-xs text-slate-400">Target Role:</span>
                      <h4 className="text-sm font-bold text-slate-100">{roadmapSummary.targetRole}</h4>
                    </div>
                    <ProgressBar
                      value={roadmapSummary.readinessScore}
                      label="Current Readiness"
                    />
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Your tailored {roadmapSummary.weeksCount}-week curriculum bridges your missing skills and interview weaknesses.
                    </p>
                    <Link to="/roadmap" className="block">
                      <Button variant="purple" size="sm" className="w-full" icon={Compass}>
                        Open Career Roadmap
                      </Button>
                    </Link>
                  </>
                ) : (
                  <div className="text-center py-4 space-y-3">
                    <Compass className="w-8 h-8 text-brand-purple mx-auto opacity-70" />
                    <p className="text-xs text-slate-400">
                      Generate your personalized week-by-week learning path based on your skill gaps.
                    </p>
                    <Link to="/roadmap">
                      <Button variant="outline" size="sm" icon={ArrowRight}>
                        Generate Roadmap
                      </Button>
                    </Link>
                  </div>
                )}
              </CardBody>
            </Card>

            {/* Recent Interviews Table */}
            <Card className="lg:col-span-2">
              <CardHeader
                title="Recent Mock Interviews"
                subtitle="Last 5 adaptive interview attempts"
                action={
                  <Link to="/history" className="text-xs text-brand-blue hover:underline">
                    View All
                  </Link>
                }
              />
              <CardBody className="p-0">
                {recentInterviews && recentInterviews.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-dark-950/60 text-slate-400 uppercase tracking-wider border-b border-slate-800">
                        <tr>
                          <th className="py-3 px-4">Role</th>
                          <th className="py-3 px-4">Date</th>
                          <th className="py-3 px-4">Questions</th>
                          <th className="py-3 px-4">Score</th>
                          <th className="py-3 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {recentInterviews.map((item) => (
                          <tr key={item._id} className="hover:bg-dark-850/50 transition-colors">
                            <td className="py-3.5 px-4 font-semibold text-slate-200">
                              {item.jobRole}
                            </td>
                            <td className="py-3.5 px-4 text-slate-400">
                              {new Date(item.createdAt).toLocaleDateString()}
                            </td>
                            <td className="py-3.5 px-4 text-slate-300">
                              {item.questions?.length || 0} / {item.targetQuestionsCount}
                            </td>
                            <td className="py-3.5 px-4">
                              <span className={`px-2 py-0.5 rounded font-bold ${
                                (item.overallScore || 0) >= 70
                                  ? 'text-emerald-400 bg-emerald-950/40 border border-emerald-800/40'
                                  : 'text-amber-400 bg-amber-950/40 border border-amber-800/40'
                              }`}>
                                {item.overallScore || 0}%
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <Link to={`/mock-interview/result/${item._id}`}>
                                <Button variant="ghost" size="sm" className="text-xs text-brand-blue">
                                  Report
                                </Button>
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-6 text-center text-xs text-slate-500 italic">
                    No mock interviews taken yet.
                  </div>
                )}
              </CardBody>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};
