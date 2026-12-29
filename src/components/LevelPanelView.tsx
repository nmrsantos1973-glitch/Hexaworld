import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Gift,
  Home,
  LayoutGrid,
  Play,
  RefreshCw,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import { soundEngine } from '../game/audio';
import {
  computeLevelStars,
  LevelPanelConfig,
  PanelHeroIdleAnim,
  PanelSoundCue,
  PanelTheme,
} from '../game/levelPanels';
import { LevelDefinition, RESOURCE_META } from '../game/types';
import { EffectLayer } from './InterludePlayer';
import { CoinIcon, RelicIcon, ResourceIcon } from './ResourceArt';

export interface LevelPanelStats {
  coins: number;
  bestCoins: number;
  walletCoins: number;
  movesLeft: number;
  collected: Record<string, number>;
  relicsDelivered: number;
  hasNextLevel: boolean;
}

export interface LevelPanelViewProps {
  config: LevelPanelConfig;
  level: LevelDefinition;
  stats: LevelPanelStats;
  mode?: 'play' | 'preview';
  compact?: boolean;
  muted?: boolean;
  replayNonce?: number;
  onPrimaryAction?: () => void;
  onRetry?: () => void;
  onOpenLevelSelect?: () => void;
  onBackToEditor?: () => void;
  onGoMenu?: () => void;
}

const THEME_MAP: Record<
  PanelTheme,
  {
    cardBg: string;
    border: string;
    badge: string;
    title: string;
    subtitle: string;
    messageBg: string;
    statBg: string;
    primaryBtn: string;
  }
> = {
  workshop: {
    cardBg: 'from-[#281C3A] to-[#13202D]',
    border: 'border-[#E6B86A]/70',
    badge: 'text-amber-300',
    title: 'text-[#FFF8E7]',
    subtitle: 'text-amber-200',
    messageBg: 'bg-[#120D1E]/80 border-[#E6B86A]/25',
    statBg: 'bg-[#0D1824]/85 border-white/10',
    primaryBtn:
      'bg-gradient-to-b from-amber-300 to-amber-500 text-[#1A1204] shadow-[0_3px_0_#92400E]',
  },
  royal: {
    cardBg: 'from-[#362511] to-[#1A130C]',
    border: 'border-[#FACC15]/75',
    badge: 'text-yellow-300',
    title: 'text-[#FFFBEB]',
    subtitle: 'text-amber-200',
    messageBg: 'bg-[#1A1208]/80 border-amber-300/30',
    statBg: 'bg-[#140E07]/85 border-amber-300/20',
    primaryBtn:
      'bg-gradient-to-b from-yellow-300 to-amber-500 text-[#1F1203] shadow-[0_3px_0_#92400E]',
  },
  starlight: {
    cardBg: 'from-[#142038] to-[#0B1222]',
    border: 'border-sky-300/65',
    badge: 'text-sky-300',
    title: 'text-slate-50',
    subtitle: 'text-cyan-200',
    messageBg: 'bg-[#0A1120]/82 border-sky-300/25',
    statBg: 'bg-[#080E1B]/85 border-sky-300/15',
    primaryBtn:
      'bg-gradient-to-b from-sky-300 to-sky-500 text-[#071D2E] shadow-[0_3px_0_#0369A1]',
  },
  forest: {
    cardBg: 'from-[#142C22] to-[#0B1A15]',
    border: 'border-emerald-300/65',
    badge: 'text-emerald-300',
    title: 'text-emerald-50',
    subtitle: 'text-lime-200',
    messageBg: 'bg-[#0A1812]/82 border-emerald-300/25',
    statBg: 'bg-[#08130E]/85 border-emerald-300/15',
    primaryBtn:
      'bg-gradient-to-b from-emerald-300 to-emerald-500 text-[#052E16] shadow-[0_3px_0_#065F46]',
  },
  crimson: {
    cardBg: 'from-[#331624] to-[#161224]',
    border: 'border-rose-400/65',
    badge: 'text-rose-300',
    title: 'text-rose-50',
    subtitle: 'text-amber-200',
    messageBg: 'bg-[#1A0D16]/82 border-rose-300/25',
    statBg: 'bg-[#130A11]/85 border-rose-300/15',
    primaryBtn:
      'bg-gradient-to-b from-rose-400 to-amber-500 text-[#1E0A0E] shadow-[0_3px_0_#9F1239]',
  },
};

const HERO_IDLE_CLASS: Record<PanelHeroIdleAnim, string> = {
  none: '',
  float: 'ie-ov-idle-float',
  bounce: 'animate-fairy-bounce',
  pulse: 'ie-ov-idle-pulse',
  sway: 'ie-ov-idle-sway',
};

function playPanelSound(cue: PanelSoundCue, muted: boolean) {
  if (muted || cue === 'none') return;
  if (cue === 'victory') soundEngine.playVictory();
  else if (cue === 'giggle') soundEngine.playFairyGiggle();
  else if (cue === 'rainbow') soundEngine.playRainbow();
  else if (cue === 'bonus') soundEngine.playMeterBonus();
  else if (cue === 'bubble') soundEngine.playPotionBubble();
}

export function LevelPanelView({
  config,
  level,
  stats,
  mode = 'play',
  compact = false,
  muted = false,
  replayNonce = 0,
  onPrimaryAction,
  onRetry,
  onOpenLevelSelect,
  onBackToEditor,
  onGoMenu,
}: LevelPanelViewProps) {
  const theme = THEME_MAP[config.theme] ?? THEME_MAP.workshop;
  const isEntry = config.kind === 'entry';
  const isVictory = config.kind === 'victory';

  const earnedTotalCoins = isEntry
    ? config.bonusCoins
    : stats.coins + (isVictory ? config.bonusCoins : 0);

  const starsEarned = isVictory
    ? computeLevelStars(true, stats.movesLeft, level.moves)
    : isEntry
      ? 3
      : 0;

  const [shownCoins, setShownCoins] = useState(
    config.animateCounters ? 0 : earnedTotalCoins
  );
  const [bgError, setBgError] = useState(false);
  const [heroError, setHeroError] = useState(false);

  // Reset image error state if image sources change
  useEffect(() => {
    setBgError(false);
  }, [config.bgImageSrc]);

  useEffect(() => {
    setHeroError(false);
  }, [config.heroImageSrc]);

  // Play configured sound cue in live play mode (or on explicit replay in preview)
  useEffect(() => {
    if (mode === 'play' || replayNonce > 0) {
      playPanelSound(config.soundCue, muted);
    }
  }, [config.soundCue, mode, muted, replayNonce]);

  // Smooth coin counter roll-up animation
  useEffect(() => {
    if (!config.animateCounters || earnedTotalCoins <= 0) {
      setShownCoins(earnedTotalCoins);
      return;
    }
    setShownCoins(0);
    const totalFrames = 26;
    let frame = 0;
    const id = window.setInterval(() => {
      frame += 1;
      const t = Math.min(1, frame / totalFrames);
      const eased = 1 - Math.pow(1 - t, 3);
      setShownCoins(Math.round(earnedTotalCoins * eased));
      if (frame >= totalFrames) {
        window.clearInterval(id);
      }
    }, 24);
    return () => window.clearInterval(id);
  }, [config.animateCounters, earnedTotalCoins, replayNonce]);

  const enterClass = `lp-enter-${config.enterAnim}`;
  const bgCamClass = config.bgCamera !== 'none' ? `ie-cam-${config.bgCamera}` : '';
  const isParallax = config.bgCamera === 'parallax_25d';
  const isFullscreen = config.layout === 'fullscreen';
  const animKey = `${config.id}-${config.enterAnim}-${replayNonce}`;

  const camVars = {
    '--cam-dur': '8s',
    '--cam-scale-start': '1',
    '--cam-scale': '1.16',
    '--cam-pan-scale': '1.16',
    '--cam-shift': '4%',
    '--cam-iter': 'infinite',
    '--cam-dir': 'alternate',
  } as React.CSSProperties;

  const primaryLabel =
    config.primaryButtonLabel.trim() ||
    (isEntry
      ? 'Começar Nível'
      : isVictory && stats.hasNextLevel && !level.isCustom
        ? 'Próximo Nível'
        : isVictory
          ? 'Repetir Nível'
          : 'Tentar de Novo');

  const panelBody = (
    <div
      key={animKey}
      className={`${enterClass} relative w-full ${
        isFullscreen
          ? 'h-full flex flex-col justify-between'
          : `${compact ? 'max-w-[96%] rounded-2xl p-2.5' : 'max-w-[330px] max-h-[94%] rounded-3xl p-4'} border-2 ${theme.border} shadow-[0_24px_60px_rgba(0,0,0,0.75)]`
      } overflow-hidden bg-gradient-to-b ${theme.cardBg} text-center`}
    >
      {/* Background Image Layer with optional Camera Motion */}
      {config.bgImageSrc && !bgError && (
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{ opacity: config.bgOpacity }}
        >
          <div className={`absolute inset-0 ${bgCamClass}`} style={camVars}>
            <img
              src={config.bgImageSrc}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setBgError(true)}
              className="w-full h-full object-cover select-none"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/45 to-black/75" />
        </div>
      )}

      {/* Atmospheric & Celebration Particle Effects */}
      {config.effects.length > 0 && (
        <div
          className={`pointer-events-none absolute inset-0 z-10 overflow-hidden ${
            isParallax ? 'ie-cam-parallax-mid' : ''
          }`}
          style={isParallax ? camVars : undefined}
        >
          {config.effects.map((fx) => (
            <EffectLayer key={fx.id} effect={fx} paused={false} />
          ))}
        </div>
      )}

      {/* Foreground Content */}
      <div
        className={`relative z-20 flex flex-col items-center ${
          isFullscreen
            ? compact
              ? 'h-full justify-between px-3 py-3'
              : 'h-full justify-between px-5 py-6 overflow-y-auto'
            : 'overflow-y-auto max-h-full'
        }`}
      >
        {/* Top Badge + Hero Stage */}
        <div className="w-full flex flex-col items-center">
          {config.badgeText.trim() && (
            <div
              className={`inline-flex items-center gap-1 font-extrabold uppercase tracking-wider ${theme.badge} ${
                compact ? 'text-[8px]' : 'text-[10px]'
              }`}
            >
              <Sparkles className={`${compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} shrink-0`} />
              <span className="truncate">{config.badgeText}</span>
            </div>
          )}

          {/* Hero Character / Illustration Box */}
          {config.heroImageSrc && !heroError && (
            <div
              className={`relative w-full overflow-hidden shrink-0 ${
                compact
                  ? 'h-[62px] my-1'
                  : isFullscreen
                    ? 'h-[168px] my-2'
                    : 'h-[118px] my-1.5'
              }`}
            >
              <div
                className="absolute"
                style={{
                  left: `${config.heroX}%`,
                  top: `${config.heroY}%`,
                  width: `${config.heroWidthPct}%`,
                  transform: `translate(-50%, -50%) scaleX(${config.heroFlipX ? -1 : 1})`,
                }}
              >
                <img
                  src={config.heroImageSrc}
                  alt={config.title}
                  referrerPolicy="no-referrer"
                  onError={() => setHeroError(true)}
                  className={`w-full h-auto max-h-[165px] object-contain mx-auto select-none drop-shadow-[0_10px_18px_rgba(0,0,0,0.55)] ${
                    HERO_IDLE_CLASS[config.heroIdleAnim]
                  }`}
                />
              </div>
            </div>
          )}

          {/* Stars Row (Victory or Entry Target) */}
          {config.showStars && (
            <div className={`flex items-center justify-center gap-1.5 ${compact ? 'my-0.5' : 'my-1.5'}`}>
              {[1, 2, 3].map((idx) => {
                const filled = idx <= starsEarned;
                return (
                  <Star
                    key={`${animKey}-star-${idx}`}
                    className={`lp-star-pop ${
                      compact ? 'w-4 h-4' : idx === 2 ? 'w-8 h-8 -mt-1.5' : 'w-6 h-6'
                    } ${
                      filled
                        ? 'text-amber-300 fill-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.75)]'
                        : 'text-slate-500/50 fill-slate-700/40'
                    }`}
                    style={{ animationDelay: `${0.14 + idx * 0.11}s` }}
                  />
                );
              })}
            </div>
          )}

          {/* Main Title & Subtitle */}
          <h2
            className={`font-display font-bold leading-tight flex items-center justify-center gap-1.5 ${theme.title} ${
              compact ? 'text-sm' : 'text-2xl'
            }`}
          >
            {isVictory && <Trophy className={`${compact ? 'w-3.5 h-3.5' : 'w-5 h-5'} text-amber-300 shrink-0`} />}
            <span className="truncate">{config.title || level.title}</span>
          </h2>

          {config.subtitle.trim() && (
            <p
              className={`font-bold mt-0.5 truncate max-w-full ${theme.subtitle} ${
                compact ? 'text-[9px]' : 'text-xs'
              }`}
            >
              {config.subtitle}
            </p>
          )}

          {/* Story / Fairy Message */}
          {config.message.trim() && !compact && (
            <div
              className={`w-full mt-2 rounded-2xl border px-3 py-2 backdrop-blur-xs ${theme.messageBg}`}
            >
              <p className="text-[11px] font-semibold text-[#F6E8D0] leading-snug">
                “{config.message}”
              </p>
            </div>
          )}
        </div>

        {/* Middle Earned Values, Stats, Objectives & Custom Rewards */}
        <div className={`w-full flex flex-col ${compact ? 'gap-1 my-1' : 'gap-2.5 my-3'}`}>
          {/* Coins / Moves / Best / Wallet Summary Card */}
          {(config.showCoins || config.showMoves || config.showBestScore || config.showWallet) && (
            <div
              className={`w-full rounded-2xl border backdrop-blur-xs ${theme.statBg} ${
                compact ? 'p-1.5' : 'p-2.5'
              }`}
            >
              <div className="flex items-center justify-around gap-1">
                {config.showCoins && (
                  <div className="min-w-0">
                    <div className={`${compact ? 'text-[8px]' : 'text-[10px]'} font-semibold text-slate-400`}>
                      {isEntry ? 'Prémio / Meta' : 'Moedas Ganhas'}
                    </div>
                    <div className="flex items-center justify-center gap-1 mt-0.5">
                      <CoinIcon size={compact ? 12 : 17} />
                      <span
                        className={`font-display font-bold text-amber-300 tabular-nums ${
                          compact ? 'text-xs' : 'text-lg'
                        }`}
                      >
                        {isEntry
                          ? config.bonusCoins > 0
                            ? `+${config.bonusCoins}`
                            : level.minCoins ?? 0
                          : shownCoins}
                      </span>
                    </div>
                    {!isEntry && isVictory && config.bonusCoins > 0 && !compact && (
                      <div className="text-[9px] font-bold text-emerald-300 tabular-nums">
                        inclui +{config.bonusCoins} bónus
                      </div>
                    )}
                  </div>
                )}

                {config.showMoves && (
                  <div className="min-w-0">
                    <div className={`${compact ? 'text-[8px]' : 'text-[10px]'} font-semibold text-slate-400`}>
                      {isEntry ? 'Jogadas' : 'Restantes'}
                    </div>
                    <div
                      className={`font-display font-bold text-white tabular-nums mt-0.5 ${
                        compact ? 'text-xs' : 'text-lg'
                      }`}
                    >
                      {isEntry ? level.moves : stats.movesLeft}
                    </div>
                  </div>
                )}

                {config.showBestScore && !compact && (
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold text-slate-400">Recorde</div>
                    <div className="font-display text-lg font-bold text-cyan-200 tabular-nums mt-0.5">
                      {Math.max(stats.bestCoins, isVictory ? earnedTotalCoins : 0)}
                    </div>
                  </div>
                )}
              </div>

              {config.showWallet && !compact && (
                <div className="mt-2 pt-1.5 border-t border-white/10 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-400 tabular-nums">
                  <span>Carteira total:</span>
                  <span className="text-amber-200 font-bold">{stats.walletCoins}</span>
                </div>
              )}
            </div>
          )}

          {/* Level Objectives Breakdown */}
          {config.showObjectives &&
            (level.objectives.length > 0 ||
              (level.relicTarget ?? 0) > 0 ||
              (level.minCoins ?? 0) > 0) && (
              <div
                className={`flex flex-wrap items-center justify-center ${
                  compact ? 'gap-1.5' : 'gap-2.5'
                }`}
              >
                {level.relicTarget ? (
                  <div className="flex items-center gap-1">
                    <RelicIcon size={compact ? 14 : 19} />
                    <span
                      className={`font-display font-bold tabular-nums ${
                        compact ? 'text-[10px]' : 'text-xs'
                      } ${
                        !isEntry && stats.relicsDelivered >= level.relicTarget
                          ? 'text-emerald-300'
                          : 'text-amber-200'
                      }`}
                    >
                      {isEntry
                        ? level.relicTarget
                        : `${Math.min(stats.relicsDelivered, level.relicTarget)}/${level.relicTarget}`}
                    </span>
                  </div>
                ) : null}

                {level.minCoins && level.minCoins > 0 ? (
                  <div className="flex items-center gap-1">
                    <CoinIcon size={compact ? 13 : 17} />
                    <span
                      className={`font-display font-bold tabular-nums ${
                        compact ? 'text-[10px]' : 'text-xs'
                      } ${
                        !isEntry && stats.coins >= level.minCoins
                          ? 'text-emerald-300'
                          : 'text-amber-300'
                      }`}
                    >
                      {isEntry
                        ? level.minCoins
                        : `${Math.min(stats.coins, level.minCoins)}/${level.minCoins}`}
                    </span>
                  </div>
                ) : null}

                {level.objectives.map((obj) => {
                  const count = stats.collected[obj.resource] ?? 0;
                  const done = !isEntry && count >= obj.target;
                  return (
                    <div key={obj.resource} className="flex items-center gap-1">
                      <ResourceIcon resource={obj.resource} size={compact ? 14 : 19} />
                      <span
                        className={`font-display font-bold tabular-nums ${
                          compact ? 'text-[10px]' : 'text-xs'
                        } ${done ? 'text-emerald-300' : RESOURCE_META[obj.resource].text}`}
                      >
                        {isEntry ? obj.target : `${Math.min(count, obj.target)}/${obj.target}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

          {/* Custom Reward Badges */}
          {config.customRewards.length > 0 && !compact && (
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {config.customRewards.map((rew) => (
                <div
                  key={rew.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-black/45 border text-[11px] font-bold"
                  style={{ borderColor: `${rew.color}80`, color: rew.color }}
                >
                  <Gift className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-white/90">{rew.label}</span>
                  {rew.value && <span className="tabular-nums">{rew.value}</span>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Buttons Footer */}
        <div className={`w-full flex flex-col ${compact ? 'gap-1' : 'gap-2'}`}>
          <button
            onClick={onPrimaryAction}
            className={`w-full rounded-2xl font-display font-bold flex items-center justify-center gap-1.5 hover:brightness-105 active:translate-y-0.5 transition-all cursor-pointer whitespace-nowrap ${
              theme.primaryBtn
            } ${compact ? 'py-1.5 px-2 text-[11px]' : 'py-2.5 px-4 text-sm'}`}
          >
            {isEntry ? (
              <Play className={`${compact ? 'w-3 h-3' : 'w-4 h-4'} fill-current`} />
            ) : !isVictory ? (
              <RefreshCw className={`${compact ? 'w-3 h-3' : 'w-4 h-4'}`} />
            ) : null}
            <span>{primaryLabel}</span>
            {(isEntry || (isVictory && stats.hasNextLevel && !level.isCustom)) && (
              <ArrowRight className={`${compact ? 'w-3 h-3' : 'w-4 h-4'}`} />
            )}
          </button>

          {!compact && isEntry && onOpenLevelSelect && (
            <button
              onClick={onOpenLevelSelect}
              className="w-full py-2 px-3 rounded-xl font-display text-xs font-bold text-slate-200 bg-white/8 hover:bg-white/15 cursor-pointer"
            >
              Escolher Outro Nível
            </button>
          )}

          {!compact && !isEntry && (
            <>
              {isVictory && stats.hasNextLevel && !level.isCustom && onRetry && (
                <button
                  onClick={onRetry}
                  className="w-full py-2 px-4 rounded-xl font-display text-xs font-bold text-slate-100 bg-white/10 hover:bg-white/16 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Repetir Nível</span>
                </button>
              )}

              <div className="grid grid-cols-2 gap-2">
                {level.isCustom && onBackToEditor ? (
                  <button
                    onClick={onBackToEditor}
                    className="py-2 px-3 rounded-xl font-display text-xs font-bold text-amber-200 bg-white/8 hover:bg-white/15 cursor-pointer"
                  >
                    Editar Nível
                  </button>
                ) : (
                  <button
                    onClick={onOpenLevelSelect}
                    className="py-2 px-3 rounded-xl font-display text-xs font-bold text-cyan-200 bg-white/8 hover:bg-white/15 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Níveis</span>
                  </button>
                )}
                <button
                  onClick={onGoMenu}
                  className="py-2 px-3 rounded-xl font-display text-xs font-bold text-slate-200 bg-white/8 hover:bg-white/15 flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>Menu</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );

  if (isFullscreen) {
    return (
      <div className="absolute inset-0 z-40 overflow-hidden bg-[#0B0E17] select-none">
        {panelBody}
      </div>
    );
  }

  return (
    <div
      className={`absolute inset-0 z-40 flex items-center justify-center select-none ${
        compact ? 'p-1.5' : 'p-3.5'
      } bg-[#071016]/76 backdrop-blur-sm`}
    >
      {panelBody}
    </div>
  );
}
