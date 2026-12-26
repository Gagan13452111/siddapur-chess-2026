import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export type ToastTone = 'info' | 'success' | 'error';

export interface ToastState {
  message: string;
  tone: ToastTone;
}

interface ToastProps {
  toast: ToastState | null;
}

export function Toast({ toast }: ToastProps) {
  const tone = toast?.tone ?? 'info';

  const borderClass =
    tone === 'error'
      ? 'border-[#b3492c]/60'
      : tone === 'success'
        ? 'border-gold-500'
        : 'border-[rgba(184,138,46,0.55)]';

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      aria-live={tone === 'error' ? 'assertive' : 'polite'}
      data-open={toast ? 'true' : 'false'}
      className={`toast-surface fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-50 w-[min(92vw,460px)] rounded-xl border bg-forest-900 px-4 py-3 text-ivory-50 shadow-[0_16px_32px_-12px_rgba(6,31,22,0.45)] ${borderClass}`}
    >
      <div className="flex items-center gap-2.5 text-[13px] font-medium">
        {tone === 'success' ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
        ) : tone === 'error' ? (
          <AlertCircle className="h-4 w-4 shrink-0 text-[#f5b39d]" aria-hidden="true" />
        ) : (
          <Info className="h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
        )}
        <span className="min-w-0 break-words">{toast?.message ?? ''}</span>
      </div>
    </div>
  );
}
