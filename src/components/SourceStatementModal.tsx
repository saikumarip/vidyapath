import { useEffect } from 'react';
import { X } from 'lucide-react';

interface SourceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SourceStatementModal({ isOpen, onClose }: SourceModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Official SIH 2026 Problem Statement ID 26242 Source"
    >
      <div
        className="w-full max-w-2xl bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200">
          <div>
            <p className="font-display font-bold text-base text-[#0B1F3A]">
              Problem Statement Reference
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              SIH 2026 · ID 26242 · Ministry of Skill Development and Entrepreneurship (MSDE)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close problem statement modal"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 bg-slate-50 max-h-[75vh] overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          <div className="md:col-span-5 rounded-lg overflow-hidden border border-slate-200 bg-slate-900">
            <img
              src="/assets/aistudio/problem_statement_ccb57bf0.jpeg"
              alt="Official Smart India Hackathon 2026 Problem Statement ID 26242"
              referrerPolicy="no-referrer"
              className="w-full h-auto object-contain"
            />
          </div>
          <div className="md:col-span-7 space-y-4">
            <div>
              <p className="text-xs font-mono text-blue-700">PS-EDU-01 · ID 26242</p>
              <h3 className="font-display text-lg font-bold text-[#0B1F3A] mt-1">
                AI-Assisted Skill Assessment Tool for Recognition of Prior Learning (RPL)
              </h3>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              Develop an AI-powered skill assessment platform that evaluates the practical
              competencies of individuals who have acquired skills through informal work
              experience, apprenticeships, or self-learning.
            </p>
            <ul className="space-y-2 text-sm text-slate-700 border-t border-slate-200 pt-3">
              <li>Map prior experience to recognised qualification standards (NSQF).</li>
              <li>Provide structured skill assessments with consistent scoring assistance.</li>
              <li>Generate competency profiles and certification recommendations.</li>
              <li>Support offline data collection and retain human assessor authority.</li>
            </ul>
            <p className="text-xs text-slate-500 border-t border-slate-200 pt-3">
              Organization: Ministry of Skill Development and Entrepreneurship (MSDE) · Software
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
