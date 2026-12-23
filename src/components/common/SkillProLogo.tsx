interface SkillProLogoProps {
  size?: 'sm' | 'md' | 'lg';
  tone?: 'dark' | 'light';
  showSubtitle?: boolean;
  className?: string;
}

export function SkillProLogo({
  size = 'md',
  tone = 'dark',
  showSubtitle = false,
  className = '',
}: SkillProLogoProps) {
  const iconSize = size === 'lg' ? 'w-11 h-11' : size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textSize = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-lg';
  const textColor = tone === 'light' ? 'text-white' : 'text-[#0B1F3A]';
  const subColor = tone === 'light' ? 'text-blue-200' : 'text-slate-500';

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <img
        src="/icon.svg"
        alt="SkillPro AI logo"
        className={`${iconSize} rounded-xl shadow-xs shrink-0`}
      />
      <span className="leading-tight">
        <span className={`block font-display font-extrabold tracking-tight ${textSize} ${textColor}`}>
          SkillPro <span className={tone === 'light' ? 'text-sky-300' : 'text-blue-700'}>AI</span>
        </span>
        {showSubtitle && (
          <span className={`block text-[11px] font-medium ${subColor}`}>
            Skill Recognition Platform
          </span>
        )}
      </span>
    </span>
  );
}
