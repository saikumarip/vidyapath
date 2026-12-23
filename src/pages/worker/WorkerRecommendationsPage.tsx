import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, ArrowRight } from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';
import { AssistantPageView } from '../../components/skillpro/AssistantPageView';

export function WorkerRecommendationsPage() {
  const navigate = useNavigate();
  const { language, activeWorker } = useSkillPro();
  const training = activeWorker.aiAnalysis?.recommendedTraining || [];

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
          Training Recommendations & SkillPro Helper
        </h2>
        <p className="text-sm text-slate-600">
          Short practical learning suggestions based on your profile, plus a friendly multilingual assistant.
        </p>
      </div>

      {/* Training Suggestions */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="font-display text-lg font-bold text-[#0B1F3A] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-700" aria-hidden="true" />
            <span>Suggested Short Training</span>
          </h3>
          {training.length === 0 && (
            <Link to="/worker/analysis" className="text-xs font-semibold text-blue-700 hover:underline inline-flex items-center gap-1">
              Run AI Check first <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {training.length === 0 ? (
          <p className="text-sm text-slate-600">
            Complete the quick AI check to receive tailored short-duration bridge training suggestions for {activeWorker.occupation}.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {training.map((t, i) => (
              <div key={`${t.module}-${i}`} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-sm text-[#0B1F3A]">{t.module}</p>
                  <span className="text-xs font-medium text-blue-800 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100 shrink-0">
                    {t.duration}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{t.reason}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Friendly Assistant */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <AssistantPageView
          language={language}
          workerOccupation={activeWorker.occupation}
          onJumpToRegister={() => navigate('/worker/voice-input')}
        />
      </section>
    </div>
  );
}
