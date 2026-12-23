import { useNavigate } from 'react-router-dom';
import { AssessPageView } from '../../components/skillpro/AssessPageView';
import { useSkillPro } from '../../context/SkillProContext';

export function WorkerAssessmentPage() {
  const navigate = useNavigate();
  const { language, activeWorker, standards, persistWorker } = useSkillPro();

  return (
    <AssessPageView
      language={language}
      worker={activeWorker}
      standards={standards}
      onSaveDraft={(u) => persistWorker(u, false)}
      onContinueToEvidence={async (u) => {
        await persistWorker(u, true);
        navigate('/worker/evidence');
      }}
    />
  );
}
