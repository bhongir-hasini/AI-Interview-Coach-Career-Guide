import React from 'react';
import { Badge } from '../common/Badge';
import { HelpCircle, Target, Sparkles, Layers } from 'lucide-react';

export const QuestionCard = ({
  question,
  currentIndex,
  totalQuestions,
}) => {
  if (!question) return null;

  return (
    <div className="glass-panel rounded-2xl p-6 md:p-8 border border-blue-500/20 shadow-xl shadow-blue-500/5 relative overflow-hidden">
      {/* Ambient gradient top edge */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-blue via-indigo-500 to-brand-purple" />

      {/* Header Meta */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-brand-blue/10 text-brand-blue border border-blue-500/30">
            Question {currentIndex + 1} of {totalQuestions}
          </span>
          {question.category && (
            <Badge variant="purple" icon={Layers}>
              {question.category}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          {question.targetSkill && (
            <Badge variant="blue" icon={Target}>
              Skill: {question.targetSkill}
            </Badge>
          )}
          {question.difficulty && (
            <span className="text-xs px-2.5 py-1 rounded-full bg-dark-800 text-slate-300 border border-slate-700 font-medium">
              {question.difficulty}
            </span>
          )}
        </div>
      </div>

      {/* Main Question Text */}
      <div className="mb-4">
        <h2 className="text-xl md:text-2xl font-bold text-slate-100 leading-snug tracking-tight">
          {question.questionText}
        </h2>
      </div>

      {/* Focus Reason / Why this question */}
      {question.focusReason && (
        <div className="p-3.5 rounded-xl bg-dark-850/90 border border-slate-800/80 text-xs text-slate-400 flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 text-brand-purple shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-slate-300">Why this was asked: </span>
            {question.focusReason}
          </div>
        </div>
      )}
    </div>
  );
};
