import { CalendarClock, ExternalLink, FileDown, MapPin, Navigation } from 'lucide-react';
import { TOURNAMENT, TOURNAMENT_SCHEDULE, TRUST_BODIES } from '../data/tournament';

export function QuickInfoGrid() {
  return (
    <section
      id="tournament-info"
      aria-labelledby="quick-info-heading"
      className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-16 pt-2 sm:px-6 sm:pb-20"
    >
      <div className="mb-7 flex flex-col items-center text-center sm:mb-8">
        <div className="mx-auto flex w-full max-w-lg items-center justify-center gap-3">
          <span className="flank-rule-left h-px flex-1" aria-hidden="true" />
          <h2
            id="quick-info-heading"
            className="whitespace-nowrap font-serif text-2xl font-bold tracking-[0.01em] text-forest-900 sm:text-3xl"
          >
            Tournament Information
          </h2>
          <span className="flank-rule-right h-px flex-1" aria-hidden="true" />
        </div>
        <p className="mt-1.5 text-sm text-ink-muted">
          Schedule overview, venue directions, and official championship links.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Card A: Schedule Timeline */}
        <article className="royal-card flex flex-col rounded-[20px] p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[rgba(184,138,46,0.4)] bg-ivory-100 text-gold-700">
              <CalendarClock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-serif text-lg font-bold text-forest-900 sm:text-xl">
                Schedule
              </h3>
              <p className="text-xs font-medium text-ink-muted">
                {TOURNAMENT.date} &middot; 9 Rapid Rounds
              </p>
            </div>
          </div>

          <ol className="mt-5 space-y-0">
            {TOURNAMENT_SCHEDULE.map((item, index) => {
              const isLast = index === TOURNAMENT_SCHEDULE.length - 1;
              return (
                <li key={item.id} className="relative flex gap-3.5">
                  <div className="flex flex-col items-center pt-1.5" aria-hidden="true">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        item.highlight
                          ? 'bg-gold-500 ring-4 ring-[rgba(197,155,56,0.22)]'
                          : 'bg-forest-900 ring-4 ring-[rgba(11,51,37,0.12)]'
                      }`}
                    />
                    {!isLast && (
                      <span className="my-1 w-px flex-1 bg-[rgba(184,138,46,0.32)]" />
                    )}
                  </div>

                  <div className={`flex flex-1 items-start justify-between gap-3 ${isLast ? 'pb-0' : 'pb-4'}`}>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-forest-900">{item.label}</p>
                      {item.note && (
                        <p className="mt-0.5 text-xs text-ink-muted">{item.note}</p>
                      )}
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 tabular-nums text-xs font-semibold ${
                        item.highlight
                          ? 'border border-[rgba(184,138,46,0.5)] bg-ivory-200 text-forest-900'
                          : 'border border-[rgba(184,138,46,0.26)] bg-ivory-100 text-ink-primary'
                      }`}
                    >
                      {item.time}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>

          <p className="mt-5 border-t border-[rgba(184,138,46,0.24)] pt-3.5 text-[11px] text-ink-muted">
            Update round timings anytime in <code>src/data/tournament.ts</code>.
          </p>
        </article>

        {/* Card B: Venue & Official Links */}
        <article className="royal-card flex flex-col justify-between rounded-[20px] p-5 sm:p-6">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[rgba(184,138,46,0.4)] bg-ivory-100 text-gold-700">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-serif text-lg font-bold text-forest-900 sm:text-xl">
                  Venue &amp; Official Links
                </h3>
                <p className="text-xs font-medium text-ink-muted">
                  Directions, brochure &amp; live standings
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-[rgba(184,138,46,0.3)] bg-ivory-100/80 p-4">
              <p className="font-serif text-[15px] font-bold text-forest-900">
                Raghavendra Kalyana Mantapa
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ink-primary">
                Siddapur, Uttara Kannada District, Karnataka
              </p>
              <p className="mt-1.5 tabular-nums text-xs font-semibold text-gold-700">
                {TOURNAMENT.venueCoordinates}
              </p>
              <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 border-t border-[rgba(184,138,46,0.24)] pt-2.5 tabular-nums text-[11px] font-medium text-ink-muted">
                <span>FIDE: {TOURNAMENT.eventCodes.fide}</span>
                <span aria-hidden="true">&middot;</span>
                <span>KSCA: {TOURNAMENT.eventCodes.ksca}</span>
                <span aria-hidden="true">&middot;</span>
                <span>UKDCA: {TOURNAMENT.eventCodes.ukdca}</span>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2.5">
            <a
              href={TOURNAMENT.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-press inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-forest-900 px-5 text-sm font-semibold text-ivory-50 shadow-cta-forest hover:bg-forest-800"
            >
              <Navigation className="h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
              <span>Open in Google Maps</span>
            </a>

            <a
              href={TOURNAMENT.brochurePath}
              download="Shankar_Shet_Memorial_2026_Brochure.pdf"
              className="btn-press inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[rgba(184,138,46,0.52)] bg-ivory-50 px-5 text-sm font-semibold text-forest-900 hover:border-forest-900 hover:bg-ivory-200"
            >
              <FileDown className="h-4 w-4 shrink-0 text-gold-700" aria-hidden="true" />
              <span>Download Official Brochure</span>
            </a>

            <a
              href={TOURNAMENT.chessResultsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-press inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[rgba(11,51,37,0.28)] bg-ivory-100 px-5 py-2.5 text-center text-sm font-semibold text-forest-900 hover:border-gold-600 hover:bg-ivory-200"
            >
              <span>Live Pairings &amp; Standings (Chess-Results)</span>
              <ExternalLink className="h-4 w-4 shrink-0 text-gold-700" aria-hidden="true" />
            </a>
          </div>
        </article>
      </div>

      {/* Affiliated Federations, Organizers & Partners Logo Strip (all 7 official logos preserved) */}
      <div
        aria-label="Affiliated federations, organizers, and partners"
        className="royal-card mt-8 rounded-[20px] px-3 py-4 sm:px-5 sm:py-5"
      >
        <div className="mx-auto mb-3.5 flex max-w-md items-center justify-center gap-3">
          <span className="flank-rule-left h-px flex-1" aria-hidden="true" />
          <p className="whitespace-nowrap font-display text-[11px] font-bold tracking-[0.14em] text-forest-900 sm:text-xs">
            AFFILIATED BODIES &amp; PARTNERS
          </p>
          <span className="flank-rule-right h-px flex-1" aria-hidden="true" />
        </div>

        <div className="flex flex-wrap items-stretch justify-center gap-2 sm:grid sm:grid-cols-7 sm:gap-2.5 lg:gap-3">
          {TRUST_BODIES.map((body) => {
            const isDark = body.frameStyle === 'dark-fill';
            const isCircle = body.frameStyle === 'light-circle';

            return (
              <div
                key={body.id}
                title={body.name}
                className="flex w-[calc(25%-6px)] min-w-0 flex-col items-center justify-center rounded-xl border border-[rgba(184,138,46,0.22)] bg-ivory-100/65 p-1.5 text-center sm:w-full sm:p-2"
              >
                <div
                  className={`flex h-12 w-full items-center justify-center overflow-hidden rounded-lg sm:h-14 lg:h-16 ${
                    isDark
                      ? 'bg-[#0b3954] p-1'
                      : 'bg-white p-1.5 shadow-[inset_0_0_0_1px_rgba(11,51,37,0.06)]'
                  }`}
                >
                  <img
                    src={body.logoSrc}
                    alt={body.name}
                    loading="lazy"
                    decoding="async"
                    className={
                      isCircle
                        ? 'aspect-square h-full w-auto max-w-full scale-[1.04] rounded-full object-cover'
                        : 'h-full w-full object-contain'
                    }
                  />
                </div>
                <span className="mt-1.5 font-display text-[10px] font-bold tracking-[0.06em] text-forest-900 sm:text-[10.5px]">
                  {body.code}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
