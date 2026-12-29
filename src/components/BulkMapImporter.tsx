import { useRef, useState, type ChangeEvent } from 'react';
import { Check, FolderOpen, Github, ImagePlus, Loader2 } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { usePortfolioData } from '../context/PortfolioDataContext';
import { saveMapImageFile } from '../utils/mapImageStore';
import {
  classifyMapFile,
  fetchMapsFromGitHub,
  normalizeFileName,
  slugifyMapId,
} from '../utils/mapAutoClassifier';
import type { MapProject } from '../types/portfolio';

interface BulkMapImporterProps {
  onComplete?: (summary: string) => void;
}

export function BulkMapImporter({ onComplete }: BulkMapImporterProps) {
  const { lang } = useStudio();
  const { projects, bulkUpsertProjects, replaceAllProjects } = usePortfolioData();
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const filesInputRef = useRef<HTMLInputElement | null>(null);

  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [repoInput, setRepoInput] = useState('');
  const [branch, setBranch] = useState('main');
  const [status, setStatus] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);

  const handleLocalFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const imageFiles = Array.from(fileList).filter((f) =>
      /\.(jpe?g|png|webp|gif)$/i.test(f.name)
    );
    if (imageFiles.length === 0) {
      setStatus({
        text: lang === 'ar' ? 'لم يتم العثور على صور خرائط في المجلد.' : 'No image files found.',
        tone: 'err',
      });
      e.target.value = '';
      return;
    }

    setBusy(true);
    setStatus(null);
    setProgress({ done: 0, total: imageFiles.length });

    // Build lookup map for exact filename matching against the pre-loaded catalog
    const existingByFile = new Map<string, MapProject>();
    for (const p of projects) {
      if (p.sourceFileName) {
        existingByFile.set(normalizeFileName(p.sourceFileName), p);
      }
    }

    const updated: MapProject[] = [];
    const seenMatchedIds = new Set<string>();
    let matchedCount = 0;
    let addedCount = 0;
    let plateCursor = projects.length + 1;

    for (let i = 0; i < imageFiles.length; i++) {
      const file = imageFiles[i];
      const relPath = (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
      const norm = normalizeFileName(file.name);
      const match = existingByFile.get(norm);

      try {
        if (match && !seenMatchedIds.has(match.id)) {
          seenMatchedIds.add(match.id);
          const idbRef = await saveMapImageFile(match.id, file);
          updated.push({
            ...match,
            image: idbRef,
            isTemplateSlot: false,
          });
          matchedCount++;
        } else {
          const id = slugifyMapId(relPath, Date.now() % 100000 + i);
          const idbRef = await saveMapImageFile(id, file);
          const info = classifyMapFile(file.name, relPath);
          updated.push({
            id,
            plateNumber: String(plateCursor++).padStart(2, '0'),
            title: info.title,
            category: info.category,
            description: `${info.title} (${relPath})`,
            image: idbRef,
            sourceFileName: file.name,
            location: info.location,
            year: info.year,
            tags: info.tags,
            featured: false,
            aspect: 'landscape',
            plateStyle: info.plateStyle,
            isTemplateSlot: false,
          });
          addedCount++;
        }
      } catch {
        // Skip unreadable image file and keep processing remaining batch
      }

      if ((i + 1) % 3 === 0 || i === imageFiles.length - 1) {
        setProgress({ done: i + 1, total: imageFiles.length });
      }
    }

    bulkUpsertProjects(updated, false);
    setBusy(false);
    setProgress(null);
    e.target.value = '';

    const msg =
      lang === 'ar'
        ? `تم تحميل ${matchedCount + addedCount} خريطة بنجاح (${matchedCount} طابقت الأسماء الجاهزة + ${addedCount} خريطة جديدة).`
        : `Loaded ${matchedCount + addedCount} maps (${matchedCount} matched catalog + ${addedCount} new).`;
    setStatus({ text: msg, tone: 'ok' });
    onComplete?.(msg);
  };

  const handleGitHubSync = async () => {
    if (!repoInput.trim()) {
      setStatus({
        text: lang === 'ar' ? 'أدخل رابط أو اسم مستودع GitHub أولاً.' : 'Enter a GitHub repository first.',
        tone: 'err',
      });
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      const result = await fetchMapsFromGitHub(repoInput, branch.trim() || 'main');
      if (result.count === 0) {
        throw new Error(
          lang === 'ar' ? 'لم يتم العثور على صور داخل المستودع.' : 'No images found in that repository.'
        );
      }
      replaceAllProjects(result.projects);
      const msg =
        lang === 'ar'
          ? `تم ربط وتحميل ${result.count} خريطة مباشرة من GitHub!`
          : `Synced ${result.count} maps directly from GitHub!`;
      setStatus({ text: msg, tone: 'ok' });
      onComplete?.(msg);
    } catch (err) {
      setStatus({
        text: err instanceof Error ? err.message : 'GitHub sync failed.',
        tone: 'err',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 rounded-xl border border-[var(--accent-secondary)]/45 bg-[var(--bg-alt)] p-5">
      <div>
        <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
          {lang === 'ar'
            ? 'رفع كل الخرائط دفعة واحدة (Desktop\\map)'
            : 'Bulk Upload All Maps (Desktop\\map)'}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
          {lang === 'ar'
            ? 'اختر مجلد الخرائط من جهازك ليتم مطابقة الـ 41 خريطة الجاهزة بالاسم وإضافة باقي الصور تلقائياً داخل المتصفح (IndexedDB).'
            : 'Select your entire map folder to auto-match all 41 named plates and import every remaining image directly into IndexedDB.'}
        </p>
      </div>

      {/* Hidden inputs supporting folder selection & multi-select */}
      <input
        ref={folderInputRef}
        type="file"
        accept="image/*"
        multiple
        {...({ webkitdirectory: '', directory: '' } as Record<string, string>)}
        className="hidden"
        onChange={handleLocalFiles}
      />
      <input
        ref={filesInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleLocalFiles}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => folderInputRef.current?.click()}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[var(--accent-primary)] px-4 text-xs font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FolderOpen className="h-4 w-4" />}
          <span>
            {lang === 'ar' ? 'اختيار مجلد الخرائط كامل' : 'Select Entire Folder'}
          </span>
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => filesInputRef.current?.click()}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-secondary)] disabled:opacity-50"
        >
          <ImagePlus className="h-4 w-4 text-[var(--accent-secondary)]" />
          <span>{lang === 'ar' ? 'أو اختيار عدة صور' : 'Or Select Multiple Images'}</span>
        </button>
      </div>

      {progress && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
            <span>{lang === 'ar' ? 'جارٍ معالجة وحفظ الخرائط...' : 'Compressing & saving maps...'}</span>
            <span>
              {progress.done} / {progress.total}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
            <div
              className="h-full bg-[var(--accent-secondary)] transition-all duration-150"
              style={{ width: `${Math.round((progress.done / progress.total) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Permanent Public GitHub Repo Sync */}
      <div className="border-t border-[var(--border-subtle)] pt-4">
        <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-primary)]">
          <Github className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
          <span>
            {lang === 'ar'
              ? 'أو مزامنة دائمة من مستودع GitHub عام'
              : 'Or sync permanently from a public GitHub repo'}
          </span>
        </p>
        <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
          <input
            value={repoInput}
            onChange={(e) => setRepoInput(e.target.value)}
            placeholder="username/my-gis-maps"
            className="flex-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-secondary)] focus:outline-none"
          />
          <input
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            placeholder="main"
            className="w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--ink-primary)] sm:w-20 focus:border-[var(--accent-secondary)] focus:outline-none"
          />
          <button
            type="button"
            disabled={busy}
            onClick={handleGitHubSync}
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-md border border-[var(--accent-secondary)] px-3.5 text-xs font-semibold text-[var(--accent-secondary)] hover:bg-[var(--accent-primary)]/10 disabled:opacity-50"
          >
            {lang === 'ar' ? 'جلب من GitHub' : 'Sync'}
          </button>
        </div>
      </div>

      {status && (
        <div
          className={`flex items-center gap-2 rounded-md px-3 py-2 text-xs ${
            status.tone === 'ok'
              ? 'bg-[var(--accent-primary)]/15 text-[var(--accent-secondary)]'
              : 'bg-red-500/10 text-red-400'
          }`}
        >
          <Check className="h-3.5 w-3.5 shrink-0" />
          <span>{status.text}</span>
        </div>
      )}
    </div>
  );
}
