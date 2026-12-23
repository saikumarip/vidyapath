import { useNavigate } from 'react-router-dom';
import { EvidencePageView } from '../../components/skillpro/EvidencePageView';
import { useSkillPro } from '../../context/SkillProContext';

export function WorkerEvidencePage() {
  const navigate = useNavigate();
  const { language, activeWorker, addEvidence, removeEvidence } = useSkillPro();

  return (
    <EvidencePageView
      language={language}
      worker={activeWorker}
      onAddEvidence={addEvidence}
      onRemoveEvidence={removeEvidence}
      onContinueToAnalysis={() => navigate('/worker/analysis')}
    />
  );
}
