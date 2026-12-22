import React from 'react';
import { ProgressBar } from '../common/ProgressBar';
import { CheckCircle2, AlertTriangle, Lightbulb, Award, ArrowRight } from 'lucide-react';
import { Button } from '../common/Button';

export const FeedbackCard = ({ evaluation, isLastQuestion, onContinue }) => {
  if (!evaluation) return null;

  const score = evaluation.score ?? 50;

  const getScoreColor = () => {
    if (score >= 75) return 'text-emerald-400 border-emerald-500/30 bg-emerald-950/40';
    if (score >= 50) return 'text-amber-400 border-amber-500/30 bg-amber-950/40';
    return 'text-rose-400 border-rose-500/30 bg-rose-950/40';
  };

  return (
    <div className="glass-panel rounded-2xl p-6 md:p-8 border border-slate-700/60 shadow-2xl space-y-6 animate-fadeIn">
      {/* Header & Score */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-blue to-brand-purple flex items-center justify-center text-white shadow-lg">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-100">AI Answer Evaluation</h3>
            <p className="text-xs text-slate-400">Instant Gemini scoring & constructive critique</p>
          </div>
        </div>

        <div className={`px-4 py-2 rounded-2xl border flex items-center gap-2 ${getScoreColor()}`}>
          <span className="text-2xl font-black">{score}</span>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">/ 100</span>
        </div>
      </div>

      {/* Progress Bar */}
      <ProgressBar value={score} label="Answer Score" size="md" />

      {/* Feedback text */}
      {evaluation.feedback && (
        <div className="p-4 rounded-xl bg-dark-900 border border-slate-800 text-sm text-slate-300 leading-relaxed">
          {evaluation.feedback}
        </div>
      )}

      {/* Strengths and Weaknesses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Strengths */}
        <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-900/40 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
            <CheckCircle2 className="w-4 h-4" /> Key Strengths
          </div>
          {evaluation.strengths && evaluation.strengths.length > 0 ? (
            <ul className="space-y-1.5 text-xs text-slate-300">
              {evaluation.strengths.map((str, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-emerald-500 font-bold">•</span>
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500 italic">No specific strengths highlighted.</p>
          )}
        </div>

        {/* Weaknesses */}
        <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-900/40 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-400">
            <AlertTriangle className="w-4 h-4" /> Areas for Improvement
          </div>
          {evaluation.weaknesses && evaluation.weaknesses.length > 0 ? (
            <ul className="space-y-1.5 text-xs text-slate-300">
              {evaluation.weaknesses.map((wk, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-rose-500 font-bold">•</span>
                  <span>{wk}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500 italic">No critical weaknesses detected.</p>
          )}
        </div>
      </div>

      {/* Actionable Improvement Suggestion */}
      {evaluation.improvement && (
        <div className="p-4 rounded-xl bg-brand-purple/10 border border-purple-500/30 text-xs text-purple-200 flex items-start gap-3">
          <Lightbulb className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-slate-100">Pro-Tip for Interviews: </span>
            {evaluation.improvement}
          </div>
        </div>
      )}

      {/* Continue Button */}
      {onContinue && (
        <div className="pt-2 flex justify-end">
          <Button
            variant="primary"
            size="lg"
            onClick={onContinue}
            icon={ArrowRight}
            className="w-full sm:w-auto"
          >
            {isLastQuestion ? 'View Final Results & Report' : 'Proceed to Next Question'}
          </Button>
        </div>
      )}
    </div>
  );
};
