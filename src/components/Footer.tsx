import { TOURNAMENT } from '../data/tournament';
import { KnightCrest } from './ChessIcons';

export function Footer() {
  return (
    <footer className="relative mt-auto overflow-hidden border-t-2 border-gold-500/70 bg-forest-900 py-9 text-ivory-100">
      {/* Subtle bottom-right chessboard corner texture */}
      <div
        className="footer-chess-corner pointer-events-none absolute bottom-0 right-0 h-40 w-64"
        aria-hidden="true"
      />

      <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 text-center sm:px-6">
        <div className="flex items-center gap-2.5">
          <KnightCrest className="h-6 w-6 text-gold-300" />
          <span className="font-display text-sm font-bold tracking-[0.06em] text-ivory-50 sm:text-[15px]">
            {TOURNAMENT.edition}
          </span>
        </div>

        <p className="max-w-2xl text-xs leading-relaxed text-ivory-200 sm:text-[13px]">
          Organized by{' '}
          <strong className="font-semibold text-gold-200">{TOURNAMENT.organizers}</strong>
          <span className="mx-2 text-gold-400/70" aria-hidden="true">
            |
          </span>
          Chief Arbiter:{' '}
          <strong className="font-semibold text-gold-200">{TOURNAMENT.chiefArbiter}</strong>
        </p>

        <p className="tabular-nums text-[11px] text-ivory-300/90">
          {TOURNAMENT.date} &middot; Siddapur, Uttara Kannada District, Karnataka
        </p>
      </div>
    </footer>
  );
}
