import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Loader2,
  RefreshCw,
  SearchX,
} from 'lucide-react';
import { fetchPlayersFromCsv, type PlayerRecord } from './lib/players';
import { downloadCertificatePdf, downloadCertificatePng } from './lib/certificate';
import { TOURNAMENT } from './data/tournament';
import TournamentHeaderAndPortal from './components/TournamentHeaderAndPortal';
import { PlayerCard, type ExportAction } from './components/PlayerCard';
import { PodiumLeaderboard } from './components/PodiumLeaderboard';
import { QuickInfoGrid } from './components/QuickInfoGrid';
import { LaurelDivider } from './components/ChessIcons';
import { CertificateModal } from './components/CertificateModal';
import { Toast, type ToastState, type ToastTone } from './components/Toast';
import { Footer } from './components/Footer';

const CalibrationMode = lazy(() => import('./components/CalibrationMode'));

function isCalibrationModeEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('calibrate') === 'true';
}

export default function App() {
  const calibrationActive = useMemo(() => isCalibrationModeEnabled(), []);

  if (calibrationActive) {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-svh flex-col items-center justify-center gap-3 bg-[#F8F3E7] text-sm font-medium text-[#0B3325]">
            <Loader2 className="h-6 w-6 animate-spin text-[#C59B38]" aria-hidden="true" />
            <span>Opening calibration studio…</span>
          </div>
        }
      >
        <CalibrationMode />
      </Suspense>
    );
  }

  return <TournamentPortal />;
}

function TournamentPortal() {
  const [players, setPlayers] = useState<PlayerRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [query, setQuery] = useState(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('fide')?.trim() ?? '';
  });
  const [directFideParam, setDirectFideParam] = useState(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('fide')?.trim().toLowerCase() ?? '';
  });

  const [previewPlayer, setPreviewPlayer] = useState<PlayerRecord | null>(null);
  const [busyExport, setBusyExport] = useState<{
    key: string;
    action: Exclude<ExportAction, null>;
  } | null>(null);
  const [copiedFideId, setCopiedFideId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : false
  );
  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = isDesktop ? 9 : 4;

  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, tone: ToastTone = 'info') => {
    setToast({ message, tone });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3600);
  }, []);

  const loadPlayers = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const records = await fetchPlayersFromCsv('/players.csv');
      setPlayers(records);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Failed to load participant list from /players.csv.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPlayers();
  }, [loadPlayers]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== '/') return;
      const target = event.target as HTMLElement | null;
      const isEditable =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (isEditable || previewPlayer) return;
      event.preventDefault();
      searchInputRef.current?.focus();
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewPlayer]);

  const handleQueryChange = useCallback(
    (nextValue: string) => {
      setQuery(nextValue);
      setCurrentPage(1);
      if (directFideParam && nextValue.trim().toLowerCase() !== directFideParam) {
        setDirectFideParam('');
        const url = new URL(window.location.href);
        if (url.searchParams.has('fide')) {
          url.searchParams.delete('fide');
          window.history.replaceState({}, '', url.pathname + url.search + url.hash);
        }
      }
    },
    [directFideParam]
  );

  const handleSearchSubmit = useCallback((e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    searchInputRef.current?.blur();
    document
      .getElementById('player-results-anchor')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const filteredPlayers = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return players;
    return players.filter(
      (player) =>
        player.name.toLowerCase().includes(normalized) ||
        player.fideId.toLowerCase().includes(normalized)
    );
  }, [players, query]);

  const hasSearchQuery = query.trim().length > 0;
  const totalPages = Math.max(1, Math.ceil(filteredPlayers.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const visiblePlayers = filteredPlayers.slice(startIndex, startIndex + pageSize);

  const goToPage = useCallback(
    (nextPage: number) => {
      const clamped = Math.max(1, Math.min(totalPages, nextPage));
      setCurrentPage(clamped);
      document
        .getElementById('player-results-anchor')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [totalPages]
  );

  const getPlayerKey = (player: PlayerRecord) => `${player.rank}-${player.fideId || player.name}`;

  const handleDownloadPdf = useCallback(
    async (player: PlayerRecord) => {
      const key = getPlayerKey(player);
      setBusyExport({ key, action: 'pdf' });
      try {
        const filename = await downloadCertificatePdf(player);
        showToast(`Downloaded ${filename}`, 'success');
      } catch (err) {
        showToast(
          err instanceof Error
            ? `PDF export failed: ${err.message}`
            : `Could not export PDF for ${player.name}.`,
          'error'
        );
      } finally {
        setBusyExport(null);
      }
    },
    [showToast]
  );

  const handleSaveImage = useCallback(
    async (player: PlayerRecord) => {
      const key = getPlayerKey(player);
      setBusyExport({ key, action: 'png' });
      try {
        const filename = await downloadCertificatePng(player);
        showToast(`Saved ${filename}`, 'success');
      } catch (err) {
        showToast(
          err instanceof Error
            ? `PNG export failed: ${err.message}`
            : `Could not save PNG for ${player.name}.`,
          'error'
        );
      } finally {
        setBusyExport(null);
      }
    },
    [showToast]
  );

  const handleCopyLink = useCallback(
    async (player: PlayerRecord) => {
      if (!player.fideId) return;
      const shareUrl = `${window.location.origin}${window.location.pathname}?fide=${encodeURIComponent(player.fideId)}`;
      try {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedFideId(player.fideId);
        showToast(`Copied direct link for ${player.name}`, 'info');
        if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopiedFideId(null), 2200);
      } catch {
        showToast(`Share URL: ?fide=${player.fideId}`, 'info');
      }
    },
    [showToast]
  );

  const isPendingResults = !isLoading && !loadError && players.length === 0;

  return (
    <>
      <TournamentHeaderAndPortal
        searchQuery={query}
        onSearchChange={handleQueryChange}
        onSearchSubmit={handleSearchSubmit}
        brochureUrl={TOURNAMENT.brochurePath}
        isPendingResults={isPendingResults}
        inputRef={searchInputRef}
      >
        <section
          id="player-results-anchor"
          aria-label="Player certificate results"
          className="scroll-mt-24 pb-10"
        >
          {isLoading ? (
            <div
              aria-label="Loading participants"
              className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
            >
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="royal-card flex flex-col gap-4 rounded-[18px] p-4 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-xl bg-ivory-200" />
                      <div className="space-y-2">
                        <div className="h-4 w-36 rounded bg-ivory-200" />
                        <div className="h-3 w-28 rounded bg-ivory-200/70" />
                      </div>
                    </div>
                    <div className="h-6 w-12 rounded bg-ivory-200" />
                  </div>
                  <div className="h-px w-full bg-[rgba(184,138,46,0.2)]" />
                  <div className="grid grid-cols-2 gap-2">
                    <div className="col-span-2 h-11 rounded-full bg-ivory-200" />
                    <div className="h-11 rounded-full bg-ivory-200/70" />
                    <div className="h-11 rounded-full bg-ivory-200/70" />
                  </div>
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div className="royal-card mx-auto max-w-md rounded-[20px] px-6 py-8 text-center">
              <AlertCircle
                className="mx-auto h-8 w-8 text-gold-700"
                aria-hidden="true"
              />
              <h2 className="mt-3 font-serif text-lg font-bold text-forest-900">
                Could not load participant list
              </h2>
              <p className="mt-1.5 text-sm text-ink-muted">{loadError}</p>
              <button
                type="button"
                onClick={loadPlayers}
                className="btn-press mt-4 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-forest-900 px-5 text-sm font-semibold text-ivory-50 shadow-cta-forest hover:bg-forest-800"
              >
                <RefreshCw className="h-4 w-4 text-gold-300" aria-hidden="true" />
                <span>Retry loading players.csv</span>
              </button>
            </div>
          ) : isPendingResults ? (
            <div className="royal-card mx-auto max-w-2xl rounded-[20px] px-6 py-9 text-center sm:px-8 sm:py-10">
              <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[rgba(184,138,46,0.4)] bg-ivory-100 text-gold-700">
                <Clock className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-serif text-xl font-bold text-forest-900 sm:text-2xl">
                Final Results to Be Announced
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-ink-muted">
                Official standings and downloadable E&#8209;Certificates will be published here
                shortly after Round 9 and prize distribution conclude.
              </p>
              <a
                href={TOURNAMENT.chessResultsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press mt-5 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[rgba(184,138,46,0.55)] bg-ivory-50 px-6 text-sm font-semibold text-forest-900 hover:border-forest-900 hover:bg-ivory-200"
              >
                <span>View Live Pairings (Chess-Results)</span>
                <ExternalLink className="h-4 w-4 text-gold-700" aria-hidden="true" />
              </a>
            </div>
          ) : filteredPlayers.length > 0 ? (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-ink-muted">
                <span className="tabular-nums">
                  {hasSearchQuery
                    ? `Showing ${startIndex + 1}–${startIndex + visiblePlayers.length} of ${filteredPlayers.length} matching ${filteredPlayers.length === 1 ? 'player' : 'players'}`
                    : `Showing ${startIndex + 1}–${startIndex + visiblePlayers.length} of ${filteredPlayers.length} participants`}
                </span>
                {hasSearchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      handleQueryChange('');
                      searchInputRef.current?.focus();
                    }}
                    className="font-semibold text-forest-900 underline decoration-gold-500/70 hover:text-gold-700"
                  >
                    Clear search
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {visiblePlayers.map((player, index) => {
                  const key = getPlayerKey(player);
                  const isHighlighted =
                    Boolean(directFideParam) &&
                    player.fideId.toLowerCase() === directFideParam;
                  return (
                    <PlayerCard
                      key={key}
                      player={player}
                      animationIndex={index}
                      isHighlighted={isHighlighted}
                      busyAction={busyExport?.key === key ? busyExport.action : null}
                      copiedFideId={copiedFideId}
                      onPreview={setPreviewPlayer}
                      onDownloadPdf={handleDownloadPdf}
                      onSaveImage={handleSaveImage}
                      onCopyLink={handleCopyLink}
                    />
                  );
                })}
              </div>

              {totalPages > 1 && (
                <nav
                  aria-label="Participant pages"
                  className="mt-7 flex items-center justify-center gap-3 sm:gap-4"
                >
                  <button
                    type="button"
                    onClick={() => goToPage(safePage - 1)}
                    disabled={safePage <= 1}
                    aria-label="Previous page"
                    className="btn-press inline-flex min-h-[44px] items-center justify-center gap-1 rounded-full border border-[rgba(184,138,46,0.5)] bg-ivory-50 px-4 text-sm font-semibold text-forest-900 shadow-sm hover:border-forest-900 hover:bg-ivory-200 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-[rgba(184,138,46,0.5)] disabled:hover:bg-ivory-50"
                  >
                    <ChevronLeft className="h-4 w-4 shrink-0 text-gold-700" aria-hidden="true" />
                    <span>Prev</span>
                  </button>

                  <span className="min-w-[104px] text-center tabular-nums text-sm font-semibold text-forest-900">
                    Page {safePage} <span className="font-normal text-ink-muted">of</span> {totalPages}
                  </span>

                  <button
                    type="button"
                    onClick={() => goToPage(safePage + 1)}
                    disabled={safePage >= totalPages}
                    aria-label="Next page"
                    className="btn-press inline-flex min-h-[44px] items-center justify-center gap-1 rounded-full bg-forest-900 px-4 text-sm font-semibold text-ivory-50 shadow-cta-forest hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-forest-900"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
                  </button>
                </nav>
              )}
            </>
          ) : (
            <div className="royal-card mx-auto max-w-md rounded-[20px] px-6 py-8 text-center">
              <SearchX
                className="mx-auto h-8 w-8 text-gold-700"
                aria-hidden="true"
              />
              <h2 className="mt-3 font-serif text-lg font-bold text-forest-900">
                No matching player found
              </h2>
              <p className="mt-1.5 text-sm text-ink-muted">
                We couldn&rsquo;t find &ldquo;{query.trim()}&rdquo; in{' '}
                <code>players.csv</code>. Please check the spelling of the name.
              </p>
              <button
                type="button"
                onClick={() => {
                  handleQueryChange('');
                  searchInputRef.current?.focus();
                }}
                className="btn-press mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-forest-900 px-5 text-sm font-semibold text-ivory-50 shadow-cta-forest hover:bg-forest-800"
              >
                Show all players
              </button>
            </div>
          )}

          {!isPendingResults && (
            <p className="mt-6 text-center text-xs text-ink-muted">
              Official standings &amp; downloadable E&#8209;Certificates &middot; {TOURNAMENT.date}
            </p>
          )}
        </section>

        {!isLoading && !loadError && (
          <>
            <LaurelDivider className="my-2 sm:my-4" />
            <PodiumLeaderboard players={players} isPending={isPendingResults} />
          </>
        )}

        <LaurelDivider className="my-2 sm:my-4" />
        <QuickInfoGrid />
      </TournamentHeaderAndPortal>

      <Footer />

      <CertificateModal
        player={previewPlayer}
        busyAction={
          previewPlayer && busyExport?.key === getPlayerKey(previewPlayer)
            ? busyExport.action
            : null
        }
        copiedFideId={copiedFideId}
        onClose={() => setPreviewPlayer(null)}
        onDownloadPdf={handleDownloadPdf}
        onSaveImage={handleSaveImage}
        onCopyLink={handleCopyLink}
      />

      <Toast toast={toast} />
    </>
  );
}
