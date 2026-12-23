import { useNavigate } from 'react-router-dom';
import { OccupationsPageView } from '../../components/skillpro/OccupationsPageView';
import { useSkillPro } from '../../context/SkillProContext';
import { createChecklistForStandard, findStandardForOccupation } from '../../data/skillproCatalog';

export function ProfessionsPage() {
  const navigate = useNavigate();
  const {
    language,
    activeWorker,
    occupationFilter,
    standards,
    persistWorker,
    loginAsRole,
    session,
  } = useSkillPro();

  return (
    <div className="py-4">
      <OccupationsPageView
        language={language}
        selectedOccupation={activeWorker.occupation}
        initialFilter={occupationFilter}
        onSelectOccupation={(occ, cat) => {
          const std = findStandardForOccupation(occ, standards);
          persistWorker(
            {
              ...activeWorker,
              occupation: occ,
              category: cat,
              checklist: createChecklistForStandard(std),
            },
            true
          );
        }}
        onContinue={() => {
          if (!session) loginAsRole('worker');
          navigate('/worker/assessment');
        }}
      />
    </div>
  );
}
