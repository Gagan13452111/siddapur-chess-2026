import { Check, Eye, FileDown, ImageDown, Link2, Loader2 } from 'lucide-react';
import { formatOrdinal, type PlayerRecord } from '../lib/players';
import { KingPieceIcon, KnightPieceIcon, QueenPieceIcon } from './ChessIcons';

export type ExportAction = 'pdf' | 'png' | null;

interface PlayerCardProps {
  player: PlayerRecord;
  animationIndex: number;
  isHighlighted: boolean;
  busyAction: ExportAction;
  copiedFideId: string | null;
  onPreview: (player: PlayerRecord) => void;
  onDownloadPdf: (player: PlayerRecord) => void;
  onSaveImage: (player: PlayerRecord) => void;
  onCopyLink: (player: PlayerRecord) => void;
}

function getCardSurfaceClass(rank: number): string {
  if (rank === 1) return 'royal-card-champion';
  if (rank === 2) return 'royal-card-silver';
  if (rank === 3) return 'royal-card-bronze';
  return 'royal-card';
}

function getRankBadgeClass(rank: number): string {
  if (rank === 1) return 'rank-badge-gold';
  if (rank === 2) return 'rank-badge-silver';
  if (rank === 3) return 'rank-badge-bronze';
  return 'border border-[rgba(184,138,46,0.3)] bg-ivory-200/80 text-forest-900';
}

function RankGlyph({ rank }: { rank: number }) {
  if (rank === 1) return <KingPieceIcon className="h-6 w-6" />;
  if (rank === 2) return <QueenPieceIcon className="h-6 w-6" />;
  if (rank === 3) return <KnightPieceIcon className="h-6 w-6" />;
  return <span className="tabular-nums text-[15px] font-bold">#{rank}</span>;
}

function getRankLabel(rank: number): string {
  if (rank === 1) return '1st · Gold';
  if (rank === 2) return '2nd · Silver';
  if (rank === 3) return '3rd · Bronze';
  return formatOrdinal(rank);
}

export function PlayerCard({
  player,
  animationIndex,
  isHighlighted,
  busyAction,
  copiedFideId,
  onPreview,
  onDownloadPdf,
  onSaveImage,
  onCopyLink,
}: PlayerCardProps) {
  const isBusy = busyAction !== null;
  const isCopied = copiedFideId === player.fideId;

  return (
    <article
      aria-label={`${player.name}, ${formatOrdinal(player.rank)} place`}
      style={{ animationDelay: `${Math.min(animationIndex, 5) * 40}ms` }}
      className={`${getCardSurfaceClass(player.rank)} card-interactive animate-card-arrive flex flex-col justify-between gap-4 rounded-[18px] p-4 sm:p-5 ${
        isHighlighted
          ? 'ring-2 ring-gold-500 ring-offset-2 ring-offset-[#f5ecdc]'
          : ''
      }`}
    >
      {/* Top row: Rank Badge, Player Identity, Points */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex shrink-0 flex-col items-center">
            <span
              className={`${getRankBadgeClass(player.rank)} inline-flex h-12 w-12 items-center justify-center rounded-xl`}
              aria-label={`Rank ${player.rank}`}
            >
              <RankGlyph rank={player.rank} />
            </span>
            <span
              className={`mt-1.5 whitespace-nowrap text-[10px] font-bold tracking-[0.04em] ${
                player.rank === 1
                  ? 'text-gold-700'
                  : player.rank === 2
                    ? 'text-[#525b66]'
                    : player.rank === 3
                      ? 'text-[#874c20]'
                      : 'tabular-nums text-ink-muted'
              }`}
            >
              {getRankLabel(player.rank)}
            </span>
          </div>

          <div className="min-w-0 pt-0.5">
            <h3 className="break-words text-[15px] font-bold leading-snug text-forest-900 sm:text-[16px]">
              {player.name}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-muted">
              <span className="tabular-nums font-medium text-ink-primary">
                {player.fideId ? `FIDE ${player.fideId}` : `Rank #${player.rank}`}
              </span>
              {player.fideId && (
                <button
                  type="button"
                  onClick={() => onCopyLink(player)}
                  aria-label={`Copy direct share link for ${player.name}`}
                  title="Copy direct share link"
                  className="btn-press inline-flex min-h-[28px] items-center gap-1 rounded-full border border-[rgba(184,138,46,0.3)] bg-ivory-100 px-2 py-0.5 text-[11px] font-semibold text-forest-900 hover:border-gold-600 hover:bg-ivory-200"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3 w-3 text-forest-800" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="h-3 w-3 text-gold-700" aria-hidden="true" />
                      <span>Link</span>
                    </>
                  )}
                </button>
              )}
            </div>
            {isHighlighted && (
              <p className="mt-1 text-[11px] font-semibold text-gold-700">
                Direct link match
              </p>
            )}
          </div>
        </div>

        <div className="shrink-0 text-right">
          <div className="font-display tabular-nums text-[20px] font-bold leading-none text-forest-900 sm:text-[22px]">
            {player.points}
            <span className="ml-0.5 font-sans text-[12px] font-medium text-ink-muted">
              / {player.totalRounds}
            </span>
          </div>
          <p className="mt-1.5 text-[10.5px] font-semibold tracking-[0.06em] text-ink-muted">
            POINTS
          </p>
        </div>
      </div>

      {/* Subtle gold divider */}
      <div
        className="h-px w-full bg-gradient-to-r from-transparent via-[rgba(184,138,46,0.32)] to-transparent"
        aria-hidden="true"
      />

      {/* Action buttons — deep forest-green primary CTA + outlined green/gold secondary pills */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={isBusy}
          aria-busy={busyAction === 'pdf'}
          onClick={() => onDownloadPdf(player)}
          className="btn-press col-span-2 inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full bg-forest-900 px-4 text-[13px] font-semibold text-ivory-50 shadow-cta-forest hover:bg-forest-800 disabled:cursor-wait disabled:opacity-75 sm:min-h-[44px]"
        >
          {busyAction === 'pdf' ? (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-gold-300" aria-hidden="true" />
          ) : (
            <FileDown className="h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
          )}
          <span>{busyAction === 'pdf' ? 'Generating PDF…' : 'Download PDF'}</span>
        </button>

        <button
          type="button"
          disabled={isBusy}
          onClick={() => onPreview(player)}
          className="btn-press inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[rgba(11,51,37,0.25)] bg-ivory-100/90 px-3 text-[13px] font-semibold text-forest-900 hover:border-gold-600 hover:bg-ivory-200 disabled:opacity-60"
        >
          <Eye className="h-4 w-4 shrink-0 text-gold-700" aria-hidden="true" />
          <span>Preview</span>
        </button>

        <button
          type="button"
          disabled={isBusy}
          aria-busy={busyAction === 'png'}
          aria-label={`Save Image (PNG) for ${player.name}`}
          onClick={() => onSaveImage(player)}
          className="btn-press inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[rgba(184,138,46,0.45)] bg-ivory-50 px-3 text-[13px] font-semibold text-forest-900 hover:border-forest-900 hover:bg-ivory-200 disabled:cursor-wait disabled:opacity-75"
        >
          {busyAction === 'png' ? (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-gold-700" aria-hidden="true" />
          ) : (
            <ImageDown className="h-4 w-4 shrink-0 text-gold-700" aria-hidden="true" />
          )}
          <span>{busyAction === 'png' ? 'Saving…' : 'Save PNG'}</span>
        </button>
      </div>
    </article>
  );
}
