import { useEffect, useState, type ChangeEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Download,
  Film,
  ImagePlus,
  Layers,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { usePortfolioData } from '../context/PortfolioDataContext';
import { MAP_CATEGORIES } from '../data/projects';
import { saveMapImageFile } from '../utils/mapImageStore';
import { BulkMapImporter } from './BulkMapImporter';
import type { MapCategory, MapProject, PlateStyle } from '../types/portfolio';

type EditorTab = 'profile' | 'maps' | 'videos' | 'backup';

interface PortfolioEditorProps {
  open: boolean;
  initialTab?: EditorTab;
  onClose: () => void;
}

const PLATE_STYLES: PlateStyle[] = [
  'contour',
  'spectral',
  'environmental',
  'relief',
  'watershed',
  'lulc',
  'urban',
  'spatial',
  'modeling',
  'specialized',
];

function compressImageToDataUrl(file: File, maxDim = 1400, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

const inputCls =
  'w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-secondary)] focus:outline-none';
const labelCls = 'block text-xs font-medium text-[var(--ink-muted)] mb-1.5';

export function PortfolioEditor({
  open,
  initialTab = 'maps',
  onClose,
}: PortfolioEditorProps) {
  const { lang } = useStudio();
  const {
    profile,
    projects,
    videos,
    storageWarning,
    updateProfile,
    addProject,
    updateProject,
    deleteProject,
    addVideo,
    deleteVideo,
    exportJson,
    importJson,
    resetAll,
  } = usePortfolioData();

  const [tab, setTab] = useState<EditorTab>(initialTab);
  const [selectedMapId, setSelectedMapId] = useState<string>(projects[0]?.id ?? '');
  const [statusMsg, setStatusMsg] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // New video form state
  const [vidTitleEn, setVidTitleEn] = useState('');
  const [vidTitleAr, setVidTitleAr] = useState('');
  const [vidCaption, setVidCaption] = useState('');
  const [vidUrl, setVidUrl] = useState('');

  // Profile form sync helpers
  const linkedinLink = profile.links.find((l) => l.id === 'linkedin')?.href ?? '';
  const facebookLink = profile.links.find((l) => l.id === 'facebook')?.href ?? '';

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setStatusMsg(null);
      setConfirmReset(false);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!projects.some((p) => p.id === selectedMapId)) {
      setSelectedMapId(projects[0]?.id ?? '');
    }
  }, [projects, selectedMapId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const flash = (text: string, tone: 'ok' | 'err' = 'ok') => {
    setStatusMsg({ text, tone });
    window.setTimeout(() => setStatusMsg(null), 3200);
  };

  const selectedProject = projects.find((p) => p.id === selectedMapId);

  const handlePortraitUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 960, 0.86);
      updateProfile({ portraitImage: dataUrl });
      flash(lang === 'ar' ? 'تم تحديث الصورة الشخصية' : 'Portrait updated');
    } catch {
      flash(lang === 'ar' ? 'تعذر قراءة الصورة' : 'Could not load image', 'err');
    }
    e.target.value = '';
  };

  const handleMapImageUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    field: 'image' | 'beforeImage' | 'afterImage'
  ) => {
    const file = e.target.files?.[0];
    if (!file || !selectedProject) return;
    try {
      const idbRef = await saveMapImageFile(`${selectedProject.id}-${field}`, file);
      updateProject(selectedProject.id, {
        [field]: idbRef,
        isTemplateSlot: false,
      });
      flash(lang === 'ar' ? 'تم رفع صورة الخريطة بنجاح' : 'Map image attached');
    } catch {
      flash(lang === 'ar' ? 'تعذر رفع الصورة' : 'Could not load image', 'err');
    }
    e.target.value = '';
  };

  const handleAddNewMap = () => {
    const nextNum = String(projects.length + 1).padStart(2, '0');
    const id = `map-${Date.now()}`;
    const created: MapProject = {
      id,
      plateNumber: nextNum,
      title: lang === 'ar' ? `خريطة جديدة ${nextNum}` : `New Map Plate ${nextNum}`,
      category: 'Cartographic Design',
      description:
        lang === 'ar'
          ? 'اكتب وصفاً مختصراً لمشروع الخريطة وأهم النتائج.'
          : 'Describe your map study, extent, and key cartographic details.',
      tags: ['GIS', 'Cartography'],
      featured: false,
      aspect: 'landscape',
      plateStyle: PLATE_STYLES[projects.length % PLATE_STYLES.length],
      isTemplateSlot: false,
    };
    addProject(created);
    setSelectedMapId(id);
    flash(lang === 'ar' ? 'تم إضافة خريطة جديدة' : 'New map plate created');
  };

  const handleAddVideoUrl = () => {
    if (!vidUrl.trim()) {
      flash(lang === 'ar' ? 'أدخل رابط الفيديو أولاً' : 'Paste a video URL first', 'err');
      return;
    }
    addVideo({
      titleEn: vidTitleEn.trim() || 'Geospatial Showcase Video',
      titleAr: vidTitleAr.trim() || vidTitleEn.trim() || 'فيديو عرض جيومكاني',
      captionEn: vidCaption.trim() || 'Custom video added to your motion showreel.',
      captionAr: vidCaption.trim() || 'فيديو مضاف إلى العرض الحركي.',
      url: vidUrl.trim(),
    });
    setVidTitleEn('');
    setVidTitleAr('');
    setVidCaption('');
    setVidUrl('');
    flash(lang === 'ar' ? 'تم إضافة الفيديو للعرض الحركي' : 'Video added to Showreel');
  };

  const handleLocalVideoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const blobUrl = URL.createObjectURL(file);
    addVideo({
      titleEn: file.name.replace(/\.[^.]+$/, ''),
      titleAr: file.name.replace(/\.[^.]+$/, ''),
      captionEn: 'Local video preview (use a hosted MP4/YouTube URL for permanent sharing).',
      captionAr: 'معاينة محلية للفيديو (للحفظ الدائم استخدم رابط MP4 أو يوتيوب).',
      url: blobUrl,
    });
    flash(lang === 'ar' ? 'تم تشغيل الفيديو في العرض الحركي' : 'Local video added for preview');
    e.target.value = '';
  };

  const handleHeroBgVideoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const blobUrl = URL.createObjectURL(file);
    updateProfile({ heroBgVideoUrl: blobUrl });
    flash(
      lang === 'ar'
        ? 'تم تشغيل الفيديو في خلفية الموقع الرئيسية!'
        : 'Background video active behind Hero!'
    );
    e.target.value = '';
  };

  const handleImportJsonFile = async (e: ChangeEvent<HTMLInputElement>, mode: 'merge' | 'replace') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importJson(text, mode);
    flash(res.message, res.ok ? 'ok' : 'err');
    e.target.value = '';
  };

  const updateSocialLink = (id: 'linkedin' | 'facebook', href: string) => {
    const nextLinks = profile.links.map((link) => {
      if (link.id === id) {
        return {
          ...link,
          href,
          displayValue: href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''),
        };
      }
      return link;
    });
    updateProfile({ links: nextLinks });
  };

  const tabs: Array<{ id: EditorTab; labelEn: string; labelAr: string; icon: typeof User }> = [
    { id: 'maps', labelEn: 'Maps', labelAr: 'الخرائط', icon: Layers },
    { id: 'videos', labelEn: 'Videos', labelAr: 'الفيديوهات', icon: Film },
    { id: 'profile', labelEn: 'Profile', labelAr: 'البروفايل', icon: User },
    { id: 'backup', labelEn: 'Backup', labelAr: 'نسخ احتياطي', icon: Download },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Live Portfolio Studio Editor"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[96] flex justify-end bg-black/65 backdrop-blur-sm"
        >
          <motion.aside
            initial={{ x: lang === 'ar' ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: lang === 'ar' ? '-100%' : '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-2xl flex-col border-s border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                  {lang === 'ar' ? 'استوديو تعديل البورتفوليو' : 'Portfolio Edit Studio'}
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  {lang === 'ar'
                    ? 'عدّل بياناتك وخرائطك وفيديوهاتك مباشرة ويُحفظ التعديل تلقائياً'
                    : 'Live changes auto-save in your browser with JSON backup'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close editor"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-strong)] text-[var(--ink-primary)] hover:border-[var(--accent-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-1 border-b border-[var(--border-subtle)] px-6 py-2.5">
              {tabs.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`relative inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-xs font-medium transition-colors ${
                      active
                        ? 'text-[var(--accent-contrast)]'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="editor-tab-pill"
                        transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                        className="absolute inset-0 rounded-md bg-[var(--accent-primary)]"
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5" />
                    <span className="relative z-10">
                      {lang === 'ar' ? item.labelAr : item.labelEn}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Status / storage notice */}
            {(statusMsg || storageWarning) && (
              <div
                className={`flex items-center gap-2 border-b border-[var(--border-subtle)] px-6 py-2.5 text-xs ${
                  statusMsg?.tone === 'err' || (!statusMsg && storageWarning)
                    ? 'bg-red-500/10 text-red-400'
                    : 'bg-[var(--accent-primary)]/15 text-[var(--accent-secondary)]'
                }`}
              >
                <Check className="h-3.5 w-3.5 shrink-0" />
                <span>{statusMsg?.text ?? storageWarning}</span>
              </div>
            )}

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {tab === 'maps' && (
                <div className="space-y-6">
                  <BulkMapImporter onComplete={(msg) => flash(msg)} />

                  <div className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5">
                    <div className="flex-1">
                      <label className={labelCls}>
                        {lang === 'ar' ? 'اختر لوحة للتعديل' : 'Select map plate'}
                      </label>
                      <select
                        value={selectedMapId}
                        onChange={(e) => setSelectedMapId(e.target.value)}
                        className={inputCls}
                      >
                        {projects.map((p) => (
                          <option key={p.id} value={p.id}>
                            #{p.plateNumber} — {p.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddNewMap}
                      className="mt-5 inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-[var(--accent-primary)] px-3.5 text-xs font-semibold text-[var(--accent-contrast)] hover:opacity-90"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{lang === 'ar' ? 'إضافة خريطة' : 'New Map'}</span>
                    </button>
                  </div>

                  {selectedProject && (
                    <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-alt)] p-5">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                          <label className={labelCls}>
                            {lang === 'ar' ? 'عنوان الخريطة' : 'Map Title'}
                          </label>
                          <input
                            value={selectedProject.title}
                            onChange={(e) =>
                              updateProject(selectedProject.id, { title: e.target.value })
                            }
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>
                            {lang === 'ar' ? 'رقم اللوحة' : 'Plate #'}
                          </label>
                          <input
                            value={selectedProject.plateNumber}
                            onChange={(e) =>
                              updateProject(selectedProject.id, { plateNumber: e.target.value })
                            }
                            className={inputCls}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className={labelCls}>
                            {lang === 'ar' ? 'التصنيف' : 'Category'}
                          </label>
                          <select
                            value={selectedProject.category}
                            onChange={(e) =>
                              updateProject(selectedProject.id, {
                                category: e.target.value as MapCategory,
                              })
                            }
                            className={inputCls}
                          >
                            {MAP_CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>
                            {lang === 'ar' ? 'الموقع الجغرافي' : 'Location'}
                          </label>
                          <input
                            value={selectedProject.location ?? ''}
                            placeholder={lang === 'ar' ? 'مثال: القاهرة، مصر' : 'e.g. Nile Delta, Egypt'}
                            onChange={(e) =>
                              updateProject(selectedProject.id, {
                                location: e.target.value || undefined,
                              })
                            }
                            className={inputCls}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelCls}>
                          {lang === 'ar' ? 'الوصف' : 'Description'}
                        </label>
                        <textarea
                          rows={3}
                          value={selectedProject.description}
                          onChange={(e) =>
                            updateProject(selectedProject.id, { description: e.target.value })
                          }
                          className={inputCls}
                        />
                      </div>

                      {/* Image upload & direct URL */}
                      <div className="grid grid-cols-1 gap-3 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-2">
                        <div>
                          <label className={labelCls}>
                            {lang === 'ar' ? 'رفع صورة الخريطة من جهازك' : 'Upload map image'}
                          </label>
                          <label className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-[var(--accent-secondary)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--accent-secondary)] hover:opacity-90">
                            <ImagePlus className="h-4 w-4" />
                            <span>{lang === 'ar' ? 'اختر صورة' : 'Choose Image'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleMapImageUpload(e, 'image')}
                            />
                          </label>
                        </div>
                        <div>
                          <label className={labelCls}>
                            {lang === 'ar' ? 'أو رابط الصورة (GitHub / Web)' : 'Or image URL'}
                          </label>
                          <input
                            value={
                              selectedProject.image?.startsWith('data:')
                                ? ''
                                : selectedProject.image ?? ''
                            }
                            placeholder="https://..."
                            onChange={(e) =>
                              updateProject(selectedProject.id, {
                                image: e.target.value.trim() || undefined,
                                isTemplateSlot: !e.target.value.trim(),
                              })
                            }
                            className={inputCls}
                          />
                        </div>
                      </div>

                      {/* Before / After paired upload */}
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className={labelCls}>
                            {lang === 'ar' ? 'صورة قبل (اختياري)' : 'Before image (optional)'}
                          </label>
                          <label className="flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-xs text-[var(--ink-secondary)] hover:border-[var(--accent-secondary)]">
                            <Upload className="h-3.5 w-3.5" />
                            <span>{selectedProject.beforeImage ? (lang === 'ar' ? 'تغيير قبل' : 'Replace Before') : (lang === 'ar' ? 'رفع قبل' : 'Upload Before')}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleMapImageUpload(e, 'beforeImage')}
                            />
                          </label>
                        </div>
                        <div>
                          <label className={labelCls}>
                            {lang === 'ar' ? 'صورة بعد (اختياري)' : 'After image (optional)'}
                          </label>
                          <label className="flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-xs text-[var(--ink-secondary)] hover:border-[var(--accent-secondary)]">
                            <Upload className="h-3.5 w-3.5" />
                            <span>{selectedProject.afterImage ? (lang === 'ar' ? 'تغيير بعد' : 'Replace After') : (lang === 'ar' ? 'رفع بعد' : 'Upload After')}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleMapImageUpload(e, 'afterImage')}
                            />
                          </label>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className={labelCls}>
                            {lang === 'ar' ? 'رابط فيديو للمشروع (اختياري)' : 'Project Video URL (optional)'}
                          </label>
                          <input
                            value={selectedProject.videoUrl ?? ''}
                            placeholder="MP4 or YouTube URL"
                            onChange={(e) =>
                              updateProject(selectedProject.id, {
                                videoUrl: e.target.value.trim() || undefined,
                              })
                            }
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>
                            {lang === 'ar' ? 'السنة' : 'Year'}
                          </label>
                          <input
                            type="number"
                            value={selectedProject.year ?? ''}
                            placeholder="2026"
                            onChange={(e) =>
                              updateProject(selectedProject.id, {
                                year: e.target.value ? Number(e.target.value) : undefined,
                              })
                            }
                            className={inputCls}
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-4">
                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--ink-primary)]">
                          <input
                            type="checkbox"
                            checked={Boolean(selectedProject.featured)}
                            onChange={(e) =>
                              updateProject(selectedProject.id, { featured: e.target.checked })
                            }
                            className="h-4 w-4 accent-[var(--accent-primary)]"
                          />
                          <span>{lang === 'ar' ? 'عرض في أبرز الخرائط' : 'Show in Featured Maps'}</span>
                        </label>

                        {projects.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              deleteProject(selectedProject.id);
                              flash(lang === 'ar' ? 'تم حذف اللوحة' : 'Plate removed');
                            }}
                            className="inline-flex items-center gap-1.5 rounded-md border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>{lang === 'ar' ? 'حذف' : 'Delete'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {tab === 'videos' && (
                <div className="space-y-6">
                  {/* Full-bleed Hero Background Video */}
                  <div className="rounded-xl border border-[var(--accent-secondary)]/35 bg-[var(--bg-alt)] p-5 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                          {lang === 'ar'
                            ? 'فيديو خلفية الموقع الرئيسية (Background Video)'
                            : 'Full-Bleed Hero Background Video'}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                          {lang === 'ar'
                            ? 'حط فيديو MP4 أو WebM من جهازك أو رابط مباشر عشان يشتغل في خلفية الهيرو تلقائياً. بدون رابط هيعرض الـ 4 فيديوهات الجيومكانية المدمجة.'
                            : 'Drop any MP4/WebM file or direct link to play full-bleed behind the Hero. Leave empty to use the 4 built-in cinematic films.'}
                        </p>
                      </div>
                      {profile.heroBgVideoUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            updateProfile({ heroBgVideoUrl: undefined });
                            flash(
                              lang === 'ar'
                                ? 'تم الرجوع للفيديوهات المدمجة'
                                : 'Reverted to built-in background films'
                            );
                          }}
                          className="shrink-0 rounded-md border border-red-500/30 px-2.5 py-1.5 text-[11px] font-medium text-red-400 hover:bg-red-500/10"
                        >
                          {lang === 'ar' ? 'إزالة' : 'Clear'}
                        </button>
                      )}
                    </div>

                    <label className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--accent-secondary)] bg-[var(--bg-canvas)] px-4 text-xs font-semibold text-[var(--accent-secondary)] transition-colors hover:bg-[var(--accent-primary)]/10">
                      <Film className="h-4 w-4" />
                      <span>
                        {lang === 'ar'
                          ? 'ارفع فيديو خلفية (MP4 / WebM)'
                          : 'Upload Background Video (MP4 / WebM)'}
                      </span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm"
                        className="hidden"
                        onChange={handleHeroBgVideoUpload}
                      />
                    </label>

                    <div>
                      <label className={labelCls}>
                        {lang === 'ar'
                          ? 'أو رابط MP4 / WebM مباشر للخلفية'
                          : 'Or direct MP4 / WebM background URL'}
                      </label>
                      <input
                        value={
                          profile.heroBgVideoUrl?.startsWith('blob:')
                            ? ''
                            : profile.heroBgVideoUrl ?? ''
                        }
                        onChange={(e) =>
                          updateProfile({
                            heroBgVideoUrl: e.target.value.trim() || undefined,
                          })
                        }
                        placeholder="https://.../earth-flyover.mp4"
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-alt)] p-5 space-y-4">
                    <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                      {lang === 'ar'
                        ? 'أضف فيديو حقيقي إلى العرض الحركي'
                        : 'Add a Real Video to the Cinema Showreel'}
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                      {lang === 'ar'
                        ? 'ارفع ملف فيديو MP4/WebM من جهازك للمعاينة المباشرة، أو الصق رابط MP4 مباشر أو رابط YouTube / Vimeo.'
                        : 'Upload a local MP4/WebM video for instant preview, or paste any direct MP4/WebM, YouTube, or Vimeo link.'}
                    </p>

                    <label className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--accent-secondary)] bg-[var(--bg-canvas)] px-4 text-xs font-semibold text-[var(--accent-secondary)] transition-colors hover:bg-[var(--accent-primary)]/10">
                      <Film className="h-4 w-4" />
                      <span>
                        {lang === 'ar'
                          ? 'ارفع فيديو MP4 / WebM من الجهاز'
                          : 'Upload MP4 / WebM Video from Device'}
                      </span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime"
                        className="hidden"
                        onChange={handleLocalVideoUpload}
                      />
                    </label>

                    <div className="grid grid-cols-1 gap-3 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>
                          {lang === 'ar' ? 'عنوان الفيديو (EN)' : 'Title (EN)'}
                        </label>
                        <input
                          value={vidTitleEn}
                          onChange={(e) => setVidTitleEn(e.target.value)}
                          placeholder="e.g. 3D City GIS Flyover"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>
                          {lang === 'ar' ? 'عنوان الفيديو (AR)' : 'Title (AR)'}
                        </label>
                        <input
                          value={vidTitleAr}
                          onChange={(e) => setVidTitleAr(e.target.value)}
                          placeholder="مثال: عرض ثلاثي الأبعاد للمشروع"
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>
                        {lang === 'ar' ? 'رابط YouTube / Vimeo / MP4' : 'YouTube / Vimeo / MP4 URL'}
                      </label>
                      <input
                        value={vidUrl}
                        onChange={(e) => setVidUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=... or https://.../video.mp4"
                        className={inputCls}
                      />
                    </div>

                    <div>
                      <label className={labelCls}>
                        {lang === 'ar' ? 'وصف مختصر' : 'Short Caption'}
                      </label>
                      <input
                        value={vidCaption}
                        onChange={(e) => setVidCaption(e.target.value)}
                        placeholder={lang === 'ar' ? 'وصف يظهر أسفل الفيديو' : 'Caption displayed beneath the video'}
                        className={inputCls}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleAddVideoUrl}
                      className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--accent-primary)] px-4 text-xs font-semibold text-[var(--accent-contrast)] hover:opacity-90"
                    >
                      <Plus className="h-4 w-4" />
                      <span>{lang === 'ar' ? 'إضافة الرابط للعرض' : 'Add Video URL'}</span>
                    </button>
                  </div>

                  {/* Active video list */}
                  <div>
                    <h4 className="mb-3 text-xs font-medium text-[var(--ink-muted)]">
                      {lang === 'ar'
                        ? `الفيديوهات المضافة (${videos.length})`
                        : `Added Videos (${videos.length})`}
                    </h4>
                    {videos.length === 0 ? (
                      <p className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-5 text-center text-xs text-[var(--ink-muted)]">
                        {lang === 'ar'
                          ? 'لا توجد فيديوهات خارجية حالياً — العرض الحركي يعرض المشاهد الـ 6 التفاعلية.'
                          : 'No custom videos yet — the Showreel plays the 6 interactive geospatial motion scenes.'}
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {videos.map((v) => (
                          <div
                            key={v.id}
                            className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-[var(--ink-primary)]">
                                {lang === 'ar' ? v.titleAr : v.titleEn}
                              </p>
                              <p className="truncate font-mono text-[11px] text-[var(--ink-muted)]">
                                {v.kind === 'embed' ? 'Embed' : 'Video'} · {v.url.startsWith('blob:') ? 'Local preview file' : v.url}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => deleteVideo(v.id)}
                              aria-label="Delete video"
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-red-500/30 text-red-400 hover:bg-red-500/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {tab === 'profile' && (
                <div className="space-y-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-alt)] p-5">
                  <div className="flex items-center gap-4">
                    {profile.portraitImage && (
                      <img
                        src={profile.portraitImage}
                        alt=""
                        className="h-16 w-16 rounded-full border border-[var(--accent-secondary)] object-cover object-[76%_24%]"
                      />
                    )}
                    <div>
                      <p className="text-sm font-medium text-[var(--ink-primary)]">
                        {lang === 'ar' ? 'الصورة الشخصية (البروفايل)' : 'Profile Portrait'}
                      </p>
                      <label className="mt-2 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--accent-secondary)]">
                        <ImagePlus className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                        <span>{lang === 'ar' ? 'تغيير الصورة' : 'Replace Portrait'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handlePortraitUpload}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Name (EN)</label>
                      <input
                        value={profile.fullName}
                        onChange={(e) => updateProfile({ fullName: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>الاسم (AR)</label>
                      <input
                        dir="rtl"
                        value={profile.fullNameAr ?? ''}
                        onChange={(e) => updateProfile({ fullNameAr: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Title (EN)</label>
                      <input
                        value={profile.title}
                        onChange={(e) => updateProfile({ title: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>المسمى الوظيفي (AR)</label>
                      <input
                        dir="rtl"
                        value={profile.titleAr ?? ''}
                        onChange={(e) => updateProfile({ titleAr: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Bio (EN)</label>
                    <textarea
                      rows={3}
                      value={profile.biography[0] ?? ''}
                      onChange={(e) =>
                        updateProfile({
                          biography: [e.target.value, profile.biography[1] ?? ''].filter(Boolean),
                        })
                      }
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <label className={labelCls}>نبذة عني (AR)</label>
                    <textarea
                      dir="rtl"
                      rows={3}
                      value={profile.biographyAr?.[0] ?? ''}
                      onChange={(e) =>
                        updateProfile({
                          biographyAr: [
                            e.target.value,
                            profile.biographyAr?.[1] ?? '',
                          ].filter(Boolean),
                        })
                      }
                      className={inputCls}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Email</label>
                      <input
                        type="email"
                        value={profile.email}
                        onChange={(e) => updateProfile({ email: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>WhatsApp Link</label>
                      <input
                        value={profile.whatsappUrl ?? ''}
                        onChange={(e) => updateProfile({ whatsappUrl: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>LinkedIn URL</label>
                      <input
                        value={linkedinLink}
                        onChange={(e) => updateSocialLink('linkedin', e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Facebook URL</label>
                      <input
                        value={facebookLink}
                        onChange={(e) => updateSocialLink('facebook', e.target.value)}
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>
              )}

              {tab === 'backup' && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-alt)] p-5">
                    <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                      {lang === 'ar' ? 'تصدير نسخة احتياطية (JSON)' : 'Export Portfolio Backup'}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                      {lang === 'ar'
                        ? 'احفظ كل تعديلاتك وخرائطك وروابط الفيديوهات في ملف JSON واحد لنقلها أو رفعها على GitHub بسهولة.'
                        : 'Download your profile, maps, and video reels as a single JSON file for backup or bulk editing.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        exportJson();
                        flash(lang === 'ar' ? 'تم تحميل ملف النسخة الاحتياطية' : 'Backup JSON downloaded');
                      }}
                      className="mt-4 inline-flex h-10 items-center gap-2 rounded-md bg-[var(--accent-primary)] px-4 text-xs font-semibold text-[var(--accent-contrast)] hover:opacity-90"
                    >
                      <Download className="h-4 w-4" />
                      <span>{lang === 'ar' ? 'تحميل JSON' : 'Export JSON'}</span>
                    </button>
                  </div>

                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-alt)] p-5">
                    <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                      {lang === 'ar' ? 'استيراد خرائط مجمّعة (JSON)' : 'Import Maps & Backup (JSON)'}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                      {lang === 'ar'
                        ? 'مناسب لإضافة عشرات أو مئات الخرائط دفعة واحدة من ملف JSON جاهز.'
                        : 'Merge or replace your catalog instantly from a JSON backup or generated GitHub map index.'}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border border-[var(--accent-secondary)] px-4 text-xs font-medium text-[var(--accent-secondary)] hover:bg-[var(--accent-primary)]/10">
                        <Upload className="h-3.5 w-3.5" />
                        <span>{lang === 'ar' ? 'دمج مع الحالي' : 'Merge JSON'}</span>
                        <input
                          type="file"
                          accept="application/json"
                          className="hidden"
                          onChange={(e) => handleImportJsonFile(e, 'merge')}
                        />
                      </label>
                      <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border border-[var(--border-strong)] px-4 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--accent-secondary)]">
                        <Upload className="h-3.5 w-3.5" />
                        <span>{lang === 'ar' ? 'استبدال الكل' : 'Replace All'}</span>
                        <input
                          type="file"
                          accept="application/json"
                          className="hidden"
                          onChange={(e) => handleImportJsonFile(e, 'replace')}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="rounded-xl border border-red-500/25 bg-[var(--bg-alt)] p-5">
                    <h3 className="text-sm font-semibold text-red-400">
                      {lang === 'ar' ? 'إعادة ضبط المصنع' : 'Reset to Defaults'}
                    </h3>
                    <p className="mt-1.5 text-xs text-[var(--ink-muted)]">
                      {lang === 'ar'
                        ? 'يحذف التعديلات المحلية ويعيد البورتفوليو لإعداداته الافتراضية.'
                        : 'Clears local browser edits and restores the default portfolio template.'}
                    </p>
                    {!confirmReset ? (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(true)}
                        className="mt-4 inline-flex h-9 items-center gap-2 rounded-md border border-red-500/35 px-3.5 text-xs font-medium text-red-400 hover:bg-red-500/10"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>{lang === 'ar' ? 'إعادة الضبط' : 'Reset Data'}</span>
                      </button>
                    ) : (
                      <div className="mt-4 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            resetAll();
                            setConfirmReset(false);
                            flash(lang === 'ar' ? 'تمت إعادة الضبط الافتراضية' : 'Defaults restored');
                          }}
                          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-red-600 px-3.5 text-xs font-semibold text-white hover:bg-red-500"
                        >
                          {lang === 'ar' ? 'تأكيد المسح' : 'Confirm Reset'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                        >
                          {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
