import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadResumeFile, fetchResumes, deleteResumeById } from '../services/resumeService';
import { Card, CardBody, CardHeader } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorAlert } from '../components/common/ErrorAlert';
import {
  UploadCloud,
  FileText,
  Trash2,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  File,
} from 'lucide-react';

export const ResumeUpload = () => {
  const [resumes, setResumes] = useState([]);
  const [activeResume, setActiveResume] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadResumes();
  }, []);

  const loadResumes = async () => {
    setIsLoading(true);
    try {
      const res = await fetchResumes();
      if (res.success && res.resumes) {
        setResumes(res.resumes);
        if (res.resumes.length > 0) {
          setActiveResume(res.resumes[0]);
        }
      }
    } catch (err) {
      setError('Failed to load existing resumes.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const files = e.target.files;
    if (files && files[0]) {
      handleUpload(files[0]);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUpload(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = async (file) => {
    const allowed = ['.pdf', '.docx', '.doc', '.txt'];
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    if (!allowed.includes(ext)) {
      setError('Invalid file format. Please upload a PDF, DOCX, or TXT file.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('File size exceeds the 10MB limit.');
      return;
    }

    setIsUploading(true);
    setError('');

    try {
      const res = await uploadResumeFile(file);
      if (res.success && res.resume) {
        setResumes([res.resume, ...resumes]);
        setActiveResume(res.resume);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to parse and upload resume. Please try again.'
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this resume?')) return;
    try {
      await deleteResumeById(id);
      const filtered = resumes.filter((r) => r._id !== id);
      setResumes(filtered);
      if (activeResume?._id === id) {
        setActiveResume(filtered.length > 0 ? filtered[0] : null);
      }
    } catch (err) {
      setError('Failed to delete resume.');
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1 text-xs text-brand-blue font-semibold uppercase tracking-wider">
          <FileText className="w-4 h-4" /> Step 1: Ingestion
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
          Resume Upload & AI Parsing
        </h1>
        <p className="text-sm text-slate-400 mt-1 max-w-2xl">
          Upload your resume in PDF, DOCX, or TXT format. Our Gemini-powered extractor will parse your technical background, competencies, and experience.
        </p>
      </div>

      {error && <ErrorAlert message={error} onDismiss={() => setError('')} />}

      {/* Upload Dropzone */}
      <Card
        className={`border-dashed border-2 transition-colors cursor-pointer ${
          dragActive
            ? 'border-brand-blue bg-blue-950/20'
            : 'border-slate-700/80 hover:border-slate-500 bg-dark-900/60'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <CardBody className="p-8 md:p-12 text-center flex flex-col items-center justify-center">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.doc,.txt"
            onChange={handleFileSelect}
            className="hidden"
          />

          <div className="w-16 h-16 rounded-2xl bg-dark-850 border border-slate-700/80 flex items-center justify-center text-brand-blue mb-4 shadow-lg">
            <UploadCloud className="w-8 h-8" />
          </div>

          <h3 className="text-base md:text-lg font-bold text-slate-100 mb-1">
            Drag and drop your resume here, or <span className="text-brand-blue">browse</span>
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Supports PDF, DOCX, DOC, and TXT files up to 10MB
          </p>

          <Button
            variant="primary"
            size="md"
            isLoading={isUploading}
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
          >
            {isUploading ? 'Extracting Resume Text with AI...' : 'Select Document'}
          </Button>
        </CardBody>
      </Card>

      {/* Active Resume & Skill Cloud */}
      {isLoading ? (
        <LoadingSpinner message="Loading your resume profiles..." />
      ) : activeResume ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Parsed Resume Card */}
          <Card className="lg:col-span-2 border-slate-800">
            <CardHeader
              title={activeResume.originalName || 'Active Resume Profile'}
              subtitle={`Extracted • ${((activeResume.fileSize || 0) / 1024).toFixed(1)} KB • ${new Date(activeResume.createdAt).toLocaleDateString()}`}
              action={
                <Button
                  variant="primary"
                  size="sm"
                  icon={ArrowRight}
                  onClick={() => navigate('/jobs')}
                >
                  Proceed to Job Description
                </Button>
              }
            />
            <CardBody className="space-y-6">
              {/* Executive Summary */}
              {activeResume.summary && (
                <div className="p-4 rounded-xl bg-dark-850 border border-slate-800 text-xs text-slate-300 space-y-1.5">
                  <div className="flex items-center gap-1.5 font-semibold text-brand-purple text-xs">
                    <Sparkles className="w-3.5 h-3.5" /> AI Profile Summary
                  </div>
                  <p className="leading-relaxed">{activeResume.summary}</p>
                </div>
              )}

              {/* Detected Skills Cloud */}
              <div>
                <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Detected Technical Skills ({activeResume.skillsDetected?.length || 0})
                </h4>
                {activeResume.skillsDetected && activeResume.skillsDetected.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {activeResume.skillsDetected.map((skill, idx) => (
                      <Badge key={idx} variant="emerald">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">
                    No discrete skills parsed yet.
                  </p>
                )}
              </div>

              {/* Extracted Text Snippet */}
              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Document Preview
                </h4>
                <div className="p-4 rounded-xl bg-dark-900 border border-slate-800 text-xs text-slate-400 max-h-52 overflow-y-auto whitespace-pre-wrap font-mono leading-relaxed">
                  {activeResume.extractedText || 'No text extracted.'}
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Previous Resumes List */}
          <Card className="lg:col-span-1">
            <CardHeader
              title="Saved Resumes"
              subtitle={`${resumes.length} profile(s) on record`}
            />
            <CardBody className="space-y-3">
              {resumes.map((item) => (
                <div
                  key={item._id}
                  onClick={() => setActiveResume(item)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    activeResume?._id === item._id
                      ? 'bg-blue-950/20 border-blue-500/40 text-white shadow-sm'
                      : 'bg-dark-850/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <File className="w-4 h-4 text-brand-blue shrink-0" />
                    <div className="truncate">
                      <p className="text-xs font-semibold truncate text-slate-200">
                        {item.originalName}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(item._id);
                    }}
                    className="text-slate-500 hover:text-rose-400 transition-colors p-1"
                    title="Delete resume"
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
