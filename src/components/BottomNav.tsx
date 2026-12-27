import React from 'react';
import {
  Heart,
  LayoutGrid,
  Play,
  Settings,
  ShoppingBag,
  Trophy,
} from 'lucide-react';
import { GameScreen, MAX_LIVES, SavedProgress } from '../game/types';
import { CoinIcon } from './ResourceArt';

export type MenuTabScreen = 'TITLE' | 'SHOP' | 'LEVEL_SELECT' | 'RANKING' | 'SETTINGS';

interface TopResourceBarProps {
  progress: SavedProgress;
  nextLifeMs: number;
  onOpenShop: () => void;
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function TopResourceBar({ progress, nextLifeMs, onOpenShop }: TopResourceBarProps) {
  const isFull = progress.lives >= MAX_LIVES;

  return (
    <div className="relative z-20 flex items-center justify-between gap-2 px-3.5 pt-3 pb-2 shrink-0">
      {/* Vidas */}
      <button
        onClick={onOpenShop}
        className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#0C1924]/88 backdrop-blur-md border-2 border-rose-400/50 shadow-[0_4px_0_rgba(12,25,36,0.9),0_8px_20px_rgba(0,0,0,0.35)] hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
        aria-label={`Vidas: ${progress.lives} de ${MAX_LIVES}`}
      >
        <div className="relative flex items-center justify-center">
          <Heart className="w-5 h-5 text-rose-400 fill-rose-500 drop-shadow-[0_2px_4px_rgba(244,63,94,0.5)]" />
        </div>
        <div className="flex items-baseline gap-1.5 leading-none">
          <span className="font-display text-base font-bold text-white tabular-nums">
            {progress.lives}/{MAX_LIVES}
          </span>
          {!isFull && nextLifeMs > 0 && (
            <span className="text-[10px] font-bold text-rose-200 tabular-nums">
              {formatCountdown(nextLifeMs)}
            </span>
          )}
        </div>
      </button>

      {/* Coins */}
      <button
        onClick={onOpenShop}
        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-[#0C1924]/88 backdrop-blur-md border-2 border-amber-300/55 shadow-[0_4px_0_rgba(12,25,36,0.9),0_8px_20px_rgba(0,0,0,0.35)] hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
        aria-label={`Moedas: ${progress.walletCoins}`}
      >
        <CoinIcon size={20} />
        <span className="font-display text-base font-bold text-amber-300 tabular-nums leading-none">
          {progress.walletCoins}
        </span>
      </button>
    </div>
  );
}

interface BottomNavProps {
  activeScreen: GameScreen;
  onNavigate: (tab: MenuTabScreen) => void;
  onPlay: () => void;
}

export function BottomNav({ activeScreen, onNavigate, onPlay }: BottomNavProps) {
  const isShop = activeScreen === 'SHOP';
  const isLevels = activeScreen === 'LEVEL_SELECT';
  const isTitle = activeScreen === 'TITLE';
  const isRanking = activeScreen === 'RANKING';
  const isSettings = activeScreen === 'SETTINGS';

  const sideBtnBase =
    'flex flex-col items-center justify-center gap-1 py-2 px-0.5 rounded-2xl transition-all cursor-pointer min-w-0 active:translate-y-0.5';

  return (
    <nav
      aria-label="Menu principal"
      className="relative z-50 shrink-0 px-1.5 pt-2 pb-2.5 bg-[#0B1722]/96 backdrop-blur-md border-t-2 border-amber-300/35 shadow-[0_-10px_28px_rgba(0,0,0,0.55)]"
    >
      <div className="grid grid-cols-[0.9fr_0.95fr_1.12fr_1.24fr_1.18fr] items-end gap-1">
        {/* 1. Loja */}
        <button
          onClick={() => onNavigate('SHOP')}
          className={`${sideBtnBase} ${
            isShop
              ? 'bg-emerald-500/24 text-emerald-200 border border-emerald-400/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
              : 'text-slate-300 hover:bg-white/8 border border-transparent'
          }`}
        >
          <ShoppingBag className={`w-5 h-5 shrink-0 ${isShop ? 'text-emerald-300' : 'text-slate-200'}`} />
          <span className="text-[10px] font-bold leading-none whitespace-nowrap">Loja</span>
        </button>

        {/* 2. Níveis */}
        <button
          onClick={() => onNavigate('LEVEL_SELECT')}
          className={`${sideBtnBase} ${
            isLevels
              ? 'bg-cyan-500/24 text-cyan-200 border border-cyan-400/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
              : 'text-slate-300 hover:bg-white/8 border border-transparent'
          }`}
        >
          <LayoutGrid className={`w-5 h-5 shrink-0 ${isLevels ? 'text-cyan-300' : 'text-slate-200'}`} />
          <span className="text-[10px] font-bold leading-none whitespace-nowrap">Níveis</span>
        </button>

        {/* 3. Jogar (elevated center button) */}
        <button
          onClick={onPlay}
          className={`flex flex-col items-center justify-center gap-0.5 -mt-5 py-2.5 px-1 rounded-2xl border-2 transition-all cursor-pointer active:translate-y-0.5 ${
            isTitle
              ? 'bg-gradient-to-b from-amber-200 via-amber-400 to-amber-500 border-[#FFF3B0] text-[#1A1204] shadow-[0_5px_0_#92400E,0_10px_24px_rgba(245,158,11,0.45)]'
              : 'bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 border-[#FFF3B0] text-[#1A1204] shadow-[0_5px_0_#92400E,0_10px_20px_rgba(0,0,0,0.45)] hover:brightness-105'
          }`}
        >
          <Play className="w-6 h-6 fill-current ml-0.5 shrink-0" />
          <span className="font-display text-xs font-bold leading-none whitespace-nowrap">Jogar</span>
        </button>

        {/* 4. Classificação */}
        <button
          onClick={() => onNavigate('RANKING')}
          className={`${sideBtnBase} ${
            isRanking
              ? 'bg-amber-500/24 text-amber-200 border border-amber-400/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
              : 'text-slate-300 hover:bg-white/8 border border-transparent'
          }`}
        >
          <Trophy className={`w-5 h-5 shrink-0 ${isRanking ? 'text-amber-300' : 'text-slate-200'}`} />
          <span className="text-[9.5px] font-bold leading-none tracking-tight whitespace-nowrap">
            Classificação
          </span>
        </button>

        {/* 5. Configuração */}
        <button
          onClick={() => onNavigate('SETTINGS')}
          className={`${sideBtnBase} ${
            isSettings
              ? 'bg-violet-500/24 text-violet-200 border border-violet-400/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
              : 'text-slate-300 hover:bg-white/8 border border-transparent'
          }`}
        >
          <Settings className={`w-5 h-5 shrink-0 ${isSettings ? 'text-violet-300' : 'text-slate-200'}`} />
          <span className="text-[9.5px] font-bold leading-none tracking-tight whitespace-nowrap">
            Configuração
          </span>
        </button>
      </div>
    </nav>
  );
}
