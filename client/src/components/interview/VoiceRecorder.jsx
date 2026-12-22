import React, { useState, useEffect } from 'react';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import {
  Mic,
  Square,
  RotateCcw,
  Check,
  AlertCircle,
  Sparkles,
  Volume2,
  Radio,
  FileText,
} from 'lucide-react';
import { Button } from '../common/Button';

export const VoiceRecorder = ({ onTranscriptApply, isSubmitted = false }) => {
  const [liveTranscript, setLiveTranscript] = useState('');
  const [hasApplied, setHasApplied] = useState(false);

  // Audio Recorder (MediaRecorder API)
  const {
    isSupported: isAudioSupported,
    isRecording,
    recordingTime,
    audioUrl,
    error: audioError,
    startRecording: startAudioRecord,
    stopRecording: stopAudioRecord,
    resetRecording: resetAudioRecord,
  } = useAudioRecorder();

  // Speech Recognition (Web Speech API)
  const {
    hasSupport: isSpeechSupported,
    transcript,
    error: speechError,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition({
    onTranscriptUpdate: (text) => setLiveTranscript(text),
  });

  // When parent indicates answer is submitted, reset recorder
  useEffect(() => {
    if (isSubmitted) {
      resetAudioRecord();
      resetTranscript();
      setLiveTranscript('');
      setHasApplied(false);
    }
  }, [isSubmitted, resetAudioRecord, resetTranscript]);

  // Format seconds into mm:ss
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Start combined recording
  const handleStartRecording = async () => {
    setHasApplied(false);
    setLiveTranscript('');
    resetTranscript();

    // Start audio recording
    await startAudioRecord();

    // If Speech Recognition is supported, start listening concurrently
    if (isSpeechSupported) {
      startListening();
    }
  };

  // Stop combined recording
  const handleStopRecording = () => {
    stopAudioRecord();
    if (isSpeechSupported) {
      stopListening();
    }
  };

  // Re-record: discard audio and previous transcript, then start fresh recording
  const handleReRecord = async () => {
    resetAudioRecord();
    resetTranscript();
    setLiveTranscript('');
    setHasApplied(false);
    await handleStartRecording();
  };

  // Use This Answer: insert speech-to-text transcript into textarea
  const handleUseThisAnswer = () => {
    const textToApply = transcript || liveTranscript;
    if (onTranscriptApply) {
      onTranscriptApply(textToApply);
      setHasApplied(true);
    }
  };

  // Browser support warning
  if (!isAudioSupported) {
    return (
      <div className="p-4 rounded-xl bg-dark-850 border border-slate-800 text-xs text-slate-400 flex items-center gap-3">
        <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
        <div>
          <span className="font-semibold text-slate-300">Audio recording is not supported in this browser.</span>
          <p className="mt-0.5 text-slate-400">
            You can type your answer directly into the response text area below.
          </p>
        </div>
      </div>
    );
  }

  const activeError = audioError || speechError;

  return (
    <div className="glass-panel rounded-2xl p-5 border border-slate-800/90 shadow-xl space-y-4 transition-all">
      {/* Top Header */}
      <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-blue/30 to-brand-purple/30 border border-blue-500/30 flex items-center justify-center text-brand-blue">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              Voice Answer Recorder
              <span className="text-[10px] px-2 py-0.2 rounded-full bg-brand-purple/20 text-brand-purple border border-purple-500/30">
                MediaRecorder
              </span>
            </h4>
            <p className="text-[11px] text-slate-400">
              Record your spoken response, preview the audio, and insert the transcript
            </p>
          </div>
        </div>

        {/* State Indicator Badge */}
        <div>
          {isRecording ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-950/80 text-rose-400 border border-rose-800/60 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              Recording In Progress
            </span>
          ) : audioUrl ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-950/80 text-emerald-400 border border-emerald-800/60">
              <Check className="w-3.5 h-3.5" />
              Recording Ready
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-dark-800 text-slate-400 border border-slate-700/60">
              <Radio className="w-3.5 h-3.5 text-slate-500" />
              Ready to record
            </span>
          )}
        </div>
      </div>

      {/* STATE 1: READY TO RECORD (Not recording and no audio recorded yet) */}
      {!isRecording && !audioUrl && (
        <div className="py-6 px-4 text-center flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-dark-900 border border-slate-700/80 flex items-center justify-center text-slate-400 shadow-inner group hover:border-brand-blue/60 transition-colors">
            <Mic className="w-7 h-7 text-slate-300" />
          </div>

          <div className="space-y-1 max-w-sm">
            <h5 className="text-sm font-semibold text-slate-200">
              Speak your answer naturally
            </h5>
            <p className="text-xs text-slate-400">
              Click Start Recording to begin. You can review and re-record your answer before submitting.
            </p>
          </div>

          <Button
            type="button"
            variant="purple"
            size="lg"
            icon={Mic}
            onClick={handleStartRecording}
            className="shadow-lg shadow-purple-500/20"
          >
            Start Recording
          </Button>

          {!isSpeechSupported && (
            <p className="text-[11px] text-slate-500 italic">
              Note: Live speech-to-text is not supported in this browser, but audio recording & playback work fully.
            </p>
          )}
        </div>
      )}

      {/* STATE 2: RECORDING IN PROGRESS */}
      {isRecording && (
        <div className="py-6 px-4 text-center flex flex-col items-center justify-center space-y-4 bg-dark-950/40 rounded-xl border border-rose-900/30">
          {/* Animated Pulsing Mic */}
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-rose-950/50 border-2 border-rose-500 flex items-center justify-center text-rose-400 animate-pulse shadow-lg shadow-rose-500/20">
              <Mic className="w-9 h-9 text-rose-400 animate-bounce" />
            </div>
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 animate-ping" />
          </div>

          {/* Recording Timer */}
          <div className="space-y-1">
            <div className="text-3xl font-black font-mono tracking-wider text-rose-400">
              {formatTime(recordingTime)}
            </div>
            <p className="text-xs text-slate-300 flex items-center justify-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
              Recording your answer... Speak clearly into your microphone
            </p>
          </div>

          {/* Live Transcript Stream */}
          {liveTranscript && (
            <div className="w-full max-w-xl p-3.5 rounded-xl bg-dark-900/90 border border-purple-900/40 text-left text-xs text-slate-200 leading-relaxed shadow-inner">
              <div className="text-[10px] uppercase font-bold text-brand-purple tracking-wider mb-1 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Live Transcription:
              </div>
              <p className="italic text-slate-300">"{liveTranscript}"</p>
            </div>
          )}

          {/* Stop Button */}
          <div className="pt-2">
            <Button
              type="button"
              variant="danger"
              size="lg"
              icon={Square}
              onClick={handleStopRecording}
              className="shadow-xl shadow-rose-600/30"
            >
              Stop Recording
            </Button>
          </div>
        </div>
      )}

      {/* STATE 3: RECORDING STOPPED / READY FOR PREVIEW */}
      {!isRecording && audioUrl && (
        <div className="space-y-4 py-2">
          {/* HTML5 Audio Player Card */}
          <div className="p-4 rounded-xl bg-dark-900/90 border border-slate-700/80 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-emerald-400" />
                Listen to Your Recorded Answer
              </span>
              <span className="font-mono text-slate-400 text-xs">
                Duration: {formatTime(recordingTime)}
              </span>
            </div>

            {/* Standard HTML5 Audio Controls */}
            <div className="w-full bg-dark-950 p-2.5 rounded-xl border border-slate-800">
              <audio
                controls
                src={audioUrl}
                className="w-full h-10 accent-brand-blue"
              >
                Your browser does not support the audio element.
              </audio>
            </div>
          </div>

          {/* Transcript Preview Card */}
          {(transcript || liveTranscript) && (
            <div className="p-4 rounded-xl bg-dark-850/90 border border-slate-800 space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-brand-purple flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" /> Recognized Speech Transcript
              </div>
              <p className="text-xs text-slate-200 leading-relaxed italic bg-dark-900/60 p-3 rounded-lg border border-slate-800/60">
                "{transcript || liveTranscript}"
              </p>
            </div>
          )}

          {/* User Feedback when answer has been applied */}
          {hasApplied && (
            <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 text-xs flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Transcript inserted into <strong>Your Answer</strong> below! You can review or edit the text before submitting.
              </span>
            </div>
          )}

          {/* Action Buttons: [↻ Re-record] and [✓ Use This Answer] */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              size="md"
              icon={RotateCcw}
              onClick={handleReRecord}
              className="hover:border-slate-600 text-slate-300"
            >
              Re-record
            </Button>

            <Button
              type="button"
              variant="emerald"
              size="md"
              icon={Check}
              onClick={handleUseThisAnswer}
              disabled={hasApplied && !(transcript || liveTranscript)}
              className="shadow-lg shadow-emerald-600/20"
            >
              {hasApplied ? 'Re-insert Answer' : '✓ Use This Answer'}
            </Button>
          </div>
        </div>
      )}

      {/* Error Banner */}
      {activeError && (
        <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{activeError}</span>
        </div>
      )}
    </div>
  );
};
