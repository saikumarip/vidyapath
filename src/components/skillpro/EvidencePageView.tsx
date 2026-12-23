import { useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  Eye,
  FileText,
  ImageIcon,
  Loader2,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { UI_COPY } from '../../data/skillproCatalog';
import type { EvidenceItem, EvidenceType, WorkerLanguage, WorkerRecord } from '../../types/rpl';
import { VoiceMicButton } from './VoiceMicButton';

interface EvidencePageViewProps {
  language: WorkerLanguage;
  worker: WorkerRecord;
  onAddEvidence: (item: EvidenceItem) => Promise<void> | void;
  onRemoveEvidence: (item: EvidenceItem) => Promise<void> | void;
  onContinueToAnalysis: () => void;
}

const MAX_DATA_URL_BYTES = 1_500_000;
const MAX_UPLOAD_BYTES = 12 * 1024 * 1024; // 12 MB safety guard

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readFileAsPreview(file: File): Promise<string> {
  return new Promise((resolve) => {
    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      resolve('');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      resolve(result.length <= MAX_DATA_URL_BYTES ? result : '');
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

export function EvidencePageView({
  language,
  worker,
  onAddEvidence,
  onRemoveEvidence,
  onContinueToAnalysis,
}: EvidencePageViewProps) {
  const copy = UI_COPY[language] || UI_COPY.en;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const [label, setLabel] = useState('');
  const [note, setNote] = useState('');
  const [evType, setEvType] = useState<EvidenceType>('photo');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lightboxItem, setLightboxItem] = useState<EvidenceItem | null>(null);

  const handlePickedFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    if (file.size > MAX_UPLOAD_BYTES) {
      setError('This file is too large. Please select a photo or document under 12 MB.');
      return;
    }
    setSelectedFile(file);
    if (!label.trim()) {
      setLabel(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
    }
    if (file.type.startsWith('image/')) setEvType('photo');
    else if (file.type.startsWith('video/')) setEvType('video');
    else if (file.type.startsWith('audio/')) setEvType('audio');
    else setEvType('document');

    const preview = await readFileAsPreview(file);
    setPreviewDataUrl(preview);
  };

  const resetInputs = () => {
    setLabel('');
    setNote('');
    setSelectedFile(null);
    setPreviewDataUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please pick a photo, certificate, or document first.');
      return;
    }
    if (!label.trim()) {
      setError('Please add a short title describing this file.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const dataUrl = previewDataUrl || (await readFileAsPreview(selectedFile));
      const item: EvidenceItem = {
        id: `ev-${Date.now()}`,
        criterionCode: 'GENERAL',
        label: label.trim(),
        type: evType,
        fileName: selectedFile.name,
        mimeType: selectedFile.type,
        fileSizeBytes: selectedFile.size,
        dataUrl: dataUrl || undefined,
        note: note.trim(),
        capturedAt: new Date().toLocaleDateString('en-IN'),
      };
      await onAddEvidence(item);
      resetInputs();
    } catch {
      setError('Could not save this file. Please try a smaller photo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A]">{copy.uploadTitle}</h1>
        <p className="text-slate-600 text-sm sm:text-base">
          Share a photo of your finished work, a past letter, or a certificate. This step is optional—if you have none right now, you can continue directly.
        </p>
      </div>

      {worker.evidenceRequestNote && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 space-y-1">
          <p className="text-sm font-semibold text-amber-900">Message from your assessor</p>
          <p className="text-sm text-amber-800">{worker.evidenceRequestNote}</p>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {([
            ['photo', 'Work Photo', Camera],
            ['certificate', 'Certificate', FileText],
            ['document', 'Letter / Doc', FileText],
            ['video', 'Short Video', Video],
          ] as const).map(([val, text, Icon]) => (
            <button
              key={val}
              type="button"
              onClick={() => setEvType(val)}
              className={`p-3 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors min-h-[44px] ${
                evType === val
                  ? 'bg-blue-800 text-white border-blue-800'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{text}</span>
            </button>
          ))}
        </div>

        {/* Upload Dropzone + Mobile Camera Button */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <label className="sm:col-span-9 flex flex-col items-center justify-center gap-2 border-2 border-dashed border-slate-300 rounded-2xl p-6 bg-slate-50/70 hover:bg-slate-50 cursor-pointer transition-colors text-center">
            {previewDataUrl && evType === 'photo' ? (
              <img
                src={previewDataUrl}
                alt="Selected preview"
                className="max-h-36 rounded-xl object-contain border border-slate-200"
              />
            ) : (
              <Upload className="w-7 h-7 text-blue-700" aria-hidden="true" />
            )}
            <span className="text-sm sm:text-base font-semibold text-[#0B1F3A] break-all">
              {selectedFile
                ? `${selectedFile.name} ${formatBytes(selectedFile.size) ? `(${formatBytes(selectedFile.size)})` : ''}`
                : 'Tap to choose a photo, PDF, or short video'}
            </span>
            <span className="text-xs text-slate-500">Supports JPG, PNG, PDF, MP4 (up to 12 MB)</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,application/pdf,video/*,audio/*"
              onChange={(e) => handlePickedFile(e.target.files?.[0])}
              className="sr-only"
            />
          </label>

          <label className="sm:col-span-3 flex flex-col items-center justify-center gap-2 border border-blue-200 bg-[#F0F7FF] hover:bg-blue-100/70 rounded-2xl p-4 cursor-pointer text-center text-blue-900 transition-colors">
            <Camera className="w-7 h-7" aria-hidden="true" />
            <span className="text-sm font-semibold">Take Photo</span>
            <span className="text-[11px] text-blue-700">Open phone camera</span>
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => handlePickedFile(e.target.files?.[0])}
              className="sr-only"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="ev-label" className="block text-sm font-semibold text-[#0B1F3A]">
              What does this show? *
            </label>
            <input
              id="ev-label"
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Stitched cotton shirt, Wired switchboard"
              className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ev-note" className="block text-sm font-semibold text-[#0B1F3A]">
              Short note (optional)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="ev-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Speak or write a line"
                className="flex-1 min-w-0 min-h-[46px] px-4 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
              />
              <VoiceMicButton
                language={language}
                size="icon"
                onTranscript={(text) => setNote((prev) => (prev ? `${prev} ${text}` : text))}
              />
            </div>
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5" role="alert">
            {error}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          {selectedFile && (
            <button
              type="button"
              onClick={resetInputs}
              className="px-4 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-400 rounded-xl cursor-pointer min-h-[46px]"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{saving ? 'Saving…' : 'Save Proof'}</span>
          </button>
        </div>
      </form>

      {/* Added items */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
          Saved proof ({worker.evidence.length})
        </h2>
        {worker.evidence.length === 0 ? (
          <p className="text-sm text-slate-500 bg-white border border-slate-200 rounded-2xl p-6">
            No files added yet. That is completely fine—you can add photos later if your assessor asks.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {worker.evidence.map((ev) => (
              <div key={ev.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col">
                {ev.dataUrl && ev.type === 'photo' ? (
                  <button
                    type="button"
                    onClick={() => setLightboxItem(ev)}
                    className="relative group w-full h-40 bg-slate-100 overflow-hidden cursor-pointer"
                  >
                    <img
                      src={ev.dataUrl}
                      alt={ev.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold bg-slate-950/70 text-white rounded-md opacity-90 group-hover:opacity-100">
                      <Eye className="w-3 h-3" /> Preview
                    </span>
                  </button>
                ) : (
                  <div className="w-full h-28 bg-slate-50 flex items-center justify-center text-slate-400">
                    {ev.type === 'photo' ? <ImageIcon className="w-8 h-8" /> : <FileText className="w-8 h-8" />}
                  </div>
                )}
                <div className="p-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-[#0B1F3A] truncate">{ev.label}</p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {ev.type} · {ev.fileName} {formatBytes(ev.fileSizeBytes) ? `· ${formatBytes(ev.fileSizeBytes)}` : ''}
                    </p>
                    {ev.note && <p className="text-xs text-slate-600 mt-1">{ev.note}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveEvidence(ev)}
                    className="p-2 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                    aria-label={`Remove ${ev.label}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={onContinueToAnalysis}
          className="inline-flex items-center gap-2 px-7 py-3.5 text-base font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-xl cursor-pointer min-h-[52px]"
        >
          <span>Next: Check My Skills</span>
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full p-4 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-sm text-[#0B1F3A] truncate">{lightboxItem.label}</p>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {lightboxItem.dataUrl && (
              <img
                src={lightboxItem.dataUrl}
                alt={lightboxItem.label}
                className="w-full max-h-[70vh] object-contain rounded-xl bg-slate-50"
              />
            )}
            {lightboxItem.note && <p className="text-sm text-slate-600">{lightboxItem.note}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
