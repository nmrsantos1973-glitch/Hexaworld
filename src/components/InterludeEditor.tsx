import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  CloudRain,
  Copy,
  Download,
  Film,
  FlipHorizontal2,
  FlipVertical2,
  FolderOpen,
  Image as ImageIcon,
  ImagePlus,
  Layers,
  Link2,
  Moon,
  Pause,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Upload,
  Video,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import {
  CAMERA_CATALOG,
  CameraEasing,
  CameraFocus,
  createBlankProject,
  createBlankSlide,
  EFFECT_CATALOG,
  EffectType,
  INTERLUDE_GALLERY,
  InterludeEffect,
  InterludeOverlayLayer,
  InterludeProject,
  InterludeSlide,
  makeId,
  OverlayEntryAnim,
  OverlayIdleAnim,
  readImageFileAsDataUrl,
  SlideSoundCue,
  SlideTransition,
  TextAnimation,
  TextBoxTheme,
  validateImportedInterlude,
} from '../game/interludes';
import { InterludePlayer } from './InterludePlayer';

interface InterludeEditorProps {
  projects: InterludeProject[];
  activeIntroId: string | null;
  muted: boolean;
  onSaveProject: (project: InterludeProject) => boolean;
  onDeleteProject: (projectId: string) => void;
  onSetActiveIntroId: (projectId: string | null) => void;
  onClose: () => void;
}

type InspectorTab = 'scene' | 'camera' | 'effects' | 'layers' | 'project';
type GalleryFilter = 'all' | 'scene' | 'character';

const TRANSITION_OPTIONS: Array<{ value: SlideTransition; label: string }> = [
  { value: 'fade', label: 'Fade Suave' },
  { value: 'slide_left', label: 'Deslizar' },
  { value: 'zoom_fade', label: 'Zoom Fade' },
  { value: 'blur_fade', label: 'Desfoque Mágico' },
  { value: 'none', label: 'Corte Direto' },
];

const TEXT_ANIM_OPTIONS: Array<{ value: TextAnimation; label: string }> = [
  { value: 'typewriter', label: 'Máquina' },
  { value: 'fade_up', label: 'Surgir' },
  { value: 'instant', label: 'Direto' },
];

const SOUND_OPTIONS: Array<{ value: SlideSoundCue; label: string }> = [
  { value: 'none', label: 'Sem Som' },
  { value: 'rainbow', label: 'Brilho Mágico' },
  { value: 'giggle', label: 'Risada da Fada' },
  { value: 'bubble', label: 'Bolhas de Poção' },
  { value: 'bonus', label: 'Sino Cristalino' },
  { value: 'victory', label: 'Acorde de Vitória' },
];

const ENTRY_ANIM_OPTIONS: Array<{ value: OverlayEntryAnim; label: string }> = [
  { value: 'fade', label: 'Aparecer (Fade)' },
  { value: 'pop', label: 'Surgir (Pop)' },
  { value: 'slide_up', label: 'Subir de Baixo' },
  { value: 'drop_in', label: 'Cair de Cima' },
  { value: 'slide_left', label: 'Entrar da Direita' },
  { value: 'slide_right', label: 'Entrar da Esquerda' },
];

const IDLE_ANIM_OPTIONS: Array<{ value: OverlayIdleAnim; label: string }> = [
  { value: 'none', label: 'Estático' },
  { value: 'float', label: 'Flutuar' },
  { value: 'pulse', label: 'Pulsar / Brilhar' },
  { value: 'sway', label: 'Embalar' },
  { value: 'slow_fall', label: 'Cair Lentamente' },
];

const THEME_OPTIONS: Array<{ value: TextBoxTheme; label: string; swatch: string }> = [
  { value: 'workshop', label: 'Oficina Mágica', swatch: '#2E1E4A' },
  { value: 'parchment', label: 'Pergaminho', swatch: '#4B331E' },
  { value: 'starlight', label: 'Noite Estrelada', swatch: '#13243F' },
  { value: 'forest', label: 'Floresta', swatch: '#14382A' },
];

const QUICK_COLORS = ['#F0F9FF', '#FEF08A', '#F9A8D4', '#86EFAC', '#C084FC', '#7DD3FC', '#FB923C'];

export function InterludeEditor({
  projects,
  activeIntroId,
  muted,
  onSaveProject,
  onDeleteProject,
  onSetActiveIntroId,
  onClose,
}: InterludeEditorProps) {
  const initialProject = useMemo(() => {
    const found =
      (activeIntroId && projects.find((p) => p.id === activeIntroId)) || projects[0];
    return found ? structuredClone(found) : createBlankProject();
  }, [activeIntroId, projects]);

  const [draft, setDraft] = useState<InterludeProject>(initialProject);
  const [selectedSlideIdx, setSelectedSlideIdx] = useState(0);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('scene');
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const [previewTimeSec, setPreviewTimeSec] = useState<number | null>(null);
  const [liveElapsedSec, setLiveElapsedSec] = useState(0);
  const [isMdViewport, setIsMdViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : true
  );
  const [galleryMode, setGalleryMode] = useState<'none' | 'scene' | 'overlay'>('none');
  const [galleryFilter, setGalleryFilter] = useState<GalleryFilter>('all');
  const [fullscreenPreview, setFullscreenPreview] = useState(false);
  const [jsonModalOpen, setJsonModalOpen] = useState(false);
  const [jsonBuffer, setJsonBuffer] = useState('');
  const [urlInputOpen, setUrlInputOpen] = useState(false);
  const [urlInputValue, setUrlInputValue] = useState('');
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => setIsMdViewport(e.matches);
    setIsMdViewport(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const safeSlideIdx = Math.max(0, Math.min(draft.slides.length - 1, selectedSlideIdx));
  const currentSlide = draft.slides[safeSlideIdx];
  const selectedOverlay =
    currentSlide?.overlays.find((o) => o.id === selectedOverlayId) ??
    currentSlide?.overlays[0] ??
    null;

  const displayedTimeSec = isPlaying ? liveElapsedSec : (previewTimeSec ?? liveElapsedSec);

  const totalDurationSec = useMemo(
    () => draft.slides.reduce((acc, s) => acc + s.durationSec, 0),
    [draft.slides]
  );

  const flashToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const updateSlide = useCallback(
    (updater: (slide: InterludeSlide) => InterludeSlide) => {
      setDraft((prev) => ({
        ...prev,
        updatedAt: Date.now(),
        slides: prev.slides.map((s, idx) => (idx === safeSlideIdx ? updater(s) : s)),
      }));
    },
    [safeSlideIdx]
  );

  const triggerReplay = useCallback(() => {
    setPreviewTimeSec(null);
    setLiveElapsedSec(0);
    setReplayNonce((n) => n + 1);
  }, []);

  const handleScrubTime = useCallback((sec: number) => {
    setIsPlaying(false);
    setPreviewTimeSec(sec);
    setLiveElapsedSec(sec);
  }, []);

  // Process a single image file for the current slide background
  const applyBgFile = useCallback(
    async (file: File) => {
      try {
        const dataUrl = await readImageFileAsDataUrl(file, 960, false);
        updateSlide((s) => ({ ...s, imageSrc: dataUrl }));
        triggerReplay();
        flashToast(`Imagem aplicada na cena ${safeSlideIdx + 1}!`);
      } catch {
        flashToast('Não foi possível ler essa imagem.');
      }
    },
    [flashToast, safeSlideIdx, triggerReplay, updateSlide]
  );

  // Process a single image file as an appearing overlay layer
  const addOverlayFromFile = useCallback(
    async (file: File) => {
      try {
        const dataUrl = await readImageFileAsDataUrl(file, 720, true);
        const newLayer: InterludeOverlayLayer = {
          id: makeId('ov'),
          label: file.name.replace(/\.[^.]+$/, '').slice(0, 24) || 'Camada',
          imageSrc: dataUrl,
          x: 50,
          y: 54,
          widthPct: 58,
          rotation: 0,
          opacity: 1,
          entryAnim: 'pop',
          entryDelaySec: 0.35,
          entryDurationSec: 0.65,
          idleAnim: 'float',
        };
        updateSlide((s) => ({ ...s, overlays: [...s.overlays, newLayer] }));
        setSelectedOverlayId(newLayer.id);
        setInspectorTab('layers');
        triggerReplay();
        flashToast('Camada adicionada! Arrasta-a na pré-visualização.');
      } catch {
        flashToast('Não foi possível ler a imagem da camada.');
      }
    },
    [flashToast, triggerReplay, updateSlide]
  );

  // Batch upload: create new scenes from 1 or multiple selected image files
  const addScenesFromFiles = useCallback(
    async (files: FileList | File[]) => {
      const imageFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
      if (imageFiles.length === 0) {
        flashToast('Seleciona ficheiros de imagem (PNG, JPG, WebP).');
        return;
      }
      try {
        const dataUrls = await Promise.all(
          imageFiles.map((f) => readImageFileAsDataUrl(f, 960, false))
        );
        const startCount = draft.slides.length;
        const createdSlides: InterludeSlide[] = dataUrls.map((src, i) => ({
          ...createBlankSlide(startCount + i),
          imageSrc: src,
          speaker: currentSlide?.speaker ?? 'Fada Lumina',
        }));
        setDraft((prev) => ({
          ...prev,
          updatedAt: Date.now(),
          slides: [...prev.slides, ...createdSlides],
        }));
        setSelectedSlideIdx(startCount);
        setSelectedOverlayId(null);
        setIsPlaying(false);
        triggerReplay();
        flashToast(
          createdSlides.length === 1
            ? 'Nova cena criada com a tua imagem!'
            : `${createdSlides.length} novas cenas criadas com as tuas imagens!`
        );
      } catch {
        flashToast('Erro ao carregar as imagens selecionadas.');
      }
    },
    [currentSlide?.speaker, draft.slides.length, flashToast, triggerReplay]
  );

  // Paste image directly from clipboard (Ctrl+V / Cmd+V)
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            if (inspectorTab === 'layers') {
              void addOverlayFromFile(file);
            } else {
              void applyBgFile(file);
            }
          }
          break;
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [addOverlayFromFile, applyBgFile, inspectorTab]);

  // Drag & drop files anywhere on the editor
  const handleDropFiles = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const files = e.dataTransfer?.files;
    if (!files || files.length === 0) return;
    const imgs = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (imgs.length === 0) return;
    if (inspectorTab === 'layers') {
      for (const f of imgs) {
        await addOverlayFromFile(f);
      }
    } else if (imgs.length === 1) {
      await applyBgFile(imgs[0]);
    } else {
      await addScenesFromFiles(imgs);
    }
  };

  // Slide management
  const handleAddSlide = () => {
    const nextSlide = createBlankSlide(draft.slides.length);
    setDraft((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      slides: [...prev.slides, nextSlide],
    }));
    setSelectedSlideIdx(draft.slides.length);
    setSelectedOverlayId(null);
    setIsPlaying(false);
    triggerReplay();
  };

  const handleDuplicateSlide = (idx: number) => {
    const src = draft.slides[idx];
    if (!src) return;
    const copy: InterludeSlide = {
      ...structuredClone(src),
      id: makeId('slide'),
      effects: src.effects.map((e) => ({ ...e, id: makeId('fx') })),
      overlays: src.overlays.map((o) => ({ ...o, id: makeId('ov') })),
    };
    setDraft((prev) => {
      const next = [...prev.slides];
      next.splice(idx + 1, 0, copy);
      return { ...prev, updatedAt: Date.now(), slides: next };
    });
    setSelectedSlideIdx(idx + 1);
    setSelectedOverlayId(null);
    triggerReplay();
  };

  const handleMoveSlide = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= draft.slides.length) return;
    setDraft((prev) => {
      const next = [...prev.slides];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return { ...prev, updatedAt: Date.now(), slides: next };
    });
    setSelectedSlideIdx(target);
  };

  const handleDeleteSlide = (idx: number) => {
    if (draft.slides.length <= 1) {
      flashToast('O interlúdio precisa de pelo menos 1 cena.');
      return;
    }
    setDraft((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      slides: prev.slides.filter((_, i) => i !== idx),
    }));
    setSelectedSlideIdx(Math.max(0, idx - 1));
    setSelectedOverlayId(null);
  };

  const handlePickGalleryAsset = (src: string, label: string) => {
    if (galleryMode === 'scene') {
      updateSlide((s) => ({ ...s, imageSrc: src }));
      setGalleryMode('none');
      triggerReplay();
      flashToast(`Imagem da cena: ${label}`);
    } else if (galleryMode === 'overlay') {
      const newLayer: InterludeOverlayLayer = {
        id: makeId('ov'),
        label,
        imageSrc: src,
        x: 50,
        y: 55,
        widthPct: 68,
        rotation: 0,
        opacity: 1,
        entryAnim: 'pop',
        entryDelaySec: 0.35,
        entryDurationSec: 0.65,
        idleAnim: 'float',
      };
      updateSlide((s) => ({ ...s, overlays: [...s.overlays, newLayer] }));
      setSelectedOverlayId(newLayer.id);
      setGalleryMode('none');
      setInspectorTab('layers');
      triggerReplay();
      flashToast(`Camada adicionada: ${label}`);
    }
  };

  const handleApplyImageUrl = () => {
    const trimmed = urlInputValue.trim();
    if (!trimmed) return;
    if (inspectorTab === 'layers') {
      const newLayer: InterludeOverlayLayer = {
        id: makeId('ov'),
        label: 'Imagem URL',
        imageSrc: trimmed,
        x: 50,
        y: 54,
        widthPct: 58,
        rotation: 0,
        opacity: 1,
        entryAnim: 'pop',
        entryDelaySec: 0.35,
        entryDurationSec: 0.65,
        idleAnim: 'float',
      };
      updateSlide((s) => ({ ...s, overlays: [...s.overlays, newLayer] }));
      setSelectedOverlayId(newLayer.id);
      flashToast('Camada adicionada por URL!');
    } else {
      updateSlide((s) => ({ ...s, imageSrc: trimmed }));
      flashToast('Imagem da cena atualizada!');
    }
    setUrlInputValue('');
    setUrlInputOpen(false);
    triggerReplay();
  };

  // Effects
  const handleToggleEffect = (type: EffectType, defaultColor: string) => {
    if (!currentSlide) return;
    const exists = currentSlide.effects.find((fx) => fx.type === type);
    if (exists) {
      updateSlide((s) => ({
        ...s,
        effects: s.effects.filter((fx) => fx.type !== type),
      }));
    } else {
      const nextFx: InterludeEffect = {
        id: makeId('fx'),
        type,
        speed: 1,
        density: 2,
        color: defaultColor,
      };
      updateSlide((s) => ({ ...s, effects: [...s.effects, nextFx] }));
    }
  };

  const handleUpdateEffect = (fxId: string, patch: Partial<InterludeEffect>) => {
    updateSlide((s) => ({
      ...s,
      effects: s.effects.map((fx) => (fx.id === fxId ? { ...fx, ...patch } : fx)),
    }));
  };

  // Overlay layers
  const handleUpdateOverlay = useCallback(
    (overlayId: string, patch: Partial<InterludeOverlayLayer>) => {
      updateSlide((s) => ({
        ...s,
        overlays: s.overlays.map((ov) => (ov.id === overlayId ? { ...ov, ...patch } : ov)),
      }));
    },
    [updateSlide]
  );

  const handleDeleteOverlay = (overlayId: string) => {
    updateSlide((s) => ({
      ...s,
      overlays: s.overlays.filter((ov) => ov.id !== overlayId),
    }));
    if (selectedOverlayId === overlayId) setSelectedOverlayId(null);
  };

  const handleMoveOverlay = (overlayId: string, delta: -1 | 1) => {
    updateSlide((s) => {
      const idx = s.overlays.findIndex((ov) => ov.id === overlayId);
      const target = idx + delta;
      if (idx < 0 || target < 0 || target >= s.overlays.length) return s;
      const next = [...s.overlays];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return { ...s, overlays: next };
    });
  };

  // Save / Activate / Export / Import
  const handleSave = () => {
    const clean: InterludeProject = {
      ...draft,
      title: draft.title.trim() || 'Interlúdio Sem Nome',
      updatedAt: Date.now(),
    };
    setDraft(clean);
    const ok = onSaveProject(clean);
    flashToast(
      ok
        ? 'Interlúdio guardado!'
        : 'Espaço local cheio — usa imagens mais leves ou exporta JSON.'
    );
  };

  const handleUseAsGameIntro = () => {
    const clean: InterludeProject = {
      ...draft,
      title: draft.title.trim() || 'Interlúdio Sem Nome',
      updatedAt: Date.now(),
    };
    setDraft(clean);
    const ok = onSaveProject(clean);
    if (ok) {
      onSetActiveIntroId(clean.id);
      flashToast('Ativado! Vai tocar quando clicares em Jogar.');
    } else {
      flashToast('Não foi possível guardar (espaço local insuficiente).');
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(draft.title || 'interludio').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flashToast('Ficheiro JSON descarregado!');
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(jsonBuffer);
      const valid = validateImportedInterlude(parsed);
      if (!valid) {
        flashToast('JSON inválido: precisa de pelo menos 1 cena.');
        return;
      }
      setDraft(valid);
      setSelectedSlideIdx(0);
      setSelectedOverlayId(null);
      setJsonModalOpen(false);
      triggerReplay();
      flashToast('Interlúdio importado!');
    } catch {
      flashToast('Erro ao ler JSON.');
    }
  };

  const handleOpenJsonFile = (file: File) => {
    const reader = new FileReader();
    reader.onerror = () => flashToast('Não foi possível ler o ficheiro.');
    reader.onload = () => {
      try {
        const text = typeof reader.result === 'string' ? reader.result : '';
        const parsed = JSON.parse(text) as Record<string, unknown>;
        // Also support opening a full studio backup file and loading its first interlude
        const candidate =
          parsed && Array.isArray(parsed.interludes) && parsed.interludes.length > 0
            ? parsed.interludes[0]
            : parsed;
        const valid = validateImportedInterlude(candidate);
        if (!valid) {
          flashToast('Ficheiro JSON inválido para interlúdio.');
          return;
        }
        setDraft(valid);
        onSaveProject(valid);
        setSelectedSlideIdx(0);
        setSelectedOverlayId(null);
        setJsonModalOpen(false);
        triggerReplay();
        flashToast(`Interlúdio "${valid.title}" aberto e guardado!`);
      } catch {
        flashToast('Erro ao ler o ficheiro JSON.');
      }
    };
    reader.readAsText(file);
  };

  const isCurrentActiveIntro = activeIntroId === draft.id;

  const filteredGallery = useMemo(() => {
    if (galleryFilter === 'all') return INTERLUDE_GALLERY;
    return INTERLUDE_GALLERY.filter((a) => a.category === galleryFilter);
  }, [galleryFilter]);

  // Shared Scene Timeline Cards Renderer
  const renderTimelineCards = (compactHorizontal: boolean) => (
    <div
      className={
        compactHorizontal
          ? 'flex items-center gap-2 overflow-x-auto pb-1'
          : 'flex flex-col gap-2 pb-4'
      }
    >
      {draft.slides.map((slide, idx) => {
        const selected = idx === safeSlideIdx;
        return (
          <div
            key={slide.id}
            onClick={() => {
              setSelectedSlideIdx(idx);
              setSelectedOverlayId(null);
              setIsPlaying(false);
              triggerReplay();
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSelectedSlideIdx(idx);
                setSelectedOverlayId(null);
                setIsPlaying(false);
                triggerReplay();
              }
            }}
            className={`${
              compactHorizontal ? 'w-[170px] shrink-0' : 'w-full'
            } rounded-xl p-2 border transition-colors cursor-pointer flex gap-2 items-start ${
              selected
                ? 'bg-[#172636] border-amber-300/80'
                : 'bg-[#111D29] border-white/10 hover:border-white/25'
            }`}
          >
            <div className="w-11 h-14 rounded-lg overflow-hidden bg-[#0A1118] border border-white/10 shrink-0 relative">
              <img
                src={slide.imageSrc}
                alt={`Cena ${idx + 1}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-black/75 text-[9px] font-bold text-amber-200 tabular-nums">
                {slide.durationSec.toFixed(1)}s
              </span>
            </div>

            <div className="min-w-0 flex-1 flex flex-col justify-between self-stretch">
              <div>
                <div className="text-[11px] font-bold text-white truncate">
                  {idx + 1}. {slide.speaker.trim() || 'Cena'}
                </div>
                <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                  {slide.text || 'Sem texto'}
                </p>
              </div>
              <div
                className="mt-1 flex items-center gap-1"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => handleMoveSlide(idx, -1)}
                  disabled={idx === 0}
                  className="w-6 h-6 rounded bg-white/8 hover:bg-white/16 disabled:opacity-30 flex items-center justify-center text-slate-300 cursor-pointer"
                  title="Mover antes"
                  aria-label="Mover cena antes"
                >
                  <ArrowUp className="w-3 h-3" />
                </button>
                <button
                  onClick={() => handleMoveSlide(idx, 1)}
                  disabled={idx === draft.slides.length - 1}
                  className="w-6 h-6 rounded bg-white/8 hover:bg-white/16 disabled:opacity-30 flex items-center justify-center text-slate-300 cursor-pointer"
                  title="Mover depois"
                  aria-label="Mover cena depois"
                >
                  <ArrowDown className="w-3 h-3" />
                </button>
                <button
                  onClick={() => handleDuplicateSlide(idx)}
                  className="w-6 h-6 rounded bg-white/8 hover:bg-white/16 flex items-center justify-center text-slate-300 cursor-pointer"
                  title="Duplicar"
                  aria-label="Duplicar cena"
                >
                  <Copy className="w-3 h-3" />
                </button>
                <button
                  onClick={() => handleDeleteSlide(idx)}
                  className="w-6 h-6 rounded bg-rose-500/15 hover:bg-rose-500/30 flex items-center justify-center text-rose-300 cursor-pointer ml-auto"
                  title="Apagar"
                  aria-label="Apagar cena"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!isDraggingFile) setIsDraggingFile(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setIsDraggingFile(false);
      }}
      onDrop={handleDropFiles}
      className="fixed inset-0 z-[70] bg-[#0B1219] text-slate-100 flex flex-col overflow-hidden"
    >
      {/* Drag-and-Drop Overlay Indicator */}
      {isDraggingFile && (
        <div className="pointer-events-none fixed inset-0 z-[95] bg-[#09121C]/85 backdrop-blur-xs border-4 border-dashed border-amber-300 flex flex-col items-center justify-center gap-2">
          <Upload className="w-10 h-10 text-amber-300" />
          <p className="font-display text-lg font-bold text-white">
            Larga a imagem aqui para adicionar
          </p>
          <p className="text-xs text-slate-300">
            {inspectorTab === 'layers'
              ? 'Vai ser adicionada como camada sobreposta na cena atual'
              : '1 imagem atualiza a cena atual · várias imagens criam novas cenas'}
          </p>
        </div>
      )}

      {/* Top Studio Header */}
      <header className="shrink-0 h-13 px-3 sm:px-4 bg-[#0F1822] border-b border-white/10 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={onClose}
            className="h-8 px-2.5 rounded-lg bg-white/8 hover:bg-white/15 text-slate-100 text-xs font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar</span>
          </button>
          <input
            type="text"
            value={draft.title}
            onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
            aria-label="Nome do interlúdio"
            placeholder="Nome do interlúdio"
            className="bg-transparent border border-transparent hover:border-white/15 focus:border-amber-300/60 focus:bg-[#14202D] rounded-lg px-2 py-1 font-display text-sm font-bold text-[#FFF8E7] outline-none min-w-0 w-32 sm:w-56 truncate"
          />
        </div>

        <div className="hidden lg:flex items-center gap-2 text-xs font-medium text-slate-400 tabular-nums whitespace-nowrap">
          <span>
            {draft.slides.length} {draft.slides.length === 1 ? 'cena' : 'cenas'}
          </span>
          <span aria-hidden="true">·</span>
          <span>{totalDurationSec.toFixed(1)}s total</span>
          <span aria-hidden="true">·</span>
          <span>{isCurrentActiveIntro ? 'Intro ativa no jogo' : 'Rascunho'}</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => {
              setIsPlaying(false);
              setFullscreenPreview(true);
            }}
            className="h-8 px-2.5 rounded-lg bg-white/8 hover:bg-white/15 text-slate-100 text-xs font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            title="Testar em ecrã inteiro"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span className="hidden sm:inline">Testar</span>
          </button>
          <button
            onClick={handleUseAsGameIntro}
            className={`h-8 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
              isCurrentActiveIntro
                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/45'
                : 'bg-white/8 hover:bg-white/15 text-amber-200 border border-amber-300/35'
            }`}
            title="Usar este interlúdio na introdução do jogo"
          >
            {isCurrentActiveIntro ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Film className="w-3.5 h-3.5" />
            )}
            <span className="hidden md:inline">
              {isCurrentActiveIntro ? 'Intro Ativa' : 'Usar na Intro'}
            </span>
          </button>
          <button
            onClick={handleSave}
            className="h-8 px-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#1A1204] font-display text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Guardar</span>
          </button>
        </div>
      </header>

      {/* Responsive Workspace:
          - < md (narrow pane / mobile): Compact top live preview strip + full-height scrollable Inspector below (ZERO collapse!)
          - md..xl (768px..1199px, typical AI Studio preview pane): 2-column side-by-side!
          - >= xl (1200px+): 3-column desktop studio! */}
      <div className="flex-1 min-h-0 flex flex-col md:grid md:grid-cols-[minmax(285px,44%)_1fr] xl:grid-cols-[255px_minmax(300px,1fr)_395px] overflow-hidden">
        {/* XL-ONLY LEFT COLUMN: Vertical Scenes Timeline */}
        <aside className="hidden xl:flex xl:flex-col h-full overflow-hidden bg-[#0D1620] border-r border-white/10 p-3 gap-2.5">
          <div className="flex items-center justify-between gap-2 shrink-0">
            <h2 className="text-xs font-bold text-slate-200">Cenas ({draft.slides.length})</h2>
            <div className="flex items-center gap-1">
              <label
                className="relative h-7 px-2 rounded-md bg-amber-400/18 hover:bg-amber-400/30 border border-amber-300/40 text-amber-200 text-[11px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                title="Selecionar uma ou várias imagens para criar cenas"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                <span>Imagens</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    if (e.target.files) void addScenesFromFiles(e.target.files);
                    e.target.value = '';
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
              </label>
              <button
                onClick={handleAddSlide}
                className="h-7 w-7 rounded-md bg-white/8 hover:bg-white/15 text-slate-200 flex items-center justify-center cursor-pointer"
                title="Adicionar cena vazia"
                aria-label="Adicionar cena"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto">{renderTimelineCards(false)}</div>
        </aside>

        {/* PREVIEW STAGE COLUMN (Compact Top Strip on < md, Full Left Column on md..xl, Center Column on xl+) */}
        <main className="shrink-0 md:shrink md:h-full bg-[#091017] border-b md:border-b-0 border-white/10 p-2.5 sm:p-3 flex flex-col gap-2 overflow-hidden">
          {/* Mobile (< md) Compact Side-by-Side Preview + Controls */}
          <div className="flex md:hidden items-center gap-3 h-[215px]">
            <div className="h-full aspect-[9/16] rounded-xl overflow-hidden border border-white/15 bg-[#110B19] shrink-0 shadow-lg">
              <InterludePlayer
                project={draft}
                muted={muted || isMdViewport}
                mode="preview"
                compact
                activeSlideIndex={safeSlideIdx}
                onActiveSlideChange={(next) => {
                  setSelectedSlideIdx(next);
                  setSelectedOverlayId(null);
                  setPreviewTimeSec(null);
                }}
                isPlaying={isPlaying && !isMdViewport}
                onPlayingChange={(next) => {
                  if (!isMdViewport) setIsPlaying(next);
                }}
                replayNonce={replayNonce}
                selectedOverlayId={selectedOverlayId}
                onSelectOverlay={(ovId) => {
                  setSelectedOverlayId(ovId);
                  if (ovId) setInspectorTab('layers');
                }}
                onMoveOverlay={(ovId, x, y) => handleUpdateOverlay(ovId, { x, y })}
                onMoveSceneImage={(imagePosX, imagePosY) =>
                  updateSlide((s) => ({ ...s, imagePosX, imagePosY }))
                }
                previewTimeSec={previewTimeSec}
                onElapsedChange={!isMdViewport ? setLiveElapsedSec : undefined}
              />
            </div>

            <div className="flex-1 min-w-0 h-full flex flex-col justify-between py-0.5">
              <div>
                <div className="text-xs font-bold text-amber-200 tabular-nums">
                  Cena {safeSlideIdx + 1} de {draft.slides.length} ·{' '}
                  {currentSlide?.durationSec.toFixed(1)}s
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                  Carrega imagens abaixo ou arrasta-as para aqui.
                </p>
              </div>

              {/* Compact Quick Add Scenes Row */}
              <div className="flex flex-col gap-1.5">
                <label className="relative h-9 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1A1204] font-display text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap">
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>+ Adicionar Imagens</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => {
                      if (e.target.files) void addScenesFromFiles(e.target.files);
                      e.target.value = '';
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                </label>

                <div className="grid grid-cols-3 gap-1">
                  <button
                    onClick={() => {
                      setSelectedSlideIdx(Math.max(0, safeSlideIdx - 1));
                      setSelectedOverlayId(null);
                      triggerReplay();
                    }}
                    disabled={safeSlideIdx === 0}
                    className="h-8 rounded-lg bg-white/8 disabled:opacity-35 flex items-center justify-center text-slate-200 cursor-pointer"
                    aria-label="Cena anterior"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (!isPlaying) triggerReplay();
                      setIsPlaying((p) => !p);
                    }}
                    className="h-8 rounded-lg bg-white/12 text-amber-200 flex items-center justify-center cursor-pointer"
                    aria-label={isPlaying ? 'Pausa' : 'Reproduzir'}
                  >
                    {isPlaying ? (
                      <Pause className="w-3.5 h-3.5 fill-current" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-current" />
                    )}
                  </button>
                  <button
                    onClick={() => {
                      setSelectedSlideIdx(Math.min(draft.slides.length - 1, safeSlideIdx + 1));
                      setSelectedOverlayId(null);
                      triggerReplay();
                    }}
                    disabled={safeSlideIdx >= draft.slides.length - 1}
                    className="h-8 rounded-lg bg-white/8 disabled:opacity-35 flex items-center justify-center text-slate-200 cursor-pointer"
                    aria-label="Próxima cena"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1">
                  <button
                    onClick={handleAddSlide}
                    className="h-7 rounded-lg bg-white/6 hover:bg-white/12 text-[11px] font-semibold text-slate-200 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Nova Cena</span>
                  </button>
                  <button
                    onClick={triggerReplay}
                    className="h-7 rounded-lg bg-white/6 hover:bg-white/12 text-[11px] font-semibold text-amber-200 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Rever</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Desktop / Medium (>= md) Full 9:16 Stage + Transport + Horizontal Timeline (md..xl) */}
          <div className="hidden md:flex flex-1 min-h-0 flex-col items-center justify-center gap-2.5 overflow-hidden">
            <div className="relative flex-1 min-h-0 max-h-[640px] aspect-[9/16] rounded-2xl overflow-hidden border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.65)] bg-[#110B19]">
              <InterludePlayer
                project={draft}
                muted={muted || !isMdViewport}
                mode="preview"
                activeSlideIndex={safeSlideIdx}
                onActiveSlideChange={(next) => {
                  setSelectedSlideIdx(next);
                  setSelectedOverlayId(null);
                  setPreviewTimeSec(null);
                }}
                isPlaying={isPlaying && isMdViewport}
                onPlayingChange={(next) => {
                  if (isMdViewport) setIsPlaying(next);
                }}
                replayNonce={replayNonce}
                selectedOverlayId={selectedOverlayId}
                onSelectOverlay={(ovId) => {
                  setSelectedOverlayId(ovId);
                  if (ovId) setInspectorTab('layers');
                }}
                onMoveOverlay={(ovId, x, y) => handleUpdateOverlay(ovId, { x, y })}
                onMoveSceneImage={(imagePosX, imagePosY) =>
                  updateSlide((s) => ({ ...s, imagePosX, imagePosY }))
                }
                previewTimeSec={previewTimeSec}
                onElapsedChange={isMdViewport ? setLiveElapsedSec : undefined}
              />
            </div>

            {/* Transport Bar + Live Scene Timeline Scrubber */}
            <div className="shrink-0 flex flex-col items-center gap-1.5 w-full max-w-[360px]">
              <div className="flex items-center gap-1.5 bg-[#101A24] border border-white/10 rounded-xl px-2.5 py-1.5">
                <button
                  onClick={() => {
                    setSelectedSlideIdx(0);
                    setSelectedOverlayId(null);
                    triggerReplay();
                    setIsPlaying(true);
                  }}
                  className="h-8 px-2 rounded-lg bg-white/6 hover:bg-white/12 text-slate-200 text-xs font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  title="Recomeçar da cena 1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">Início</span>
                </button>
                <button
                  onClick={() => {
                    setSelectedSlideIdx(Math.max(0, safeSlideIdx - 1));
                    setSelectedOverlayId(null);
                    triggerReplay();
                  }}
                  disabled={safeSlideIdx === 0}
                  className="w-8 h-8 rounded-lg bg-white/6 hover:bg-white/12 disabled:opacity-35 flex items-center justify-center text-slate-200 cursor-pointer"
                  aria-label="Cena anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    if (!isPlaying) {
                      triggerReplay();
                    }
                    setIsPlaying((p) => !p);
                  }}
                  className="h-8 px-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#1A1204] font-display text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5 fill-current" />
                      <span>Pausa</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Reproduzir</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => {
                    setSelectedSlideIdx(Math.min(draft.slides.length - 1, safeSlideIdx + 1));
                    setSelectedOverlayId(null);
                    triggerReplay();
                  }}
                  disabled={safeSlideIdx >= draft.slides.length - 1}
                  className="w-8 h-8 rounded-lg bg-white/6 hover:bg-white/12 disabled:opacity-35 flex items-center justify-center text-slate-200 cursor-pointer"
                  aria-label="Próxima cena"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={triggerReplay}
                  className="h-8 px-2.5 rounded-lg bg-white/6 hover:bg-white/12 text-amber-200 text-xs font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  title="Repetir animações da cena"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Rever</span>
                </button>
              </div>

              {currentSlide && (
                <div className="w-full flex items-center gap-2 bg-[#101A24]/90 border border-white/10 rounded-lg px-2.5 py-1">
                  <Clock className="w-3 h-3 text-amber-300 shrink-0" />
                  <span className="text-[10px] font-bold text-amber-200 tabular-nums w-8 shrink-0">
                    {displayedTimeSec.toFixed(1)}s
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={currentSlide.durationSec}
                    step={0.05}
                    value={Math.min(currentSlide.durationSec, displayedTimeSec)}
                    onChange={(e) => handleScrubTime(Number(e.target.value))}
                    className="flex-1 h-1.5 accent-amber-400 cursor-pointer"
                    aria-label="Tempo da cena"
                  />
                  <span className="text-[10px] font-semibold text-slate-400 tabular-nums w-8 text-right shrink-0">
                    {currentSlide.durationSec.toFixed(1)}s
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Compact Horizontal Scenes Strip for md..xl screens (hidden on xl where left sidebar shows) */}
          <div className="hidden md:flex xl:hidden flex-col gap-1.5 pt-2 border-t border-white/10 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-300">
                Cenas ({draft.slides.length})
              </span>
              <div className="flex items-center gap-1.5">
                <label className="relative h-7 px-2.5 rounded-md bg-amber-400/18 hover:bg-amber-400/30 border border-amber-300/40 text-amber-200 text-[11px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap">
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>+ Imagens</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => {
                      if (e.target.files) void addScenesFromFiles(e.target.files);
                      e.target.value = '';
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                </label>
                <button
                  onClick={handleAddSlide}
                  className="h-7 px-2 rounded-md bg-white/8 hover:bg-white/15 text-slate-200 text-[11px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nova</span>
                </button>
              </div>
            </div>
            {renderTimelineCards(true)}
          </div>
        </main>

        {/* INSPECTOR COLUMN (Full remaining height on mobile, right column on md+ and xl+) */}
        <section className="flex-1 min-h-0 flex flex-col bg-[#0D1620] md:border-l border-white/10 overflow-hidden">
          {/* Segmented Inspector Tabs */}
          <div className="shrink-0 p-1.5 border-b border-white/10 grid grid-cols-5 gap-1 bg-[#0F1822]">
            {(
              [
                { id: 'scene', label: 'Cena', icon: ImageIcon },
                { id: 'camera', label: 'Câmara', icon: Video },
                { id: 'effects', label: 'Efeitos', icon: Wand2 },
                { id: 'layers', label: 'Camadas', icon: Layers },
                { id: 'project', label: 'Projeto', icon: FolderOpen },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setInspectorTab(id)}
                className={`h-9 px-1 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                  inspectorTab === id
                    ? 'bg-amber-400 text-[#1A1204] font-bold'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0 hidden sm:block" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Scrollable Inspector Body */}
          <div className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-4 flex flex-col gap-5 pb-10">
            {inspectorTab === 'scene' && currentSlide && (
              <>
                {/* Mobile Scene Switcher Strip */}
                <div className="flex md:hidden flex-col gap-1.5 pb-3 border-b border-white/8">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200">
                      Cenas ({draft.slides.length})
                    </span>
                    <button
                      onClick={handleAddSlide}
                      className="h-7 px-2 rounded-md bg-white/8 text-amber-200 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Nova Cena</span>
                    </button>
                  </div>
                  {renderTimelineCards(true)}
                </div>

                {/* Image Source — Native <label> inputs + Drag & Drop + Gallery + URL */}
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-200">
                      Imagem da Cena {safeSlideIdx + 1}
                    </h3>
                    <div className="flex items-center gap-1 text-[11px]">
                      <button
                        onClick={() => updateSlide((s) => ({ ...s, imageFit: 'cover' }))}
                        className={`px-2 py-0.5 rounded cursor-pointer ${
                          currentSlide.imageFit === 'cover'
                            ? 'bg-amber-400/25 text-amber-200 font-bold'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        Preencher
                      </button>
                      <button
                        onClick={() => updateSlide((s) => ({ ...s, imageFit: 'contain' }))}
                        className={`px-2 py-0.5 rounded cursor-pointer ${
                          currentSlide.imageFit === 'contain'
                            ? 'bg-amber-400/25 text-amber-200 font-bold'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        Ajustar
                      </button>
                    </div>
                  </div>

                  {/* Direct Native File Upload Dropzone */}
                  <label className="relative rounded-xl border-2 border-dashed border-amber-300/45 hover:border-amber-300 bg-[#131F2C] hover:bg-[#182738] p-3 flex items-center gap-3 cursor-pointer transition-colors">
                    <div className="w-11 h-11 rounded-lg overflow-hidden bg-black/40 border border-white/10 shrink-0">
                      <img
                        src={currentSlide.imageSrc}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-amber-200 flex items-center gap-1.5">
                        <Upload className="w-3.5 h-3.5 shrink-0" />
                        <span>Escolher Imagem do Computador</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Clica aqui, arrasta um ficheiro ou faz Ctrl+V
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void applyBgFile(file);
                        e.target.value = '';
                      }}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                  </label>

                  {/* Secondary Quick Actions: Multi-Image Add, Built-in Gallery, Paste URL */}
                  <div className="grid grid-cols-3 gap-1.5">
                    <label className="relative h-9 px-2 rounded-lg bg-white/7 hover:bg-white/14 border border-white/10 text-amber-200 text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap">
                      <ImagePlus className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">+ Várias Cenas</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => {
                          if (e.target.files) void addScenesFromFiles(e.target.files);
                          e.target.value = '';
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                    </label>
                    <button
                      onClick={() => {
                        setGalleryFilter('all');
                        setGalleryMode('scene');
                      }}
                      className="h-9 px-2 rounded-lg bg-white/7 hover:bg-white/14 border border-white/10 text-slate-200 text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">Galeria</span>
                    </button>
                    <button
                      onClick={() => setUrlInputOpen((v) => !v)}
                      className={`h-9 px-2 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
                        urlInputOpen
                          ? 'bg-amber-400/20 border-amber-300/60 text-amber-200'
                          : 'bg-white/7 hover:bg-white/14 border-white/10 text-slate-200'
                      }`}
                    >
                      <Link2 className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">Link URL</span>
                    </button>
                  </div>

                  {urlInputOpen && (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="url"
                        value={urlInputValue}
                        onChange={(e) => setUrlInputValue(e.target.value)}
                        placeholder="https://... ou /assets/..."
                        className="flex-1 h-9 px-2.5 rounded-lg bg-[#131F2C] border border-white/15 focus:border-amber-300 text-xs text-white outline-none"
                      />
                      <button
                        onClick={handleApplyImageUrl}
                        className="h-9 px-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#1A1204] text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        Aplicar
                      </button>
                    </div>
                  )}

                  {/* Scene Image Position (X / Y) & Scale */}
                  {(() => {
                    const posX = Math.round(currentSlide.imagePosX ?? 0);
                    const posY = Math.round(currentSlide.imagePosY ?? 0);
                    const imgScalePct = Math.round((currentSlide.imageScale ?? 1) * 100);
                    const isModified = posX !== 0 || posY !== 0 || imgScalePct !== 100;
                    const formatSigned = (val: number) => (val > 0 ? `+${val}%` : `${val}%`);
                    const clampPos = (val: number) => Math.max(-60, Math.min(60, Math.round(val)));
                    const clampScalePct = (val: number) => Math.max(50, Math.min(200, Math.round(val)));

                    return (
                      <div className="mt-1 rounded-xl bg-[#131F2C] border border-white/10 p-3 flex flex-col gap-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="text-[11px] font-bold text-slate-200">
                              Posição da Imagem de Cena (X / Y)
                            </div>
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              Ajusta nos controlos ou arrasta a imagem na pré-visualização.
                            </p>
                          </div>
                          <button
                            onClick={() =>
                              updateSlide((s) => ({
                                ...s,
                                imagePosX: 0,
                                imagePosY: 0,
                                imageScale: 1,
                              }))
                            }
                            disabled={!isModified}
                            className="h-7 px-2 rounded-lg bg-white/7 hover:bg-white/15 disabled:opacity-35 text-[10px] font-semibold text-amber-200 flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                            title="Repor posição e escala originais"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Centrar</span>
                          </button>
                        </div>

                        {/* Position X */}
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-semibold text-slate-300">Posição X (Horizontal)</span>
                            <span className="font-bold text-amber-200 tabular-nums">
                              {formatSigned(posX)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateSlide((s) => ({
                                  ...s,
                                  imagePosX: clampPos((s.imagePosX ?? 0) - 1),
                                }))
                              }
                              className="w-7 h-7 rounded-md bg-white/8 hover:bg-white/16 text-slate-200 text-xs font-bold flex items-center justify-center cursor-pointer shrink-0"
                              aria-label="Mover imagem para a esquerda"
                            >
                              −
                            </button>
                            <input
                              type="range"
                              min={-60}
                              max={60}
                              step={1}
                              value={posX}
                              onChange={(e) =>
                                updateSlide((s) => ({
                                  ...s,
                                  imagePosX: clampPos(Number(e.target.value)),
                                }))
                              }
                              className="flex-1 accent-amber-400 cursor-pointer"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateSlide((s) => ({
                                  ...s,
                                  imagePosX: clampPos((s.imagePosX ?? 0) + 1),
                                }))
                              }
                              className="w-7 h-7 rounded-md bg-white/8 hover:bg-white/16 text-slate-200 text-xs font-bold flex items-center justify-center cursor-pointer shrink-0"
                              aria-label="Mover imagem para a direita"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        {/* Position Y */}
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-semibold text-slate-300">Posição Y (Vertical)</span>
                            <span className="font-bold text-amber-200 tabular-nums">
                              {formatSigned(posY)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateSlide((s) => ({
                                  ...s,
                                  imagePosY: clampPos((s.imagePosY ?? 0) - 1),
                                }))
                              }
                              className="w-7 h-7 rounded-md bg-white/8 hover:bg-white/16 text-slate-200 text-xs font-bold flex items-center justify-center cursor-pointer shrink-0"
                              aria-label="Mover imagem para cima"
                            >
                              −
                            </button>
                            <input
                              type="range"
                              min={-60}
                              max={60}
                              step={1}
                              value={posY}
                              onChange={(e) =>
                                updateSlide((s) => ({
                                  ...s,
                                  imagePosY: clampPos(Number(e.target.value)),
                                }))
                              }
                              className="flex-1 accent-amber-400 cursor-pointer"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateSlide((s) => ({
                                  ...s,
                                  imagePosY: clampPos((s.imagePosY ?? 0) + 1),
                                }))
                              }
                              className="w-7 h-7 rounded-md bg-white/8 hover:bg-white/16 text-slate-200 text-xs font-bold flex items-center justify-center cursor-pointer shrink-0"
                              aria-label="Mover imagem para baixo"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        {/* Image Scale */}
                        <div className="flex flex-col gap-1 pt-1 border-t border-white/8">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-semibold text-slate-300">Escala da Imagem</span>
                            <span className="font-bold text-amber-200 tabular-nums">
                              {imgScalePct}%
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateSlide((s) => ({
                                  ...s,
                                  imageScale: clampScalePct(Math.round((s.imageScale ?? 1) * 100) - 5) / 100,
                                }))
                              }
                              className="w-7 h-7 rounded-md bg-white/8 hover:bg-white/16 text-slate-200 text-xs font-bold flex items-center justify-center cursor-pointer shrink-0"
                              aria-label="Reduzir escala da imagem"
                            >
                              −
                            </button>
                            <input
                              type="range"
                              min={50}
                              max={200}
                              step={5}
                              value={imgScalePct}
                              onChange={(e) =>
                                updateSlide((s) => ({
                                  ...s,
                                  imageScale: clampScalePct(Number(e.target.value)) / 100,
                                }))
                              }
                              className="flex-1 accent-amber-400 cursor-pointer"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateSlide((s) => ({
                                  ...s,
                                  imageScale: clampScalePct(Math.round((s.imageScale ?? 1) * 100) + 5) / 100,
                                }))
                              }
                              className="w-7 h-7 rounded-md bg-white/8 hover:bg-white/16 text-slate-200 text-xs font-bold flex items-center justify-center cursor-pointer shrink-0"
                              aria-label="Aumentar escala da imagem"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Quick Scene Atmosphere Effects (Escurecer, Chuva, Relâmpagos) */}
                  {(() => {
                    const hasDarken = currentSlide.effects.some((fx) => fx.type === 'darken');
                    const hasRain = currentSlide.effects.some((fx) => fx.type === 'rain');
                    const hasLightning = currentSlide.effects.some((fx) => fx.type === 'lightning');
                    const anyAtmosphere = hasDarken || hasRain || hasLightning;

                    const quickItems: Array<{
                      type: EffectType;
                      label: string;
                      active: boolean;
                      color: string;
                      Icon: typeof Moon;
                    }> = [
                      {
                        type: 'darken',
                        label: 'Escurecer',
                        active: hasDarken,
                        color: '#070914',
                        Icon: Moon,
                      },
                      {
                        type: 'rain',
                        label: 'Chuva',
                        active: hasRain,
                        color: '#BAE6FD',
                        Icon: CloudRain,
                      },
                      {
                        type: 'lightning',
                        label: 'Relâmpagos',
                        active: hasLightning,
                        color: '#E0F2FE',
                        Icon: Zap,
                      },
                    ];

                    return (
                      <div className="mt-1 rounded-xl bg-[#131F2C] border border-white/10 p-3 flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-slate-200">
                            Atmosfera da Cena
                          </span>
                          {anyAtmosphere && (
                            <button
                              type="button"
                              onClick={() => setInspectorTab('effects')}
                              className="text-[10px] font-semibold text-amber-300 hover:text-amber-200 cursor-pointer whitespace-nowrap"
                            >
                              Afinar nos Efeitos
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {quickItems.map(({ type, label, active, color, Icon }) => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => handleToggleEffect(type, color)}
                              className={`h-9 px-2 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                                active
                                  ? 'bg-amber-400/20 border-amber-300/75 text-amber-100 font-bold'
                                  : 'bg-white/6 hover:bg-white/12 border-white/10 text-slate-300'
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">{label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Text Box Below Image */}
                <div className="pt-4 border-t border-white/8 flex flex-col gap-3">
                  <h3 className="text-xs font-bold text-slate-200">
                    Quadro de Texto Abaixo da Imagem
                  </h3>
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-semibold text-slate-400">
                      Nome / Personagem (opcional)
                    </label>
                    <input
                      type="text"
                      value={currentSlide.speaker}
                      onChange={(e) => updateSlide((s) => ({ ...s, speaker: e.target.value }))}
                      placeholder="Ex.: Fada Lumina ou Narrador"
                      className="h-9 px-3 rounded-lg bg-[#131F2C] border border-white/10 focus:border-amber-300/60 text-xs text-white outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-semibold text-slate-400">
                      Texto da cena
                    </label>
                    <textarea
                      rows={3}
                      value={currentSlide.text}
                      onChange={(e) => updateSlide((s) => ({ ...s, text: e.target.value }))}
                      placeholder="Escreve o texto que aparece no quadro abaixo da imagem..."
                      className="p-3 rounded-lg bg-[#131F2C] border border-white/10 focus:border-amber-300/60 text-xs text-white leading-relaxed outline-none resize-y"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-semibold text-slate-400">
                      Animação do texto
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {TEXT_ANIM_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => {
                            updateSlide((s) => ({ ...s, textAnimation: opt.value }));
                            triggerReplay();
                          }}
                          className={`h-8 px-2 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors truncate ${
                            currentSlide.textAnimation === opt.value
                              ? 'bg-amber-400 text-[#1A1204] font-bold'
                              : 'bg-[#131F2C] text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Timing, Camera, Transition & Sound */}
                <div className="pt-4 border-t border-white/8 flex flex-col gap-3.5">
                  <h3 className="text-xs font-bold text-slate-200">Tempo, Câmara e Som</h3>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-400">Duração desta imagem</span>
                      <span className="font-bold text-amber-300 tabular-nums">
                        {currentSlide.durationSec.toFixed(1)} segundos
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1.5}
                      max={15}
                      step={0.5}
                      value={currentSlide.durationSec}
                      onChange={(e) =>
                        updateSlide((s) => ({ ...s, durationSec: Number(e.target.value) }))
                      }
                      className="w-full accent-amber-400 cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-semibold text-slate-400">
                        Efeito de câmara
                      </label>
                      <button
                        onClick={() => setInspectorTab('camera')}
                        className="h-9 px-2.5 rounded-lg bg-[#131F2C] hover:bg-[#192838] border border-amber-300/35 text-xs text-amber-200 font-semibold flex items-center justify-between gap-1.5 cursor-pointer"
                      >
                        <span className="truncate">
                          {CAMERA_CATALOG.find((c) => c.motion === currentSlide.cameraMotion)
                            ?.label ?? 'Estático'}
                        </span>
                        <Video className="w-3.5 h-3.5 shrink-0 opacity-85" />
                      </button>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-semibold text-slate-400">
                        Transição de entrada
                      </label>
                      <select
                        value={currentSlide.transition}
                        onChange={(e) => {
                          updateSlide((s) => ({
                            ...s,
                            transition: e.target.value as SlideTransition,
                          }));
                          triggerReplay();
                        }}
                        className="h-9 px-2.5 rounded-lg bg-[#131F2C] border border-white/10 text-xs text-white outline-none"
                      >
                        {TRANSITION_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-semibold text-slate-400">
                      Som ao entrar nesta cena
                    </label>
                    <select
                      value={currentSlide.soundCue}
                      onChange={(e) =>
                        updateSlide((s) => ({
                          ...s,
                          soundCue: e.target.value as SlideSoundCue,
                        }))
                      }
                      className="h-9 px-2.5 rounded-lg bg-[#131F2C] border border-white/10 text-xs text-white outline-none"
                    >
                      {SOUND_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            {inspectorTab === 'camera' && currentSlide && (
              <>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold text-slate-200">
                      Movimento de Câmara (Cena {safeSlideIdx + 1})
                    </h3>
                    <button
                      onClick={triggerReplay}
                      className="h-7 px-2.5 rounded-md bg-amber-400/18 hover:bg-amber-400/30 border border-amber-300/40 text-amber-200 text-[11px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Testar Câmara</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {CAMERA_CATALOG.map((item) => {
                      const active = currentSlide.cameraMotion === item.motion;
                      return (
                        <button
                          key={item.motion}
                          onClick={() => {
                            updateSlide((s) => ({ ...s, cameraMotion: item.motion }));
                            triggerReplay();
                          }}
                          className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-amber-400/18 border-amber-300/75 text-white'
                              : 'bg-[#121E2B] border-white/10 hover:border-white/25 text-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold truncate">{item.label}</span>
                            {active && <Check className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
                          </div>
                          <p className="text-[10px] text-slate-400 leading-snug mt-0.5">
                            {item.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {currentSlide.cameraMotion !== 'none' && (() => {
                  const curIntensity =
                    currentSlide.cameraIntensity === 1 || currentSlide.cameraIntensity === 3
                      ? currentSlide.cameraIntensity
                      : 2;
                  const defaultZoom = curIntensity === 1 ? 1.12 : curIntensity === 3 ? 1.42 : 1.24;
                  const defaultPan = curIntensity === 1 ? 3 : curIntensity === 3 ? 10 : 6;
                  const zoomStart = currentSlide.cameraZoomStart ?? 1;
                  const zoomMax = currentSlide.cameraZoomMax ?? defaultZoom;
                  const panPct = currentSlide.cameraPanPct ?? defaultPan;
                  const camSpeed = currentSlide.cameraSpeed ?? 1;
                  const camDelay = currentSlide.cameraDelaySec ?? 0;
                  const camEasing: CameraEasing = currentSlide.cameraEasing ?? 'smooth';
                  const focusPresets: Record<CameraFocus, { x: number; y: number }> = {
                    center: { x: 50, y: 50 },
                    top: { x: 50, y: 18 },
                    bottom: { x: 50, y: 82 },
                    left: { x: 20, y: 50 },
                    right: { x: 80, y: 50 },
                  };
                  const baseFocus = focusPresets[currentSlide.cameraFocus ?? 'center'];
                  const focusX = currentSlide.cameraFocusX ?? baseFocus.x;
                  const focusY = currentSlide.cameraFocusY ?? baseFocus.y;
                  const isAlwaysLoop =
                    currentSlide.cameraMotion === 'parallax_25d' ||
                    currentSlide.cameraMotion === 'breathe' ||
                    currentSlide.cameraMotion === 'orbit';

                  return (
                    <div className="pt-4 border-t border-white/8 flex flex-col gap-4">
                      {/* Quick Intensity Presets */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-slate-300">
                            Predefinição rápida
                          </span>
                          <button
                            onClick={() => {
                              updateSlide((s) => ({
                                ...s,
                                cameraIntensity: 2,
                                cameraZoomStart: 1,
                                cameraZoomMax: 1.24,
                                cameraPanPct: 6,
                                cameraSpeed: 1,
                                cameraDelaySec: 0,
                                cameraEasing: 'smooth',
                                cameraFocus: 'center',
                                cameraFocusX: 50,
                                cameraFocusY: 50,
                              }));
                              triggerReplay();
                            }}
                            className="text-[11px] font-semibold text-slate-400 hover:text-slate-200 cursor-pointer"
                          >
                            Repor padrões
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {(
                            [
                              { v: 1, l: 'Suave', zoom: 1.12, pan: 3 },
                              { v: 2, l: 'Médio', zoom: 1.24, pan: 6 },
                              { v: 3, l: 'Intenso', zoom: 1.48, pan: 11 },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.v}
                              onClick={() => {
                                updateSlide((s) => ({
                                  ...s,
                                  cameraIntensity: opt.v,
                                  cameraZoomMax: opt.zoom,
                                  cameraPanPct: opt.pan,
                                }));
                                triggerReplay();
                              }}
                              className={`h-8 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                                curIntensity === opt.v
                                  ? 'bg-amber-400 text-[#1A1204] font-bold'
                                  : 'bg-[#131F2C] text-slate-300 hover:bg-white/10'
                              }`}
                            >
                              {opt.l}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Zoom Range Controls (Max Zoom & Start Zoom) */}
                      <div className="rounded-xl bg-[#111C28] border border-white/10 p-3 flex flex-col gap-3">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-amber-200 font-semibold">
                              Aproximação máxima (Zoom)
                            </span>
                            <span className="text-amber-300 font-bold tabular-nums">
                              {zoomMax.toFixed(2)}x ({Math.round(zoomMax * 100)}%)
                            </span>
                          </div>
                          <input
                            type="range"
                            min={1.05}
                            max={2.5}
                            step={0.05}
                            value={zoomMax}
                            onChange={(e) => {
                              const nextMax = Number(e.target.value);
                              updateSlide((s) => ({
                                ...s,
                                cameraZoomMax: nextMax,
                                cameraZoomStart:
                                  (s.cameraZoomStart ?? 1) >= nextMax
                                    ? Math.max(1, Number((nextMax - 0.05).toFixed(2)))
                                    : s.cameraZoomStart,
                              }));
                            }}
                            className="w-full accent-amber-400 cursor-pointer"
                          />
                          <div className="flex justify-between text-[10px] text-slate-500 tabular-nums">
                            <span>1.05x (Ligeiro)</span>
                            <span>1.50x (Forte)</span>
                            <span>2.50x (Close-up)</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/8">
                          <div className="flex flex-col gap-1">
                            <div className="flex justify-between text-[11px]">
                              <span className="text-slate-400">Zoom inicial</span>
                              <span className="text-slate-200 font-bold tabular-nums">
                                {zoomStart.toFixed(2)}x
                              </span>
                            </div>
                            <input
                              type="range"
                              min={1}
                              max={2}
                              step={0.05}
                              value={zoomStart}
                              onChange={(e) => {
                                const nextStart = Number(e.target.value);
                                updateSlide((s) => ({
                                  ...s,
                                  cameraZoomStart: nextStart,
                                  cameraZoomMax:
                                    (s.cameraZoomMax ?? defaultZoom) <= nextStart
                                      ? Math.min(2.5, Number((nextStart + 0.1).toFixed(2)))
                                      : s.cameraZoomMax,
                                }));
                              }}
                              className="w-full accent-amber-400 cursor-pointer"
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <div className="flex justify-between text-[11px]">
                              <span className="text-slate-400">Deslocação (Pan)</span>
                              <span className="text-slate-200 font-bold tabular-nums">
                                {panPct}%
                              </span>
                            </div>
                            <input
                              type="range"
                              min={1}
                              max={22}
                              step={1}
                              value={panPct}
                              onChange={(e) =>
                                updateSlide((s) => ({
                                  ...s,
                                  cameraPanPct: Number(e.target.value),
                                }))
                              }
                              className="w-full accent-amber-400 cursor-pointer"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Speed & Initial Delay */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <div className="flex justify-between text-[11px]">
                            <span className="text-slate-400">Velocidade</span>
                            <span className="text-amber-300 font-bold tabular-nums">
                              {camSpeed.toFixed(1)}x
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0.4}
                            max={2.5}
                            step={0.1}
                            value={camSpeed}
                            onChange={(e) =>
                              updateSlide((s) => ({
                                ...s,
                                cameraSpeed: Number(e.target.value),
                              }))
                            }
                            className="w-full accent-amber-400 cursor-pointer"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <div className="flex justify-between text-[11px]">
                            <span className="text-slate-400">Atraso inicial</span>
                            <span className="text-slate-200 font-bold tabular-nums">
                              {camDelay.toFixed(1)}s
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={4}
                            step={0.2}
                            value={camDelay}
                            onChange={(e) =>
                              updateSlide((s) => ({
                                ...s,
                                cameraDelaySec: Number(e.target.value),
                              }))
                            }
                            className="w-full accent-amber-400 cursor-pointer"
                          />
                        </div>
                      </div>

                      {/* Easing Curve Selector */}
                      <div className="flex flex-col gap-1.5">
                        <span className="text-[11px] font-semibold text-slate-300">
                          Curva de aceleração / travagem
                        </span>
                        <div className="grid grid-cols-4 gap-1">
                          {(
                            [
                              { id: 'smooth', label: 'Suave' },
                              { id: 'ease_out', label: 'Abrandar' },
                              { id: 'ease_in', label: 'Acelerar' },
                              { id: 'linear', label: 'Constante' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              onClick={() => {
                                updateSlide((s) => ({ ...s, cameraEasing: opt.id }));
                                triggerReplay();
                              }}
                              className={`h-8 px-1 rounded-lg text-[10.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                                camEasing === opt.id
                                  ? 'bg-amber-400 text-[#1A1204] font-bold'
                                  : 'bg-[#131F2C] text-slate-300 hover:bg-white/10'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Focal Point Presets + Exact X/Y Sliders */}
                      <div className="flex flex-col gap-2">
                        <span className="text-[11px] font-semibold text-slate-300">
                          Ponto de foco (para onde aproxima)
                        </span>
                        <div className="grid grid-cols-5 gap-1">
                          {(
                            [
                              { pos: 'top' as CameraFocus, label: 'Topo' },
                              { pos: 'left' as CameraFocus, label: 'Esq.' },
                              { pos: 'center' as CameraFocus, label: 'Centro' },
                              { pos: 'right' as CameraFocus, label: 'Dir.' },
                              { pos: 'bottom' as CameraFocus, label: 'Baixo' },
                            ] as const
                          ).map((opt) => {
                            const preset = focusPresets[opt.pos];
                            const isActive = focusX === preset.x && focusY === preset.y;
                            return (
                              <button
                                key={opt.pos}
                                onClick={() => {
                                  updateSlide((s) => ({
                                    ...s,
                                    cameraFocus: opt.pos,
                                    cameraFocusX: preset.x,
                                    cameraFocusY: preset.y,
                                  }));
                                  triggerReplay();
                                }}
                                className={`h-7 rounded-lg text-[10.5px] font-semibold cursor-pointer ${
                                  isActive
                                    ? 'bg-amber-400 text-[#1A1204] font-bold'
                                    : 'bg-[#131F2C] text-slate-300 hover:bg-white/10'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="flex flex-col gap-1">
                            <div className="flex justify-between text-[11px]">
                              <span className="text-slate-400">Foco X</span>
                              <span className="text-slate-200 tabular-nums">{focusX}%</span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={100}
                              value={focusX}
                              onChange={(e) =>
                                updateSlide((s) => ({
                                  ...s,
                                  cameraFocusX: Number(e.target.value),
                                }))
                              }
                              className="w-full accent-amber-400 cursor-pointer"
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <div className="flex justify-between text-[11px]">
                              <span className="text-slate-400">Foco Y</span>
                              <span className="text-slate-200 tabular-nums">{focusY}%</span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={100}
                              value={focusY}
                              onChange={(e) =>
                                updateSlide((s) => ({
                                  ...s,
                                  cameraFocusY: Number(e.target.value),
                                }))
                              }
                              className="w-full accent-amber-400 cursor-pointer"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Loop Toggle */}
                      <label className="flex items-center justify-between gap-3 rounded-xl bg-[#121E2B] border border-white/10 p-3 cursor-pointer">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                            <Repeat className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                            <span>Loop Contínuo (Vai e Volta)</span>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                            {isAlwaysLoop
                              ? 'Este modo já flutua continuamente sem parar.'
                              : 'A câmara regressa suavemente sem congelar no fim.'}
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={isAlwaysLoop ? true : Boolean(currentSlide.cameraLoop)}
                          disabled={isAlwaysLoop}
                          onChange={(e) => {
                            updateSlide((s) => ({ ...s, cameraLoop: e.target.checked }));
                            triggerReplay();
                          }}
                          className="w-4 h-4 accent-amber-400 cursor-pointer shrink-0"
                        />
                      </label>

                      {/* Parallax 2.5D Depth Guidance */}
                      {currentSlide.cameraMotion === 'parallax_25d' && (
                        <div className="rounded-xl bg-amber-400/10 border border-amber-300/35 p-3 flex flex-col gap-2">
                          <p className="text-[11px] text-amber-100 leading-relaxed">
                            O <strong>Parallax 2.5D</strong> move o fundo, os efeitos e as camadas
                            PNG a velocidades diferentes (e reage ao movimento do rato sobre a cena).
                          </p>
                          {currentSlide.overlays.length === 0 && (
                            <button
                              onClick={() => setInspectorTab('layers')}
                              className="h-8 px-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#1A1204] text-xs font-bold self-start cursor-pointer"
                            >
                              Adicionar Camada PNG (Frente)
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </>
            )}

            {inspectorTab === 'effects' && currentSlide && (
              <>
                <div className="flex flex-col gap-2">
                  <h3 className="text-xs font-bold text-slate-200">
                    Animações Personalizadas (clica para ativar)
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {EFFECT_CATALOG.map((item) => {
                      const active = currentSlide.effects.some((fx) => fx.type === item.type);
                      return (
                        <button
                          key={item.type}
                          onClick={() => handleToggleEffect(item.type, item.defaultColor)}
                          className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-amber-400/18 border-amber-300/70 text-white'
                              : 'bg-[#121E2B] border-white/10 hover:border-white/25 text-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold truncate">{item.label}</span>
                            {active && <Check className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
                          </div>
                          <p className="text-[10px] text-slate-400 leading-snug mt-0.5">
                            {item.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {currentSlide.effects.length > 0 && (
                  <div className="pt-4 border-t border-white/8 flex flex-col gap-3">
                    <h3 className="text-xs font-bold text-slate-200">
                      Afinar Efeitos Ativos ({currentSlide.effects.length})
                    </h3>
                    {currentSlide.effects.map((fx) => {
                      const meta = EFFECT_CATALOG.find((c) => c.type === fx.type);
                      return (
                        <div
                          key={fx.id}
                          className="rounded-xl bg-[#121E2B] border border-white/10 p-3 flex flex-col gap-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-amber-200">
                              {meta?.label ?? fx.type}
                            </span>
                            <button
                              onClick={() =>
                                updateSlide((s) => ({
                                  ...s,
                                  effects: s.effects.filter((e) => e.id !== fx.id),
                                }))
                              }
                              className="text-rose-300 hover:text-rose-200 p-1 cursor-pointer"
                              aria-label="Remover efeito"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div className="flex flex-col gap-1">
                              <span className="text-[10px] font-semibold text-slate-400">
                                {fx.type === 'darken'
                                  ? 'Transição'
                                  : fx.type === 'lightning'
                                    ? 'Frequência'
                                    : 'Velocidade'}
                              </span>
                              <div className="grid grid-cols-3 gap-1">
                                {[
                                  { v: 1, l: 'Lento' },
                                  { v: 2, l: 'Médio' },
                                  { v: 3, l: 'Rápido' },
                                ].map((opt) => (
                                  <button
                                    key={opt.v}
                                    onClick={() => handleUpdateEffect(fx.id, { speed: opt.v })}
                                    className={`h-7 rounded text-[10px] font-semibold cursor-pointer ${
                                      fx.speed === opt.v
                                        ? 'bg-amber-400 text-[#1A1204] font-bold'
                                        : 'bg-white/8 text-slate-300'
                                    }`}
                                  >
                                    {opt.l}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="flex flex-col gap-1">
                              <span className="text-[10px] font-semibold text-slate-400">
                                {fx.type === 'darken' || fx.type === 'lightning'
                                  ? 'Intensidade'
                                  : 'Quantidade'}
                              </span>
                              <div className="grid grid-cols-3 gap-1">
                                {[
                                  { v: 1, l: fx.type === 'darken' ? 'Suave' : 'Pouca' },
                                  { v: 2, l: 'Média' },
                                  { v: 3, l: fx.type === 'darken' ? 'Forte' : 'Muita' },
                                ].map((opt) => (
                                  <button
                                    key={opt.v}
                                    onClick={() => handleUpdateEffect(fx.id, { density: opt.v })}
                                    className={`h-7 rounded text-[10px] font-semibold cursor-pointer ${
                                      fx.density === opt.v
                                        ? 'bg-amber-400 text-[#1A1204] font-bold'
                                        : 'bg-white/8 text-slate-300'
                                    }`}
                                  >
                                    {opt.l}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1">
                            <span className="text-[10px] font-semibold text-slate-400">Cor</span>
                            <div className="flex items-center gap-1.5">
                              {QUICK_COLORS.map((hex) => (
                                <button
                                  key={hex}
                                  onClick={() => handleUpdateEffect(fx.id, { color: hex })}
                                  className={`w-5 h-5 rounded-full border cursor-pointer ${
                                    fx.color.toLowerCase() === hex.toLowerCase()
                                      ? 'border-white scale-110'
                                      : 'border-white/25'
                                  }`}
                                  style={{ backgroundColor: hex }}
                                  aria-label={`Cor ${hex}`}
                                />
                              ))}
                              <input
                                type="color"
                                value={fx.color}
                                onChange={(e) =>
                                  handleUpdateEffect(fx.id, { color: e.target.value })
                                }
                                className="w-6 h-6 rounded bg-transparent border-0 cursor-pointer"
                                aria-label="Escolher cor personalizada"
                              />
                            </div>
                          </div>

                          {/* Effect Timer (Start, End, Fade-In, Fade-Out & Visual Timeline) */}
                          {(() => {
                            const slideDur = Math.max(1, currentSlide.durationSec);
                            const round1 = (v: number) => Math.round(v * 10) / 10;
                            const startSec = round1(
                              Math.max(0, Math.min(slideDur - 0.2, fx.startSec ?? 0))
                            );
                            const hasCustomEnd =
                              typeof fx.endSec === 'number' && Number.isFinite(fx.endSec);
                            const endSec = hasCustomEnd
                              ? round1(Math.max(startSec + 0.2, Math.min(slideDur, fx.endSec!)))
                              : slideDur;
                            const fadeInSec = round1(
                              Math.max(0, Math.min(3, fx.fadeInSec ?? (startSec > 0 ? 0.4 : 0)))
                            );
                            const fadeOutSec = round1(
                              Math.max(0, Math.min(3, fx.fadeOutSec ?? (hasCustomEnd ? 0.4 : 0)))
                            );
                            const activeSpan = Math.max(0, round1(endSec - startSec));
                            const hasCustomTiming =
                              startSec > 0 ||
                              hasCustomEnd ||
                              fx.fadeInSec !== undefined ||
                              fx.fadeOutSec !== undefined;

                            const leftPct = (startSec / slideDur) * 100;
                            const widthPct = Math.max(2, ((endSec - startSec) / slideDur) * 100);
                            const playheadPct = Math.max(
                              0,
                              Math.min(100, (displayedTimeSec / slideDur) * 100)
                            );
                            const isActiveNow =
                              displayedTimeSec >= startSec &&
                              (!hasCustomEnd || displayedTimeSec < endSec);

                            return (
                              <div className="mt-1 pt-2.5 border-t border-white/10 flex flex-col gap-2">
                                <div className="flex items-center justify-between gap-1.5">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <Clock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                                    <span className="text-[11px] font-bold text-slate-200">
                                      Temporizador
                                    </span>
                                    <span className="text-[10px] font-semibold text-amber-200/90 tabular-nums truncate">
                                      {startSec.toFixed(1)}s →{' '}
                                      {hasCustomEnd ? `${endSec.toFixed(1)}s` : 'Fim'} (
                                      {activeSpan.toFixed(1)}s)
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        triggerReplay();
                                        setIsPlaying(true);
                                      }}
                                      className="h-6 px-2 rounded bg-amber-400/20 hover:bg-amber-400/32 text-amber-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                                      title="Reproduzir a cena desde 0.0s para testar o temporizador"
                                    >
                                      <Play className="w-2.5 h-2.5 fill-current" />
                                      <span>Testar</span>
                                    </button>
                                    {hasCustomTiming && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleUpdateEffect(fx.id, {
                                            startSec: 0,
                                            endSec: undefined,
                                            fadeInSec: undefined,
                                            fadeOutSec: undefined,
                                          })
                                        }
                                        className="h-6 px-1.5 rounded bg-white/7 hover:bg-white/14 text-slate-300 text-[10px] font-semibold cursor-pointer whitespace-nowrap"
                                        title="Voltar a durar a cena inteira"
                                      >
                                        Repor
                                      </button>
                                    )}
                                  </div>
                                </div>

                                {/* Interactive Visual Timeline Bar */}
                                <div className="flex flex-col gap-1">
                                  <div
                                    onClick={(e) => {
                                      const rect = e.currentTarget.getBoundingClientRect();
                                      if (rect.width <= 0) return;
                                      const ratio = Math.max(
                                        0,
                                        Math.min(1, (e.clientX - rect.left) / rect.width)
                                      );
                                      handleScrubTime(round1(ratio * slideDur));
                                    }}
                                    className="relative h-3.5 rounded-full bg-black/45 border border-white/10 overflow-hidden cursor-pointer"
                                    title="Clica na barra para saltar para esse segundo da cena"
                                  >
                                    {/* Active window segment */}
                                    <div
                                      className="absolute inset-y-0 rounded-full bg-gradient-to-r from-amber-400/75 via-amber-300 to-amber-400/75"
                                      style={{
                                        left: `${leftPct}%`,
                                        width: `${widthPct}%`,
                                      }}
                                    />
                                    {/* Live playhead indicator */}
                                    <div
                                      className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_6px_#FFFFFF]"
                                      style={{ left: `${playheadPct}%` }}
                                    />
                                  </div>
                                  <div className="flex items-center justify-between text-[9px] text-slate-400 tabular-nums">
                                    <span>0.0s</span>
                                    <span
                                      className={
                                        isActiveNow
                                          ? 'text-emerald-300 font-semibold'
                                          : 'text-slate-400'
                                      }
                                    >
                                      {isActiveNow
                                        ? `Ativo a ${displayedTimeSec.toFixed(1)}s`
                                        : `Inativo a ${displayedTimeSec.toFixed(1)}s`}
                                    </span>
                                    <span>{slideDur.toFixed(1)}s</span>
                                  </div>
                                </div>

                                {/* Quick Timing Presets */}
                                <div className="grid grid-cols-4 gap-1">
                                  {[
                                    {
                                      label: 'Toda cena',
                                      patch: {
                                        startSec: 0,
                                        endSec: undefined,
                                        fadeInSec: 0,
                                        fadeOutSec: 0,
                                      },
                                    },
                                    {
                                      label: '1.ª Metade',
                                      patch: {
                                        startSec: 0,
                                        endSec: round1(slideDur * 0.5),
                                        fadeInSec: 0.2,
                                        fadeOutSec: 0.4,
                                      },
                                    },
                                    {
                                      label: '2.ª Metade',
                                      patch: {
                                        startSec: round1(slideDur * 0.5),
                                        endSec: undefined,
                                        fadeInSec: 0.4,
                                        fadeOutSec: 0,
                                      },
                                    },
                                    {
                                      label: 'Meio',
                                      patch: {
                                        startSec: round1(slideDur * 0.25),
                                        endSec: round1(slideDur * 0.75),
                                        fadeInSec: 0.4,
                                        fadeOutSec: 0.4,
                                      },
                                    },
                                  ].map((preset) => (
                                    <button
                                      key={preset.label}
                                      type="button"
                                      onClick={() => handleUpdateEffect(fx.id, preset.patch)}
                                      className="h-6 px-1 rounded bg-white/6 hover:bg-white/14 text-[10px] font-semibold text-slate-300 cursor-pointer truncate"
                                    >
                                      {preset.label}
                                    </button>
                                  ))}
                                </div>

                                {/* Start Time */}
                                <div className="flex flex-col gap-1">
                                  <div className="flex items-center justify-between text-[10px]">
                                    <span className="font-semibold text-slate-300">
                                      Começa em
                                    </span>
                                    <span className="font-bold text-amber-200 tabular-nums">
                                      {startSec.toFixed(1)}s
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const nextStart = round1(Math.max(0, startSec - 0.1));
                                        handleUpdateEffect(fx.id, { startSec: nextStart });
                                      }}
                                      className="w-6 h-6 rounded bg-white/8 hover:bg-white/16 text-slate-200 text-xs font-bold flex items-center justify-center cursor-pointer shrink-0"
                                      aria-label="Reduzir tempo de início"
                                    >
                                      −
                                    </button>
                                    <input
                                      type="range"
                                      min={0}
                                      max={round1(Math.max(0.2, slideDur - 0.2))}
                                      step={0.1}
                                      value={startSec}
                                      onChange={(e) => {
                                        const nextStart = round1(Number(e.target.value));
                                        const patch: Partial<InterludeEffect> = {
                                          startSec: nextStart,
                                        };
                                        if (hasCustomEnd && endSec <= nextStart + 0.2) {
                                          patch.endSec = round1(
                                            Math.min(slideDur, nextStart + 0.2)
                                          );
                                        }
                                        handleUpdateEffect(fx.id, patch);
                                      }}
                                      className="flex-1 accent-amber-400 cursor-pointer"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const nextStart = round1(
                                          Math.min(slideDur - 0.2, startSec + 0.1)
                                        );
                                        const patch: Partial<InterludeEffect> = {
                                          startSec: nextStart,
                                        };
                                        if (hasCustomEnd && endSec <= nextStart + 0.2) {
                                          patch.endSec = round1(
                                            Math.min(slideDur, nextStart + 0.2)
                                          );
                                        }
                                        handleUpdateEffect(fx.id, patch);
                                      }}
                                      className="w-6 h-6 rounded bg-white/8 hover:bg-white/16 text-slate-200 text-xs font-bold flex items-center justify-center cursor-pointer shrink-0"
                                      aria-label="Aumentar tempo de início"
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>

                                {/* End Time */}
                                <div className="flex flex-col gap-1">
                                  <div className="flex items-center justify-between text-[10px]">
                                    <span className="font-semibold text-slate-300">
                                      Termina em
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleUpdateEffect(fx.id, {
                                            endSec: hasCustomEnd
                                              ? undefined
                                              : round1(
                                                  Math.min(
                                                    slideDur,
                                                    Math.max(startSec + 0.5, slideDur * 0.75)
                                                  )
                                                ),
                                          })
                                        }
                                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold cursor-pointer ${
                                          !hasCustomEnd
                                            ? 'bg-amber-400/25 text-amber-200'
                                            : 'bg-white/8 text-slate-400 hover:text-slate-200'
                                        }`}
                                      >
                                        Até ao fim
                                      </button>
                                      <span className="font-bold text-amber-200 tabular-nums">
                                        {hasCustomEnd ? `${endSec.toFixed(1)}s` : `${slideDur.toFixed(1)}s`}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const base = hasCustomEnd ? endSec : slideDur;
                                        const nextEnd = round1(
                                          Math.max(startSec + 0.2, base - 0.1)
                                        );
                                        handleUpdateEffect(fx.id, { endSec: nextEnd });
                                      }}
                                      className="w-6 h-6 rounded bg-white/8 hover:bg-white/16 text-slate-200 text-xs font-bold flex items-center justify-center cursor-pointer shrink-0"
                                      aria-label="Reduzir tempo de fim"
                                    >
                                      −
                                    </button>
                                    <input
                                      type="range"
                                      min={round1(Math.min(slideDur, startSec + 0.2))}
                                      max={slideDur}
                                      step={0.1}
                                      value={endSec}
                                      onChange={(e) => {
                                        const nextEnd = round1(Number(e.target.value));
                                        handleUpdateEffect(fx.id, {
                                          endSec: nextEnd >= slideDur ? undefined : nextEnd,
                                        });
                                      }}
                                      className="flex-1 accent-amber-400 cursor-pointer"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const nextEnd = round1(Math.min(slideDur, endSec + 0.1));
                                        handleUpdateEffect(fx.id, {
                                          endSec: nextEnd >= slideDur ? undefined : nextEnd,
                                        });
                                      }}
                                      className="w-6 h-6 rounded bg-white/8 hover:bg-white/16 text-slate-200 text-xs font-bold flex items-center justify-center cursor-pointer shrink-0"
                                      aria-label="Aumentar tempo de fim"
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>

                                {/* Fade-In & Fade-Out */}
                                <div className="grid grid-cols-2 gap-2 pt-0.5">
                                  <div className="flex flex-col gap-1">
                                    <div className="flex items-center justify-between text-[10px]">
                                      <span className="text-slate-400">Entrada suave</span>
                                      <span className="font-bold text-slate-200 tabular-nums">
                                        {fadeInSec.toFixed(1)}s
                                      </span>
                                    </div>
                                    <input
                                      type="range"
                                      min={0}
                                      max={2}
                                      step={0.1}
                                      value={fadeInSec}
                                      onChange={(e) =>
                                        handleUpdateEffect(fx.id, {
                                          fadeInSec: round1(Number(e.target.value)),
                                        })
                                      }
                                      className="w-full accent-amber-400 cursor-pointer"
                                    />
                                  </div>
                                  <div className="flex flex-col gap-1">
                                    <div className="flex items-center justify-between text-[10px]">
                                      <span className="text-slate-400">Saída suave</span>
                                      <span className="font-bold text-slate-200 tabular-nums">
                                        {fadeOutSec.toFixed(1)}s
                                      </span>
                                    </div>
                                    <input
                                      type="range"
                                      min={0}
                                      max={2}
                                      step={0.1}
                                      value={fadeOutSec}
                                      onChange={(e) =>
                                        handleUpdateEffect(fx.id, {
                                          fadeOutSec: round1(Number(e.target.value)),
                                        })
                                      }
                                      className="w-full accent-amber-400 cursor-pointer"
                                    />
                                  </div>
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {inspectorTab === 'layers' && currentSlide && (
              <>
                <div className="flex flex-col gap-2">
                  <h3 className="text-xs font-bold text-slate-200">
                    Imagens a Aparecer na Cena (PNG / Personagens)
                  </h3>
                  <p className="text-[11px] text-slate-400 leading-snug">
                    Carrega PNGs transparentes ou escolhe da galeria. Podes arrastá-los diretamente
                    na imagem de pré-visualização.
                  </p>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <label className="relative h-10 px-3 rounded-xl bg-amber-400/18 hover:bg-amber-400/28 border border-amber-300/45 text-amber-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Carregar PNG</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void addOverlayFromFile(file);
                          e.target.value = '';
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                    </label>
                    <button
                      onClick={() => {
                        setGalleryFilter('character');
                        setGalleryMode('overlay');
                      }}
                      className="h-10 px-3 rounded-xl bg-white/8 hover:bg-white/15 border border-white/10 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Da Galeria</span>
                    </button>
                  </div>
                </div>

                {currentSlide.overlays.length === 0 ? (
                  <div className="rounded-xl bg-[#111D29] border border-dashed border-white/15 p-5 text-center text-xs text-slate-400">
                    Nenhuma imagem sobreposta nesta cena. Carrega um PNG ou escolhe uma personagem
                    na galeria acima.
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {currentSlide.overlays.map((ov, ovIdx) => {
                      const active = selectedOverlay?.id === ov.id;
                      return (
                        <div
                          key={ov.id}
                          onClick={() => setSelectedOverlayId(ov.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedOverlayId(ov.id);
                            }
                          }}
                          className={`rounded-xl p-2 border flex items-center gap-2 cursor-pointer ${
                            active
                              ? 'bg-[#172636] border-amber-300/75'
                              : 'bg-[#121E2B] border-white/10 hover:border-white/25'
                          }`}
                        >
                          <img
                            src={ov.imageSrc}
                            alt={ov.label}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-lg object-contain bg-black/30 border border-white/10 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-white truncate">{ov.label}</div>
                            <div className="text-[10px] text-slate-400 tabular-nums">
                              X {ov.x}% · Y {ov.y}% · {ov.widthPct}% larg.
                            </div>
                          </div>
                          <div
                            className="flex items-center gap-1 shrink-0"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              onClick={() => handleMoveOverlay(ov.id, -1)}
                              disabled={ovIdx === 0}
                              className="w-6 h-6 rounded bg-white/8 hover:bg-white/16 disabled:opacity-30 flex items-center justify-center text-slate-300 cursor-pointer"
                              title="Enviar para trás"
                              aria-label="Enviar camada para trás"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleMoveOverlay(ov.id, 1)}
                              disabled={ovIdx === currentSlide.overlays.length - 1}
                              className="w-6 h-6 rounded bg-white/8 hover:bg-white/16 disabled:opacity-30 flex items-center justify-center text-slate-300 cursor-pointer"
                              title="Trazer para a frente"
                              aria-label="Trazer camada para a frente"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleDeleteOverlay(ov.id)}
                              className="w-6 h-6 rounded text-rose-300 hover:bg-rose-500/20 flex items-center justify-center cursor-pointer"
                              aria-label={`Remover ${ov.label}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {selectedOverlay && (
                  <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-bold text-amber-200 truncate">
                        Editar: {selectedOverlay.label}
                      </h4>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() =>
                            handleUpdateOverlay(selectedOverlay.id, {
                              x: 50,
                              y: 55,
                              rotation: 0,
                              rotateY: 0,
                              flipX: false,
                              flipY: false,
                            })
                          }
                          className="text-[11px] font-semibold text-slate-400 hover:text-slate-200 cursor-pointer"
                        >
                          Centrar
                        </button>
                        <button
                          onClick={triggerReplay}
                          className="text-[11px] font-semibold text-amber-300 hover:underline cursor-pointer"
                        >
                          Testar entrada
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-semibold text-slate-400">
                          Animação de entrada
                        </label>
                        <select
                          value={selectedOverlay.entryAnim}
                          onChange={(e) => {
                            handleUpdateOverlay(selectedOverlay.id, {
                              entryAnim: e.target.value as OverlayEntryAnim,
                            });
                            triggerReplay();
                          }}
                          className="h-9 px-2 rounded-lg bg-[#131F2C] border border-white/10 text-xs text-white outline-none"
                        >
                          {ENTRY_ANIM_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-semibold text-slate-400">
                          Movimento contínuo
                        </label>
                        <select
                          value={selectedOverlay.idleAnim}
                          onChange={(e) =>
                            handleUpdateOverlay(selectedOverlay.id, {
                              idleAnim: e.target.value as OverlayIdleAnim,
                            })
                          }
                          className="h-9 px-2 rounded-lg bg-[#131F2C] border border-white/10 text-xs text-white outline-none"
                        >
                          {IDLE_ANIM_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-slate-400">Atraso</span>
                          <span className="text-amber-300 font-bold tabular-nums">
                            {selectedOverlay.entryDelaySec.toFixed(1)}s
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={8}
                          step={0.1}
                          value={selectedOverlay.entryDelaySec}
                          onChange={(e) =>
                            handleUpdateOverlay(selectedOverlay.id, {
                              entryDelaySec: Number(e.target.value),
                            })
                          }
                          className="w-full accent-amber-400 cursor-pointer"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-slate-400">Duração entrada</span>
                          <span className="text-amber-300 font-bold tabular-nums">
                            {selectedOverlay.entryDurationSec.toFixed(1)}s
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0.2}
                          max={2.5}
                          step={0.1}
                          value={selectedOverlay.entryDurationSec}
                          onChange={(e) =>
                            handleUpdateOverlay(selectedOverlay.id, {
                              entryDurationSec: Number(e.target.value),
                            })
                          }
                          className="w-full accent-amber-400 cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* X & Y Position Controls (expanded range + fine nudge) */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-400">Eixo X (Horizontal)</span>
                          <span className="text-slate-200 font-bold tabular-nums">
                            {selectedOverlay.x}%
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() =>
                              handleUpdateOverlay(selectedOverlay.id, {
                                x: Math.max(-30, selectedOverlay.x - 1),
                              })
                            }
                            className="w-6 h-6 rounded bg-white/8 hover:bg-white/16 text-slate-200 text-xs font-bold shrink-0 cursor-pointer"
                            aria-label="Mover para a esquerda"
                          >
                            −
                          </button>
                          <input
                            type="range"
                            min={-30}
                            max={130}
                            value={selectedOverlay.x}
                            onChange={(e) =>
                              handleUpdateOverlay(selectedOverlay.id, { x: Number(e.target.value) })
                            }
                            className="w-full accent-amber-400 cursor-pointer"
                          />
                          <button
                            onClick={() =>
                              handleUpdateOverlay(selectedOverlay.id, {
                                x: Math.min(130, selectedOverlay.x + 1),
                              })
                            }
                            className="w-6 h-6 rounded bg-white/8 hover:bg-white/16 text-slate-200 text-xs font-bold shrink-0 cursor-pointer"
                            aria-label="Mover para a direita"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-amber-200 font-semibold">Eixo Y (Vertical)</span>
                          <span className="text-amber-300 font-bold tabular-nums">
                            {selectedOverlay.y}%
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() =>
                              handleUpdateOverlay(selectedOverlay.id, {
                                y: Math.max(-30, selectedOverlay.y - 1),
                              })
                            }
                            className="w-6 h-6 rounded bg-white/8 hover:bg-white/16 text-slate-200 text-xs font-bold shrink-0 cursor-pointer"
                            aria-label="Subir camada no eixo Y"
                          >
                            −
                          </button>
                          <input
                            type="range"
                            min={-30}
                            max={130}
                            value={selectedOverlay.y}
                            onChange={(e) =>
                              handleUpdateOverlay(selectedOverlay.id, { y: Number(e.target.value) })
                            }
                            className="w-full accent-amber-400 cursor-pointer"
                          />
                          <button
                            onClick={() =>
                              handleUpdateOverlay(selectedOverlay.id, {
                                y: Math.min(130, selectedOverlay.y + 1),
                              })
                            }
                            className="w-6 h-6 rounded bg-white/8 hover:bg-white/16 text-slate-200 text-xs font-bold shrink-0 cursor-pointer"
                            aria-label="Descer camada no eixo Y"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Mirror / Flip Controls */}
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() =>
                          handleUpdateOverlay(selectedOverlay.id, {
                            flipX: !selectedOverlay.flipX,
                          })
                        }
                        className={`h-8 px-2.5 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                          selectedOverlay.flipX
                            ? 'bg-amber-400/20 border-amber-300/70 text-amber-200'
                            : 'bg-[#131F2C] border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <FlipHorizontal2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Espelhar (Eixo Y)</span>
                      </button>

                      <button
                        onClick={() =>
                          handleUpdateOverlay(selectedOverlay.id, {
                            flipY: !selectedOverlay.flipY,
                          })
                        }
                        className={`h-8 px-2.5 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                          selectedOverlay.flipY
                            ? 'bg-amber-400/20 border-amber-300/70 text-amber-200'
                            : 'bg-[#131F2C] border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <FlipVertical2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Inverter Vertical</span>
                      </button>
                    </div>

                    {/* 3D Y-Axis Perspective Rotation & 2D Rotation */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-slate-400">Rotação Eixo Y (3D)</span>
                          <span className="text-slate-200 tabular-nums">
                            {selectedOverlay.rotateY ?? 0}°
                          </span>
                        </div>
                        <input
                          type="range"
                          min={-70}
                          max={70}
                          value={selectedOverlay.rotateY ?? 0}
                          onChange={(e) =>
                            handleUpdateOverlay(selectedOverlay.id, {
                              rotateY: Number(e.target.value),
                            })
                          }
                          className="w-full accent-amber-400 cursor-pointer"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-slate-400">Rotação (2D)</span>
                          <span className="text-slate-200 tabular-nums">
                            {selectedOverlay.rotation}°
                          </span>
                        </div>
                        <input
                          type="range"
                          min={-180}
                          max={180}
                          value={selectedOverlay.rotation}
                          onChange={(e) =>
                            handleUpdateOverlay(selectedOverlay.id, {
                              rotation: Number(e.target.value),
                            })
                          }
                          className="w-full accent-amber-400 cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-slate-400">Tamanho</span>
                          <span className="text-slate-200 tabular-nums">
                            {selectedOverlay.widthPct}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={10}
                          max={160}
                          value={selectedOverlay.widthPct}
                          onChange={(e) =>
                            handleUpdateOverlay(selectedOverlay.id, {
                              widthPct: Number(e.target.value),
                            })
                          }
                          className="w-full accent-amber-400 cursor-pointer"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-slate-400">Opacidade</span>
                          <span className="text-slate-200 tabular-nums">
                            {Math.round(selectedOverlay.opacity * 100)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0.15}
                          max={1}
                          step={0.05}
                          value={selectedOverlay.opacity}
                          onChange={(e) =>
                            handleUpdateOverlay(selectedOverlay.id, {
                              opacity: Number(e.target.value),
                            })
                          }
                          className="w-full accent-amber-400 cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {inspectorTab === 'project' && (
              <>
                <div className="flex flex-col gap-3">
                  <h3 className="text-xs font-bold text-slate-200">Estilo da Apresentação</h3>

                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] font-semibold text-slate-400">
                      Posição do quadro de texto
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setDraft((p) => ({ ...p, textBoxLayout: 'below' }))}
                        className={`h-9 rounded-lg text-xs font-semibold cursor-pointer ${
                          draft.textBoxLayout === 'below'
                            ? 'bg-amber-400 text-[#1A1204] font-bold'
                            : 'bg-[#131F2C] text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        Abaixo da Imagem
                      </button>
                      <button
                        onClick={() => setDraft((p) => ({ ...p, textBoxLayout: 'overlay' }))}
                        className={`h-9 rounded-lg text-xs font-semibold cursor-pointer ${
                          draft.textBoxLayout === 'overlay'
                            ? 'bg-amber-400 text-[#1A1204] font-bold'
                            : 'bg-[#131F2C] text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        Sobreposto
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-[11px] font-semibold text-slate-400">
                      Tema do quadro de texto
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {THEME_OPTIONS.map((t) => (
                        <button
                          key={t.value}
                          onClick={() => setDraft((p) => ({ ...p, textBoxTheme: t.value }))}
                          className={`h-9 px-2.5 rounded-lg border text-xs font-semibold flex items-center gap-2 cursor-pointer ${
                            draft.textBoxTheme === t.value
                              ? 'bg-[#182838] border-amber-300 text-white'
                              : 'bg-[#121E2B] border-white/10 text-slate-300'
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-white/30 shrink-0"
                            style={{ backgroundColor: t.swatch }}
                          />
                          <span className="truncate">{t.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
                    <div>
                      <div className="text-xs font-semibold text-slate-200">
                        Avanço automático por tempo
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Passa para a imagem seguinte ao terminar a duração
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={draft.autoAdvance}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, autoAdvance: e.target.checked }))
                      }
                      className="w-4 h-4 accent-amber-400"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
                    <div>
                      <div className="text-xs font-semibold text-slate-200">
                        Mostrar barra de progresso no topo
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Indica o avanço entre as cenas da introdução
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={draft.showProgressBar}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, showProgressBar: e.target.checked }))
                      }
                      className="w-4 h-4 accent-amber-400"
                    />
                  </label>
                </div>

                {/* Game Intro Assignment */}
                <div className="pt-4 border-t border-white/8 flex flex-col gap-2">
                  <h3 className="text-xs font-bold text-slate-200">Ligação ao Jogo</h3>
                  <p className="text-[11px] text-slate-400 leading-snug">
                    {activeIntroId
                      ? 'Está a ser usado um interlúdio personalizado quando o jogador clica em Jogar.'
                      : 'Atualmente está ativa a animação original da Fada Lumina na secretária.'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={handleUseAsGameIntro}
                      className="h-9 px-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#1A1204] text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      Usar este na Intro
                    </button>
                    {activeIntroId && (
                      <button
                        onClick={() => {
                          onSetActiveIntroId(null);
                          flashToast('Introdução original da Fada Lumina reposta.');
                        }}
                        className="h-9 px-3 rounded-lg bg-white/8 hover:bg-white/15 text-slate-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        Repor Intro Original
                      </button>
                    )}
                  </div>
                </div>

                {/* Saved Projects */}
                <div className="pt-4 border-t border-white/8 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-200">
                      Projetos Guardados ({projects.length})
                    </h3>
                    <button
                      onClick={() => {
                        const fresh = createBlankProject(`Interlúdio ${projects.length + 1}`);
                        setDraft(fresh);
                        setSelectedSlideIdx(0);
                        setSelectedOverlayId(null);
                        triggerReplay();
                        flashToast('Novo projeto criado.');
                      }}
                      className="h-7 px-2.5 rounded-md bg-white/8 hover:bg-white/15 text-amber-200 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Novo</span>
                    </button>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    {projects.map((proj) => {
                      const isOpen = proj.id === draft.id;
                      const isActive = proj.id === activeIntroId;
                      return (
                        <div
                          key={proj.id}
                          className={`rounded-xl p-2.5 border flex items-center justify-between gap-2 ${
                            isOpen
                              ? 'bg-[#172636] border-amber-300/60'
                              : 'bg-[#111D29] border-white/10'
                          }`}
                        >
                          <button
                            onClick={() => {
                              setDraft(structuredClone(proj));
                              setSelectedSlideIdx(0);
                              setSelectedOverlayId(null);
                              triggerReplay();
                            }}
                            className="min-w-0 flex-1 text-left cursor-pointer"
                          >
                            <div className="text-xs font-bold text-white truncate">
                              {proj.title}
                            </div>
                            <div className="text-[10px] text-slate-400 tabular-nums">
                              {proj.slides.length} cenas
                              {isActive ? ' · Ativo na Intro' : ''}
                            </div>
                          </button>
                          {projects.length > 1 && (
                            <button
                              onClick={() => {
                                onDeleteProject(proj.id);
                                if (proj.id === draft.id) {
                                  const next = projects.find((p) => p.id !== proj.id);
                                  if (next) {
                                    setDraft(structuredClone(next));
                                    setSelectedSlideIdx(0);
                                  }
                                }
                              }}
                              className="p-1.5 rounded-lg text-rose-300 hover:bg-rose-500/20 cursor-pointer shrink-0"
                              aria-label={`Apagar ${proj.title}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Export / Import JSON */}
                <div className="pt-4 border-t border-white/8 flex flex-col gap-2">
                  <h3 className="text-xs font-bold text-slate-200">Guardar e Abrir em JSON</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={handleDownloadJson}
                      className="h-9 px-3 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-300/40 text-emerald-100 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Guardar .json</span>
                    </button>
                    <label className="relative h-9 px-3 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/45 text-amber-100 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Abrir .json</span>
                      <input
                        type="file"
                        accept="application/json,.json"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (file) handleOpenJsonFile(file);
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                    </label>
                  </div>
                  <button
                    onClick={() => {
                      setJsonBuffer(JSON.stringify(draft, null, 2));
                      setJsonModalOpen(true);
                    }}
                    className="h-8 px-3 rounded-lg bg-white/6 hover:bg-white/12 text-slate-300 text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <span>Ver / Colar JSON Manualmente</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[90] px-4 py-2 rounded-xl bg-[#162433] border border-amber-300/60 text-xs font-semibold text-amber-100 shadow-2xl whitespace-nowrap">
          {toast}
        </div>
      )}

      {/* Built-In Game Gallery Picker Modal with Category Tabs */}
      {galleryMode !== 'none' && (
        <div className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[82vh] rounded-2xl bg-[#101A24] border border-white/15 flex flex-col overflow-hidden shadow-2xl">
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-white truncate">
                {galleryMode === 'scene'
                  ? 'Escolher Imagem para a Cena'
                  : 'Escolher Imagem para Aparecer'}
              </h3>
              <button
                onClick={() => setGalleryMode('none')}
                className="w-8 h-8 rounded-lg bg-white/8 hover:bg-white/15 flex items-center justify-center text-slate-200 cursor-pointer shrink-0"
                aria-label="Fechar galeria"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-4 pt-3 flex items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'Todos' },
                  { id: 'scene', label: 'Cenários' },
                  { id: 'character', label: 'Personagens / PNG' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setGalleryFilter(tab.id)}
                  className={`h-8 px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                    galleryFilter === tab.id
                      ? 'bg-amber-400 text-[#1A1204] font-bold'
                      : 'bg-white/8 text-slate-300 hover:bg-white/14'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-3">
              {filteredGallery.map((asset) => (
                <button
                  key={asset.id}
                  onClick={() => handlePickGalleryAsset(asset.src, asset.label)}
                  className="rounded-xl bg-[#0B1219] border border-white/10 hover:border-amber-300/70 overflow-hidden text-left transition-colors cursor-pointer flex flex-col"
                >
                  <div className="h-28 w-full bg-[#152230] flex items-center justify-center overflow-hidden">
                    <img
                      src={asset.src}
                      alt={asset.label}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full ${
                        asset.category === 'character' ? 'object-contain p-1' : 'object-cover'
                      }`}
                    />
                  </div>
                  <div className="px-2.5 py-2 text-[11px] font-semibold text-slate-200 truncate">
                    {asset.label}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* JSON Import Modal */}
      {jsonModalOpen && (
        <div className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-2xl bg-[#101A24] border border-white/15 p-4 flex flex-col gap-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-white">
                Importar / Copiar JSON do Interlúdio
              </h3>
              <button
                onClick={() => setJsonModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-white/8 hover:bg-white/15 flex items-center justify-center text-slate-200 cursor-pointer"
                aria-label="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              rows={10}
              value={jsonBuffer}
              onChange={(e) => setJsonBuffer(e.target.value)}
              className="w-full p-3 rounded-xl bg-[#0A1118] border border-white/10 text-[11px] font-mono text-slate-200 outline-none"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setJsonModalOpen(false)}
                className="h-9 px-3 rounded-lg bg-white/8 hover:bg-white/15 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleImportJson}
                className="h-9 px-4 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#1A1204] font-display text-xs font-bold cursor-pointer"
              >
                Aplicar JSON
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen 9:16 Cinema Test Modal */}
      {fullscreenPreview && (
        <div className="fixed inset-0 z-[85] bg-black/92 flex items-center justify-center p-3">
          <div className="relative h-full max-h-[92dvh] aspect-[9/16] rounded-2xl overflow-hidden border border-white/20 shadow-2xl">
            <InterludePlayer
              project={draft}
              muted={muted}
              mode="play"
              onComplete={() => setFullscreenPreview(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
