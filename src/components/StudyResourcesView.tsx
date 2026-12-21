import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Search,
  X,
} from 'lucide-react';
import { CURATED_STUDY_RESOURCES } from '../data/catalog';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { PageKey, StudyResourceItem } from '../types/portal';

interface StudyResourcesViewProps {
  initialQuery?: string;
  onNavigate: (page: PageKey) => void;
}

export const StudyResourcesView: React.FC<StudyResourcesViewProps> = ({
  initialQuery = '',
  onNavigate,
}) => {
  const { firebaseUser, isBookmarked, toggleBookmark } = useAuth();
  const { showToast } = useToast();

  const [uploadedResources, setUploadedResources] = useState<StudyResourceItem[]>([]);
  const [boardFilter, setBoardFilter] = useState<string>('ALL');
  const [classFilter, setClassFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [search, setSearch] = useState(initialQuery);
  const [activeNote, setActiveNote] = useState<StudyResourceItem | null>(null);
  const [activePdf, setActivePdf] = useState<{ title: string; pdfUrl: string; subtitle: string } | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/resources')
      .then((res) => (res.ok ? res.json() : { resources: [] }))
      .then((data) => {
        if (!active || !Array.isArray(data.resources)) return;
        const mapped: StudyResourceItem[] = data.resources.map((r: any) => ({
          id: `uploaded-res-${r.id}`,
          title: r.title,
          boardCode: r.boardCode || 'ALL',
          category: r.category || 'Notes',
          classLevel: r.classLevel || '12th',
          streamName: r.streamName || 'General',
          subject: r.subject || 'General',
          language: r.language || 'English',
          academicSession: r.academicSession || '2025-26',
          description: r.description || '',
          externalUrl: r.externalUrl || undefined,
          pdfUrl: r.hasPdf ? `/api/resources/${r.id}/pdf` : undefined,
          fileSize: r.fileSize || undefined,
          sourceType: 'Admin Uploaded',
          isUploaded: true,
          uploadedId: r.id,
        }));
        setUploadedResources(mapped);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const allResources = useMemo(
    () => [...uploadedResources, ...CURATED_STUDY_RESOURCES],
    [uploadedResources]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allResources.filter((r) => {
      const matchBoard =
        boardFilter === 'ALL' || !r.boardCode || r.boardCode === 'ALL' || r.boardCode === boardFilter;
      const matchClass = classFilter === 'All' || r.classLevel === classFilter;
      const matchCat = categoryFilter === 'All' || r.category === categoryFilter;
      const matchQuery =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.subject.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.classLevel.toLowerCase().includes(q) ||
        (r.boardCode || '').toLowerCase().includes(q);
      return matchBoard && matchClass && matchCat && matchQuery;
    });
  }, [allResources, boardFilter, classFilter, categoryFilter, search]);

  const handleSaveResource = async (res: StudyResourceItem) => {
    if (!firebaseUser) {
      showToast('Sign in with your student account to save study resources to your dashboard.', {
        variant: 'info',
        actionLabel: 'Go to Student Login',
        onAction: () => onNavigate('auth'),
      });
      return;
    }
    try {
      const saved = await toggleBookmark({
        itemType: 'resource',
        itemId: res.id,
        title: res.title,
        subtitle: `${res.category} · Class ${res.classLevel} · ${res.subject}`,
      });
      showToast(
        saved
          ? `Saved "${res.title}" to your Student Dashboard.`
          : `Removed "${res.title}" from saved resources.`,
        { variant: 'success' }
      );
    } catch (err: any) {
      showToast(err.message || 'Unable to save study resource.', { variant: 'error' });
    }
  };

  const handleDownloadNotesText = (res: StudyResourceItem) => {
    const lines = [
      `VIDYAPATH — STUDY RESOURCE & REVISION NOTES`,
      `====================================================`,
      `Title: ${res.title}`,
      `Category: ${res.category} | Level: ${res.classLevel} | Subject: ${res.subject}`,
      ``,
      `Overview:`,
      res.description,
      ``,
      ...(res.highlights && res.highlights.length > 0
        ? ['Key Formulas & Study Points:', ...res.highlights.map((h, i) => `${i + 1}. ${h}`)]
        : []),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${res.id}-notes.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Downloaded study notes for "${res.title}".`, { variant: 'success' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-emerald-700">Learning Materials Hub</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Study Resources: Notes, PDFs &amp; Formula Sheets
          </h1>
          <p className="mt-3 text-slate-600 text-base">
            Access Class 10, Class 11, Class 12, and Entrance revision notes, formula compendiums,
            official syllabi PDFs, and faculty-uploaded study materials.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Physics, Calculus, NEET, 11th..."
            aria-label="Search study resources"
            className="w-full h-11 pl-10 pr-4 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-sky-600"
          />
        </div>
      </header>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter resources by education board"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
          >
            {[
              { id: 'ALL', label: 'All Boards' },
              { id: 'CBSE', label: 'CBSE' },
              { id: 'ICSE', label: 'ICSE' },
              { id: 'ISC', label: 'ISC' },
              { id: 'AP_BOARD', label: 'AP State Board' },
            ].map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBoardFilter(b.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  boardFilter === b.id
                    ? 'bg-white text-sky-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          <p className="text-xs text-slate-500 tabular-nums">
            Showing {filtered.length} study resources
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Filter resources by class level"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
          >
            {['All', '10th', '11th', '12th', 'Entrance'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setClassFilter(lvl)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  classFilter === lvl
                    ? 'bg-white text-sky-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lvl === 'All' ? 'All Classes' : lvl}
              </button>
            ))}
          </div>

          <div
            role="tablist"
            aria-label="Filter resources by category"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
          >
            {['All', 'Textbooks', 'Study Materials', 'Notes', 'Formula Sheet', 'Syllabus', 'Learning Guide'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-white text-emerald-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900">
            No study resources match your filters
          </p>
          <p className="text-sm text-slate-600">
            Reset your filters to browse all notes, formula sheets, textbooks, and downloadable PDFs.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setBoardFilter('ALL');
              setClassFilter('All');
              setCategoryFilter('All');
            }}
            className="px-4 py-2 rounded-lg bg-sky-700 text-white text-sm font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => {
            const saved = isBookmarked('resource', item.id);
            return (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <p className="text-xs font-medium text-emerald-700">
                    {item.category} · {item.classLevel} · {item.subject}
                  </p>
                  <h2 className="font-display text-lg font-bold text-slate-900">{item.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                  {item.fileSize && (
                    <p className="text-xs font-mono text-sky-800">{item.fileSize}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.pdfUrl ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setActivePdf({
                              title: item.title,
                              subtitle: `${item.category} · ${item.classLevel} · ${item.subject}`,
                              pdfUrl: item.pdfUrl!,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5 text-sky-700" />
                          <span>Open PDF</span>
                        </button>
                        <a
                          href={item.pdfUrl}
                          download={`${item.id}.pdf`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>PDF</span>
                        </a>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveNote(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-sky-700" />
                        <span>Read Notes</span>
                      </button>
                    )}

                    {item.externalUrl && (
                      <a
                        href={item.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-sky-200 text-xs font-semibold text-sky-800 hover:bg-sky-50"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Link</span>
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSaveResource(item)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      saved
                        ? 'bg-emerald-700 text-white'
                        : 'bg-sky-700 text-white hover:bg-sky-800'
                    }`}
                  >
                    {saved ? (
                      <>
                        <BookmarkCheck className="w-3.5 h-3.5" />
                        <span>Saved</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>Save</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Notes Modal */}
      {activeNote && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full p-6 sm:p-8 space-y-5 max-h-[88vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-emerald-700">
                  {activeNote.category} · {activeNote.classLevel} · {activeNote.subject}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-slate-900">
                  {activeNote.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveNote(null)}
                aria-label="Close resource reader"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">{activeNote.description}</p>

            {activeNote.highlights && activeNote.highlights.length > 0 && (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2.5">
                <p className="text-xs font-semibold text-sky-900 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Key Formulas &amp; Revision Points</span>
                </p>
                <ul className="space-y-2 text-sm text-slate-800">
                  {activeNote.highlights.map((h, i) => (
                    <li key={i} className="leading-relaxed">
                      {i + 1}. {h}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => handleDownloadNotesText(activeNote)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Notes (.txt)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveNote(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PDF Reader Modal */}
      {activePdf && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-5xl w-full flex flex-col max-h-[92vh] shadow-xl">
            <div className="p-4 sm:p-5 border-b border-slate-200 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-medium text-emerald-700">{activePdf.subtitle}</p>
                <h2 className="mt-1 font-display text-lg sm:text-xl font-bold text-slate-900 truncate">
                  {activePdf.title}
                </h2>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={activePdf.pdfUrl}
                  download={`${activePdf.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </a>
                <button
                  type="button"
                  onClick={() => setActivePdf(null)}
                  aria-label="Close PDF modal"
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-slate-100 min-h-[68vh]">
              <object
                data={`${activePdf.pdfUrl}#view=FitH`}
                type="application/pdf"
                className="w-full h-[72vh]"
              >
                <iframe
                  src={`${activePdf.pdfUrl}#view=FitH`}
                  title={activePdf.title}
                  className="w-full h-[72vh] border-0"
                />
              </object>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
