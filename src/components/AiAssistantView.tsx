import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Copy,
  RotateCcw,
  Send,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { PageKey } from '../types/portal';

interface AiAssistantViewProps {
  initialPrompt?: string;
  onNavigate: (page: PageKey, queryPreset?: string) => void;
}

interface ChatTurn {
  id: string;
  role: 'user' | 'model';
  text: string;
}

const STUDY_MODES = [
  'General & Career Guidance',
  'Explain Question Paper Problem',
  'Chapter Revision Notes',
  'AI Practice Questions',
  'Compare Board Syllabi',
  'Recommend Relevant PYQs',
];

const SUGGESTED_QUESTIONS = [
  'Compare AP EAPCET vs TG EAPCET Engineering syllabus weightage across Mathematics, Physics & Chemistry.',
  'Create chapter-wise high-yield revision strategy & PYQ practice tips for AP/TG EAPCET Agriculture & Pharmacy (Botany & Zoology).',
  'Compare CBSE Class 12 Physics vs AP Intermediate Physics & ICSE/ISC depth.',
  'Create chapter-wise revision notes for CBSE Class 10 Quadratic Equations & Trigonometry.',
  'Explain step-by-step how to solve ICSE Class 10 Calorimetry numericals using CISCE marking rules.',
  'Recommend which previous-year papers on StudentPath I should solve first for AP POLYCET & EAPCET.',
];

function renderFormattedReply(text: string) {
  const blocks = text.split(/\n{2,}/).filter((b) => b.trim().length > 0);
  return blocks.map((block, idx) => {
    const lines = block.split('\n').map((l) => l.trimEnd());
    const isBulletBlock = lines.every((l) => /^(\s*[-*•]\s+|\s*\d+\.\s+)/.test(l));

    if (isBulletBlock) {
      return (
        <ul key={idx} className="space-y-1.5 pl-4 list-disc text-sm text-slate-800 leading-relaxed">
          {lines.map((line, lineIdx) => (
            <li key={lineIdx}>{line.replace(/^(\s*[-*•]\s+|\s*\d+\.\s+)/, '').replace(/\*\*/g, '')}</li>
          ))}
        </ul>
      );
    }

    return (
      <div key={idx} className="space-y-1.5 text-sm text-slate-800 leading-relaxed">
        {lines.map((line, lineIdx) => {
          const clean = line.replace(/\*\*/g, '');
          if (clean.startsWith('### ') || clean.startsWith('## ')) {
            return (
              <p key={lineIdx} className="font-display font-bold text-sky-900 pt-1">
                {clean.replace(/^#{2,3}\s+/, '')}
              </p>
            );
          }
          return <p key={lineIdx}>{clean}</p>;
        })}
      </div>
    );
  });
}

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({
  initialPrompt = '',
  onNavigate,
}) => {
  const { dashboardData } = useAuth();
  const { showToast } = useToast();
  const [boardContext, setBoardContext] = useState<string>('ALL');
  const [classContext, setClassContext] = useState<string>('All');
  const [studyMode, setStudyMode] = useState<string>('General & Career Guidance');
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      id: 'welcome',
      role: 'model',
      text:
        'Hello! I am the VidyaPath Multi-Board AI Study & Career Assistant.\n\nI support AP State Board (SSC, Intermediate, POLYCET), CBSE (Classes 10–12), ICSE (Class 10), and ISC (Classes 11–12). Ask me to explain paper questions, create chapter revision notes, compare board syllabi, recommend relevant PYQs, or generate AI practice questions (clearly distinguished from official exam papers).',
    },
  ]);
  const [input, setInput] = useState(initialPrompt);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialPrompt) {
      setInput(initialPrompt);
    }
  }, [initialPrompt]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, loading]);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userTurn];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const apiMessages = nextHistory
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({ role: m.role, text: m.text }));

      const studentContext = {
        boardCode: boardContext !== 'ALL' ? boardContext : undefined,
        examName: boardContext === 'EAPCET' ? 'AP EAPCET & TG EAPCET' : undefined,
        classLevel: classContext !== 'All' ? classContext : undefined,
        studyMode,
        ...(dashboardData?.user
          ? {
              educationStage: dashboardData.user.educationStage,
              preferredStream: dashboardData.user.preferredStream,
              targetExam: dashboardData.user.targetExam,
              stateName: dashboardData.user.stateName,
            }
          : {}),
      };

      const response = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          studentContext,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Unable to reach the AI Education Assistant.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: data.reply,
        },
      ]);
    } catch (err: any) {
      setErrorMsg(err.message || 'Something went wrong while generating guidance.');
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Copied guidance to clipboard.', { variant: 'success' });
    } catch {
      showToast('Clipboard access is unavailable in this browser.', { variant: 'error' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-emerald-700">
            Multi-Board Study Tutor &amp; Career Counselor
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            AI Education &amp; Study Assistant
          </h1>
          <p className="mt-3 text-slate-600 text-base">
            Explain questions from AP, CBSE, ICSE &amp; ISC papers, generate chapter-wise revision
            notes, compare syllabi across boards, or practice AI-generated questions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setErrorMsg(null);
            setMessages((prev) => prev.slice(0, 1));
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 self-start lg:self-auto cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>New Conversation</span>
        </button>
      </header>

      {/* Active Study Mode & Board Context Bar */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-3">
        <select
          aria-label="Select Education Board context"
          value={boardContext}
          onChange={(e) => setBoardContext(e.target.value)}
          className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800"
        >
          <option value="ALL">All Boards (AP, CBSE, ICSE, ISC)</option>
          <option value="CBSE">CBSE Board</option>
          <option value="ICSE">ICSE Board (Class 10)</option>
          <option value="ISC">ISC Board (Class 11 &amp; 12)</option>
          <option value="AP_BOARD">AP State Board (SSC / Inter)</option>
          <option value="EAPCET">AP &amp; TG EAPCET (MPC &amp; BiPC)</option>
        </select>

        <select
          aria-label="Select Class context"
          value={classContext}
          onChange={(e) => setClassContext(e.target.value)}
          className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800"
        >
          <option value="All">All Classes</option>
          <option value="10th">Class 10</option>
          <option value="11th">Class 11</option>
          <option value="12th">Class 12</option>
          <option value="Entrance">Entrance (EAPCET / JEE / NEET)</option>
        </select>

        <select
          aria-label="Select Study Mode"
          value={studyMode}
          onChange={(e) => setStudyMode(e.target.value)}
          className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-sky-900"
        >
          {STUDY_MODES.map((m) => (
            <option key={m} value={m}>
              Mode: {m}
            </option>
          ))}
        </select>

        <span className="ml-auto text-[11px] text-slate-500">
          AI-generated practice questions are always labeled separately from official board papers.
        </span>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Chat Panel */}
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl flex flex-col min-h-[540px] max-h-[75vh]">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50 rounded-t-xl">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sky-700" />
              <span className="text-sm font-semibold text-slate-900">{studyMode}</span>
            </div>
            {dashboardData?.user && (
              <span className="text-xs text-emerald-700 font-medium">
                Personalized for {dashboardData.user.educationStage} ·{' '}
                {dashboardData.user.preferredStream}
              </span>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {messages.map((turn) => (
              <div
                key={turn.id}
                className={`flex ${turn.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-4 py-3.5 ${
                    turn.role === 'user'
                      ? 'bg-sky-700 text-white'
                      : 'bg-slate-50 border border-slate-200 text-slate-800'
                  }`}
                >
                  {turn.role === 'user' ? (
                    <p className="text-sm leading-relaxed">{turn.text}</p>
                  ) : (
                    <div className="space-y-2.5">
                      {renderFormattedReply(turn.text)}
                      {turn.id !== 'welcome' && (
                        <div className="pt-2 border-t border-slate-200/80 flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleCopy(turn.text)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-sky-800 cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                            <span>Copy Answer</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-xl px-4 py-3 bg-slate-50 border border-slate-200 text-xs font-medium text-slate-600">
                  Preparing your board-aligned explanation...
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex flex-wrap items-center justify-between gap-3">
                <span>{errorMsg}</span>
                {messages.some((m) => m.role === 'user') && (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      const lastUser = [...messages].reverse().find((m) => m.role === 'user');
                      if (lastUser) sendQuestion(lastUser.text);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-red-700 text-white font-semibold hover:bg-red-800 cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Retry Last Question</span>
                  </button>
                )}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleFormSubmit}
            className="p-4 border-t border-slate-200 bg-slate-50 rounded-b-xl flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste a board paper question, ask for revision notes, or compare CBSE vs ICSE..."
              aria-label="Ask the AI Education Assistant"
              className="flex-1 h-11 px-4 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-sky-600"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-50 transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Ask Assistant</span>
            </button>
          </form>
        </section>

        {/* Suggested Prompts & Quick Portal Links */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              Suggested Study Prompts
            </h2>
            <p className="text-xs text-slate-500">
              Click any prompt to test multi-board notes, comparisons, or paper help.
            </p>
            <div className="space-y-2 pt-1">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={loading}
                  onClick={() => sendQuestion(q)}
                  className="w-full text-left p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 text-xs font-medium text-slate-800 transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              Jump to Study Tools
            </h2>
            <div className="space-y-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => onNavigate('entrance-prep')}
                className="w-full flex items-center justify-between p-2.5 rounded-lg bg-sky-50 text-sky-900 hover:bg-sky-100 cursor-pointer"
              >
                <span>Entrance Prep: AP &amp; TG EAPCET</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('boards')}
                className="w-full flex items-center justify-between p-2.5 rounded-lg bg-slate-50 text-sky-800 hover:bg-sky-50 cursor-pointer"
              >
                <span>Education Boards Hub (AP, CBSE, ICSE, ISC)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('quizzes')}
                className="w-full flex items-center justify-between p-2.5 rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>Interactive Quizzes &amp; AI Quiz Builder</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('papers')}
                className="w-full flex items-center justify-between p-2.5 rounded-lg bg-slate-50 text-sky-800 hover:bg-sky-50 cursor-pointer"
              >
                <span>Previous Question Papers Archive</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('resources')}
                className="w-full flex items-center justify-between p-2.5 rounded-lg bg-slate-50 text-emerald-800 hover:bg-emerald-50 cursor-pointer"
              >
                <span>Textbooks, Notes &amp; Formula Sheets</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
