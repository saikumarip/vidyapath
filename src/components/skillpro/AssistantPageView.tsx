import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Loader2, Send, Volume2 } from 'lucide-react';
import { UI_COPY } from '../../data/skillproCatalog';
import { speakAloud } from '../../hooks/useVoiceInput';
import { sendAssistantMessageApi } from '../../lib/skillproApi';
import type { AssistantMessage, WorkerLanguage } from '../../types/rpl';
import { VoiceMicButton } from './VoiceMicButton';

interface AssistantPageViewProps {
  language: WorkerLanguage;
  workerOccupation?: string;
  onJumpToRegister: () => void;
}

export function AssistantPageView({
  language,
  workerOccupation,
  onJumpToRegister,
}: AssistantPageViewProps) {
  const copy = UI_COPY[language] || UI_COPY.en;
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: copy.assistantGreeting,
      timestamp: 'Now',
      suggestedQuickReplies:
        language === 'te'
          ? ['నేను టైలర్‌ను', 'నేను ఎలక్ట్రీషియన్‌ను', 'నేను రైతును']
          : language === 'hi'
            ? ['मैं दर्जी हूँ', 'मैं इलेक्ट्रिशियन हूँ', 'मैं किसान हूँ']
            : ['I am a tailor', 'I am an electrician', 'I am a farmer'],
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || sending) return;

    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const res = await sendAssistantMessageApi({
        messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
        language,
        workerOccupation,
      });

      const botMsg: AssistantMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: res.reply,
        mode: res.mode,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedQuickReplies: res.quickReplies,
      };
      setMessages((prev) => [...prev, botMsg]);
      speakAloud(res.reply, language);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: 'Sorry, I could not reply just now. Please tap again or continue to registration.',
          timestamp: 'Now',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-5 py-8 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0B1F3A]">SkillPro Assistant</h1>
          <p className="text-slate-600 text-sm mt-1">
            Your friendly step-by-step guide in English, Telugu, or Hindi.
          </p>
        </div>
        <button
          type="button"
          onClick={onJumpToRegister}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-xl cursor-pointer"
        >
          <span>Go to Registration</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl flex flex-col h-[540px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'} space-y-2`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-base leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-blue-800 text-white'
                    : 'bg-slate-100 text-[#0B1F3A]'
                }`}
              >
                <p>{m.text}</p>
                {m.role === 'assistant' && (
                  <button
                    type="button"
                    onClick={() => speakAloud(m.text, language)}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-blue-800 hover:underline cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Listen</span>
                  </button>
                )}
              </div>
              {m.suggestedQuickReplies && m.suggestedQuickReplies.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {m.suggestedQuickReplies.map((qr) => (
                    <button
                      key={qr}
                      type="button"
                      onClick={() => sendMessage(qr)}
                      className="px-3.5 py-2 text-sm font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-xl cursor-pointer"
                    >
                      {qr}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {sending && (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>SkillPro Assistant is thinking…</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-3.5 border-t border-slate-200 bg-slate-50 flex items-center gap-2"
        >
          <VoiceMicButton
            language={language}
            size="icon"
            onTranscript={(text) => sendMessage(text)}
          />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={copy.assistantPlaceholder}
            className="flex-1 min-h-[44px] px-4 rounded-xl bg-white border border-slate-300 text-base focus:border-blue-700 outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-blue-800 hover:bg-blue-900 disabled:bg-slate-300 text-white cursor-pointer shrink-0"
            aria-label={copy.send}
          >
            <Send className="w-5 h-5" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
