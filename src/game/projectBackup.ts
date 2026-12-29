import { InterludeProject, validateImportedInterlude } from './interludes';
import {
  getPanelStoreKey,
  LevelPanelConfig,
  LevelPanelKind,
  LevelPanelsStore,
  validateImportedPanelConfig,
} from './levelPanels';
import { ensureLevelHasFairy, ensureMinAllowedResources } from './levels';
import { enforceSingleSpecialObstacle, getActiveSpecialObstacle } from './obstacles';
import {
  DEFAULT_SANCTUARY_MIN_COINS,
  LevelDefinition,
  MIN_ALLOWED_RESOURCES,
} from './types';

export interface StudioBackupBundle {
  format: 'hexamatch-studio-backup';
  version: 1;
  exportedAt: string;
  customLevels: LevelDefinition[];
  interludes: InterludeProject[];
  activeIntroId: string | null;
  levelPanels: LevelPanelsStore;
}

export interface ParsedStudioImport {
  sourceKind: 'bundle' | 'level' | 'levels_list' | 'interlude' | 'panel';
  customLevels: LevelDefinition[];
  interludes: InterludeProject[];
  activeIntroId?: string | null;
  levelPanels: LevelPanelsStore;
}

export function downloadJsonFile(filename: string, payload: unknown): void {
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.json') ? filename : `${filename}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function readJsonFile(file: File): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler o ficheiro.'));
    reader.onload = () => {
      try {
        const text = typeof reader.result === 'string' ? reader.result : '';
        resolve(JSON.parse(text));
      } catch {
        reject(new Error('O ficheiro não contém JSON válido.'));
      }
    };
    reader.readAsText(file);
  });
}

export function sanitizeCustomLevel(raw: unknown, idx = 0): LevelDefinition | null {
  if (!raw || typeof raw !== 'object') return null;
  const lvl = raw as Partial<LevelDefinition>;
  if (
    !Array.isArray(lvl.allowedResources) ||
    lvl.allowedResources.length < MIN_ALLOWED_RESOURCES
  ) {
    return null;
  }

  const isSanctuary =
    lvl.mode === 'sanctuary' ||
    ((lvl.relicTarget ?? 0) > 0 && (!Array.isArray(lvl.objectives) || lvl.objectives.length === 0));
  const safeAllowed = ensureMinAllowedResources(lvl.allowedResources);

  const rawRanges =
    lvl.resourceRanges && typeof lvl.resourceRanges === 'object'
      ? lvl.resourceRanges
      : undefined;
  const cleanRanges: LevelDefinition['resourceRanges'] = rawRanges ? {} : undefined;
  if (rawRanges && cleanRanges) {
    for (const res of safeAllowed) {
      const entry = rawRanges[res];
      if (entry && typeof entry === 'object') {
        const minPct = Math.max(0, Math.min(100, Math.round(Number(entry.minPct) || 0)));
        const maxPct = Math.max(minPct, Math.min(100, Math.round(Number(entry.maxPct) || 100)));
        if (minPct > 0 || maxPct < 100) {
          cleanRanges[res] = { minPct, maxPct };
        }
      }
    }
  }

  const sanitized: LevelDefinition = {
    ...lvl,
    level: typeof lvl.level === 'number' && lvl.level > 0 ? Math.round(lvl.level) : 100 + idx + 1,
    title: typeof lvl.title === 'string' && lvl.title.trim() ? lvl.title.trim() : 'Nível Importado',
    tierLabel: typeof lvl.tierLabel === 'string' && lvl.tierLabel.trim() ? lvl.tierLabel.trim() : 'Personalizado',
    storyLine: typeof lvl.storyLine === 'string' ? lvl.storyLine : undefined,
    storyChapter: lvl.storyChapter ?? 'forest',
    mode: isSanctuary ? 'sanctuary' : 'collect',
    boardShape: lvl.boardShape ?? 'hexagon',
    pieceStyle:
      lvl.pieceStyle === 'puck' || lvl.pieceStyle === 'emblem' || lvl.pieceStyle === 'relief25d'
        ? lvl.pieceStyle
        : 'relief25d',
    boardCells: Array.isArray(lvl.boardCells) ? lvl.boardCells : undefined,
    moves: typeof lvl.moves === 'number' && lvl.moves > 0 ? Math.round(lvl.moves) : 20,
    minCoins:
      typeof lvl.minCoins === 'number' && lvl.minCoins > 0
        ? Math.round(lvl.minCoins)
        : isSanctuary
          ? DEFAULT_SANCTUARY_MIN_COINS
          : 0,
    objectives: Array.isArray(lvl.objectives) ? lvl.objectives : [],
    allowedResources: safeAllowed,
    minPiecesToComplete:
      typeof lvl.minPiecesToComplete === 'number' && lvl.minPiecesToComplete >= 0
        ? Math.round(lvl.minPiecesToComplete)
        : undefined,
    maxPiecesToComplete:
      typeof lvl.maxPiecesToComplete === 'number' && lvl.maxPiecesToComplete >= 0
        ? Math.round(lvl.maxPiecesToComplete)
        : undefined,
    resourceRanges: cleanRanges && Object.keys(cleanRanges).length > 0 ? cleanRanges : undefined,
    frozenCells: Array.isArray(lvl.frozenCells) ? lvl.frozenCells : undefined,
    reinforcedCells: Array.isArray(lvl.reinforcedCells) ? lvl.reinforcedCells : undefined,
    inactiveCells: Array.isArray(lvl.inactiveCells) ? lvl.inactiveCells : undefined,
    vineCells: Array.isArray(lvl.vineCells) ? lvl.vineCells : undefined,
    webCells: Array.isArray(lvl.webCells) ? lvl.webCells : undefined,
    smokeCells: Array.isArray(lvl.smokeCells) ? lvl.smokeCells : undefined,
    cursedCells: Array.isArray(lvl.cursedCells)
      ? lvl.cursedCells
          .filter((c) => c && typeof c.q === 'number' && typeof c.r === 'number')
          .map((c) => ({
            q: Math.round(c.q),
            r: Math.round(c.r),
            turns:
              typeof c.turns === 'number' && c.turns >= 2
                ? Math.min(20, Math.round(c.turns))
                : 6,
          }))
      : undefined,
    mirrorCells: Array.isArray(lvl.mirrorCells) ? lvl.mirrorCells : undefined,
    magmaCells: Array.isArray(lvl.magmaCells) ? lvl.magmaCells : undefined,
    sanctuaryCells: Array.isArray(lvl.sanctuaryCells) ? lvl.sanctuaryCells : undefined,
    relicSpawns: Array.isArray(lvl.relicSpawns) ? lvl.relicSpawns : undefined,
    relicTarget: typeof lvl.relicTarget === 'number' ? lvl.relicTarget : undefined,
    starterSpecials: Array.isArray(lvl.starterSpecials) ? lvl.starterSpecials : undefined,
    isCustom: true,
    customId:
      typeof lvl.customId === 'string' && lvl.customId.trim()
        ? lvl.customId.trim()
        : `custom-${Date.now()}-${idx}`,
  };

  const withFairy = ensureLevelHasFairy(sanitized);
  // Enforce max 1 special obstacle per level
  const activeSpecial = getActiveSpecialObstacle(withFairy);
  return enforceSingleSpecialObstacle(withFairy, activeSpecial);
}

export function createStudioBackup(params: {
  customLevels: LevelDefinition[];
  interludes: InterludeProject[];
  activeIntroId: string | null;
  levelPanels: LevelPanelsStore;
}): StudioBackupBundle {
  return {
    format: 'hexamatch-studio-backup',
    version: 1,
    exportedAt: new Date().toISOString(),
    customLevels: params.customLevels,
    interludes: params.interludes,
    activeIntroId: params.activeIntroId,
    levelPanels: params.levelPanels,
  };
}

export function parseStudioImport(raw: unknown): ParsedStudioImport | null {
  if (!raw || typeof raw !== 'object') return null;

  // Case 1: Array of custom levels
  if (Array.isArray(raw)) {
    const levels = raw
      .map((item, idx) => sanitizeCustomLevel(item, idx))
      .filter((item): item is LevelDefinition => item !== null);
    if (levels.length === 0) return null;
    return {
      sourceKind: 'levels_list',
      customLevels: levels,
      interludes: [],
      levelPanels: {},
    };
  }

  const obj = raw as Record<string, unknown>;

  // Case 2: Full Studio Backup Bundle
  if (
    obj.format === 'hexamatch-studio-backup' ||
    Array.isArray(obj.customLevels) ||
    Array.isArray(obj.interludes) ||
    (obj.levelPanels && typeof obj.levelPanels === 'object')
  ) {
    const customLevels: LevelDefinition[] = Array.isArray(obj.customLevels)
      ? obj.customLevels
          .map((item, idx) => sanitizeCustomLevel(item, idx))
          .filter((item): item is LevelDefinition => item !== null)
      : [];

    const interludes: InterludeProject[] = Array.isArray(obj.interludes)
      ? obj.interludes
          .map((item) => validateImportedInterlude(item))
          .filter((item): item is InterludeProject => item !== null)
      : [];

    const levelPanels: LevelPanelsStore = {};
    if (obj.levelPanels && typeof obj.levelPanels === 'object') {
      for (const [storeKey, rawPanel] of Object.entries(
        obj.levelPanels as Record<string, unknown>
      )) {
        if (!rawPanel || typeof rawPanel !== 'object') continue;
        const p = rawPanel as Partial<LevelPanelConfig>;
        const levelKey =
          typeof p.levelKey === 'string' && p.levelKey
            ? p.levelKey
            : storeKey.split(':')[0] || 'campaign-1';
        const kind: LevelPanelKind =
          p.kind === 'victory' || p.kind === 'defeat' || p.kind === 'entry'
            ? p.kind
            : storeKey.endsWith(':victory')
              ? 'victory'
              : storeKey.endsWith(':defeat')
                ? 'defeat'
                : 'entry';
        const valid = validateImportedPanelConfig(rawPanel, levelKey, kind);
        if (valid) {
          levelPanels[getPanelStoreKey(valid.levelKey, valid.kind)] = valid;
        }
      }
    }

    const activeIntroId =
      typeof obj.activeIntroId === 'string'
        ? obj.activeIntroId
        : obj.activeIntroId === null
          ? null
          : undefined;

    if (
      customLevels.length === 0 &&
      interludes.length === 0 &&
      Object.keys(levelPanels).length === 0
    ) {
      return null;
    }

    return {
      sourceKind: 'bundle',
      customLevels,
      interludes,
      activeIntroId,
      levelPanels,
    };
  }

  // Case 3: Single Interlude Project JSON
  if (Array.isArray(obj.slides)) {
    const valid = validateImportedInterlude(obj);
    if (valid) {
      return {
        sourceKind: 'interlude',
        customLevels: [],
        interludes: [valid],
        levelPanels: {},
      };
    }
  }

  // Case 4: Single Level Panel JSON
  if (
    typeof obj.title === 'string' &&
    (obj.kind === 'entry' || obj.kind === 'victory' || obj.kind === 'defeat')
  ) {
    const levelKey =
      typeof obj.levelKey === 'string' && obj.levelKey ? obj.levelKey : 'campaign-1';
    const valid = validateImportedPanelConfig(obj, levelKey, obj.kind);
    if (valid) {
      return {
        sourceKind: 'panel',
        customLevels: [],
        interludes: [],
        levelPanels: { [getPanelStoreKey(valid.levelKey, valid.kind)]: valid },
      };
    }
  }

  // Case 5: Single Level Definition JSON
  const singleLevel = sanitizeCustomLevel(obj, 0);
  if (singleLevel) {
    return {
      sourceKind: 'level',
      customLevels: [singleLevel],
      interludes: [],
      levelPanels: {},
    };
  }

  return null;
}
