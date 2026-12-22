import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  createJobFromText,
  uploadJobFile,
  fetchJobs,
  deleteJobById,
} from '../services/jobService';
import { Card, CardBody, CardHeader } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorAlert } from '../components/common/ErrorAlert';
import {
  Briefcase,
  UploadCloud,
  FileText,
  Trash2,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Building,
} from 'lucide-react';

export const JobDescription = () => {
  const [jobs, setJobs] = useState([]);
  const [activeJob, setActiveJob] = useState(null);
  const [activeTab, setActiveTab] = useState('paste'); // 'paste' | 'upload'

  const [pasteForm, setPasteForm] = useState({
    title: '',
    company: '',
    rawText: '',
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    setIsLoading(true);
    try {
      const res = await fetchJobs();
      if (res.success && res.jobs) {
        setJobs(res.jobs);
        if (res.jobs.length > 0) {
          setActiveJob(res.jobs[0]);
        }
      }
    } catch (err) {
      setError('Failed to load existing job descriptions.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasteSubmit = async (e) => {
    e.preventDefault();
    if (!pasteForm.title || !pasteForm.rawText) {
      setError('Please provide both a Job Title and Description text.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const res = await createJobFromText(pasteForm);
      if (res.success && res.job) {
        setJobs([res.job, ...jobs]);
        setActiveJob(res.job);
        setPasteForm({ title: '', company: '', rawText: '' });
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to save job description. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileUpload = async (file) => {
    const allowed = ['.pdf', '.docx', '.doc', '.txt'];
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    if (!allowed.includes(ext)) {
      setError('Invalid file type. Please upload a PDF, DOCX, or TXT file.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const res = await uploadJobFile(file);
      if (res.success && res.job) {
        setJobs([res.job, ...jobs]);
        setActiveJob(res.job);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to parse job file. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this job description?')) return;
    try {
      await deleteJobById(id);
      const filtered = jobs.filter((j) => j._id !== id);
      setJobs(filtered);
      if (activeJob?._id === id) {
        setActiveJob(filtered.length > 0 ? filtered[0] : null);
      }
    } catch (err) {
      setError('Failed to delete job description.');
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1 text-xs text-brand-blue font-semibold uppercase tracking-wider">
          <Briefcase className="w-4 h-4" /> Step 2: Target Requirements
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
          Job Description (JD) Input
        </h1>
        <p className="text-sm text-slate-400 mt-1 max-w-2xl">
          Provide the target Job Description by either pasting the text directly or uploading a document. Review the extracted requirements before running the skill gap analysis.
        </p>
      </div>

      {error && <ErrorAlert message={error} onDismiss={() => setError('')} />}

      {/* Input Mode Tabs */}
      <div className="flex border-b border-slate-800 gap-4">
        <button
          onClick={() => setActiveTab('paste')}
          className={`pb-3 text-sm font-semibold transition-colors relative ${
            activeTab === 'paste'
              ? 'text-brand-blue border-b-2 border-brand-blue'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Method 1: Paste / Type JD Text
        </button>
        <button
          onClick={() => setActiveTab('upload')}
          className={`pb-3 text-sm font-semibold transition-colors relative ${
            activeTab === 'upload'
              ? 'text-brand-blue border-b-2 border-brand-blue'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Method 2: Upload JD Document
        </button>
      </div>

      {/* Tab 1: Paste Form */}
      {activeTab === 'paste' ? (
        <Card className="border-slate-800">
          <CardBody className="p-6 md:p-8">
            <form onSubmit={handlePasteSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Target Role / Job Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Senior Full Stack Engineer, Cloud Architect"
                    value={pasteForm.title}
                    onChange={(e) => setPasteForm({ ...pasteForm, title: e.target.value })}
                    className="w-full px-4 py-2.5 bg-dark-900 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-blue"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Company Name (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Google, Stripe, Tech Startup"
                    value={pasteForm.company}
                    onChange={(e) => setPasteForm({ ...pasteForm, company: e.target.value })}
                    className="w-full px-4 py-2.5 bg-dark-900 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-blue"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Job Description Content *
                </label>
                <textarea
                  rows={8}
                  required
                  placeholder="Paste the full job posting requirements, responsibilities, and qualifications here..."
                  value={pasteForm.rawText}
                  onChange={(e) => setPasteForm({ ...pasteForm, rawText: e.target.value })}
                  className="w-full p-4 bg-dark-900 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-blue leading-relaxed"
                />
              </div>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={isSubmitting}
                  icon={Briefcase}
                >
                  Save Job Description
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      ) : (
        /* Tab 2: Upload Document */
        <Card
          className="border-dashed border-2 border-slate-700 hover:border-slate-500 bg-dark-900/60 cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <CardBody className="p-8 md:p-12 text-center flex flex-col items-center justify-center">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.doc,.txt"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileUpload(e.target.files[0]);
                }
              }}
              className="hidden"
            />
            <div className="w-16 h-16 rounded-2xl bg-dark-850 border border-slate-700/80 flex items-center justify-center text-brand-blue mb-4 shadow-lg">
              <UploadCloud className="w-8 h-8" />
            </div>
            <h3 className="text-base md:text-lg font-bold text-slate-100 mb-1">
              Upload Job Description File
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Upload PDF, DOCX, or TXT format job descriptions
            </p>
            <Button
              variant="primary"
              size="md"
              isLoading={isSubmitting}
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
            >
              {isSubmitting ? 'Parsing Document...' : 'Select File'}
            </Button>
          </CardBody>
        </Card>
      )}

      {/* Active Job Preview & Saved Jobs */}
      {isLoading ? (
        <LoadingSpinner message="Loading job descriptions..." />
      ) : activeJob ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Selected Job Review */}
          <Card className="lg:col-span-2 border-slate-800">
            <CardHeader
              title={activeJob.title}
              subtitle={`${activeJob.company ? `${activeJob.company} • ` : ''}Saved ${new Date(activeJob.createdAt).toLocaleDateString()}`}
              action={
                <Button
                  variant="emerald"
                  size="sm"
                  icon={ArrowRight}
                  onClick={() => navigate('/skill-gap')}
                >
                  Run Skill Gap Analysis
                </Button>
              }
            />
            <CardBody className="space-y-5">
              {/* Highlighted Key Requirements */}
              {activeJob.keyRequirements && activeJob.keyRequirements.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-brand-blue" /> Key Requirements Extracted
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {activeJob.keyRequirements.map((req, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-brand-blue font-bold">•</span>
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Full Text */}
              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Full Job Description Text
                </h4>
                <div className="p-4 rounded-xl bg-dark-900 border border-slate-800 text-xs text-slate-300 max-h-64 overflow-y-auto whitespace-pre-wrap font-sans leading-relaxed">
                  {activeJob.rawText}
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Saved JDs List */}
          <Card className="lg:col-span-1">
            <CardHeader
              title="Saved Job Descriptions"
              subtitle={`${jobs.length} role(s) configured`}
            />
            <CardBody className="space-y-3">
              {jobs.map((item) => (
                <div
                  key={item._id}
                  onClick={() => setActiveJob(item)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    activeJob?._id === item._id
                      ? 'bg-blue-950/20 border-blue-500/40 text-white shadow-sm'
                      : 'bg-dark-850/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                  }`}
                >
                  <div className="truncate">
                    <p className="text-xs font-semibold truncate text-slate-200">
                      {item.title}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">
                      {item.company || 'No company specified'}
                    </p>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(item._id);
                    }}
                    className="text-slate-500 hover:text-rose-400 transition-colors p-1"
                    title="Delete JD"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      ) : null}
    </div>
  );
};
