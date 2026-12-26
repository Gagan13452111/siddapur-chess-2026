import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, FileDown, ImageDown, Link2, Loader2, X } from 'lucide-react';
import {
  generateCertificatePreview,
  type RenderedCertificate,
} from '../lib/certificate';
import { formatOrdinal, type PlayerRecord } from '../lib/players';
import type { ExportAction } from './PlayerCard';

interface CertificateModalProps {
  player: PlayerRecord | null;
  busyAction: ExportAction;
  copiedFideId: string | null;
  onClose: () => void;
  onDownloadPdf: (player: PlayerRecord) => void;
  onSaveImage: (player: PlayerRecord) => void;
  onCopyLink: (player: PlayerRecord) => void;
}

export function CertificateModal({
  player,
  busyAction,
  copiedFideId,
  onClose,
  onDownloadPdf,
  onSaveImage,
  onCopyLink,
}: CertificateModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [rendered, setRendered] = useState<RenderedCertificate | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (player) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [player]);

  useEffect(() => {
    if (!player) {
      setRendered(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);
    setRendered(null);

    generateCertificatePreview(player)
      .then((result) => {
        if (!cancelled) {
          setRendered(result);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Unable to generate certificate preview.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [player]);

  const isBusy = busyAction !== null;
  const isCopied = player !== null && copiedFideId === player.fideId;

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      aria-labelledby="certificate-preview-title"
      className="cert-dialog"
    >
      {player && (
        <div className="flex max-h-[92svh] flex-col rounded-[20px] border border-[rgba(197,155,56,0.48)] bg-ivory-50 p-3 shadow-modal sm:p-5">
          {/* Fixed Modal Header with high-contrast 44px Forest-Green Close button */}
          <div className="mb-3 flex shrink-0 items-start justify-between gap-3">
            <div className="min-w-0">
              <h2
                id="certificate-preview-title"
                className="font-serif text-lg font-bold text-forest-900 sm:text-xl"
              >
                E-Certificate Preview
              </h2>
              <p className="mt-0.5 truncate text-xs font-medium text-ink-muted">
                {player.name} &middot; {formatOrdinal(player.rank)} &middot;{' '}
                <span className="tabular-nums">
                  {player.points} / {player.totalRounds} pts
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close certificate preview"
              className="btn-press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-900 text-ivory-50 hover:bg-forest-800"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Scrollable Preview Body — zero clipping on narrow or landscape phones */}
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="relative overflow-hidden rounded-xl border border-[rgba(184,138,46,0.48)] bg-ivory-200/50">
              {isLoading && (
                <div className="flex aspect-[2400/1697] w-full flex-col items-center justify-center gap-2.5 bg-ivory-100 px-4 text-center text-sm font-medium text-forest-900">
                  <Loader2
                    className="h-6 w-6 animate-spin text-gold-600"
                    aria-hidden="true"
                  />
                  <span>Rendering full-resolution certificate…</span>
                </div>
              )}

              {error && !isLoading && (
                <div className="flex aspect-[2400/1697] w-full flex-col items-center justify-center gap-2 px-6 text-center">
                  <AlertCircle className="h-7 w-7 text-gold-700" aria-hidden="true" />
                  <p className="text-sm font-semibold text-forest-900">{error}</p>
                </div>
              )}

              {rendered && !isLoading && (
                <img
                  src={rendered.dataUrl}
                  alt={`Official E-Certificate for ${player.name}, placed ${rendered.ordinalStanding} with ${player.points} points out of ${player.totalRounds} rounds`}
                  className="block h-auto w-full select-none"
                />
              )}
            </div>

            {/* Stamped metadata & template source note */}
            {rendered && (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 tabular-nums">
                  <span>
                    {rendered.width} &times; {rendered.height} px
                  </span>
                  <span aria-hidden="true">&middot;</span>
                  <span>Standing: {rendered.ordinalStanding}</span>
                  {rendered.nameWasShrunk && (
                    <>
                      <span aria-hidden="true">&middot;</span>
                      <span className="font-semibold text-gold-700">
                        Name auto-fitted to {rendered.nameFontSizePx}px
                      </span>
                    </>
                  )}
                </div>

                {rendered.source === 'fallback' && (
                  <span className="font-medium text-gold-700">
                    Built-in template active &mdash; add <code>/public/certificate.jpg</code> to stamp your scan.
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Fixed Action Footer — always reachable without scrolling */}
          <div className="mt-3 flex shrink-0 flex-col gap-2 border-t border-[rgba(184,138,46,0.28)] pt-3 sm:mt-3.5 sm:flex-row sm:items-center sm:justify-between">
            {player.fideId ? (
              <button
                type="button"
                onClick={() => onCopyLink(player)}
                className="btn-press inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[rgba(184,138,46,0.4)] bg-ivory-100 px-4 text-[13px] font-semibold text-forest-900 hover:border-forest-900 hover:bg-ivory-200"
              >
                {isCopied ? (
                  <>
                    <Check className="h-4 w-4 text-forest-800" aria-hidden="true" />
                    <span>Share Link Copied</span>
                  </>
                ) : (
                  <>
                    <Link2 className="h-4 w-4 text-gold-700" aria-hidden="true" />
                    <span>Copy Share Link</span>
                  </>
                )}
              </button>
            ) : (
              <span className="hidden sm:inline" />
            )}

            <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:flex sm:flex-row">
              <button
                type="button"
                disabled={isBusy || isLoading || Boolean(error)}
                aria-busy={busyAction === 'pdf'}
                onClick={() => onDownloadPdf(player)}
                className="btn-press inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full bg-forest-900 px-5 text-[13px] font-semibold text-ivory-50 shadow-cta-forest hover:bg-forest-800 disabled:opacity-60 sm:order-2 sm:min-h-[44px]"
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
                disabled={isBusy || isLoading || Boolean(error)}
                aria-busy={busyAction === 'png'}
                onClick={() => onSaveImage(player)}
                className="btn-press inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[rgba(184,138,46,0.5)] bg-ivory-50 px-5 text-[13px] font-semibold text-forest-900 hover:border-forest-900 hover:bg-ivory-200 disabled:opacity-60 sm:order-1"
              >
                {busyAction === 'png' ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-gold-700" aria-hidden="true" />
                ) : (
                  <ImageDown className="h-4 w-4 shrink-0 text-gold-700" aria-hidden="true" />
                )}
                <span className="whitespace-nowrap">
                  {busyAction === 'png' ? 'Saving…' : 'Save PNG'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
