import { Mic, Square } from 'lucide-react';
import { UI_COPY } from '../../data/skillproCatalog';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import type { WorkerLanguage } from '../../types/rpl';

interface VoiceMicButtonProps {
  language: WorkerLanguage;
  onTranscript: (text: string) => void;
  size?: 'lg' | 'md' | 'icon';
  label?: string;
  className?: string;
}

export function VoiceMicButton({
  language,
  onTranscript,
  size = 'md',
  label,
  className = '',
}: VoiceMicButtonProps) {
  const copy = UI_COPY[language] || UI_COPY.en;
  const { isListening, interimText, voiceError, toggle } = useVoiceInput(language, onTranscript);

  if (size === 'icon') {
    return (
      <div className="relative inline-flex flex-col items-center">
        <button
          type="button"
          onClick={toggle}
          title={isListening ? copy.stopListening : copy.speakPrompt}
          aria-label={isListening ? copy.stopListening : copy.speakPrompt}
          className={`w-11 h-11 rounded-lg flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
            isListening
              ? 'bg-red-600 text-white hover:bg-red-700'
              : 'bg-emerald-600 text-white hover:bg-emerald-700'
          } ${className}`}
        >
          {isListening ? <Square className="w-4 h-4 fill-current" /> : <Mic className="w-5 h-5" />}
        </button>
        {voiceError && (
          <span className="sr-only" role="alert">
            {voiceError}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={toggle}
        className={`inline-flex items-center justify-center gap-2.5 font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
          size === 'lg' ? 'px-6 py-4 text-base min-h-[56px]' : 'px-4 py-2.5 text-sm min-h-[44px]'
        } ${
          isListening
            ? 'bg-red-600 text-white hover:bg-red-700'
            : 'bg-emerald-600 text-white hover:bg-emerald-700'
        } ${className}`}
      >
        {isListening ? (
          <>
            <Square className={size === 'lg' ? 'w-5 h-5 fill-current' : 'w-4 h-4 fill-current'} aria-hidden="true" />
            <span>{copy.stopListening}</span>
          </>
        ) : (
          <>
            <Mic className={size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'} aria-hidden="true" />
            <span>{label || copy.speakPrompt}</span>
          </>
        )}
      </button>
      {isListening && (
        <p className="text-sm text-emerald-700 font-medium">
          {interimText ? `“${interimText}”` : copy.listening}
        </p>
      )}
      {voiceError && (
        <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5" role="alert">
          {voiceError}
        </p>
      )}
    </div>
  );
}
