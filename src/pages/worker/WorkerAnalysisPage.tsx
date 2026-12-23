import { useNavigate } from 'react-router-dom';
import { AnalysisPageView } from '../../components/skillpro/AnalysisPageView';
import { useSkillPro } from '../../context/SkillProContext';

export function WorkerAnalysisPage() {
  const navigate = useNavigate();
  const { language, activeWorker, recordAnalysis } = useSkillPro();

  return (
    <AnalysisPageView
      language={language}
      worker={activeWorker}
      onAnalysisReady={recordAnalysis}
      onOpenResults={() => navigate('/worker/report')}
    />
  );
}
