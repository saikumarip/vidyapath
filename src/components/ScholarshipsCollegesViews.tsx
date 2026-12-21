import React, { useEffect, useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, CheckCircle2, ExternalLink, Search } from 'lucide-react';
import { COLLEGES_DIRECTORY, SCHOLARSHIPS_CATALOG } from '../data/catalog';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { CollegeItem, PageKey, ScholarshipItem } from '../types/portal';

interface DirectoryViewProps {
  initialQuery?: string;
  onNavigate: (page: PageKey) => void;
}

export const ScholarshipsView: React.FC<DirectoryViewProps> = ({
  initialQuery = '',
  onNavigate,
}) => {
  const { firebaseUser, isBookmarked, toggleBookmark } = useAuth();
  const { showToast } = useToast();
  const [adminScholarships, setAdminScholarships] = useState<ScholarshipItem[]>([]);
  const [providerFilter, setProviderFilter] = useState<'All' | 'Government' | 'Private'>('All');
  const [levelFilter, setLevelFilter] = useState<string>('All');
  const [search, setSearch] = useState(initialQuery);

  useEffect(() => {
    let active = true;
    fetch('/api/platform-info?type=scholarship')
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((data) => {
        if (!active || !Array.isArray(data.items)) return;
        const mapped: ScholarshipItem[] = data.items.map((row: any) => ({
          id: `admin-sch-${row.id}`,
          title: row.title,
          providerType: row.category === 'Private' ? 'Private' : 'Government',
          provider: row.locationOrProvider || 'Portal Verified Award',
          level: 'Undergraduate',
          amount: row.highlightMetric || 'Merit Award',
          deadline: 'Active Portal Window',
          eligibility: row.eligibilityOrCourses || 'Verify details on official scholarship portal.',
          documentsRequired: ['Academic Marksheets', 'Income / Identity Proof'],
          applicationPortal: row.officialUrl ? row.officialUrl.replace(/^https?:\/\//, '') : 'Official Portal',
          officialUrl: row.officialUrl || 'https://scholarships.gov.in/',
          isCommunityAdded: true,
        }));
        setAdminScholarships(mapped);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const allScholarships = useMemo(
    () => [...adminScholarships, ...SCHOLARSHIPS_CATALOG],
    [adminScholarships]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allScholarships.filter((s) => {
      const matchProvider = providerFilter === 'All' || s.providerType === providerFilter;
      const matchLevel = levelFilter === 'All' || s.level === levelFilter;
      const matchQuery =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.provider.toLowerCase().includes(q) ||
        s.providerType.toLowerCase().includes(q) ||
        s.eligibility.toLowerCase().includes(q);
      return matchProvider && matchLevel && matchQuery;
    });
  }, [allScholarships, providerFilter, levelFilter, search]);

  const handleBookmark = async (item: ScholarshipItem) => {
    if (!firebaseUser) {
      showToast('Sign in to bookmark scholarships and track deadlines on your dashboard.', {
        variant: 'info',
        actionLabel: 'Go to Student Login',
        onAction: () => onNavigate('auth'),
      });
      return;
    }
    try {
      const saved = await toggleBookmark({
        itemType: 'scholarship',
        itemId: item.id,
        title: item.title,
        subtitle: `${item.providerType} · ${item.amount} · Deadline: ${item.deadline}`,
      });
      showToast(
        saved
          ? `Bookmarked "${item.title}" to your dashboard.`
          : `Removed "${item.title}" from your bookmarks.`,
        { variant: 'success' }
      );
    } catch (err: any) {
      showToast(err.message || 'Unable to save scholarship.', { variant: 'error' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-emerald-700">Financial Aid &amp; Grants</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Scholarship Finder &amp; Official Links
          </h1>
          <p className="mt-3 text-slate-600 text-base">
            Verified central, state, and corporate CSR scholarships for Class 10th, Intermediate,
            Diploma, and Undergraduate students with direct official application links.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search NSP, Pragati, Reliance..."
            aria-label="Search scholarships"
            className="w-full h-11 pl-10 pr-4 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-sky-600"
          />
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Filter by provider type"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
          >
            {(['All', 'Government', 'Private'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setProviderFilter(type)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  providerFilter === type
                    ? 'bg-white text-sky-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div
            role="tablist"
            aria-label="Filter by student level"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
          >
            {['All', 'After 10th', 'After Intermediate', 'Undergraduate'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  levelFilter === lvl
                    ? 'bg-white text-emerald-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-500 tabular-nums">
          {filtered.length} scholarships listed
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900">No scholarships match your filters</p>
          <p className="text-sm text-slate-600">
            Reset the provider or education level filters to browse all {allScholarships.length}{' '}
            scholarships.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setProviderFilter('All');
              setLevelFilter('All');
            }}
            className="px-4 py-2 rounded-lg bg-sky-700 text-white text-sm font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((item) => {
            const saved = isBookmarked('scholarship', item.id);
            return (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p
                        className={`text-xs font-medium ${
                          item.providerType === 'Government' ? 'text-sky-700' : 'text-emerald-700'
                        }`}
                      >
                        {item.providerType} · {item.level} · {item.provider}
                      </p>
                      <h2 className="mt-1 font-display text-lg font-bold text-slate-900">
                        {item.title}
                      </h2>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                    <div>
                      <p className="font-semibold text-slate-700">Award Benefit</p>
                      <p className="mt-0.5 font-medium text-emerald-800 tabular-nums">
                        {item.amount}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-700">Application Window</p>
                      <p className="mt-0.5 text-slate-700 tabular-nums">{item.deadline}</p>
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    <span className="font-semibold text-slate-800">Eligibility:</span>{' '}
                    {item.eligibility}
                  </p>

                  <div className="text-xs text-slate-600">
                    <p className="font-semibold text-slate-800 mb-1.5">Documents Checklist</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      {item.documentsRequired.map((doc) => (
                        <span key={doc} className="inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{doc}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                  <a
                    href={item.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900"
                  >
                    <span>Apply: {item.applicationPortal}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleBookmark(item)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      saved
                        ? 'bg-emerald-700 text-white'
                        : 'bg-sky-700 text-white hover:bg-sky-800'
                    }`}
                  >
                    {saved ? (
                      <>
                        <BookmarkCheck className="w-3.5 h-3.5" />
                        <span>Bookmarked</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>Bookmark</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const CollegesView: React.FC<DirectoryViewProps> = ({
  initialQuery = '',
  onNavigate,
}) => {
  const { firebaseUser, isBookmarked, toggleBookmark } = useAuth();
  const { showToast } = useToast();
  const [adminColleges, setAdminColleges] = useState<CollegeItem[]>([]);
  const [category, setCategory] = useState<string>('All');
  const [institutionType, setInstitutionType] = useState<string>('All');
  const [search, setSearch] = useState(initialQuery);

  useEffect(() => {
    let active = true;
    fetch('/api/platform-info?type=college')
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((data) => {
        if (!active || !Array.isArray(data.items)) return;
        const mapped: CollegeItem[] = data.items.map((row: any) => {
          const [city = 'India', state = ''] = (row.locationOrProvider || '').split(',').map((s: string) => s.trim());
          return {
            id: `admin-col-${row.id}`,
            name: row.title,
            city,
            state: state || 'India',
            institutionType: 'Government',
            category:
              row.category === 'Medical' || row.category === 'Degree' || row.category === 'Polytechnic'
                ? row.category
                : 'Engineering',
            nirfRank: 'Portal Verified Listing',
            acceptedExams: row.highlightMetric ? [row.highlightMetric] : ['National / State CET'],
            annualFees: 'See official admission page',
            flagshipCourses: row.eligibilityOrCourses
              ? row.eligibilityOrCourses.split(',').map((s: string) => s.trim())
              : ['Undergraduate & Professional Programs'],
            website: row.officialUrl ? row.officialUrl.replace(/^https?:\/\//, '') : 'Official Portal',
            admissionUrl: row.officialUrl || 'https://www.nirfindia.org/',
            isCommunityAdded: true,
          };
        });
        setAdminColleges(mapped);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const allColleges = useMemo(() => [...adminColleges, ...COLLEGES_DIRECTORY], [adminColleges]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allColleges.filter((col) => {
      const matchCat = category === 'All' || col.category === category;
      const matchType = institutionType === 'All' || col.institutionType === institutionType;
      const matchQuery =
        !q ||
        col.name.toLowerCase().includes(q) ||
        col.city.toLowerCase().includes(q) ||
        col.state.toLowerCase().includes(q) ||
        col.acceptedExams.some((e) => e.toLowerCase().includes(q)) ||
        col.flagshipCourses.some((c) => c.toLowerCase().includes(q));
      return matchCat && matchType && matchQuery;
    });
  }, [allColleges, category, institutionType, search]);

  const handleShortlist = async (col: CollegeItem) => {
    if (!firebaseUser) {
      showToast('Sign in with your student account to shortlist colleges on your dashboard.', {
        variant: 'info',
        actionLabel: 'Go to Student Login',
        onAction: () => onNavigate('auth'),
      });
      return;
    }
    try {
      const saved = await toggleBookmark({
        itemType: 'college',
        itemId: col.id,
        title: col.name,
        subtitle: `${col.city}, ${col.state} · ${col.nirfRank} · ${col.acceptedExams.join(', ')}`,
      });
      showToast(
        saved
          ? `Shortlisted "${col.name}" to your dashboard.`
          : `Removed "${col.name}" from your shortlist.`,
        { variant: 'success' }
      );
    } catch (err: any) {
      showToast(err.message || 'Unable to shortlist college.', { variant: 'error' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-sky-700">Institutions Directory</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            College Finder: Courses &amp; Admission Links
          </h1>
          <p className="mt-3 text-slate-600 text-base">
            Search leading government institutes, central universities, medical colleges, and
            polytechnics with accepted entrance exams, fee brackets, and direct admission links.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search IIT, AIIMS, city, or exam..."
            aria-label="Search colleges"
            className="w-full h-11 pl-10 pr-4 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-sky-600"
          />
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Filter colleges by discipline"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
          >
            {['All', 'Engineering', 'Medical', 'Degree', 'Polytechnic'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat
                    ? 'bg-white text-sky-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div
            role="tablist"
            aria-label="Filter colleges by institution type"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
          >
            {['All', 'Government', 'Central University', 'Private'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setInstitutionType(t)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  institutionType === t
                    ? 'bg-white text-emerald-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-500 tabular-nums">
          Showing {filtered.length} colleges
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900">No colleges match your filters</p>
          <p className="text-sm text-slate-600">
            Clear your search or filter selections to view the full college directory.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setInstitutionType('All');
            }}
            className="px-4 py-2 rounded-lg bg-sky-700 text-white text-sm font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((col) => {
            const saved = isBookmarked('college', col.id);
            return (
              <article
                key={col.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <p className="text-xs font-medium text-emerald-700 tabular-nums">
                    {col.institutionType} · {col.category} · {col.nirfRank}
                  </p>
                  <h2 className="font-display text-lg font-bold text-slate-900">{col.name}</h2>
                  <p className="text-xs text-slate-500">
                    Location: {col.city}, {col.state}
                  </p>

                  <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1.5">
                    <p>
                      <span className="font-semibold text-slate-800">Accepted Exams:</span>{' '}
                      {col.acceptedExams.join(' · ')}
                    </p>
                    <p className="tabular-nums">
                      <span className="font-semibold text-slate-800">Fee Structure:</span>{' '}
                      {col.annualFees}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800">Key Programs:</span>{' '}
                      {col.flagshipCourses.join(', ')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-4 border-t border-slate-100">
                  <a
                    href={col.admissionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-sky-700 hover:text-sky-900 truncate"
                  >
                    <span className="truncate">Admissions</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleShortlist(col)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                      saved
                        ? 'bg-emerald-700 text-white'
                        : 'bg-sky-700 text-white hover:bg-sky-800'
                    }`}
                  >
                    {saved ? (
                      <>
                        <BookmarkCheck className="w-3.5 h-3.5" />
                        <span>Shortlisted</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>Shortlist</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
