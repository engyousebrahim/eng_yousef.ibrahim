import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { PROFILE_INFO } from '../data/profile';
import { MAP_PROJECTS } from '../data/projects';
import { clearMapImageStore } from '../utils/mapImageStore';
import type { MapProject, ProfileInfo, ShowreelVideo } from '../types/portfolio';

const STORAGE_KEY = 'yousef-gis-portfolio-data-v3';

interface PersistedState {
  profile: ProfileInfo;
  projects: MapProject[];
  videos: ShowreelVideo[];
}

export function normalizeVideoUrl(rawUrl: string): { url: string; kind: 'video' | 'embed' } {
  const url = rawUrl.trim();
  // YouTube standard, short, or shorts URL
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  if (ytMatch?.[1]) {
    return {
      url: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0&modestbranding=1`,
      kind: 'embed',
    };
  }
  // Vimeo URL
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch?.[1]) {
    return {
      url: `https://player.vimeo.com/video/${vimeoMatch[1]}?title=0&byline=0`,
      kind: 'embed',
    };
  }
  return { url, kind: 'video' };
}

function safeLoadInitial(): PersistedState {
  if (typeof window === 'undefined') {
    return { profile: PROFILE_INFO, projects: MAP_PROJECTS, videos: [] };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { profile: PROFILE_INFO, projects: MAP_PROJECTS, videos: [] };
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const mergedProfile: ProfileInfo = {
      ...PROFILE_INFO,
      ...(parsed.profile ?? {}),
    };
    // Ensure removed GeoAI banner can never leak back from older cache
    if ('coverBannerImage' in mergedProfile) {
      delete (mergedProfile as Record<string, unknown>).coverBannerImage;
    }
    return {
      profile: mergedProfile,
      projects: Array.isArray(parsed.projects) && parsed.projects.length > 0 ? parsed.projects : MAP_PROJECTS,
      videos: Array.isArray(parsed.videos) ? parsed.videos : [],
    };
  } catch {
    return { profile: PROFILE_INFO, projects: MAP_PROJECTS, videos: [] };
  }
}

interface PortfolioDataContextValue {
  profile: ProfileInfo;
  projects: MapProject[];
  videos: ShowreelVideo[];
  storageWarning: string | null;
  updateProfile: (patch: Partial<ProfileInfo>) => void;
  addProject: (project: MapProject) => void;
  updateProject: (id: string, patch: Partial<MapProject>) => void;
  bulkUpsertProjects: (incoming: MapProject[], replaceTemplates?: boolean) => void;
  replaceAllProjects: (incoming: MapProject[]) => void;
  deleteProject: (id: string) => void;
  addVideo: (video: Omit<ShowreelVideo, 'id' | 'kind'> & { id?: string }) => void;
  deleteVideo: (id: string) => void;
  exportJson: () => void;
  importJson: (jsonText: string, mode?: 'merge' | 'replace') => { ok: boolean; message: string };
  resetAll: () => void;
}

const PortfolioDataContext = createContext<PortfolioDataContextValue | null>(null);

export function PortfolioDataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(safeLoadInitial);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  useEffect(() => {
    try {
      const serializable: PersistedState = {
        profile: state.profile.heroBgVideoUrl?.startsWith('blob:')
          ? { ...state.profile, heroBgVideoUrl: undefined }
          : state.profile,
        projects: state.projects,
        // Skip ephemeral blob URLs during persistence so reloads stay clean
        videos: state.videos.filter((v) => !v.url.startsWith('blob:')),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
      setStorageWarning(null);
    } catch {
      setStorageWarning(
        'Browser storage is full. Use Export JSON to save a backup or use external image/video links.'
      );
    }
  }, [state]);

  const updateProfile = useCallback((patch: Partial<ProfileInfo>) => {
    setState((prev) => {
      const nextLinks = prev.profile.links.map((link) => {
        if (link.id === 'email' && patch.email !== undefined) {
          return {
            ...link,
            href: `mailto:${patch.email}`,
            displayValue: patch.email,
          };
        }
        if (link.id === 'whatsapp' && patch.whatsappUrl !== undefined) {
          return { ...link, href: patch.whatsappUrl };
        }
        return link;
      });
      return {
        ...prev,
        profile: {
          ...prev.profile,
          ...patch,
          links: patch.links ?? nextLinks,
        },
      };
    });
  }, []);

  const addProject = useCallback((project: MapProject) => {
    setState((prev) => ({
      ...prev,
      projects: [project, ...prev.projects],
    }));
  }, []);

  const updateProject = useCallback((id: string, patch: Partial<MapProject>) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const bulkUpsertProjects = useCallback(
    (incoming: MapProject[], replaceTemplates = false) => {
      setState((prev) => {
        const base = replaceTemplates
          ? prev.projects.filter((p) => !p.isTemplateSlot)
          : [...prev.projects];
        const byId = new Map(base.map((p) => [p.id, p]));
        for (const item of incoming) {
          byId.set(item.id, item);
        }
        const merged = Array.from(byId.values()).sort((a, b) => {
          const aHasImg = Boolean(a.image);
          const bHasImg = Boolean(b.image);
          if (aHasImg !== bHasImg) return aHasImg ? -1 : 1;
          return Number(a.plateNumber) - Number(b.plateNumber);
        });
        return {
          ...prev,
          projects: merged,
        };
      });
    },
    []
  );

  const replaceAllProjects = useCallback((incoming: MapProject[]) => {
    setState((prev) => ({
      ...prev,
      projects: incoming,
    }));
  }, []);

  const deleteProject = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  }, []);

  const addVideo = useCallback(
    (video: Omit<ShowreelVideo, 'id' | 'kind'> & { id?: string }) => {
      const normalized = normalizeVideoUrl(video.url);
      const entry: ShowreelVideo = {
        id: video.id ?? `video-${Date.now()}`,
        titleEn: video.titleEn || 'Geospatial Video Reel',
        titleAr: video.titleAr || video.titleEn || 'فيديو عرض جيومكاني',
        captionEn: video.captionEn || '',
        captionAr: video.captionAr || video.captionEn || '',
        url: normalized.url,
        poster: video.poster,
        kind: normalized.kind,
      };
      setState((prev) => ({
        ...prev,
        videos: [...prev.videos, entry],
      }));
    },
    []
  );

  const deleteVideo = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      videos: prev.videos.filter((v) => v.id !== id),
    }));
  }, []);

  const exportJson = useCallback(() => {
    const payload = JSON.stringify(
      {
        version: 2,
        exportedAt: new Date().toISOString(),
        profile: state.profile,
        projects: state.projects,
        videos: state.videos.filter((v) => !v.url.startsWith('blob:')),
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'yousef-gis-portfolio.json';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [state]);

  const importJson = useCallback(
    (jsonText: string, mode: 'merge' | 'replace' = 'merge') => {
      try {
        const parsed = JSON.parse(jsonText) as Partial<PersistedState>;
        if (!parsed || typeof parsed !== 'object') {
          return { ok: false, message: 'Invalid JSON structure.' };
        }
        setState((prev) => {
          const incomingProjects = Array.isArray(parsed.projects) ? parsed.projects : [];
          const incomingVideos = Array.isArray(parsed.videos) ? parsed.videos : [];
          const nextProjects =
            mode === 'replace' && incomingProjects.length > 0
              ? incomingProjects
              : incomingProjects.length > 0
                ? [
                    ...incomingProjects,
                    ...prev.projects.filter(
                      (p) => !incomingProjects.some((inc) => inc.id === p.id)
                    ),
                  ]
                : prev.projects;
          const nextVideos =
            mode === 'replace' && incomingVideos.length > 0
              ? incomingVideos
              : incomingVideos.length > 0
                ? [
                    ...prev.videos,
                    ...incomingVideos.filter(
                      (inc) => !prev.videos.some((v) => v.id === inc.id)
                    ),
                  ]
                : prev.videos;
          const nextProfile = parsed.profile
            ? { ...prev.profile, ...parsed.profile }
            : prev.profile;
          if ('coverBannerImage' in nextProfile) {
            delete (nextProfile as Record<string, unknown>).coverBannerImage;
          }
          return {
            profile: nextProfile,
            projects: nextProjects,
            videos: nextVideos,
          };
        });
        return { ok: true, message: 'Portfolio data imported successfully.' };
      } catch {
        return { ok: false, message: 'Could not parse JSON file. Check formatting.' };
      }
    },
    []
  );

  const resetAll = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    void clearMapImageStore();
    setState({ profile: PROFILE_INFO, projects: MAP_PROJECTS, videos: [] });
    setStorageWarning(null);
  }, []);

  return (
    <PortfolioDataContext.Provider
      value={{
        profile: state.profile,
        projects: state.projects,
        videos: state.videos,
        storageWarning,
        updateProfile,
        addProject,
        updateProject,
        bulkUpsertProjects,
        replaceAllProjects,
        deleteProject,
        addVideo,
        deleteVideo,
        exportJson,
        importJson,
        resetAll,
      }}
    >
      {children}
    </PortfolioDataContext.Provider>
  );
}

export function usePortfolioData() {
  const ctx = useContext(PortfolioDataContext);
  if (!ctx) {
    throw new Error('usePortfolioData must be used inside PortfolioDataProvider');
  }
  return ctx;
}
