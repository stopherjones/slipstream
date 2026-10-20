import React, { useMemo } from 'react';
import { ChampionshipState, GameOptions, GameState, TrackDefinition } from '../types/game';
import { getRoundSteps, getTurnOrder } from '../game/engine';
import { CAR_IMAGES } from './CarToken';
import {
  Volume2,
  VolumeX,
  BookOpen,
  Settings,
  Sliders,
  History,
  Bot,
  Compass,
  ChevronDown,
  Home,
  Trophy,
} from 'lucide-react';

import { getTrackTheme } from '../game/trackThemes';

interface HUDProps {
  circuit: TrackDefinition;
  gameState: GameState;
  options: GameOptions;
  trackLength: number;
  soundEnabled: boolean;
  championship?: ChampionshipState | null;
  onGoHome?: () => void;
  onToggleSound: () => void;
  onOpenRules: () => void;
  onOpenSettings: () => void;
  onOpenEditor: () => void;
  onOpenLog: () => void;
  onOpenTrackSelector: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  circuit,
  gameState,
  options,
  trackLength,
  soundEnabled,
  championship,
  onGoHome,
  onToggleSound,
  onOpenRules,
  onOpenSettings,
  onOpenEditor,
  onOpenLog,
  onOpenTrackSelector,
}) => {
  const theme = getTrackTheme(circuit.id);
  const totalSteps = getRoundSteps(options, gameState.round);
  const players = gameState.P;

  // Real-time race order (1st to 4th place)
  const orderedPlayerIndices = useMemo(() => {
    return getTurnOrder(players, circuit.sections, trackLength);
  }, [players, circuit.sections, trackLength]);

  return (
    <header
      className="w-full shrink-0 flex flex-col bg-stone-950/95 backdrop-blur-md transition-all duration-300 z-20"
      style={{
        borderBottom: `2px solid ${theme.accentHex}60`,
        boxShadow: `0 8px 24px -6px ${theme.accentHex}25`,
      }}
    >
      {/* Top 1-row compact navigation */}
      <div className="flex items-center justify-between px-3 py-1.5 gap-2 max-w-5xl mx-auto w-full">
        <div className="flex items-center gap-1.5 min-w-0">
          {onGoHome && (
            <button
              onClick={onGoHome}
              title="Return to Home Menu"
              aria-label="Home"
              className="p-1.5 rounded-lg bg-stone-900 border border-stone-800 hover:border-amber-500/60 hover:bg-stone-800 text-stone-300 hover:text-white transition active:scale-95 shrink-0"
            >
              <Home className="w-4 h-4 text-amber-400" />
            </button>
          )}

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-black tracking-tight text-white text-base">
              SLIPSTREAM
            </span>
            <span className="text-xs text-stone-400 font-mono hidden xs:inline">
              R{gameState.round}·S{gameState.step + 1}/{totalSteps}
            </span>
          </div>

          {/* Quick Track Selector Pill with Landmark */}
          <button
            onClick={onOpenTrackSelector}
            title={`Switch Track · Current: ${circuit.name} (${theme.landmark})`}
            className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-stone-900/90 border border-stone-800 hover:border-amber-400/60 hover:bg-stone-800 text-stone-200 text-[11px] font-semibold transition active:scale-95 group shrink-0"
          >
            <span>{circuit.country.split(' ')[1] || '🏁'}</span>
            <span className="truncate max-w-[85px] sm:max-w-[130px] text-stone-100 group-hover:text-amber-300">
              {circuit.name.replace(/(Autodromo Nazionale | International Circuit| Grand Prix)/g, '')}
            </span>
            <span className="text-[10px] text-stone-400 font-mono hidden md:inline">
              · {theme.landmark}
            </span>
            <ChevronDown className="w-3 h-3 text-stone-400 group-hover:text-amber-400" />
          </button>

          {championship?.active ? (
            <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] font-bold">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>
                Race {championship.currentRaceIndex + 1}/{championship.totalRaces}
              </span>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1 text-[11px] text-stone-400 font-medium">
              <span className="text-amber-400 font-semibold uppercase text-[10px] tracking-wide">
                DICE
              </span>
              {options.bot === 'medium' && (
                <span className="inline-flex items-center gap-0.5 text-stone-300 text-[10px]">
                  <Bot className="w-3 h-3 text-orange-400" /> AI ({options.botCount} bot{options.botCount > 1 ? 's' : ''})
                </span>
              )}
            </div>
          )}
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1">
          <button
            onClick={onOpenTrackSelector}
            aria-label="Track Selector"
            title="Track Selector"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-amber-400 hover:text-amber-300 hover:bg-stone-800 active:scale-95 transition"
          >
            <Compass className="w-4 h-4" />
          </button>
          <button
            onClick={onToggleSound}
            aria-label="Toggle sound"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-stone-300 hover:text-white hover:bg-stone-800 active:scale-95 transition"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-stone-500" />}
          </button>
          <button
            onClick={onOpenLog}
            aria-label="Race Log"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-stone-300 hover:text-white hover:bg-stone-800 active:scale-95 transition"
          >
            <History className="w-4 h-4" />
          </button>
          <button
            onClick={onOpenEditor}
            aria-label="Track Architect"
            title="Custom Track Architect"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-stone-300 hover:text-white hover:bg-stone-800 active:scale-95 transition hidden xs:flex"
          >
            <Sliders className="w-4 h-4" />
          </button>
          <button
            onClick={onOpenRules}
            aria-label="Rules"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-stone-300 hover:text-white hover:bg-stone-800 active:scale-95 transition"
          >
            <BookOpen className="w-4 h-4" />
          </button>
          <button
            onClick={onOpenSettings}
            aria-label="Settings"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-stone-300 hover:text-white hover:bg-stone-800 active:scale-95 transition"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Race Order Pill */}
      <div className="flex items-center justify-center px-2 pb-2 max-w-5xl mx-auto w-full">
        <div className="inline-flex items-center divide-x divide-stone-800 bg-stone-900/90 border border-stone-800/90 rounded-full px-2 py-1 shadow-lg backdrop-blur-md">
          {orderedPlayerIndices.map((playerIdx, rank) => {
            const player = players[playerIdx];
            const lap = Math.min(options.laps, Math.floor(player.pos / trackLength) + 1);
            const posNum = rank + 1;
            const isTurn =
              gameState.tr === playerIdx &&
              (gameState.phase === 'turn' || gameState.phase === 'react' || gameState.phase === 'roll');

            return (
              <div
                key={`race-order-${playerIdx}`}
                className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-0.5 rounded-full transition-all ${
                  isTurn
                    ? 'bg-amber-500/20 ring-1 ring-amber-400 shadow-sm shadow-amber-500/20'
                    : ''
                }`}
                title={`Position ${posNum}: Car ${playerIdx + 1} · Lap ${lap}/${options.laps}`}
              >
                {/* Position 1 to 4 */}
                <span
                  className={`font-mono text-xs font-black tabular-nums ${
                    rank === 0 ? 'text-amber-400' : 'text-stone-300'
                  }`}
                >
                  {posNum}
                </span>

                {/* Car SVG */}
                <div className="w-6 h-4 flex items-center justify-center shrink-0">
                  <img
                    src={CAR_IMAGES[playerIdx % CAR_IMAGES.length]}
                    alt={`Car ${playerIdx + 1}`}
                    className="h-5 w-3 rotate-90 object-contain drop-shadow"
                  />
                </div>

                {/* Lap x/y */}
                <span className="font-mono text-[10px] sm:text-[11px] font-semibold text-stone-300 tabular-nums">
                  L{lap}/{options.laps}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </header>
  );
};
