import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { BottomNav, MenuTabScreen, TopResourceBar } from './components/BottomNav';
import { FairyBanner, RegionAtmosphere } from './components/FairyCompanion';
import { FlyingCoin, FlyingCoinsLayer } from './components/FlyingCoins';
import { ActiveRotationAnim, BoardFX, HexBoard } from './components/HexBoard';
import { LevelEditor } from './components/LevelEditor';
import { LevelSelectOverlay } from './components/LevelSelectOverlay';
import { MenuLivingBackdrop } from './components/MenuLivingBackdrop';
import {
  RankingOverlay,
  SettingsOverlay,
  SHOP_PRICES,
  ShopItemId,
  ShopOverlay,
} from './components/MenuTabs';
import { EndOverlay, PauseOverlay, TitleOverlay } from './components/Overlays';
import { RecipeBookModal } from './components/RecipeBookModal';
import { RegionIntroCard } from './components/RegionIntroCard';
import { TutorialGuide, TutorialStep } from './components/TutorialGuide';
import {
  CoinIcon,
  IceIcon,
  MiniSpecialIcon,
  ReinforcedStoneIcon,
  RelicIcon,
  ResourceIcon,
} from './components/ResourceArt';
import { soundEngine } from './game/audio';
import { detectClusters, getBombTargets, getMagnetTargets } from './game/clusters';
import { applyCollectionPlan, planCollection } from './game/collection';
import { FairyMood, pickFairyQuip } from './game/fairy';
import {
  computeBoardBounds,
  getLevelBoardCoords,
  getLevelBoardKeySet,
  getNeighborKeys,
  isValidRotationCenter,
  keyToPixel,
} from './game/hexGrid';
import {
  consumeLife,
  createFreshProgress,
  getLevelDefinition,
  getMsUntilNextLife,
  LEVELS,
  loadCustomLevels,
  loadProgress,
  saveCustomLevels,
  saveProgress,
  syncLivesRegen,
} from './game/levels';
import { consumeDoubleRotateCharge, INITIAL_METERS } from './game/meters';
import { applyGravityAndRefill, generateInitialBoard } from './game/refill';
import { isRingBlocked, rotateBySteps } from './game/rotation';
import { checkSanctuaryDeliveries, RELIC_DELIVERY_BONUS_COINS } from './game/sanctuary';
import { getStoryChapter } from './game/story';
import {
  CRYSTAL_METER_THRESHOLD,
  ENERGY_METER_THRESHOLD,
  GameScreen,
  HEX_SIZE,
  HexBoardMap,
  LevelDefinition,
  MAX_DOUBLE_ROTATE_CHARGES,
  MAX_LIVES,
  MeterState,
  RESOURCE_META,
  RESOURCES,
  ResourceType,
  RewardBreakdown,
  RotationDirection,
  SavedProgress,
  SPECIAL_META,
  SpecialType,
  StoryChapterId,
} from './game/types';

const EMPTY_FX: BoardFX = {
  collectingKeys: new Set(),
  bombBlastOrigins: [],
  rainbowBeams: [],
  magnetPulls: [],
  particles: [],
  floatingTexts: [],
  fallMoves: new Map(),
  shaking: false,
};

const EMPTY_COLLECTED: Record<ResourceType, number> = {
  wood: 0,
  stone: 0,
  crystal: 0,
  energy: 0,
  gold: 0,
  berry: 0,
  ember: 0,
};

export default function App() {
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [noLivesNotice, setNoLivesNotice] = useState<boolean>(false);
  const [customLevels, setCustomLevels] = useState<LevelDefinition[]>(() => loadCustomLevels());
  const [activeCustomLevel, setActiveCustomLevel] = useState<LevelDefinition | null>(null);
  const [editorOpen, setEditorOpen] = useState<boolean>(false);
  const [editorDraft, setEditorDraft] = useState<LevelDefinition | null>(null);
  const [recipeBookOpen, setRecipeBookOpen] = useState<boolean>(false);
  const [regionIntroId, setRegionIntroId] = useState<StoryChapterId | null>(null);
  const [tutorialStep, setTutorialStep] = useState<TutorialStep | null>(null);
  const [fairyCue, setFairyCue] = useState<{ id: number; mood: FairyMood; text: string } | null>(null);
  const [screen, setScreen] = useState<GameScreen>('TITLE');
  const [levelNumber, setLevelNumber] = useState<number>(() => Math.min(loadProgress().unlockedLevel, LEVELS.length));
  const level = useMemo(
    () => activeCustomLevel ?? getLevelDefinition(levelNumber),
    [activeCustomLevel, levelNumber]
  );
  const boardCoords = useMemo(() => getLevelBoardCoords(level), [level]);
  const boardKeySet = useMemo(() => getLevelBoardKeySet(level), [level]);
  const boardBounds = useMemo(() => computeBoardBounds(boardCoords, HEX_SIZE, 28), [boardCoords]);
  const storyChapter = useMemo(() => getStoryChapter(level.storyChapter), [level.storyChapter]);

  const [board, setBoard] = useState<HexBoardMap>(() => generateInitialBoard(getLevelDefinition(Math.min(loadProgress().unlockedLevel, LEVELS.length))));
  const [movesLeft, setMovesLeft] = useState<number>(() => getLevelDefinition(Math.min(loadProgress().unlockedLevel, LEVELS.length)).moves);
  const [collected, setCollected] = useState<Record<ResourceType, number>>(EMPTY_COLLECTED);
  const [relicsDelivered, setRelicsDelivered] = useState<number>(0);
  const [coins, setCoins] = useState<number>(0);
  const [displayCoins, setDisplayCoins] = useState<number>(0);
  const [coinBump, setCoinBump] = useState<boolean>(false);

  const [selectedPivot, setSelectedPivot] = useState<string | null>(null);
  const [hoveredCenter, setHoveredCenter] = useState<string | null>(null);
  const [rotationAnim, setRotationAnim] = useState<ActiveRotationAnim | null>(null);
  const [fx, setFx] = useState<BoardFX>(EMPTY_FX);
  const [isCollecting, setIsCollecting] = useState<boolean>(false);
  const [flyingCoins, setFlyingCoins] = useState<FlyingCoin[]>([]);
  const [meters, setMeters] = useState<MeterState>(INITIAL_METERS);
  const [doubleRotateArmed, setDoubleRotateArmed] = useState<boolean>(false);
  const [summaryToast, setSummaryToast] = useState<{
    id: number;
    rewards: RewardBreakdown;
    comboLabels: string[];
    crystalTriggered: boolean;
    energyGained: number;
  } | null>(null);

  const coinTargetRef = useRef<HTMLDivElement | null>(null);
  const boardSvgRef = useRef<SVGSVGElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const busyRef = useRef<boolean>(false);
  const levelPersistedRef = useRef<boolean>(false);
  const dragRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    clickedKey: string;
    pivotKey: string | null;
    ringKeys: string[];
    isDragging: boolean;
    prevAngleRad: number;
    rawDeg: number;
    lastTickStep: number;
  } | null>(null);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    soundEngine.setMuted(progress.muted);
    if (progress.muted) {
      soundEngine.stopAmbience();
    }
  }, [progress.muted]);

  // Play soft enchanted harp/music-box ambience colored for the active region
  useEffect(() => {
    if (screen === 'PLAYING' && !progress.muted && !editorOpen && !regionIntroId) {
      soundEngine.startRegionAmbience(storyChapter.id);
    } else {
      soundEngine.stopAmbience();
    }
    return () => soundEngine.stopAmbience();
  }, [editorOpen, progress.muted, regionIntroId, screen, storyChapter.id]);

  const triggerFairyCue = useCallback(
    (mood: FairyMood, seed = Date.now()) => {
      const id = Date.now();
      setFairyCue({ id, mood, text: pickFairyQuip(mood, seed) });
      schedule(() => setFairyCue((cur) => (cur?.id === id ? null : cur)), 2600);
    },
    [schedule]
  );

  // Regenerate lives live while below MAX_LIVES
  useEffect(() => {
    if (progress.lives >= MAX_LIVES) return;
    const id = window.setInterval(() => {
      const now = Date.now();
      setNowTick(now);
      setProgress((prev) => {
        const synced = syncLivesRegen(prev, now);
        if (synced !== prev) {
          saveProgress(synced);
        }
        return synced;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [progress.lives]);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  // Smoothly roll up the visible coin counter
  useEffect(() => {
    if (displayCoins === coins) return;
    const diff = coins - displayCoins;
    const step = Math.max(1, Math.ceil(Math.abs(diff) / 8));
    const timer = window.setTimeout(() => {
      setDisplayCoins((prev) => {
        if (Math.abs(coins - prev) <= step) return coins;
        return prev + (diff > 0 ? step : -step);
      });
    }, 28);
    return () => window.clearTimeout(timer);
  }, [coins, displayCoins]);

  const inactiveCellSet = useMemo(
    () => new Set((level.inactiveCells ?? []).map((c) => `${c.q},${c.r}`)),
    [level.inactiveCells]
  );
  const sanctuaryCellSet = useMemo(
    () => new Set((level.sanctuaryCells ?? []).map((c) => `${c.q},${c.r}`)),
    [level.sanctuaryCells]
  );

  // Derived real-time cluster detection & exact pivot/meter/null-aware collection preview
  const clusters = useMemo(
    () => detectClusters(board, inactiveCellSet),
    [board, inactiveCellSet]
  );
  const previewPlan = useMemo(
    () =>
      planCollection(board, {
        selectedPivot,
        meters,
        objectives: level.objectives,
        currentCollected: collected,
        inactiveCellSet,
      }),
    [board, selectedPivot, meters, level.objectives, collected, inactiveCellSet]
  );
  const readyCount = previewPlan.totalCollectedCount;
  const readyMultiplier = previewPlan.multiplier;
  const showCrystalMeter = level.allowedResources.includes('crystal');
  const showEnergyMeter = level.allowedResources.includes('energy');
  const selectedRingBlocked = useMemo(
    () => (selectedPivot ? isRingBlocked(board, selectedPivot, boardKeySet) : false),
    [board, boardKeySet, selectedPivot]
  );
  const canCollect =
    screen === 'PLAYING' &&
    !editorOpen &&
    !regionIntroId &&
    !isCollecting &&
    !rotationAnim &&
    (readyCount > 0 ||
      previewPlan.unlockedIceKeys.length > 0 ||
      previewPlan.crackedStoneKeys.length > 0);
  const isBoardLocked =
    screen !== 'PLAYING' || editorOpen || !!regionIntroId || isCollecting || !!rotationAnim;

  // Intuitive contextual hint & button label when selecting a Special, Relic, or silenced tile
  const pivotCue = useMemo(() => {
    if (!selectedPivot || screen !== 'PLAYING') return null;
    const t = board.get(selectedPivot);
    if (!t) return null;
    const silenced = inactiveCellSet.has(selectedPivot) && t.kind !== 'relic';

    if (t.kind === 'relic') {
      return {
        tone: 'emerald' as const,
        text: 'Fada Pipoca — Roda e leva-a até ao Santuário verde!',
        ctaLabel: null,
      };
    }

    if (t.kind === 'special') {
      if (silenced) {
        return {
          tone: 'violet' as const,
          text: 'Silenced on a Null Cell — rotate this piece off to activate it!',
          ctaLabel: null,
        };
      }
      if (previewPlan.combos.length > 0) {
        return {
          tone: 'amber' as const,
          text: `Combo ready: ${previewPlan.combos[0].label} — press Collect to trigger!`,
          ctaLabel: 'TRIGGER COMBO',
        };
      }
      if (t.special === 'bomb') {
        const tgt = getBombTargets(board, selectedPivot, inactiveCellSet);
        const hitCount = tgt.matchingKeys.length + tgt.wallKeys.length + tgt.iceKeys.length + tgt.comboSpecialKeys.length;
        return {
          tone: 'rose' as const,
          text: `Bomb (6-way): press Collect to blast all ${hitCount} surrounding pieces!`,
          ctaLabel: 'DETONATE BOMB',
        };
      }
      if (t.special === 'magnet') {
        const tgt = getMagnetTargets(board, selectedPivot, inactiveCellSet);
        const resLabel = RESOURCE_META[tgt.targetResource].label;
        return {
          tone: 'cyan' as const,
          text: `Magnet (${resLabel}): press Collect to pull all ${tgt.matchingKeys.length} active ${resLabel} tiles!`,
          ctaLabel: 'ACTIVATE MAGNET',
        };
      }
      if (t.special === 'rainbow') {
        return {
          tone: 'amber' as const,
          text: 'Rainbow Gem: wildcard that joins any 4+ adjacent tiles of the same color.',
          ctaLabel: null,
        };
      }
    }

    if (silenced) {
      return {
        tone: 'violet' as const,
        text: 'Null Cell: this tile is silenced here — rotate it off to reactivate.',
        ctaLabel: null,
      };
    }
    return null;
  }, [board, inactiveCellSet, previewPlan.combos, screen, selectedPivot]);

  // Complete breakdown of resources, spawns, effects, and coin math for the Collect button
  const collectDetails = useMemo(() => {
    const resourceEntries = RESOURCES.map((resource) => ({
      resource,
      count: previewPlan.collectedResources[resource] ?? 0,
    })).filter((entry) => entry.count > 0);

    const spawnCounts: Partial<Record<SpecialType, number>> = {};
    for (const sp of previewPlan.newSpawns) {
      spawnCounts[sp.special] = (spawnCounts[sp.special] ?? 0) + 1;
    }
    const spawnEntries = (['bomb', 'rainbow', 'magnet'] as SpecialType[])
      .map((special) => ({ special, count: spawnCounts[special] ?? 0 }))
      .filter((entry) => entry.count > 0);

    const bonusParts: string[] = [];
    const r = previewPlan.rewards;
    if (r.clusterBonusCoins > 0) bonusParts.push(`+${r.clusterBonusCoins} cluster`);
    if (r.specialComboBonusCoins > 0) bonusParts.push(`+${r.specialComboBonusCoins} combo`);
    if (r.crystalBonusCoins > 0) bonusParts.push(`+${r.crystalBonusCoins} crystal`);
    if (r.thawBonusCoins > 0) bonusParts.push(`+${r.thawBonusCoins} thaw`);
    if (r.crackBonusCoins > 0) bonusParts.push(`+${r.crackBonusCoins} crack`);
    if (r.multiObjectiveBonusCoins > 0) bonusParts.push(`+${r.multiObjectiveBonusCoins} obj`);

    const tooltipLines: string[] = [];
    if (resourceEntries.length > 0) {
      tooltipLines.push(
        `Resources: ${resourceEntries.map((e) => `${e.count} ${RESOURCE_META[e.resource].label}`).join(', ')}`
      );
    }
    if (r.totalCoins > 0) {
      const math =
        r.totalSpecialBonus > 0
          ? `${r.baseValue} ×${r.multiplier} + ${r.totalSpecialBonus} bonus = ${r.totalCoins} coins`
          : `${r.baseValue} ×${r.multiplier} = ${r.totalCoins} coins`;
      tooltipLines.push(`Coins: ${math}`);
    }
    if (bonusParts.length > 0) {
      tooltipLines.push(`Bonuses: ${bonusParts.join(', ')}`);
    }
    if (spawnEntries.length > 0) {
      tooltipLines.push(
        `Spawns: ${spawnEntries.map((e) => `+${e.count} ${SPECIAL_META[e.special].label}`).join(', ')}`
      );
    }
    if (previewPlan.unlockedIceKeys.length > 0) {
      tooltipLines.push(`Thaws: ${previewPlan.unlockedIceKeys.length} frozen tile(s)`);
    }
    if (previewPlan.crackedStoneKeys.length > 0) {
      tooltipLines.push(`Cracks: ${previewPlan.crackedStoneKeys.length} reinforced stone(s)`);
    }
    if (previewPlan.energyChargeGained > 0) {
      tooltipLines.push(`Double-Rotate: +${previewPlan.energyChargeGained} charge(s)`);
    }

    return {
      resourceEntries,
      spawnEntries,
      thawCount: previewPlan.unlockedIceKeys.length,
      crackCount: previewPlan.crackedStoneKeys.length,
      comboLabels: previewPlan.combos.map((c) => c.label),
      crystalTriggered: previewPlan.crystalMeterTriggered,
      energyGained: previewPlan.energyChargeGained,
      objectivesCompletedNow: r.objectivesCompletedNow,
      tooltip:
        tooltipLines.length > 0
          ? tooltipLines.join(' · ')
          : 'Form a cluster of 4+ matching tiles or select a Bomb/Magnet to collect.',
    };
  }, [previewPlan]);

  const isLevelWon = useCallback(
    (counts: Record<ResourceType, number>, deliveredCount: number, currentCoins: number) => {
      const relicsDone = !level.relicTarget || deliveredCount >= level.relicTarget;
      const resourcesDone = level.objectives.every((obj) => (counts[obj.resource] ?? 0) >= obj.target);
      const coinsDone = !level.minCoins || currentCoins >= level.minCoins;
      return relicsDone && resourcesDone && coinsDone;
    },
    [level]
  );

  const completeTutorial = useCallback(() => {
    setTutorialStep(null);
    setProgress((prev) => {
      if (prev.tutorialCompleted) return prev;
      const next: SavedProgress = { ...prev, tutorialCompleted: true };
      saveProgress(next);
      return next;
    });
  }, []);

  // Auto-advance Tutorial Step 0 -> 1 once the player taps an interior pivot hex
  useEffect(() => {
    if (tutorialStep === 0 && selectedPivot !== null) {
      setTutorialStep(1);
    }
  }, [selectedPivot, tutorialStep]);

  const launchLevelDef = useCallback(
    (lvl: LevelDefinition) => {
      clearAllTimers();
      busyRef.current = false;
      levelPersistedRef.current = false;
      dragRef.current = null;
      setBoard(generateInitialBoard(lvl));
      setMovesLeft(lvl.moves);
      setCollected(EMPTY_COLLECTED);
      setRelicsDelivered(0);
      setCoins(0);
      setDisplayCoins(0);
      setMeters(INITIAL_METERS);
      setDoubleRotateArmed(false);
      setSelectedPivot(null);
      setHoveredCenter(null);
      setRotationAnim(null);
      setIsCollecting(false);
      setFx(EMPTY_FX);
      setFlyingCoins([]);
      setSummaryToast(null);
      setFairyCue(null);
      setRecipeBookOpen(false);
      setEditorOpen(false);
      if (!lvl.isCustom && lvl.storyChapter && !progress.seenRegions.includes(lvl.storyChapter)) {
        const chapterId = lvl.storyChapter;
        setRegionIntroId(chapterId);
        setProgress((prev) => {
          if (prev.seenRegions.includes(chapterId)) return prev;
          const next: SavedProgress = {
            ...prev,
            seenRegions: [...prev.seenRegions, chapterId],
          };
          saveProgress(next);
          return next;
        });
      } else {
        setRegionIntroId(null);
      }
      if (!lvl.isCustom && lvl.level === 1 && !progress.tutorialCompleted) {
        setTutorialStep(0);
      } else {
        setTutorialStep(null);
      }
      setScreen('PLAYING');
    },
    [clearAllTimers, progress.seenRegions, progress.tutorialCompleted]
  );

  const startLevel = useCallback(
    (targetLevel: number) => {
      const synced = syncLivesRegen(progress);
      if (synced !== progress) {
        setProgress(synced);
        saveProgress(synced);
      }
      if (synced.lives <= 0) {
        setNoLivesNotice(true);
        setScreen('TITLE');
        schedule(() => setNoLivesNotice(false), 2600);
        return;
      }
      setNoLivesNotice(false);
      const lvl = getLevelDefinition(targetLevel);
      setActiveCustomLevel(null);
      setLevelNumber(lvl.level);
      launchLevelDef(lvl);
    },
    [launchLevelDef, progress, schedule]
  );

  const startCustomLevel = useCallback(
    (lvl: LevelDefinition) => {
      const customLvl: LevelDefinition = { ...lvl, isCustom: true };
      setActiveCustomLevel(customLvl);
      launchLevelDef(customLvl);
    },
    [launchLevelDef]
  );

  const handleSaveCustomLevel = useCallback((lvl: LevelDefinition) => {
    setCustomLevels((prev) => {
      const id = lvl.customId ?? `custom-${Date.now()}`;
      const normalized: LevelDefinition = { ...lvl, customId: id, isCustom: true };
      const idx = prev.findIndex((item) => item.customId === id);
      const next = idx >= 0 ? prev.map((item, i) => (i === idx ? normalized : item)) : [normalized, ...prev];
      saveCustomLevels(next);
      return next;
    });
  }, []);

  const handleDeleteCustomLevel = useCallback((customId: string) => {
    setCustomLevels((prev) => {
      const next = prev.filter((item) => item.customId !== customId);
      saveCustomLevels(next);
      return next;
    });
  }, []);

  const handleOpenEditor = useCallback((draft?: LevelDefinition | null) => {
    setEditorDraft(draft ?? null);
    setEditorOpen(true);
  }, []);

  const handleGoMenu = useCallback(() => {
    clearAllTimers();
    busyRef.current = false;
    setEditorOpen(false);
    setRegionIntroId(null);
    setTutorialStep(null);
    setSelectedPivot(null);
    setHoveredCenter(null);
    setRotationAnim(null);
    setIsCollecting(false);
    setFx(EMPTY_FX);
    setSummaryToast(null);
    setScreen('TITLE');
  }, [clearAllTimers]);

  const handleNavigateMenuTab = useCallback(
    (tab: MenuTabScreen) => {
      clearAllTimers();
      busyRef.current = false;
      setEditorOpen(false);
      setNoLivesNotice(false);
      setScreen(tab);
    },
    [clearAllTimers]
  );

  const handleBuyShopItem = useCallback((item: ShopItemId) => {
    const price = SHOP_PRICES[item];
    setProgress((prev) => {
      const synced = syncLivesRegen(prev);
      if (synced.walletCoins < price) return synced;
      let next: SavedProgress | null = null;
      if (item === 'life_one' && synced.lives < MAX_LIVES) {
        const nextLives = Math.min(MAX_LIVES, synced.lives + 1);
        next = {
          ...synced,
          walletCoins: synced.walletCoins - price,
          lives: nextLives,
          lastLifeAt: nextLives >= MAX_LIVES ? null : synced.lastLifeAt,
        };
      } else if (item === 'life_full' && synced.lives < MAX_LIVES) {
        next = {
          ...synced,
          walletCoins: synced.walletCoins - price,
          lives: MAX_LIVES,
          lastLifeAt: null,
        };
      } else if (item === 'boost_moves') {
        next = {
          ...synced,
          walletCoins: synced.walletCoins - price,
          extraMovesBoosts: synced.extraMovesBoosts + 1,
        };
      } else if (item === 'boost_double') {
        next = {
          ...synced,
          walletCoins: synced.walletCoins - price,
          doubleRotateBoosts: synced.doubleRotateBoosts + 1,
        };
      }
      if (!next) return synced;
      soundEngine.playMeterBonus();
      saveProgress(next);
      return next;
    });
  }, []);

  const handleUseExtraMovesBoost = useCallback(() => {
    if (screen !== 'PLAYING' || busyRef.current || progress.extraMovesBoosts <= 0) return;
    setProgress((prev) => {
      if (prev.extraMovesBoosts <= 0) return prev;
      const next = { ...prev, extraMovesBoosts: prev.extraMovesBoosts - 1 };
      saveProgress(next);
      return next;
    });
    setMovesLeft((m) => m + 3);
    soundEngine.playMeterBonus();
  }, [progress.extraMovesBoosts, screen]);

  const handleUseDoubleRotateBoost = useCallback(() => {
    if (screen !== 'PLAYING' || busyRef.current || progress.doubleRotateBoosts <= 0) return;
    if (meters.doubleRotateCharges >= MAX_DOUBLE_ROTATE_CHARGES) return;
    setProgress((prev) => {
      if (prev.doubleRotateBoosts <= 0) return prev;
      const next = { ...prev, doubleRotateBoosts: prev.doubleRotateBoosts - 1 };
      saveProgress(next);
      return next;
    });
    setMeters((m) => ({
      ...m,
      doubleRotateCharges: Math.min(MAX_DOUBLE_ROTATE_CHARGES, m.doubleRotateCharges + 1),
    }));
    setDoubleRotateArmed(true);
    soundEngine.playMeterBonus();
  }, [meters.doubleRotateCharges, progress.doubleRotateBoosts, screen]);

  const handleResetProgress = useCallback(() => {
    clearAllTimers();
    busyRef.current = false;
    levelPersistedRef.current = false;
    dragRef.current = null;
    const lvl1 = getLevelDefinition(1);
    setProgress((prev) => {
      const fresh = createFreshProgress(prev.muted);
      saveProgress(fresh);
      return fresh;
    });
    setActiveCustomLevel(null);
    setLevelNumber(1);
    setBoard(generateInitialBoard(lvl1));
    setMovesLeft(lvl1.moves);
    setCollected(EMPTY_COLLECTED);
    setRelicsDelivered(0);
    setCoins(0);
    setDisplayCoins(0);
    setMeters(INITIAL_METERS);
    setDoubleRotateArmed(false);
    setSelectedPivot(null);
    setHoveredCenter(null);
    setRotationAnim(null);
    setIsCollecting(false);
    setFx(EMPTY_FX);
    setFlyingCoins([]);
    setSummaryToast(null);
    setFairyCue(null);
    setRegionIntroId(null);
    setTutorialStep(null);
    setRecipeBookOpen(false);
    setEditorOpen(false);
    setNoLivesNotice(false);
    setScreen('TITLE');
  }, [clearAllTimers]);

  const handleToggleMute = useCallback(() => {
    setProgress((prev) => {
      const next = { ...prev, muted: !prev.muted };
      saveProgress(next);
      return next;
    });
  }, []);

  const persistLevelResult = useCallback(
    (lvlNum: number, finalCoins: number, won: boolean) => {
      if (levelPersistedRef.current) return;
      levelPersistedRef.current = true;
      setProgress((prev) => {
        if (level.isCustom) {
          const next: SavedProgress = {
            ...prev,
            walletCoins: (prev.walletCoins ?? 0) + finalCoins,
          };
          saveProgress(next);
          return next;
        }
        const afterLife = won ? syncLivesRegen(prev) : consumeLife(prev);
        const nextBest = { ...afterLife.bestCoins };
        if (finalCoins > (nextBest[lvlNum] ?? 0)) {
          nextBest[lvlNum] = finalCoins;
        }
        const nextUnlocked = won
          ? Math.max(afterLife.unlockedLevel, Math.min(lvlNum + 1, LEVELS.length))
          : afterLife.unlockedLevel;
        const next: SavedProgress = {
          ...afterLife,
          unlockedLevel: nextUnlocked,
          walletCoins: (afterLife.walletCoins ?? 0) + finalCoins,
          bestCoins: nextBest,
          tutorialCompleted: afterLife.tutorialCompleted || (won && lvlNum === 1),
        };
        saveProgress(next);
        return next;
      });
      if (won && lvlNum === 1) {
        setTutorialStep(null);
      }
    },
    [level.isCustom]
  );

  // Convert screen pointer coordinates into exact SVG board coordinates
  const clientToSvgPoint = useCallback((clientX: number, clientY: number) => {
    const svg = boardSvgRef.current;
    if (!svg) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const svgPt = pt.matrixTransform(ctm.inverse());
    return { x: svgPt.x, y: svgPt.y };
  }, []);

  // Compute snapped signed steps from raw drag angle, clamped to available moves
  const computeSnappedSteps = useCallback(
    (rawDeg: number) => {
      let steps = Math.round(rawDeg / 60);
      // Responsive flick threshold: dragging >= 18° snaps forward by 1 notch
      if (steps === 0 && Math.abs(rawDeg) >= 18) {
        steps = rawDeg > 0 ? 1 : -1;
      }
      if (steps > movesLeft) steps = movesLeft;
      if (steps < -movesLeft) steps = -movesLeft;
      return steps;
    },
    [movesLeft]
  );

  // Spawn screen-space flying coins from collected SVG cell coordinates to the coin counter
  const launchFlyingCoins = useCallback((cellKeys: string[]) => {
    const svgEl = boardSvgRef.current;
    const targetEl = coinTargetRef.current;
    if (!svgEl || !targetEl) return;

    const svgRect = svgEl.getBoundingClientRect();
    const targetRect = targetEl.getBoundingClientRect();
    const endX = targetRect.left + targetRect.width / 2;
    const endY = targetRect.top + targetRect.height / 2;

    const scaleX = svgRect.width / boardBounds.width;
    const scaleY = svgRect.height / boardBounds.height;

    // Cap flying coin sprites for snappy visual clarity on massive 30+ combos
    const sampleKeys = cellKeys.length <= 16 ? cellKeys : cellKeys.slice(0, 16);
    const now = Date.now();
    const spawned: FlyingCoin[] = sampleKeys.map((key, idx) => {
      const p = keyToPixel(key, HEX_SIZE);
      return {
        id: `fc-${now}-${idx}-${key}`,
        startX: svgRect.left + (p.x - boardBounds.minX) * scaleX,
        startY: svgRect.top + (p.y - boardBounds.minY) * scaleY,
        endX,
        endY,
        delay: idx * 28,
      };
    });

    setFlyingCoins((prev) => [...prev, ...spawned]);
    spawned.forEach((_, idx) => {
      schedule(() => soundEngine.playCoinTick(idx), idx * 45 + 320);
    });
  }, [boardBounds, schedule]);

  // Shared helper: deliver any Relics sitting on Sanctuary sockets, refill with gravity, and check win/loss
  const resolveSanctuaryChain = useCallback(
    (
      startingBoard: HexBoardMap,
      nextCollected: Record<ResourceType, number>,
      startingDelivered: number,
      startingCoins: number,
      nextMeters: MeterState,
      remainingMoves: number,
      depth = 0
    ) => {
      const delivery = checkSanctuaryDeliveries(startingBoard, sanctuaryCellSet);
      if (delivery.deliveredCount === 0 || depth >= 4) {
        setFx(EMPTY_FX);
        setIsCollecting(false);
        busyRef.current = false;

        if (isLevelWon(nextCollected, startingDelivered, startingCoins)) {
          soundEngine.playVictory();
          schedule(() => soundEngine.playFairyGiggle(), 260);
          persistLevelResult(level.level, startingCoins, true);
          setScreen('VICTORY');
        } else if (remainingMoves === 0) {
          const followUp = planCollection(startingBoard, {
            selectedPivot: null,
            meters: nextMeters,
            objectives: level.objectives,
            currentCollected: nextCollected,
            inactiveCellSet,
          });
          if (
            followUp.totalCollectedCount === 0 &&
            followUp.unlockedIceKeys.length === 0 &&
            followUp.crackedStoneKeys.length === 0
          ) {
            soundEngine.playGameOver();
            soundEngine.playFairyOops();
            persistLevelResult(level.level, startingCoins, false);
            setScreen('GAME_OVER');
          }
        }
        return;
      }

      // Celebrate Relic delivery at Sanctuary!
      busyRef.current = true;
      setIsCollecting(true);
      soundEngine.playSanctuary();

      const stamp = Date.now();
      const bonus = delivery.deliveredCount * RELIC_DELIVERY_BONUS_COINS;
      const particles: BoardFX['particles'] = [];
      const floatingTexts: BoardFX['floatingTexts'] = [];

      for (const dk of delivery.deliveredKeys) {
        const p = keyToPixel(dk, HEX_SIZE);
        for (let i = 0; i < 12; i++) {
          const ang = (Math.PI * 2 * i) / 12;
          const dist = 30 + Math.random() * 44;
          particles.push({
            id: `pt-sanc-${stamp}-${dk}-${i}`,
            x: p.x,
            y: p.y,
            tx: Math.cos(ang) * dist,
            ty: Math.sin(ang) * dist,
            color: i % 2 === 0 ? '#34D399' : '#FEF08A',
            r: 3 + Math.random() * 3,
          });
        }
        floatingTexts.push({
          id: `ft-sanc-${stamp}-${dk}`,
          x: p.x,
          y: p.y - 12,
          text: `SANCTUARY +${RELIC_DELIVERY_BONUS_COINS}!`,
          color: '#6EE7B7',
          large: true,
        });
      }

      launchFlyingCoins(delivery.deliveredKeys);

      const updatedDelivered = startingDelivered + delivery.deliveredCount;
      const updatedCoins = startingCoins + bonus;
      setRelicsDelivered(updatedDelivered);
      setCoins(updatedCoins);

      setFx({
        collectingKeys: new Set(delivery.deliveredKeys),
        bombBlastOrigins: [],
        rainbowBeams: [],
        magnetPulls: [],
        particles,
        floatingTexts,
        fallMoves: new Map(),
        shaking: true,
      });

      schedule(() => {
        const gravity = applyGravityAndRefill(delivery.boardAfterDelivery, level);
        const settledBoard: HexBoardMap = new Map();
        for (const [k, tile] of gravity.board.entries()) {
          settledBoard.set(k, { ...tile, isNew: false, justThawed: false, justCracked: false });
        }
        setBoard(settledBoard);
        if (gravity.moves.size > 0) {
          schedule(
            () => soundEngine.playTileLand(gravity.moves.size),
            Math.min(260, Math.round(gravity.maxAnimMs * 0.55))
          );
        }
        setFx((prev) => ({
          ...prev,
          collectingKeys: new Set(),
          fallMoves: gravity.moves,
          shaking: false,
        }));

        const settleMs = Math.max(400, gravity.maxAnimMs + 70);
        schedule(() => {
          resolveSanctuaryChain(
            settledBoard,
            nextCollected,
            updatedDelivered,
            updatedCoins,
            nextMeters,
            remainingMoves,
            depth + 1
          );
        }, settleMs);
      }, 280);
    },
    [
      inactiveCellSet,
      isLevelWon,
      launchFlyingCoins,
      level,
      persistLevelResult,
      sanctuaryCellSet,
      schedule,
    ]
  );

  // Rotate selected pivot by exact signed steps with smooth animation.
  // When Double-Rotate is armed (Energy meter charge), adds +1 extra 60° step for only 1 move.
  const commitRotationSteps = useCallback(
    (centerKey: string, signedSteps: number, fromAngle = 0) => {
      const clampedMoves = Math.max(-movesLeft, Math.min(movesLeft, signedSteps));
      if (clampedMoves === 0 || busyRef.current || screen !== 'PLAYING') {
        setRotationAnim(null);
        return;
      }

      const useDoubleCharge = doubleRotateArmed && meters.doubleRotateCharges > 0;
      const dir = clampedMoves > 0 ? 1 : -1;
      const actualSteps = useDoubleCharge ? clampedMoves + dir : clampedMoves;
      const movesCost = Math.abs(clampedMoves);

      const result = rotateBySteps(board, centerKey, actualSteps, boardKeySet);
      if (!result) {
        setRotationAnim(null);
        return;
      }

      busyRef.current = true;
      setHoveredCenter(null);
      if (useDoubleCharge) {
        setMeters((m) => consumeDoubleRotateCharge(m));
        setDoubleRotateArmed(false);
        soundEngine.playMeterBonus();
      }
      soundEngine.playRotate(actualSteps > 0);

      const ringKeys = result.ringKeys;
      const targetAngle = actualSteps * 60;
      const direction: RotationDirection = actualSteps > 0 ? 'cw' : 'ccw';
      const remainingMoves = Math.max(0, movesLeft - movesCost);

      setRotationAnim({
        centerKey,
        direction,
        ringKeys,
        angle: fromAngle,
        isDragging: false,
        pendingSteps: actualSteps,
      });

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setRotationAnim({
            centerKey,
            direction,
            ringKeys,
            angle: targetAngle,
            isDragging: false,
            pendingSteps: actualSteps,
          });
        });
      });

      schedule(() => {
        setBoard(result.board);
        setMovesLeft(remainingMoves);
        setRotationAnim(null);
        setTutorialStep((s) => (s === 1 ? 2 : s));
        if (remainingMoves === 4) {
          triggerFairyCue('worried', remainingMoves);
        }

        // Immediately deliver any Relic rotated directly onto a Sanctuary socket!
        const hasDelivery = checkSanctuaryDeliveries(result.board, sanctuaryCellSet).deliveredCount > 0;
        if (hasDelivery) {
          resolveSanctuaryChain(
            result.board,
            collected,
            relicsDelivered,
            coins,
            meters,
            remainingMoves
          );
        } else {
          busyRef.current = false;
        }
      }, useDoubleCharge ? 230 : 185);
    },
    [
      board,
      boardKeySet,
      coins,
      collected,
      doubleRotateArmed,
      meters,
      movesLeft,
      relicsDelivered,
      resolveSanctuaryChain,
      sanctuaryCellSet,
      schedule,
      screen,
      triggerFairyCue,
    ]
  );

  // Quick button rotate (CCW / CW) for the selected pivot
  const handleRotateButton = useCallback(
    (direction: RotationDirection) => {
      if (!selectedPivot || busyRef.current || movesLeft <= 0 || screen !== 'PLAYING') return;
      if (isRingBlocked(board, selectedPivot, boardKeySet)) return;
      commitRotationSteps(selectedPivot, direction === 'cw' ? 1 : -1, 0);
    },
    [board, boardKeySet, commitRotationSteps, movesLeft, screen, selectedPivot]
  );

  const handleToggleDoubleRotate = useCallback(() => {
    if (meters.doubleRotateCharges <= 0 || screen !== 'PLAYING' || busyRef.current) return;
    setDoubleRotateArmed((prev) => !prev);
  }, [meters.doubleRotateCharges, screen]);

  // Pointer Down: either start a drag on an unlocked pivot's ring, or prepare to select a pivot
  const handleCellPointerDown = useCallback(
    (e: React.PointerEvent<SVGPolygonElement>, key: string) => {
      if (busyRef.current || screen !== 'PLAYING' || movesLeft <= 0) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;

      const svgPt = clientToSvgPoint(e.clientX, e.clientY);
      if (!svgPt) return;

      const isNeighborOfSelected =
        selectedPivot !== null && getNeighborKeys(selectedPivot).includes(key);

      if (isNeighborOfSelected && selectedPivot && !isRingBlocked(board, selectedPivot, boardKeySet)) {
        const centerPx = keyToPixel(selectedPivot, HEX_SIZE);
        const startAngle = Math.atan2(svgPt.y - centerPx.y, svgPt.x - centerPx.x);
        const ringKeys = getNeighborKeys(selectedPivot);
        dragRef.current = {
          pointerId: e.pointerId,
          startClientX: e.clientX,
          startClientY: e.clientY,
          clickedKey: key,
          pivotKey: selectedPivot,
          ringKeys,
          isDragging: false,
          prevAngleRad: startAngle,
          rawDeg: 0,
          lastTickStep: 0,
        };
        try {
          boardSvgRef.current?.setPointerCapture(e.pointerId);
        } catch {
          // Ignore pointer capture errors on synthetic events
        }
        return;
      }

      // Simple click candidate to select/toggle pivot
      dragRef.current = {
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        clickedKey: key,
        pivotKey: null,
        ringKeys: [],
        isDragging: false,
        prevAngleRad: 0,
        rawDeg: 0,
        lastTickStep: 0,
      };
    },
    [board, boardKeySet, clientToSvgPoint, movesLeft, screen, selectedPivot]
  );

  // Pointer Move: unwrap angle continuously so dragging rotates tiles CW/CCW smoothly
  const handleBoardPointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId || !drag.pivotKey) return;

      const dist = Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY);
      if (!drag.isDragging) {
        if (dist < 8) return;
        drag.isDragging = true;
        setHoveredCenter(null);
      }

      const svgPt = clientToSvgPoint(e.clientX, e.clientY);
      if (!svgPt) return;

      const centerPx = keyToPixel(drag.pivotKey, HEX_SIZE);
      const currAngle = Math.atan2(svgPt.y - centerPx.y, svgPt.x - centerPx.x);
      let delta = currAngle - drag.prevAngleRad;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      drag.prevAngleRad = currAngle;

      // Rubber-band clamp slightly beyond available moves
      const maxDeg = movesLeft * 60 + 16;
      drag.rawDeg = Math.max(-maxDeg, Math.min(maxDeg, drag.rawDeg + (delta * 180) / Math.PI));

      const pendingSteps = computeSnappedSteps(drag.rawDeg);
      if (pendingSteps !== drag.lastTickStep) {
        drag.lastTickStep = pendingSteps;
        if (pendingSteps !== 0) {
          soundEngine.playRotate(pendingSteps > 0);
        }
      }

      setRotationAnim({
        centerKey: drag.pivotKey,
        direction: drag.rawDeg >= 0 ? 'cw' : 'ccw',
        ringKeys: drag.ringKeys,
        angle: drag.rawDeg,
        isDragging: true,
        pendingSteps,
      });
    },
    [clientToSvgPoint, computeSnappedSteps, movesLeft]
  );

  // Pointer Up: snap drag to exact 60° steps or select/deselect clicked pivot
  const handleBoardPointerUp = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;
      dragRef.current = null;

      try {
        boardSvgRef.current?.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }

      if (drag.isDragging && drag.pivotKey) {
        const steps = computeSnappedSteps(drag.rawDeg);
        if (steps !== 0) {
          commitRotationSteps(drag.pivotKey, steps, drag.rawDeg);
        } else {
          // Smoothly spring back to 0° without spending a move
          setRotationAnim({
            centerKey: drag.pivotKey,
            direction: 'cw',
            ringKeys: drag.ringKeys,
            angle: 0,
            isDragging: false,
            pendingSteps: 0,
          });
          schedule(() => setRotationAnim(null), 160);
        }
        return;
      }

      // It was a clean tap/click — select or deselect pivot
      const clicked = drag.clickedKey;
      if (isValidRotationCenter(clicked, boardKeySet)) {
        setSelectedPivot((prev) => (prev === clicked ? null : clicked));
      } else {
        setSelectedPivot(null);
      }
    },
    [boardKeySet, commitRotationSteps, computeSnappedSteps, schedule]
  );

  const handleBoardPointerCancel = useCallback(() => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (drag?.isDragging) {
      setRotationAnim(null);
    }
  }, []);

  const handleCoinArrive = useCallback((id: string) => {
    setFlyingCoins((prev) => prev.filter((c) => c.id !== id));
    setCoinBump(false);
    requestAnimationFrame(() => setCoinBump(true));
  }, []);

  // Main COLLECT action — uses the exact same planCollection inputs as the live preview
  const handleCollect = useCallback(() => {
    if (busyRef.current || screen !== 'PLAYING') return;
    const plan = planCollection(board, {
      selectedPivot,
      meters,
      objectives: level.objectives,
      currentCollected: collected,
      inactiveCellSet,
    });
    if (
      plan.totalCollectedCount === 0 &&
      plan.unlockedIceKeys.length === 0 &&
      plan.crackedStoneKeys.length === 0
    ) {
      return;
    }

    busyRef.current = true;
    setIsCollecting(true);
    setHoveredCenter(null);
    setTutorialStep((s) => (s === 2 ? 3 : s));

    // Clear pivot if the selected Bomb/Magnet/Rainbow itself was consumed
    if (selectedPivot && plan.collectedKeys.includes(selectedPivot)) {
      setSelectedPivot(null);
    }

    // Audio cues based on specials, combos, meters & obstacles triggered
    soundEngine.playCollect(plan.multiplier);
    if (plan.combos.length > 0) {
      schedule(() => soundEngine.playCombo(), 25);
    } else {
      if (plan.activatedBombs.length > 0) {
        schedule(() => soundEngine.playBomb(), 40);
      }
      if (plan.activatedRainbows.length > 0) {
        schedule(() => soundEngine.playRainbow(), 60);
      }
      if (plan.activatedMagnets.length > 0) {
        schedule(() => soundEngine.playMagnet(), 50);
      }
    }
    if (plan.destroyedWallKeys.length > 0) {
      schedule(() => soundEngine.playWallBreak(), 75);
    }
    if (plan.unlockedIceKeys.length > 0) {
      schedule(() => soundEngine.playIceThaw(), 85);
    }
    if (plan.crackedStoneKeys.length > 0) {
      schedule(() => soundEngine.playStoneCrack(), 70);
    }
    if (plan.crystalMeterTriggered || plan.energyChargeGained > 0) {
      schedule(() => soundEngine.playMeterBonus(), 120);
    }

    // Playful Fairy reaction & magical essence audio feedback
    const dominantResource = RESOURCES.reduce<ResourceType>(
      (best, res) =>
        (plan.collectedResources[res] ?? 0) > (plan.collectedResources[best] ?? 0) ? res : best,
      'wood'
    );
    if ((plan.collectedResources[dominantResource] ?? 0) > 0) {
      schedule(() => soundEngine.playResourceTone(dominantResource), 35);
    }
    if (plan.totalCollectedCount >= 10 || plan.combos.length > 0) {
      schedule(() => soundEngine.playFairyGiggle(), 110);
      triggerFairyCue('surprised', plan.totalCollectedCount);
    } else if (plan.totalCollectedCount >= 4) {
      schedule(() => soundEngine.playPotionBubble(), 95);
      triggerFairyCue('happy', plan.totalCollectedCount);
    }

    // Build particles & floating text FX
    const particles: BoardFX['particles'] = [];
    const floatingTexts: BoardFX['floatingTexts'] = [];
    const stamp = Date.now();

    for (const key of plan.collectedKeys) {
      const tile = board.get(key);
      const p = keyToPixel(key, HEX_SIZE);
      const color =
        tile?.kind === 'obstacle'
          ? '#94A3B8'
          : tile?.kind === 'resource' && tile.resource
            ? RESOURCE_META[tile.resource].color
            : tile?.special === 'bomb'
              ? '#FB7185'
              : '#FDE047';

      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.6;
        const dist = 26 + Math.random() * 34;
        particles.push({
          id: `pt-${stamp}-${key}-${i}`,
          x: p.x,
          y: p.y,
          tx: Math.cos(angle) * dist,
          ty: Math.sin(angle) * dist,
          color,
          r: 2.5 + Math.random() * 3.2,
        });
      }
    }

    // Icy shard bursts for thawed tiles
    for (const iceKey of plan.unlockedIceKeys) {
      const p = keyToPixel(iceKey, HEX_SIZE);
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.5;
        const dist = 22 + Math.random() * 28;
        particles.push({
          id: `pt-ice-${stamp}-${iceKey}-${i}`,
          x: p.x,
          y: p.y,
          tx: Math.cos(angle) * dist,
          ty: Math.sin(angle) * dist,
          color: '#7DD3FC',
          r: 2.4 + Math.random() * 2.8,
        });
      }
      floatingTexts.push({
        id: `ft-ice-${stamp}-${iceKey}`,
        x: p.x,
        y: p.y - 10,
        text: 'THAW +15',
        color: '#7DD3FC',
      });
    }

    // Amber/slate sparks for cracked Reinforced Stone
    for (const crackKey of plan.crackedStoneKeys) {
      const p = keyToPixel(crackKey, HEX_SIZE);
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.5;
        const dist = 20 + Math.random() * 26;
        particles.push({
          id: `pt-crack-${stamp}-${crackKey}-${i}`,
          x: p.x,
          y: p.y,
          tx: Math.cos(angle) * dist,
          ty: Math.sin(angle) * dist,
          color: '#FBBF24',
          r: 2.2 + Math.random() * 2.6,
        });
      }
      floatingTexts.push({
        id: `ft-crack-${stamp}-${crackKey}`,
        x: p.x,
        y: p.y - 10,
        text: 'CRACK +15',
        color: '#FCD34D',
      });
    }

    // Rock break announcements for destroyed Walls
    for (const wallKey of plan.destroyedWallKeys) {
      const p = keyToPixel(wallKey, HEX_SIZE);
      floatingTexts.push({
        id: `ft-wall-${stamp}-${wallKey}`,
        x: p.x,
        y: p.y - 8,
        text: 'SMASH +25',
        color: '#FB7185',
        large: true,
      });
    }

    // Combo announcements
    for (const combo of plan.combos) {
      const p = keyToPixel(combo.originKey, HEX_SIZE);
      floatingTexts.push({
        id: `ft-combo-${stamp}-${combo.originKey}`,
        x: p.x,
        y: p.y - 24,
        text: `${combo.label}! +${combo.bonusCoins}`,
        color: '#FDE047',
        large: true,
      });
    }

    // Floating per-cluster reward labels
    for (const cluster of plan.clusters) {
      const clusterCoins = Math.round(cluster.size * 10 * plan.multiplier) + cluster.bonusCoins;
      floatingTexts.push({
        id: `ft-${stamp}-${cluster.id}`,
        x: cluster.centroid.x,
        y: cluster.centroid.y - 6,
        text: `+${clusterCoins}`,
        color: RESOURCE_META[cluster.resource].text,
        large: cluster.size >= 6,
      });
    }

    // Floating special spawn announcements
    for (const sp of plan.newSpawns) {
      const p = keyToPixel(sp.key, HEX_SIZE);
      floatingTexts.push({
        id: `ft-sp-${stamp}-${sp.key}`,
        x: p.x,
        y: p.y + 18,
        text: `${SPECIAL_META[sp.special].shortLabel}!`,
        color: '#FEF08A',
        large: true,
      });
    }

    // Meter & multi-objective announcements
    if (plan.crystalMeterTriggered) {
      floatingTexts.push({
        id: `ft-cry-${stamp}`,
        x: -70,
        y: -48,
        text: `CRISTAL +${plan.rewards.crystalBonusCoins}!`,
        color: '#5EEAD4',
        large: true,
      });
    }
    if (plan.energyChargeGained > 0) {
      floatingTexts.push({
        id: `ft-eng-${stamp}`,
        x: 70,
        y: -48,
        text: `2× ROTAÇÃO +${plan.energyChargeGained}!`,
        color: '#93C5FD',
        large: true,
      });
    }
    if (plan.rewards.multiObjectiveBonusCoins > 0) {
      floatingTexts.push({
        id: `ft-multi-${stamp}`,
        x: 0,
        y: -58,
        text: `MULTI-GOAL +${plan.rewards.multiObjectiveBonusCoins}!`,
        color: '#6EE7B7',
        large: true,
      });
    }

    // Floating multiplier celebration on large collections
    if (plan.multiplier >= 1.5) {
      floatingTexts.push({
        id: `ft-mult-${stamp}`,
        x: 0,
        y: -12,
        text: `×${plan.multiplier}`,
        color: '#FBBF24',
        large: true,
      });
    }

    // Show non-blocking strategic reward breakdown summary toast
    setSummaryToast({
      id: stamp,
      rewards: plan.rewards,
      comboLabels: plan.combos.map((c) => c.label),
      crystalTriggered: plan.crystalMeterTriggered,
      energyGained: plan.energyChargeGained,
    });
    schedule(() => setSummaryToast((cur) => (cur?.id === stamp ? null : cur)), 2700);

    const rainbowBeams = plan.rainbowBeams.map((b) => ({
      originKey: b.originKey,
      targetKeys: b.targetKeys,
      color: RESOURCE_META[b.resource].color,
    }));

    const magnetPulls = plan.activatedMagnets.map((m) => ({
      originKey: m.key,
      pulledKeys: m.pulledKeys,
      color: RESOURCE_META[m.targetResource].color,
    }));

    const shouldShake =
      plan.combos.length > 0 ||
      plan.activatedBombs.length > 0 ||
      plan.destroyedWallKeys.length > 0 ||
      plan.totalCollectedCount >= 10;

    setFx({
      collectingKeys: new Set(plan.collectedKeys),
      bombBlastOrigins: plan.bombBlasts.map((b) => ({ key: b.originKey, expanded: b.expanded })),
      rainbowBeams,
      magnetPulls,
      particles,
      floatingTexts,
      shaking: shouldShake,
    });

    // Launch flying gold coins toward top counter
    launchFlyingCoins(plan.collectedKeys);

    // Phase 2: Clear tiles, unlock ice, crack reinforced stone, spawn specials, drop with gravity & refill
    schedule(() => {
      const { boardAfterClear } = applyCollectionPlan(board, plan);
      const gravity = applyGravityAndRefill(boardAfterClear, level);

      // Keep pop-in ONLY for fresh tiles/specials that didn't already receive a gravity drop animation
      const nextBoard: HexBoardMap = new Map();
      const newSpecialIdSet = new Set<string>();
      for (const sp of plan.newSpawns) {
        const spTile = boardAfterClear.get(sp.key);
        if (spTile) newSpecialIdSet.add(spTile.id);
      }
      const thawedSet = new Set(plan.unlockedIceKeys);
      const crackedSet = new Set(plan.crackedStoneKeys);
      for (const [k, tile] of gravity.board.entries()) {
        const isFalling = gravity.moves.has(k);
        nextBoard.set(k, {
          ...tile,
          isNew: !isFalling && newSpecialIdSet.has(tile.id),
          justThawed: !isFalling && thawedSet.has(k),
          justCracked: !isFalling && crackedSet.has(k),
        });
      }

      const nextCollected: Record<ResourceType, number> = {
        wood: collected.wood + plan.collectedResources.wood,
        stone: collected.stone + plan.collectedResources.stone,
        crystal: collected.crystal + plan.collectedResources.crystal,
        energy: collected.energy + plan.collectedResources.energy,
        gold: collected.gold + plan.collectedResources.gold,
        berry: collected.berry + plan.collectedResources.berry,
        ember: collected.ember + plan.collectedResources.ember,
      };
      const nextCoins = coins + plan.rewards.totalCoins;

      setBoard(nextBoard);
      setCollected(nextCollected);
      setCoins(nextCoins);
      setMeters(plan.nextMeters);

      // Soft wooden click as gravity drops hit bottom
      if (gravity.moves.size > 0) {
        schedule(() => soundEngine.playTileLand(gravity.moves.size), Math.min(260, Math.round(gravity.maxAnimMs * 0.55)));
      }

      // Clear collecting tile animation while letting particles, floating text & gravity falls play out
      setFx((prev) => ({
        ...prev,
        collectingKeys: new Set(),
        rainbowBeams: [],
        magnetPulls: [],
        fallMoves: gravity.moves,
        shaking: false,
      }));

      // Phase 3: Wait for gravity cascade to land cleanly, then check Sanctuary deliveries & win/loss
      const settleMs = Math.max(420, gravity.maxAnimMs + 70);
      schedule(() => {
        resolveSanctuaryChain(
          nextBoard,
          nextCollected,
          relicsDelivered,
          nextCoins,
          plan.nextMeters,
          movesLeft
        );
      }, settleMs);
    }, 280);
  }, [
    board,
    collected,
    coins,
    inactiveCellSet,
    launchFlyingCoins,
    level,
    meters,
    movesLeft,
    relicsDelivered,
    resolveSanctuaryChain,
    schedule,
    screen,
    selectedPivot,
    triggerFairyCue,
  ]);

  // If the player just spent their last move and has NO collectible action left, transition to Game Over
  useEffect(() => {
    if (screen !== 'PLAYING' || isCollecting || rotationAnim) return;
    const nothingLeft =
      readyCount === 0 &&
      previewPlan.unlockedIceKeys.length === 0 &&
      previewPlan.crackedStoneKeys.length === 0;
    if (movesLeft === 0 && !isLevelWon(collected, relicsDelivered, coins) && nothingLeft) {
      const id = window.setTimeout(() => {
        soundEngine.playGameOver();
        soundEngine.playFairyOops();
        persistLevelResult(level.level, coins, false);
        setScreen('GAME_OVER');
      }, 420);
      return () => window.clearTimeout(id);
    }
  }, [
    collected,
    coins,
    isCollecting,
    isLevelWon,
    level.level,
    movesLeft,
    persistLevelResult,
    previewPlan.crackedStoneKeys.length,
    previewPlan.unlockedIceKeys.length,
    readyCount,
    relicsDelivered,
    rotationAnim,
    screen,
  ]);

  // Keyboard shortcuts (Space/Enter collect, Q/E or Left/Right rotate, D double-rotate, Esc deselect/pause)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (editorOpen || regionIntroId) return;
      if (e.key === 'Escape') {
        if (screen === 'PLAYING') {
          if (selectedPivot) setSelectedPivot(null);
          else setScreen('PAUSED');
        } else if (screen === 'PAUSED') {
          setScreen('PLAYING');
        } else if (
          screen === 'LEVEL_SELECT' ||
          screen === 'SHOP' ||
          screen === 'RANKING' ||
          screen === 'SETTINGS'
        ) {
          setScreen('TITLE');
        }
      } else if ((e.key === ' ' || e.key === 'Enter') && screen === 'PLAYING') {
        e.preventDefault();
        if (canCollect) handleCollect();
      } else if ((e.key === 'q' || e.key === 'Q' || e.key === 'ArrowLeft') && screen === 'PLAYING') {
        handleRotateButton('ccw');
      } else if ((e.key === 'e' || e.key === 'E' || e.key === 'ArrowRight') && screen === 'PLAYING') {
        handleRotateButton('cw');
      } else if ((e.key === 'd' || e.key === 'D') && screen === 'PLAYING') {
        handleToggleDoubleRotate();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canCollect, editorOpen, handleCollect, handleRotateButton, handleToggleDoubleRotate, regionIntroId, screen, selectedPivot]);

  const isMenuScreen =
    screen === 'TITLE' ||
    screen === 'SHOP' ||
    screen === 'LEVEL_SELECT' ||
    screen === 'RANKING' ||
    screen === 'SETTINGS';
  const nextCampaignLevel = Math.min(progress.unlockedLevel, LEVELS.length);
  const currentMenuChapter = useMemo(() => {
    const currentDef = getLevelDefinition(nextCampaignLevel);
    return getStoryChapter(currentDef.storyChapter);
  }, [nextCampaignLevel]);
  const nextLifeMs = getMsUntilNextLife(progress, nowTick);
  const bestForLevel = Math.max(progress.bestCoins[level.level] ?? 0, coins);
  const ambientBackdrop = isMenuScreen ? currentMenuChapter.menuBgImage : storyChapter.bgImage;

  return (
    <div className="relative h-dvh w-screen overflow-hidden flex items-center justify-center bg-[#060C12]">
      {/* Ambient blurred full-viewport artwork surrounding the 9:16 mobile frame on wide screens */}
      <img
        src={ambientBackdrop}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none hidden sm:block absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-45"
      />
      <div className="pointer-events-none hidden sm:block absolute inset-0 bg-[#050B10]/55" />

      {/* Centered 9:16 Vertical Mobile Game Shell */}
      <div className="relative w-full h-full max-w-[calc(100dvh*9/16)] overflow-hidden flex flex-col justify-between bg-[#0B161E] sm:shadow-[0_0_64px_rgba(0,0,0,0.82)] sm:border-x sm:border-white/10">
        {/* Illustrated Story Chapter Backdrop behind the Hex Board */}
        <img
          src={storyChapter.bgImage}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `linear-gradient(180deg, ${storyChapter.scrimTop} 0%, ${storyChapter.scrimCenter} 48%, ${storyChapter.scrimBottom} 100%)`,
          }}
        />

        {/* Top Bar HUD (Compact 9:16 Portrait) */}
        <header className="relative z-20 flex items-center justify-between gap-2 px-3 py-2 bg-[#0B161E]/72 backdrop-blur-md border-b border-white/10 shrink-0">
          {/* Left: Brand, Level & Story Chapter */}
          <div className="flex flex-col min-w-0 shrink">
            <div className="flex items-center gap-1.5 leading-none">
              <span className="font-display text-base font-bold tracking-tight text-[#FFF8E7] whitespace-nowrap">
                HexaMatch
              </span>
              <span className="text-slate-500 text-xs" aria-hidden="true">·</span>
              <span className="text-xs font-extrabold text-amber-300 whitespace-nowrap tabular-nums">
                {level.isCustom
                  ? 'Custom'
                  : level.level === 1 && tutorialStep !== null
                    ? 'Lv 1 · Tutorial'
                    : `Lv ${level.level}`}
              </span>
            </div>
            <span className="text-[10px] font-semibold text-slate-300/90 truncate leading-tight mt-0.5">
              Reg.{storyChapter.chapterNumber} {storyChapter.title}
            </span>
          </div>

          {/* Center: Level Coins & Moves Left */}
          <div className="flex items-center gap-3 shrink-0">
            <div
              ref={coinTargetRef}
              className={`flex items-center gap-1 ${coinBump ? 'animate-coin-bump' : ''}`}
              aria-label={`Coins: ${displayCoins}`}
            >
              <CoinIcon size={18} />
              <span className="font-display text-base font-bold text-amber-300 tabular-nums leading-none">
                {displayCoins}
              </span>
            </div>

            <div className="flex flex-col items-center leading-none" aria-label={`Jogadas restantes: ${movesLeft}`}>
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                Jog.
              </span>
              <span
                className={`font-display text-base font-bold tabular-nums leading-none mt-0.5 ${
                  movesLeft <= 4 ? 'text-rose-400' : 'text-white'
                }`}
              >
                {movesLeft}
              </span>
            </div>
          </div>

          {/* Right: Optional Owned Boost Chips, Audio & Pause */}
          <div className="flex items-center gap-1 shrink-0">
            {progress.extraMovesBoosts > 0 && screen === 'PLAYING' && (
              <button
                onClick={handleUseExtraMovesBoost}
                className="h-7 px-1.5 rounded-lg bg-amber-400/25 hover:bg-amber-400/40 border border-amber-300/60 text-[10px] font-extrabold text-amber-200 cursor-pointer whitespace-nowrap"
                title="Usar reforço: +3 jogadas"
              >
                +3 ({progress.extraMovesBoosts})
              </button>
            )}
            {progress.doubleRotateBoosts > 0 && screen === 'PLAYING' && (
              <button
                onClick={handleUseDoubleRotateBoost}
                className="h-7 px-1.5 rounded-lg bg-cyan-400/25 hover:bg-cyan-400/40 border border-cyan-300/60 text-[10px] font-extrabold text-cyan-200 cursor-pointer whitespace-nowrap"
                title="Usar reforço: +1 carga 2× rotação"
              >
                2× ({progress.doubleRotateBoosts})
              </button>
            )}
            <button
              onClick={handleToggleMute}
              className="w-8 h-8 rounded-xl bg-white/8 hover:bg-white/15 text-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              aria-label={progress.muted ? 'Unmute sound' : 'Mute sound'}
            >
              {progress.muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setScreen(screen === 'PAUSED' ? 'PLAYING' : 'PAUSED')}
              className="w-8 h-8 rounded-xl bg-white/8 hover:bg-white/15 text-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Pause and settings"
            >
              <Pause className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Main Board Arena */}
        <main className="relative z-10 flex-1 min-h-0 w-full flex items-center justify-center p-1.5">
          {/* Gentle non-blocking magical atmosphere & bubbling cauldron glow */}
          <RegionAtmosphere kind={storyChapter.atmosphere} accentColor={storyChapter.accentColor} />

          <HexBoard
            board={board}
            boardCoords={boardCoords}
            boardKeySet={boardKeySet}
            storyChapter={storyChapter}
            clusters={clusters}
            selectedPivot={selectedPivot}
            hoveredCenter={hoveredCenter}
            onHoverCenter={setHoveredCenter}
            onCellPointerDown={handleCellPointerDown}
            onBoardPointerMove={handleBoardPointerMove}
            onBoardPointerUp={handleBoardPointerUp}
            onBoardPointerCancel={handleBoardPointerCancel}
            rotationAnim={rotationAnim}
            fx={fx}
            disabled={isBoardLocked || movesLeft === 0}
            inactiveCellSet={inactiveCellSet}
            sanctuaryCellSet={sanctuaryCellSet}
            svgRef={boardSvgRef}
          />

          {/* Interactive Level 1 Guided Tutorial */}
          {screen === 'PLAYING' && tutorialStep !== null && !regionIntroId && !editorOpen && (
            <TutorialGuide
              step={tutorialStep}
              canCollect={canCollect}
              onFinish={completeTutorial}
              onSkip={completeTutorial}
            />
          )}

          {/* Non-blocking live Fada Pipoca reaction banner */}
          {fairyCue && tutorialStep === null && !pivotCue && !summaryToast && !isCollecting && (
            <FairyBanner key={fairyCue.id} mood={fairyCue.mood} text={fairyCue.text} />
          )}

          {/* Intuitive live hint when selecting a Bomb, Magnet, Rainbow, Relic, or silenced tile */}
          {pivotCue && tutorialStep === null && !summaryToast && !isCollecting && (
            <div
              className={`pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-[25] px-3 py-1 rounded-2xl bg-[#0D1B24]/92 backdrop-blur-md text-[11px] font-bold shadow-lg text-center max-w-[92%] leading-snug border ${
              pivotCue.tone === 'emerald'
                ? 'border-emerald-400/60 text-emerald-200'
                : pivotCue.tone === 'violet'
                  ? 'border-violet-400/60 text-violet-200'
                  : pivotCue.tone === 'rose'
                    ? 'border-rose-400/65 text-rose-200'
                    : pivotCue.tone === 'cyan'
                      ? 'border-cyan-400/65 text-cyan-200'
                      : 'border-amber-400/65 text-amber-200'
            }`}
          >
            {pivotCue.text}
          </div>
        )}

        {/* Non-blocking Collection Reward Breakdown Toast */}
        {summaryToast && (
          <div
            key={summaryToast.id}
            className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-30 animate-modal-enter px-4 py-2 rounded-2xl bg-[#0F1F29]/95 border border-amber-400/60 shadow-[0_14px_36px_rgba(0,0,0,0.55)] flex flex-col items-center gap-0.5 max-w-[92vw]"
          >
            {(summaryToast.comboLabels.length > 0 ||
              summaryToast.crystalTriggered ||
              summaryToast.energyGained > 0) && (
              <div className="flex items-center gap-2 text-[11px] font-extrabold tracking-wider uppercase">
                {summaryToast.comboLabels.map((lbl, idx) => (
                  <span key={`${lbl}-${idx}`} className="text-amber-300">
                    {lbl}
                  </span>
                ))}
                {summaryToast.crystalTriggered && (
                  <span className="text-teal-300">Bónus Cristal!</span>
                )}
                {summaryToast.energyGained > 0 && (
                  <span className="text-blue-300">2× Rotação +{summaryToast.energyGained}</span>
                )}
              </div>
            )}
            <div className="flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs font-bold tabular-nums whitespace-nowrap">
              <span className="text-slate-300">
                {summaryToast.rewards.resourcesCount} res
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-300">
                {summaryToast.rewards.baseValue} ×{summaryToast.rewards.multiplier}
              </span>
              {summaryToast.rewards.totalSpecialBonus > 0 && (
                <>
                  <span className="text-slate-600">·</span>
                  <span className="text-cyan-300">
                    +{summaryToast.rewards.totalSpecialBonus} bonus
                  </span>
                </>
              )}
              <span className="text-slate-600">·</span>
              <span className="font-display text-sm sm:text-base font-bold text-amber-300">
                +{summaryToast.rewards.totalCoins}
              </span>
            </div>
          </div>
        )}

        {/* Helpful subtle prompt when player ran out of moves with collectible tiles left */}
        {screen === 'PLAYING' && movesLeft === 0 && canCollect && !isCollecting && (
          <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1 rounded-xl bg-amber-500/20 border border-amber-400/50 text-xs font-bold text-amber-200 whitespace-nowrap">
            Last chance — press Collect!
          </div>
        )}
      </main>

      {/* Bottom Strategic Preview Strip + Controls Bar (9:16 Portrait) */}
      <footer className="relative z-20 bg-[#0B161E]/86 backdrop-blur-md border-t border-white/10 shrink-0">
        {/* Live Exact Reward Preview & Resource Personality Meters */}
        <div className="border-b border-white/8 px-3 py-1">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px]">
            {/* Exact coin math & next multiplier preview */}
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 tabular-nums">
              <span className="text-slate-400 font-semibold">
                <strong className={previewPlan.rewards.baseValue > 0 ? 'text-slate-100 font-bold' : 'text-slate-500'}>
                  {previewPlan.rewards.baseValue}
                </strong>
              </span>
              <span className="text-slate-600" aria-hidden="true">×</span>
              <span className={readyMultiplier > 1 ? 'text-amber-300 font-bold' : 'text-slate-300 font-semibold'}>
                {readyMultiplier}
              </span>
              {previewPlan.rewards.totalSpecialBonus > 0 && (
                <>
                  <span className="text-slate-600" aria-hidden="true">+</span>
                  <span className="text-cyan-300 font-bold">
                    {previewPlan.rewards.totalSpecialBonus}
                  </span>
                </>
              )}
              <span className="text-slate-600" aria-hidden="true">=</span>
              <span className={previewPlan.rewards.totalCoins > 0 ? 'text-amber-300 font-extrabold' : 'text-slate-500 font-semibold'}>
                {previewPlan.rewards.totalCoins}c
              </span>
              {previewPlan.rewards.nextMultiplier !== null &&
                previewPlan.rewards.nextMultiplierThreshold !== null && (
                  <span className="text-[10px] text-slate-400 font-medium ml-1">
                    → <strong className="text-slate-200">×{previewPlan.rewards.nextMultiplier}</strong>@{previewPlan.rewards.nextMultiplierThreshold}
                  </span>
                )}
            </div>

            {/* Crystal & Energy Personality Meters */}
            {(showCrystalMeter || showEnergyMeter) && (
              <div className="flex items-center gap-2 tabular-nums">
                {showCrystalMeter && (
                  <div
                    className="flex items-center gap-1"
                    title="Recolhe Cristais turquesa para ganhar +150 moedas de bónus!"
                  >
                    <ResourceIcon resource="crystal" size={14} />
                    <div className="w-9 h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-teal-500 to-teal-300 transition-all duration-300"
                        style={{
                          width: `${Math.min(100, (meters.crystal / CRYSTAL_METER_THRESHOLD) * 100)}%`,
                        }}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-teal-300 whitespace-nowrap">
                      {meters.crystal}/{CRYSTAL_METER_THRESHOLD}
                    </span>
                  </div>
                )}

                {showEnergyMeter && (
                  <div className="flex items-center gap-1.5">
                    <div
                      className="flex items-center gap-1"
                      title="Recolhe Orvalho azul para ganhar cargas de 2× Rotação (120° por 1 jogada)!"
                    >
                      <ResourceIcon resource="energy" size={14} />
                      <div className="w-8 h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-600 to-blue-300 transition-all duration-300"
                          style={{
                            width: `${Math.min(100, (meters.energy / ENERGY_METER_THRESHOLD) * 100)}%`,
                          }}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-blue-300 whitespace-nowrap">
                        {meters.energy}/{ENERGY_METER_THRESHOLD}
                      </span>
                    </div>

                    <button
                      disabled={meters.doubleRotateCharges <= 0 || isBoardLocked || movesLeft <= 0}
                      onClick={handleToggleDoubleRotate}
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold flex items-center gap-0.5 transition-all whitespace-nowrap cursor-pointer ${
                        doubleRotateArmed
                          ? 'bg-blue-400 text-[#051B24] shadow-[0_0_12px_rgba(59,130,246,0.65)]'
                          : meters.doubleRotateCharges > 0
                            ? 'bg-blue-500/20 text-blue-200 hover:bg-blue-500/30 border border-blue-400/50'
                            : 'bg-white/5 text-slate-500 border border-white/5 cursor-not-allowed'
                      }`}
                      title="Double-Rotate (D): spend 1 charge so your next rotation turns 1 extra step (120°) for 1 move!"
                    >
                      <Zap className="w-2.5 h-2.5 fill-current" />
                      <span>
                        {doubleRotateArmed ? '2×!' : `2×(${meters.doubleRotateCharges})`}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Main Actions Row (Compact Vertical Stack for 9:16 Phone Ratio) */}
        <div className="px-3 py-2 flex flex-col gap-2">
          {/* Row 1: Objectives + CCW / CW Rotate buttons */}
          <div className="flex items-center justify-between gap-2">
            {/* Relic & Resource Objectives Progress */}
            <div className="flex items-center gap-2 flex-wrap min-w-0">
              {level.relicTarget ? (
                <div className="flex items-center gap-1" title="Leva a Fada até ao Santuário verde!">
                  <RelicIcon size={23} />
                  <div className="flex flex-col">
                    <div className="flex items-center gap-0.5 leading-none">
                      <span
                        className={`font-display text-xs font-bold tabular-nums ${
                          relicsDelivered >= level.relicTarget ? 'text-emerald-300' : 'text-amber-200'
                        }`}
                      >
                        {Math.min(relicsDelivered, level.relicTarget)}/{level.relicTarget}
                      </span>
                      {relicsDelivered >= level.relicTarget && (
                        <Check className="w-3 h-3 text-emerald-400 stroke-[3]" />
                      )}
                    </div>
                    <div className="w-9 h-1 bg-white/10 rounded-full overflow-hidden mt-0.5">
                      <div
                        className="h-full rounded-full transition-all duration-300 bg-emerald-400"
                        style={{
                          width: `${Math.min(100, Math.round((relicsDelivered / level.relicTarget) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ) : null}

              {level.minCoins && level.minCoins > 0 ? (
                <div className="flex items-center gap-1" title={`Apanha pelo menos ${level.minCoins} moedas para vencer!`}>
                  <CoinIcon size={20} />
                  <div className="flex flex-col">
                    <div className="flex items-center gap-0.5 leading-none">
                      <span
                        className={`font-display text-xs font-bold tabular-nums ${
                          coins >= level.minCoins ? 'text-emerald-300' : 'text-amber-300'
                        }`}
                      >
                        {Math.min(displayCoins, level.minCoins)}/{level.minCoins}
                      </span>
                      {coins >= level.minCoins && (
                        <Check className="w-3 h-3 text-emerald-400 stroke-[3]" />
                      )}
                    </div>
                    <div className="w-11 h-1 bg-white/10 rounded-full overflow-hidden mt-0.5">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          coins >= level.minCoins ? 'bg-emerald-400' : 'bg-amber-400'
                        }`}
                        style={{
                          width: `${Math.min(100, Math.round((coins / level.minCoins) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ) : null}

              {level.objectives.map((obj) => {
                const count = collected[obj.resource] ?? 0;
                const done = count >= obj.target;
                const pct = Math.min(100, Math.round((count / obj.target) * 100));
                const meta = RESOURCE_META[obj.resource];

                return (
                  <div key={obj.resource} className="flex items-center gap-1">
                    <ResourceIcon resource={obj.resource} size={20} />
                    <div className="flex flex-col">
                      <div className="flex items-center gap-0.5 leading-none">
                        <span
                          className={`font-display text-xs font-bold tabular-nums ${
                            done ? 'text-emerald-300' : 'text-white'
                          }`}
                        >
                          {Math.min(count, obj.target)}/{obj.target}
                        </span>
                        {done && <Check className="w-3 h-3 text-emerald-400 stroke-[3]" />}
                      </div>
                      <div className="w-9 h-1 bg-white/10 rounded-full overflow-hidden mt-0.5">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: done ? '#34D399' : meta.color,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Rotate Selected Pivot Buttons (CCW / CW) */}
            <div
              className={`flex items-center gap-1 p-0.5 rounded-xl bg-[#13242E] border border-white/10 shrink-0 transition-shadow ${
                tutorialStep === 1 && selectedPivot
                  ? 'ring-2 ring-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.55)]'
                  : ''
              }`}
            >
              <button
                disabled={!selectedPivot || selectedRingBlocked || isBoardLocked || movesLeft <= 0}
                onClick={() => handleRotateButton('ccw')}
                className={`px-2 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors whitespace-nowrap ${
                  selectedPivot && !selectedRingBlocked && !isBoardLocked && movesLeft > 0
                    ? doubleRotateArmed
                      ? 'bg-cyan-300 text-[#051B24] hover:bg-cyan-200 cursor-pointer'
                      : 'bg-amber-400 text-[#1A1204] hover:bg-amber-300 cursor-pointer'
                    : 'text-slate-500 cursor-not-allowed'
                }`}
                title={
                  !selectedPivot
                    ? 'Select a pivot hex first'
                    : selectedRingBlocked
                      ? 'Ring blocked'
                      : doubleRotateArmed
                        ? 'Double-Rotate CCW (120° for 1 move)'
                        : 'Rotate selected pivot counterclockwise (Q / ←)'
                }
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{doubleRotateArmed ? '2×' : 'CCW'}</span>
              </button>
              <button
                disabled={!selectedPivot || selectedRingBlocked || isBoardLocked || movesLeft <= 0}
                onClick={() => handleRotateButton('cw')}
                className={`px-2 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors whitespace-nowrap ${
                  selectedPivot && !selectedRingBlocked && !isBoardLocked && movesLeft > 0
                    ? doubleRotateArmed
                      ? 'bg-cyan-300 text-[#051B24] hover:bg-cyan-200 cursor-pointer'
                      : 'bg-amber-400 text-[#1A1204] hover:bg-amber-300 cursor-pointer'
                    : 'text-slate-500 cursor-not-allowed'
                }`}
                title={
                  !selectedPivot
                    ? 'Select a pivot hex first'
                    : selectedRingBlocked
                      ? 'Ring blocked'
                      : doubleRotateArmed
                        ? 'Double-Rotate CW (120° for 1 move)'
                        : 'Rotate selected pivot clockwise (E / →)'
                }
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>{doubleRotateArmed ? '2×' : 'CW'}</span>
              </button>
            </div>
          </div>

          {/* Row 2: Full-Width 2-Line COLLECT / SPECIAL Action Button with Complete Live Breakdown */}
          <button
            disabled={!canCollect}
            onClick={handleCollect}
            title={collectDetails.tooltip}
            className={`w-full py-2 px-3 rounded-2xl transition-all shrink-0 flex flex-col items-center justify-center gap-1.5 ${
              canCollect
                ? pivotCue?.ctaLabel
                  ? 'bg-gradient-to-b from-rose-400 via-amber-400 to-amber-500 text-[#1A1204] border border-[#FFF3B0]/80 shadow-[0_4px_0_#9A3412] animate-collect-cta hover:brightness-105 active:translate-y-0.5 cursor-pointer'
                  : 'bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 text-[#1A1204] border border-[#FFF3B0]/80 shadow-[0_4px_0_#92400E] animate-collect-cta hover:brightness-105 active:translate-y-0.5 cursor-pointer'
                : 'bg-[#1A2C37] text-slate-500 border border-white/8 cursor-not-allowed'
            } ${tutorialStep === 2 && canCollect ? 'ring-2 ring-emerald-300' : ''}`}
          >
            {/* Top line: Action label + multiplier + exact total coins */}
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 leading-none">
              <span className="font-display text-sm font-bold tracking-wide whitespace-nowrap">
                {pivotCue?.ctaLabel
                  ? pivotCue.ctaLabel
                  : readyCount > 0
                    ? 'RECOLHER'
                    : canCollect
                      ? 'DEGELAR / PARTIR'
                      : 'RECOLHER'}
              </span>
                {readyCount > 0 && (
                  <span className="text-xs font-extrabold opacity-85 tabular-nums whitespace-nowrap">
                    · {readyCount} {readyCount === 1 ? 'tile' : 'tiles'}
                  </span>
                )}
                {canCollect && readyMultiplier > 1 && (
                  <span className="text-[11px] font-extrabold px-1.5 py-0.5 rounded-md bg-[#1A1204]/22 tabular-nums">
                    ×{readyMultiplier}
                  </span>
                )}
                {canCollect && previewPlan.rewards.totalCoins > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#101D26]/90 text-amber-300 font-display text-xs sm:text-sm font-bold tabular-nums shadow-inner">
                    <CoinIcon size={14} />
                    <span>+{previewPlan.rewards.totalCoins}</span>
                  </span>
                )}
              </div>

              {/* Bottom line: Per-resource counts, spawns, thaw/crack, combos & bonus triggers */}
              {canCollect ? (
                <div className="w-full rounded-xl bg-[#0C1720]/88 border border-white/10 px-2.5 py-1 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] font-bold text-slate-100 tabular-nums leading-none">
                  {collectDetails.resourceEntries.map(({ resource, count }) => (
                    <span
                      key={resource}
                      className="inline-flex items-center gap-1 whitespace-nowrap"
                      title={RESOURCE_META[resource].label}
                    >
                      <ResourceIcon resource={resource} size={14} />
                      <span>{count}</span>
                    </span>
                  ))}
                  {previewPlan.rewards.totalSpecialBonus > 0 && (
                    <span className="text-cyan-300 whitespace-nowrap">
                      +{previewPlan.rewards.totalSpecialBonus} bonus
                    </span>
                  )}
                  {collectDetails.spawnEntries.map(({ special, count }) => (
                    <span
                      key={special}
                      className="inline-flex items-center gap-0.5 text-amber-200 whitespace-nowrap"
                      title={`Creates ${count} ${SPECIAL_META[special].label}`}
                    >
                      <MiniSpecialIcon special={special} size={14} />
                      <span>+{count}</span>
                    </span>
                  ))}
                  {collectDetails.thawCount > 0 && (
                    <span
                      className="inline-flex items-center gap-0.5 text-sky-200 whitespace-nowrap"
                      title={`Thaws ${collectDetails.thawCount} frozen tile(s)`}
                    >
                      <IceIcon size={14} />
                      <span>{collectDetails.thawCount}</span>
                    </span>
                  )}
                  {collectDetails.crackCount > 0 && (
                    <span
                      className="inline-flex items-center gap-0.5 text-slate-200 whitespace-nowrap"
                      title={`Cracks ${collectDetails.crackCount} reinforced stone(s)`}
                    >
                      <ReinforcedStoneIcon size={14} />
                      <span>{collectDetails.crackCount}</span>
                    </span>
                  )}
                  {collectDetails.crystalTriggered && (
                    <span className="text-teal-300 whitespace-nowrap">
                      +150 Cristal
                    </span>
                  )}
                  {collectDetails.energyGained > 0 && (
                    <span className="text-blue-300 whitespace-nowrap">
                      +{collectDetails.energyGained} 2×
                    </span>
                  )}
                  {collectDetails.objectivesCompletedNow > 0 && (
                    <span className="inline-flex items-center gap-0.5 text-emerald-300 whitespace-nowrap">
                      <Check className="w-3 h-3 stroke-[3]" />
                      <span>{collectDetails.objectivesCompletedNow} obj</span>
                    </span>
                  )}
                  {collectDetails.comboLabels.length > 0 && (
                    <span className="text-amber-300 uppercase tracking-wide whitespace-nowrap">
                      {collectDetails.comboLabels[0]}
                    </span>
                  )}
                </div>
              ) : (
                <div className="text-[11px] font-semibold text-slate-500 leading-none">
                  0 moedas · Junta 4+ essências iguais
                </div>
              )}
          </button>
        </div>
      </footer>

        {/* Unified Menu Shell (Vidas/Coins at top + active tab + 5-button BottomNav) */}
        {isMenuScreen && (
          <div className="absolute inset-0 z-40 flex flex-col justify-between overflow-hidden bg-[#0D1E28]">
            {/* Living Sector-Aware Animated Menu Background (subtle camera pan + leaves/water/snow/embers/clouds) */}
            <MenuLivingBackdrop
              chapter={currentMenuChapter}
              dimmed={screen !== 'TITLE'}
            />

            {/* Top Vidas & Coins Bar */}
            <TopResourceBar
              progress={progress}
              nextLifeMs={nextLifeMs}
              onOpenShop={() => handleNavigateMenuTab('SHOP')}
            />

            {/* Active Menu Tab View */}
            <div className="relative z-10 flex-1 min-h-0 flex flex-col">
              {screen === 'TITLE' && (
                <TitleOverlay
                  currentChapter={currentMenuChapter}
                  noLivesNotice={noLivesNotice}
                />
              )}

              {screen === 'SHOP' && (
                <ShopOverlay progress={progress} onBuy={handleBuyShopItem} />
              )}

              {screen === 'LEVEL_SELECT' && (
                <LevelSelectOverlay
                  progress={progress}
                  customLevels={customLevels}
                  onSelectLevel={startLevel}
                  onSelectCustomLevel={startCustomLevel}
                  onEditCustomLevel={(lvl) => handleOpenEditor(lvl)}
                  onDeleteCustomLevel={handleDeleteCustomLevel}
                  onOpenEditor={() => handleOpenEditor(null)}
                  onOpenRecipeBook={() => setRecipeBookOpen(true)}
                  onPreviewRegion={(regionId) => setRegionIntroId(regionId)}
                />
              )}

              {screen === 'RANKING' && (
                <RankingOverlay progress={progress} onSelectLevel={startLevel} />
              )}

              {screen === 'SETTINGS' && (
                <SettingsOverlay
                  muted={progress.muted}
                  onToggleMute={handleToggleMute}
                  onOpenRecipeBook={() => setRecipeBookOpen(true)}
                  onOpenEditor={() => handleOpenEditor(null)}
                  onResetProgress={handleResetProgress}
                />
              )}
            </div>

            {/* Bottom Navigation Menu — 5 buttons only: Loja, Níveis, Jogar, Classificação, Configuração */}
            <BottomNav
              activeScreen={screen}
              onNavigate={handleNavigateMenuTab}
              onPlay={() => startLevel(nextCampaignLevel)}
            />
          </div>
        )}

        {screen === 'PAUSED' && (
          <PauseOverlay
            level={level}
            progress={progress}
            muted={progress.muted}
            onToggleMute={handleToggleMute}
            onResume={() => setScreen('PLAYING')}
            onRestart={() => (level.isCustom ? startCustomLevel(level) : startLevel(level.level))}
            onOpenLevelSelect={() => {
              clearAllTimers();
              busyRef.current = false;
              setScreen('LEVEL_SELECT');
            }}
            onOpenRecipeBook={() => setRecipeBookOpen(true)}
            onOpenEditor={() => handleOpenEditor(level.isCustom ? level : null)}
            onGoMenu={handleGoMenu}
          />
        )}

        {(screen === 'VICTORY' || screen === 'GAME_OVER') && (
          <EndOverlay
            won={screen === 'VICTORY'}
            level={level}
            coins={coins}
            bestCoins={bestForLevel}
            walletCoins={progress.walletCoins}
            movesLeft={movesLeft}
            collected={collected}
            relicsDelivered={relicsDelivered}
            hasNextLevel={!level.isCustom && level.level < LEVELS.length}
            onNextLevel={() => startLevel(level.level + 1)}
            onRetry={() => (level.isCustom ? startCustomLevel(level) : startLevel(level.level))}
            onOpenLevelSelect={() => setScreen('LEVEL_SELECT')}
            onBackToEditor={level.isCustom ? () => handleOpenEditor(level) : undefined}
            onGoMenu={handleGoMenu}
          />
        )}

        {editorOpen && (
          <LevelEditor
            initialLevel={editorDraft}
            customLevels={customLevels}
            onSaveLevel={handleSaveCustomLevel}
            onDeleteCustomLevel={handleDeleteCustomLevel}
            onPlayLevel={startCustomLevel}
            onClose={() => setEditorOpen(false)}
          />
        )}

        {recipeBookOpen && (
          <RecipeBookModal
            progress={progress}
            onSelectLevel={startLevel}
            onClose={() => setRecipeBookOpen(false)}
          />
        )}

        {regionIntroId && (
          <RegionIntroCard
            chapter={getStoryChapter(regionIntroId)}
            isTutorial={
              screen === 'PLAYING' &&
              !level.isCustom &&
              level.level === 1 &&
              !progress.tutorialCompleted
            }
            onDismiss={() => setRegionIntroId(null)}
          />
        )}
      </div>

      {/* Screen-space Flying Gold Coins */}
      <FlyingCoinsLayer coins={flyingCoins} onArrive={handleCoinArrive} />
    </div>
  );
}
