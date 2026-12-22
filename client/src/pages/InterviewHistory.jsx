import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchInterviewHistory } from '../services/interviewService';
import { Card, CardBody, CardHeader } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { EmptyState } from '../components/common/EmptyState';
import {
  History,
  Mic,
  ArrowRight,
  Award,
  Calendar,
  Layers,
  ChevronRight,
} from 'lucide-react';

export const InterviewHistory = () => {
  const [interviews, setInterviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setIsLoading(true);
    try {
      const res = await fetchInterviewHistory();
      if (res.success && res.interviews) {
        setInterviews(res.interviews);
      }
    } catch (err) {
      setError('Failed to load interview history.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Retrieving your interview history..." />;
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 text-xs text-brand-blue font-semibold uppercase tracking-wider">
            <History className="w-4 h-4" /> Performance Archive
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            Interview History
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Review past mock interview sessions, scores, and debrief evaluations.
          </p>
        </div>

        <Link to="/mock-interview">
          <Button variant="primary" icon={Mic}>
            Start New Interview
          </Button>
        </Link>
      </div>

      {error && <ErrorAlert message={error} onDismiss={() => setError('')} />}

      {/* History List or Empty State */}
      {interviews.length === 0 ? (
        <EmptyState
          icon={Mic}
          title="No Mock Interviews on Record"
          description="You haven't completed any mock interviews yet. Take your first adaptive interview session to practice answering technical and behavioral questions."
          actionLabel="Start Mock Interview"
          onAction={() => navigate('/mock-interview')}
          actionIcon={Mic}
        />
      ) : (
        <Card>
          <CardHeader
            title="Completed Sessions"
            subtitle={`${interviews.length} total mock interview(s) recorded for your account`}
          />
          <CardBody className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-dark-950/60 text-slate-400 uppercase tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-5">Target Role</th>
                    <th className="py-3.5 px-5">Date</th>
                    <th className="py-3.5 px-5">Questions</th>
                    <th className="py-3.5 px-5">Status</th>
                    <th className="py-3.5 px-5">Overall Score</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {interviews.map((item) => {
                    const score = item.overallScore || item.averageScore || 0;
                    return (
                      <tr
                        key={item._id}
                        className="hover:bg-dark-850/50 transition-colors"
                      >
                        <td className="py-4 px-5">
                          <div className="font-bold text-slate-100 text-sm">
                            {item.jobRole}
                          </div>
                          <span className="text-[11px] text-slate-500">
                            ID: {item._id.slice(-6)}
                          </span>
                        </td>
                        <td className="py-4 px-5 text-slate-300">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-slate-500" />
                            <span>
                              {new Date(item.createdAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-5 text-slate-300">
                          {item.targetQuestionsCount} questions
                        </td>
                        <td className="py-4 px-5">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              item.status === 'completed'
                                ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/40'
                                : 'bg-amber-950/60 text-amber-400 border border-amber-800/40'
                            }`}
                          >
                            {item.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-4 px-5">
                          <span
                            className={`px-2.5 py-1 rounded-lg font-bold text-sm ${
                              score >= 75
                                ? 'text-emerald-400 bg-emerald-950/40 border border-emerald-800/40'
                                : score >= 50
                                ? 'text-amber-400 bg-amber-950/40 border border-amber-800/40'
                                : 'text-rose-400 bg-rose-950/40 border border-rose-800/40'
                            }`}
                          >
                            {score}%
                          </span>
                        </td>
                        <td className="py-4 px-5 text-right">
                          <Link to={`/mock-interview/result/${item._id}`}>
                            <Button
                              variant="outline"
                              size="sm"
                              icon={ChevronRight}
                              className="text-xs"
                            >
                              View Report
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
};
