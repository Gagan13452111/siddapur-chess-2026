import { formatOrdinal, type PlayerRecord } from '../lib/players';
import {
  KingPieceIcon,
  KnightPieceIcon,
  LaurelWreath,
  QueenPieceIcon,
} from './ChessIcons';

interface PodiumLeaderboardProps {
  players: PlayerRecord[];
  isPending?: boolean;
}

interface PodiumSlotConfig {
  rank: 1 | 2 | 3;
  title: string;
  orderClass: string;
  paddingClass: string;
  heightClass: string;
  surfaceClass: string;
  badgeClass: string;
  scoreClass: string;
  accentText: string;
}

const PODIUM_SLOTS: PodiumSlotConfig[] = [
  {
    rank: 2,
    title: 'Runner-Up',
    orderClass: 'order-2 md:order-1',
    paddingClass: 'px-5 py-6 sm:px-6 sm:py-7',
    heightClass: 'md:mt-7',
    surfaceClass: 'royal-card-silver',
    badgeClass: 'rank-badge-silver',
    scoreClass: 'border border-[rgba(132,140,148,0.34)] bg-white/75 text-[#38424d]',
    accentText: 'text-[#4e5864]',
  },
  {
    rank: 1,
    title: 'Champion',
    orderClass: 'order-1 md:order-2',
    paddingClass: 'px-6 py-7 sm:px-7 sm:py-9',
    heightClass: 'md:mt-0',
    surfaceClass: 'royal-card-champion',
    badgeClass: 'rank-badge-gold',
    scoreClass: 'border border-[rgba(197,155,56,0.52)] bg-forest-900 text-gold-200',
    accentText: 'text-gold-700',
  },
  {
    rank: 3,
    title: 'Second Runner-Up',
    orderClass: 'order-3 md:order-3',
    paddingClass: 'px-5 py-6 sm:px-6 sm:py-7',
    heightClass: 'md:mt-11',
    surfaceClass: 'royal-card-bronze',
    badgeClass: 'rank-badge-bronze',
    scoreClass: 'border border-[rgba(176,114,62,0.34)] bg-white/75 text-[#753f17]',
    accentText: 'text-[#874c20]',
  },
];

function PodiumPiece({ rank }: { rank: 1 | 2 | 3 }) {
  if (rank === 1) return <KingPieceIcon className="h-9 w-9" />;
  if (rank === 2) return <QueenPieceIcon className="h-7 w-7" />;
  return <KnightPieceIcon className="h-7 w-7" />;
}

export function PodiumLeaderboard({ players, isPending = false }: PodiumLeaderboardProps) {
  const winnersByRank = new Map<number, PlayerRecord>();
  for (const player of players) {
    if (player.rank >= 1 && player.rank <= 3 && !winnersByRank.has(player.rank)) {
      winnersByRank.set(player.rank, player);
    }
  }

  const showPlaceholders = isPending || winnersByRank.size === 0;

  return (
    <section
      id="podium-section"
      aria-labelledby="podium-heading"
      className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-12 pt-4 sm:px-6 sm:pb-14"
    >
      <div className="mb-7 flex flex-col items-center text-center sm:mb-8">
        <div className="mx-auto flex w-full max-w-lg items-center justify-center gap-3">
          <span className="flank-rule-left h-px flex-1" aria-hidden="true" />
          <h2
            id="podium-heading"
            className="whitespace-nowrap font-serif text-2xl font-bold tracking-[0.01em] text-forest-900 sm:text-3xl"
          >
            Championship Podium
          </h2>
          <span className="flank-rule-right h-px flex-1" aria-hidden="true" />
        </div>
        <p className="mt-1.5 text-sm text-ink-muted">
          {showPlaceholders
            ? 'Top 3 finishers will be crowned here after Round 9.'
            : 'Congratulations to our Top 3 finishers!'}
        </p>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3 md:items-end md:gap-5">
        {PODIUM_SLOTS.map((slot) => {
          const winner = winnersByRank.get(slot.rank);
          if (!showPlaceholders && !winner) return null;

          const isFirst = slot.rank === 1;

          return (
            <article
              key={slot.rank}
              aria-label={
                winner ? `${slot.title}: ${winner.name}` : `${slot.title}: To be announced`
              }
              className={`${slot.orderClass} ${slot.heightClass} ${slot.surfaceClass} ${slot.paddingClass} flex flex-col items-center justify-center rounded-[20px] text-center`}
            >
              {/* Emblem with celebratory antique-gold laurel wreaths for 1st Place */}
              <div className="flex items-center justify-center gap-2">
                {isFirst && (
                  <LaurelWreath className="h-14 w-8 shrink-0 text-gold-600" />
                )}
                <span
                  className={`${slot.badgeClass} inline-flex ${
                    isFirst ? 'h-[72px] w-[72px]' : 'h-14 w-14'
                  } items-center justify-center rounded-2xl`}
                  aria-hidden="true"
                >
                  <PodiumPiece rank={slot.rank} />
                </span>
                {isFirst && (
                  <LaurelWreath
                    flip
                    className="h-14 w-8 shrink-0 text-gold-600"
                  />
                )}
              </div>

              <p
                className={`mt-4 font-display text-[11px] font-bold tracking-[0.12em] ${slot.accentText}`}
              >
                {formatOrdinal(slot.rank).toUpperCase()} PLACE &middot;{' '}
                {slot.title.toUpperCase()}
              </p>

              <h3
                className={`mt-2 break-words font-serif font-bold leading-snug ${
                  winner
                    ? `text-forest-900 ${isFirst ? 'text-2xl sm:text-[26px]' : 'text-xl sm:text-[22px]'}`
                    : `text-forest-900/75 ${isFirst ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'}`
                }`}
              >
                {winner ? winner.name : 'To Be Announced'}
              </h3>

              <div
                className="mx-auto my-3.5 h-px w-16 bg-gradient-to-r from-transparent via-[rgba(184,138,46,0.5)] to-transparent"
                aria-hidden="true"
              />

              <span
                className={`${slot.scoreClass} inline-flex items-center rounded-full px-4 py-1 tabular-nums text-xs font-bold tracking-[0.03em] sm:text-[13px]`}
              >
                {winner
                  ? `${winner.points} / ${winner.totalRounds} Points`
                  : 'After Round 9'}
              </span>
            </article>
          );
        })}
      </div>
    </section>
  );
}
