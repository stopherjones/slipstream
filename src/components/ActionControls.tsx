import React, { useState, useEffect } from 'react';
import { GameOptions, GameState, TargetSelection } from '../types/game';
import {
  calculateEffectiveValue,
  getRoundSteps,
  getActivePlayerIndex,
  getLeaderIndex,
  SLIP_VAL,
} from '../game/engine';
import { ArrowRight, Dices, ChevronRight, Lock, RotateCcw } from 'lucide-react';

interface ActionControlsProps {
  gameState: GameState;
  options: GameOptions;
  isRolling?: boolean;
  onRoll: () => void;
  onSelectDie: (index: number) => void;
  onAdjustTokens: (type: 'slip', delta: number) => void;
  onLockIn: () => void;
  onReact: () => void;
  onStartPlayer2: () => void;
  onNextStep: () => void;
  onResetGame: () => void;
}

export const ActionControls: React.FC<ActionControlsProps> = ({
  gameState,
  options,
  isRolling = false,
  onRoll,
  onSelectDie,
  onAdjustTokens,
  onLockIn,
  onReact,
  onStartPlayer2,
  onNextStep,
  onResetGame,
}) => {
  const [rollingDice, setRollingDice] = useState<number[]>([1, 2, 3, 4, 5]);

  useEffect(() => {
    if (!isRolling) return;
    const interval = setInterval(() => {
      setRollingDice([
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
      ]);
    }, 60);
    return () => clearInterval(interval);
  }, [isRolling]);

  const activeIdx = getActivePlayerIndex(gameState);
  const activePlayer = gameState.P[activeIdx] ?? gameState.P[0];
  const isLeader = (gameState.lead ?? 0) === activeIdx;
  const isBotActive = options.bot === 'medium' && activeIdx > 0;
  const isTurn = gameState.phase === 'turn';
  const isReact = gameState.phase === 'react';
  const isPicking = gameState.phase === 'pick0' || gameState.phase === 'pick1';
  const isBotReacting = options.bot === 'medium' && isReact && gameState.tr === 1;

  const sel = gameState.sel;
  const canAdjustTokens = !isBotActive && (isTurn || isReact || (isPicking && isLeader));
  const showHand = isRolling || isTurn || isPicking || isReact;

  // Active player position rank in race order (0 = P1 leader, 1 = P2, 2 = P3, 3 = P4)
  const activeRank = gameState.turnOrder ? gameState.turnOrder.indexOf(activeIdx) : -1;
  const isP2orP3 = (activeRank === 1 || activeRank === 2) && (!gameState.discardedDice?.[activeIdx]?.length);

  let actionLabel = 'Roll Dice';
  let actionDisabled = false;
  let actionHandler = onRoll;
  let ActionIcon = Dices;

  if (gameState.phase === 'roll') {
    actionLabel = 'Roll Dice';
    actionDisabled = isRolling;
  } else if (isTurn) {
    if (isBotActive) {
      actionLabel = `AI Bot ${activeIdx} Moving...`;
      actionDisabled = true;
      ActionIcon = Lock;
    } else {
      actionHandler = onReact;
      ActionIcon = ArrowRight;
      const isSelectedDiscarded = sel.die !== null && Boolean(gameState.discardedDice?.[activeIdx]?.includes(sel.die));
      const isSelectedUsed = sel.die !== null && Boolean(activePlayer.used.includes(sel.die));
      if (sel.die === null || isSelectedDiscarded || isSelectedUsed) {
        actionLabel = 'Select Die';
        actionDisabled = true;
      } else if (!sel.tgt) {
        actionLabel = 'Select Destination Space';
        actionDisabled = true;
      } else {
        actionLabel = 'Confirm Move';
        actionDisabled = false;
      }
    }
  } else if (gameState.phase === 'pick0' || gameState.phase === 'pick1') {
    actionHandler = onLockIn;
    ActionIcon = Lock;
    const isSelectedDiscarded = sel.die !== null && Boolean(gameState.discardedDice?.[activeIdx]?.includes(sel.die));
    const isSelectedUsed = sel.die !== null && Boolean(activePlayer.used.includes(sel.die));
    if (sel.die === null || isSelectedDiscarded || isSelectedUsed) {
      actionLabel = 'Select Die';
      actionDisabled = true;
    } else if (isLeader && !sel.tgt) {
      actionLabel = 'Select Target';
      actionDisabled = true;
    } else {
      actionLabel = 'Lock In Choice';
    }
  } else if (isReact) {
    const isSelectedDiscarded = sel.die !== null && Boolean(gameState.discardedDice?.[activeIdx]?.includes(sel.die));
    const isSelectedUsed = sel.die !== null && Boolean(activePlayer.used.includes(sel.die));
    actionLabel = 'Confirm Move';
    actionDisabled = !sel.tgt || isBotReacting || isSelectedDiscarded || isSelectedUsed;
    actionHandler = onReact;
    ActionIcon = ArrowRight;
  } else if (gameState.phase === 'cover') {
    actionLabel = 'Player 2 Ready';
    actionHandler = onStartPlayer2;
    ActionIcon = Lock;
  } else if (gameState.phase === 'result') {
    actionLabel = gameState.win !== null
      ? 'View Race Results'
      : gameState.step >= getRoundSteps(options, gameState.round)
      ? 'Next Round'
      : 'Next Step';
    actionHandler = onNextStep;
    ActionIcon = ChevronRight;
  } else if (gameState.phase === 'over') {
    actionLabel = 'Start New Race';
    actionHandler = onResetGame;
    ActionIcon = RotateCcw;
  }

  // Dice Pip renderer
  const renderDieFace = (val: number, isDiscarded: boolean = false) => {
    const dotClasses = isDiscarded
      ? 'w-1.5 h-1.5 rounded-full bg-stone-300'
      : 'w-1.5 h-1.5 rounded-full bg-stone-900';
    return (
      <div className="w-5 h-5 grid grid-cols-3 grid-rows-3 p-0.5 items-center justify-items-center">
        {val === 1 && (
          <div className={`${dotClasses} col-start-2 row-start-2 w-2 h-2 ${isDiscarded ? 'bg-red-400' : 'bg-red-600'}`} />
        )}
        {val === 2 && (
          <>
            <div className={`${dotClasses} col-start-1 row-start-1`} />
            <div className={`${dotClasses} col-start-3 row-start-3`} />
          </>
        )}
        {val === 3 && (
          <>
            <div className={`${dotClasses} col-start-1 row-start-1`} />
            <div className={`${dotClasses} col-start-2 row-start-2`} />
            <div className={`${dotClasses} col-start-3 row-start-3`} />
          </>
        )}
        {val === 4 && (
          <>
            <div className={`${dotClasses} col-start-1 row-start-1`} />
            <div className={`${dotClasses} col-start-3 row-start-1`} />
            <div className={`${dotClasses} col-start-1 row-start-3`} />
            <div className={`${dotClasses} col-start-3 row-start-3`} />
          </>
        )}
        {val === 5 && (
          <>
            <div className={`${dotClasses} col-start-1 row-start-1`} />
            <div className={`${dotClasses} col-start-3 row-start-1`} />
            <div className={`${dotClasses} col-start-2 row-start-2`} />
            <div className={`${dotClasses} col-start-1 row-start-3`} />
            <div className={`${dotClasses} col-start-3 row-start-3`} />
          </>
        )}
        {val === 6 && (
          <>
            <div className={`${dotClasses} col-start-1 row-start-1`} />
            <div className={`${dotClasses} col-start-3 row-start-1`} />
            <div className={`${dotClasses} col-start-1 row-start-2`} />
            <div className={`${dotClasses} col-start-3 row-start-2`} />
            <div className={`${dotClasses} col-start-1 row-start-3`} />
            <div className={`${dotClasses} col-start-3 row-start-3`} />
          </>
        )}
      </div>
    );
  };

  return (
    <footer className="w-full shrink-0 border-t border-stone-800/90 bg-stone-950/95 text-stone-200 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] shadow-2xl">
      <div className="mx-auto flex flex-col items-center gap-1.5 px-3 max-w-xl w-full">
        {/* Dice row with slipstream tokens off to the right hand side in a squarer, two-row box */}
        {showHand && (
          <div className="flex items-center justify-center gap-2 sm:gap-3 w-full">
            {/* 5 Dice */}
            <div className="flex items-center justify-center gap-1.5 sm:gap-2">
              {(isRolling ? rollingDice : activePlayer.dice).map((val, idx) => {
                const isDiscarded = !isRolling && Boolean(gameState.discardedDice?.[activeIdx]?.includes(idx));
                const isPlayed = !isRolling && !isDiscarded && activePlayer.used.includes(idx);
                const isSelected = !isRolling && !isDiscarded && !isPlayed && sel.die === idx;

                return (
                  <button
                    key={`hand-die-${idx}`}
                    disabled={isRolling || isDiscarded || isPlayed || isReact}
                    onClick={() => onSelectDie(idx)}
                    title={
                      isDiscarded
                        ? `Discarded die (${val}) - skipped this round`
                        : isPlayed
                        ? `Played die (${val}) - already used this round`
                        : `Select die ${val}`
                    }
                    className={`h-11 w-11 sm:h-12 sm:w-12 rounded-xl relative flex shrink-0 items-center justify-center border transition-all ${
                      isDiscarded
                        ? 'bg-stone-800/90 border-stone-700/80 text-stone-300 opacity-60 cursor-not-allowed select-none shadow-none ring-0'
                        : isPlayed
                        ? 'bg-stone-900 border-stone-800 text-stone-600 opacity-25'
                        : isSelected
                        ? 'bg-gradient-to-b from-amber-300 to-amber-500 border-amber-300 text-stone-950 shadow-lg shadow-amber-500/30 ring-2 ring-amber-300 scale-105'
                        : 'bg-gradient-to-b from-stone-50 to-stone-200 hover:from-white hover:to-stone-100 border-stone-300 text-stone-900 shadow-md active:scale-95'
                    } ${isRolling ? (idx % 2 === 0 ? 'animate-dice-tumble-a' : 'animate-dice-tumble-b') : ''}`}
                    style={isRolling ? { animationDelay: `${idx * 40}ms` } : undefined}
                  >
                    {renderDieFace(val, isDiscarded)}
                    {isDiscarded && (
                      <svg className="absolute inset-0 h-full w-full p-1.5 pointer-events-none" viewBox="0 0 44 44">
                        <line x1="8" y1="8" x2="36" y2="36" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.85" />
                        <line x1="36" y1="8" x2="8" y2="36" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.85" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Squarer, two-row slipstream tokens box off to the right hand side */}
            {(isTurn || isPicking || isReact) && !isBotActive && (
              <div
                className="flex flex-col justify-between p-1 rounded-xl border border-sky-500/35 bg-sky-950/50 h-11 w-[74px] sm:w-20 shrink-0 shadow-sm select-none"
                title="Slipstream Tokens"
              >
                <div className="flex items-center justify-center gap-1 text-[10px] font-extrabold text-sky-300 leading-tight">
                  <span className="text-xs leading-none">🌀</span>
                  <span>Slip +1</span>
                </div>
                <div className="flex items-center justify-between gap-1 px-0.5">
                  <button
                    disabled={!canAdjustTokens || sel.slip <= 0}
                    onClick={() => onAdjustTokens('slip', -1)}
                    className="h-5 w-5 rounded bg-stone-800 hover:bg-stone-700 active:scale-95 font-bold text-white text-xs disabled:opacity-25 transition flex items-center justify-center leading-none"
                    aria-label="Use less slipstream"
                  >
                    −
                  </button>
                  <span className="font-mono text-xs font-black text-sky-200 tabular-nums leading-none">
                    {sel.slip}/{activePlayer.slip}
                  </span>
                  <button
                    disabled={!canAdjustTokens || sel.slip >= activePlayer.slip}
                    onClick={() => onAdjustTokens('slip', 1)}
                    className="h-5 w-5 rounded bg-stone-800 hover:bg-stone-700 active:scale-95 font-bold text-white text-xs disabled:opacity-25 transition flex items-center justify-center leading-none"
                    aria-label="Use more slipstream"
                  >
                    +
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Text above the button */}
        {showHand && isP2orP3 && (
          <p className="text-[10px] sm:text-[11px] text-stone-400 font-medium text-center tracking-tight leading-none select-none">
            One will be discarded at the end of the round
          </p>
        )}

        {/* Button closer to foot of the screen */}
        <button
          disabled={actionDisabled}
          onClick={actionHandler}
          className={`w-full h-10 sm:h-11 rounded-xl px-4 text-xs sm:text-sm font-black shadow-lg flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:bg-stone-900 disabled:text-stone-500 disabled:border disabled:border-stone-800 disabled:shadow-none ${
            gameState.phase === 'roll'
              ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-400 text-stone-950 hover:brightness-110 shadow-orange-500/30'
              : isTurn && sel.tgt
              ? 'bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-500 text-stone-950 hover:brightness-110 shadow-emerald-500/30 font-black'
              : isReact
              ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-stone-950 hover:brightness-110 shadow-amber-500/30'
              : gameState.phase === 'result'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-stone-950 hover:brightness-110 shadow-emerald-500/25'
              : gameState.phase === 'over'
              ? 'bg-gradient-to-r from-amber-400 to-amber-300 text-stone-950 shadow-amber-400/30'
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:brightness-110 shadow-blue-600/25'
          }`}
        >
          <ActionIcon className="h-4 w-4" />
          <span>{actionLabel}</span>
        </button>
      </div>
    </footer>
  );
};
