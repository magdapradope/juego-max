import type { LevelId } from './types';

export type BadgeId =
  | 'guardian'
  | 'constructor'
  | 'detective'
  | 'maestro_grupos'
  | 'guardian_reparto';
export type ToolId = 'cuerda_magica' | 'linterna_cristal' | 'guantes_precision' | 'sierra_magica';

export interface LevelStatRecord {
  elapsedSeconds: number;
  actions: number;
  completedAt: string;
}

export interface PlayerProgress {
  completedLevels: LevelId[];
  unlockedFragments: number;
  badges: BadgeId[];
  tools: ToolId[];
  meadowUnlocked: boolean;
  refugioUnlocked: boolean;
  misionFinalUnlocked: boolean;
  stats: Partial<Record<LevelId, LevelStatRecord>>;
}

export const PROGRESS_STORAGE_KEY = 'max_bosque_magico_progress_v1';

export function createInitialProgress(): PlayerProgress {
  return {
    completedLevels: [],
    unlockedFragments: 0,
    badges: [],
    tools: [],
    meadowUnlocked: false,
    refugioUnlocked: false,
    misionFinalUnlocked: false,
    stats: {},
  };
}

export function sanitizeProgress(raw: unknown): PlayerProgress {
  const base = createInitialProgress();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;

  const completedSet = new Set<LevelId>();
  if (Array.isArray(obj.completedLevels)) {
    for (const v of obj.completedLevels) {
      if (v === 1 || v === 2 || v === 3 || v === 4 || v === 5) completedSet.add(v);
    }
  }

  const badgeSet = new Set<BadgeId>();
  if (Array.isArray(obj.badges)) {
    for (const b of obj.badges) {
      if (
        b === 'guardian' ||
        b === 'constructor' ||
        b === 'detective' ||
        b === 'maestro_grupos' ||
        b === 'guardian_reparto'
      ) {
        badgeSet.add(b);
      }
    }
  }

  const toolSet = new Set<ToolId>();
  if (Array.isArray(obj.tools)) {
    for (const t of obj.tools) {
      if (
        t === 'cuerda_magica' ||
        t === 'linterna_cristal' ||
        t === 'guantes_precision' ||
        t === 'sierra_magica'
      ) {
        toolSet.add(t);
      } else if (t === 'cesta_reparto') {
        toolSet.add('sierra_magica');
      }
    }
  }

  const stats: Partial<Record<LevelId, LevelStatRecord>> = {};
  if (obj.stats && typeof obj.stats === 'object') {
    const rawStats = obj.stats as Record<string, unknown>;
    ([1, 2, 3, 4, 5] as LevelId[]).forEach((lvl) => {
      const rec = rawStats[String(lvl)];
      if (rec && typeof rec === 'object') {
        const r = rec as Record<string, unknown>;
        if (typeof r.elapsedSeconds === 'number' && typeof r.actions === 'number') {
          stats[lvl] = {
            elapsedSeconds: Math.max(0, r.elapsedSeconds),
            actions: Math.max(0, r.actions),
            completedAt: typeof r.completedAt === 'string' ? r.completedAt : '',
          };
        }
      }
    });
  }

  const completedLevels: LevelId[] = [];
  for (const lvl of [1, 2, 3, 4, 5] as LevelId[]) {
    if (!completedSet.has(lvl)) break;
    completedLevels.push(lvl);
  }
  const sequentialSet = new Set<LevelId>(completedLevels);

  const rawFrags = typeof obj.unlockedFragments === 'number' ? obj.unlockedFragments : 0;
  const unlockedFragments = Math.max(
    completedLevels.length,
    Math.min(5, Math.min(completedLevels.length, Math.floor(rawFrags))),
  );
  const meadowUnlocked = sequentialSet.has(3);
  const refugioUnlocked = sequentialSet.has(4);
  const misionFinalUnlocked = sequentialSet.has(5);

  return {
    completedLevels,
    unlockedFragments,
    badges: Array.from(badgeSet),
    tools: Array.from(toolSet),
    meadowUnlocked,
    refugioUnlocked,
    misionFinalUnlocked,
    stats,
  };
}

export function isLevelUnlocked(progress: PlayerProgress, level: LevelId): boolean {
  if (level === 1) return true;
  if (level === 2) return progress.completedLevels.includes(1);
  if (level === 3) {
    return progress.completedLevels.includes(1) && progress.completedLevels.includes(2);
  }
  if (level === 4) {
    return (
      progress.completedLevels.includes(1) &&
      progress.completedLevels.includes(2) &&
      progress.completedLevels.includes(3)
    );
  }
  return (
    progress.completedLevels.includes(1) &&
    progress.completedLevels.includes(2) &&
    progress.completedLevels.includes(3) &&
    progress.completedLevels.includes(4)
  );
}

export function getUnlockedLevels(progress: PlayerProgress): LevelId[] {
  return ([1, 2, 3, 4, 5] as LevelId[]).filter((l) => isLevelUnlocked(progress, l));
}

export function recordLevelCompletion(
  prev: PlayerProgress,
  level: LevelId,
  elapsedSeconds: number,
  actions: number,
  completedAt = new Date().toISOString(),
): PlayerProgress {
  if (!isLevelUnlocked(prev, level)) {
    return prev;
  }

  const completedSet = new Set<LevelId>(prev.completedLevels);
  completedSet.add(level);

  const badgeSet = new Set<BadgeId>(prev.badges);
  const toolSet = new Set<ToolId>(prev.tools);

  if (level === 1) {
    badgeSet.add('guardian');
    toolSet.add('cuerda_magica');
  } else if (level === 2) {
    badgeSet.add('constructor');
    toolSet.add('linterna_cristal');
  } else if (level === 3) {
    badgeSet.add('detective');
    toolSet.add('guantes_precision');
  } else if (level === 4) {
    badgeSet.add('maestro_grupos');
    toolSet.add('sierra_magica');
  } else if (level === 5) {
    badgeSet.add('guardian_reparto');
  }

  const completedLevels: LevelId[] = [];
  for (const lvl of [1, 2, 3, 4, 5] as LevelId[]) {
    if (!completedSet.has(lvl)) break;
    completedLevels.push(lvl);
  }
  const prevStat = prev.stats[level];
  const nextStat: LevelStatRecord =
    prevStat && prevStat.elapsedSeconds <= elapsedSeconds
      ? prevStat
      : {
          elapsedSeconds: Math.max(1, Math.round(elapsedSeconds)),
          actions: Math.max(0, Math.round(actions)),
          completedAt,
        };

  return {
    completedLevels,
    unlockedFragments: Math.max(prev.unlockedFragments, completedLevels.length),
    badges: Array.from(badgeSet),
    tools: Array.from(toolSet),
    meadowUnlocked: prev.meadowUnlocked || level === 3,
    refugioUnlocked: prev.refugioUnlocked || level === 4,
    misionFinalUnlocked: prev.misionFinalUnlocked || level === 5,
    stats: {
      ...prev.stats,
      [level]: nextStat,
    },
  };
}

export function resetProgress(): PlayerProgress {
  const fresh = createInitialProgress();
  saveProgress(fresh);
  return fresh;
}

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') return createInitialProgress();
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createInitialProgress();
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private-mode failures
  }
}
