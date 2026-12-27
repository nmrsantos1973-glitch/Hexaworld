import React, { useEffect, useState } from 'react';
import { CoinIcon } from './ResourceArt';

export interface FlyingCoin {
  id: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  delay: number;
}

interface FlyingCoinItemProps {
  coin: FlyingCoin;
  onArrive: (id: string) => void;
}

function FlyingCoinItem({ coin, onArrive }: FlyingCoinItemProps) {
  const [phase, setPhase] = useState<'start' | 'end'>('start');

  useEffect(() => {
    const startTimer = window.setTimeout(() => {
      setPhase('end');
    }, coin.delay);

    const endTimer = window.setTimeout(() => {
      onArrive(coin.id);
    }, coin.delay + 560);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
    };
  }, [coin, onArrive]);

  const x = phase === 'start' ? coin.startX : coin.endX;
  const y = phase === 'start' ? coin.startY : coin.endY;
  const scale = phase === 'start' ? 0.95 : 0.6;
  const opacity = phase === 'start' ? 1 : 0.25;

  return (
    <div
      className="fixed top-0 left-0 pointer-events-none z-50 will-change-transform"
      style={{
        transform: `translate3d(${x - 11}px, ${y - 11}px, 0) scale(${scale})`,
        opacity,
        transition:
          phase === 'end'
            ? 'transform 520ms cubic-bezier(0.28, 0.85, 0.36, 1), opacity 520ms ease-in'
            : 'none',
      }}
    >
      <CoinIcon size={22} />
    </div>
  );
}

export function FlyingCoinsLayer({
  coins,
  onArrive,
}: {
  coins: FlyingCoin[];
  onArrive: (id: string) => void;
}) {
  if (coins.length === 0) return null;
  return (
    <>
      {coins.map((coin) => (
        <FlyingCoinItem key={coin.id} coin={coin} onArrive={onArrive} />
      ))}
    </>
  );
}
