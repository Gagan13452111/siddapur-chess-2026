import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Crosshair,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  CERT_CONFIG,
  drawCertificateToCanvas,
  ensureCertificateFont,
  loadTemplate,
  resetTemplateCache,
  type CertFieldsConfig,
  type CertificateRenderMeta,
  type FieldConfig,
  type LoadedTemplate,
} from '../lib/certificate';
import type { PlayerRecord } from '../lib/players';
import { TOURNAMENT } from '../data/tournament';
import { Toast, type ToastState } from './Toast';

type FieldKey = keyof CertFieldsConfig;

const FIELD_META: Array<{ key: FieldKey; label: string; hint: string }> = [
  { key: 'playerName', label: 'Name', hint: 'Mast./Kum./Mr./Mrs. _____' },
  { key: 'points', label: 'Points', hint: 'secured _____ points' },
  { key: 'standing', label: 'Standing', hint: 'and was placed _____ .' },
];

const SHORT_SAMPLE_PLAYER: PlayerRecord = {
  rank: 1,
  name: 'Rohan Kulkarni',
  fideId: '25012345',
  points: '8.5',
  totalRounds: TOURNAMENT.totalRounds,
};

const LONG_SAMPLE_PLAYER: PlayerRecord = {
  rank: 11,
  name: 'Venkatasubramanian Radhakrishnan',
  fideId: '46618429',
  points: '7.5',
  totalRounds: TOURNAMENT.totalRounds,
};

function cloneFields(fields: CertFieldsConfig): CertFieldsConfig {
  return {
    playerName: { ...fields.playerName },
    points: { ...fields.points },
    standing: { ...fields.standing },
  };
}

function roundRatio(value: number, decimals = 4): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

interface SliderControlProps {
  id: string;
  label: string;
  valuePct: number;
  min: number;
  max: number;
  step: number;
  onChange: (nextPct: number) => void;
}

function SliderControl({
  id,
  label,
  valuePct,
  min,
  max,
  step,
  onChange,
}: SliderControlProps) {
  const clamp = (n: number) => Math.min(max, Math.max(min, roundRatio(n, 2)));

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-forest-900">
          {label}
        </label>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onChange(clamp(valuePct - step))}
            aria-label={`Decrease ${label}`}
            className="btn-press inline-flex h-8 w-8 items-center justify-center rounded-md border border-[rgba(184,138,46,0.4)] bg-ivory-100 text-forest-900 hover:bg-ivory-200"
          >
            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <span className="min-w-[54px] rounded border border-[rgba(184,138,46,0.28)] bg-white px-1.5 py-1 text-center tabular-nums text-xs font-bold text-forest-900">
            {valuePct.toFixed(1)}%
          </span>
          <button
            type="button"
            onClick={() => onChange(clamp(valuePct + step))}
            aria-label={`Increase ${label}`}
            className="btn-press inline-flex h-8 w-8 items-center justify-center rounded-md border border-[rgba(184,138,46,0.4)] bg-ivory-100 text-forest-900 hover:bg-ivory-200"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <input
        id={id}
        type="range"
        className="cal-slider"
        min={min}
        max={max}
        step={step}
        value={valuePct}
        onChange={(e) => onChange(clamp(Number(e.target.value)))}
      />
    </div>
  );
}

export default function CalibrationMode() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const [template, setTemplate] = useState<LoadedTemplate | null>(null);
  const [fontsReady, setFontsReady] = useState(false);
  const [renderMeta, setRenderMeta] = useState<CertificateRenderMeta | null>(null);

  const [fields, setFields] = useState<CertFieldsConfig>(() =>
    cloneFields(CERT_CONFIG.fields)
  );
  const [activeField, setActiveField] = useState<FieldKey>('playerName');
  const [useLongName, setUseLongName] = useState(false);
  const [showGuides, setShowGuides] = useState(true);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const samplePlayer = useLongName ? LONG_SAMPLE_PLAYER : SHORT_SAMPLE_PLAYER;

  const showToast = (message: string, tone: ToastState['tone'] = 'info') => {
    setToast({ message, tone });
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3000);
  };

  useEffect(() => {
    let cancelled = false;
    resetTemplateCache();
    Promise.all([loadTemplate(), ensureCertificateFont()]).then(([loaded]) => {
      if (!cancelled) {
        setTemplate(loaded);
        setFontsReady(true);
      }
    });
    return () => {
      cancelled = true;
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!template || !fontsReady || !canvasRef.current) return;
    const meta = drawCertificateToCanvas(canvasRef.current, template, samplePlayer, {
      fields,
      showGuides,
      activeGuideField: activeField,
    });
    setRenderMeta(meta);
  }, [template, fontsReady, samplePlayer, fields, showGuides, activeField]);

  const updateFieldProp = (
    key: FieldKey,
    prop: keyof FieldConfig,
    valuePct: number
  ) => {
    const ratio = roundRatio(valuePct / 100, 4);
    setFields((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [prop]: ratio,
      },
    }));
  };

  const formattedJson = useMemo(() => {
    const clean: CertFieldsConfig = {
      playerName: {
        xCenter: roundRatio(fields.playerName.xCenter, 4),
        yBaseline: roundRatio(fields.playerName.yBaseline, 4),
        maxWidth: roundRatio(fields.playerName.maxWidth, 4),
        fontSize: roundRatio(fields.playerName.fontSize, 4),
        minFontSize: roundRatio(fields.playerName.minFontSize, 4),
      },
      points: {
        xCenter: roundRatio(fields.points.xCenter, 4),
        yBaseline: roundRatio(fields.points.yBaseline, 4),
        maxWidth: roundRatio(fields.points.maxWidth, 4),
        fontSize: roundRatio(fields.points.fontSize, 4),
        minFontSize: roundRatio(fields.points.minFontSize, 4),
      },
      standing: {
        xCenter: roundRatio(fields.standing.xCenter, 4),
        yBaseline: roundRatio(fields.standing.yBaseline, 4),
        maxWidth: roundRatio(fields.standing.maxWidth, 4),
        fontSize: roundRatio(fields.standing.fontSize, 4),
        minFontSize: roundRatio(fields.standing.minFontSize, 4),
      },
    };
    return JSON.stringify(clean, null, 2);
  }, [fields]);

  const handleCopyConfig = async () => {
    try {
      await navigator.clipboard.writeText(formattedJson);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = formattedJson;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
    }
    setCopied(true);
    showToast('Copied CERT_CONFIG JSON to clipboard', 'success');
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
  };

  const handleReset = () => {
    setFields(cloneFields(CERT_CONFIG.fields));
    showToast('Reset sliders to saved CERT_CONFIG defaults', 'info');
  };

  const exitUrl = useMemo(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete('calibrate');
    return url.pathname + url.search + url.hash;
  }, []);

  const currentField = fields[activeField];
  const currentMeta = FIELD_META.find((f) => f.key === activeField)!;

  return (
    <div className="flex min-h-svh flex-col bg-ivory-100 text-ink-primary">
      {/* Top Calibration Toolbar */}
      <header className="sticky top-0 z-30 border-b border-[rgba(184,138,46,0.34)] bg-ivory-50/95 backdrop-blur-md">
        <div className="mx-auto flex flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3">
            <a
              href={exitUrl}
              className="btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[rgba(184,138,46,0.45)] bg-ivory-100 px-3.5 text-xs font-semibold text-forest-900 hover:bg-ivory-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exit</span>
            </a>
            <div className="min-w-0">
              <h1 className="font-serif text-base font-bold text-forest-900 sm:text-lg">
                Certificate Calibration Mode
              </h1>
              <p className="text-[11px] text-ink-muted">
                {renderMeta
                  ? renderMeta.source === 'image'
                    ? `Loaded /certificate.jpg (${renderMeta.width} × ${renderMeta.height} px)`
                    : `Built-in fallback (${renderMeta.width} × ${renderMeta.height} px) — add public/certificate.jpg`
                  : 'Loading certificate template…'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Sample player name length"
              className="inline-flex rounded-full border border-[rgba(184,138,46,0.38)] bg-ivory-200/70 p-0.5"
            >
              <button
                type="button"
                onClick={() => setUseLongName(false)}
                className={`btn-press rounded-full px-3 py-1.5 text-xs font-semibold ${
                  !useLongName
                    ? 'bg-forest-900 text-ivory-50'
                    : 'text-forest-900 hover:bg-ivory-100'
                }`}
              >
                Short Name
              </button>
              <button
                type="button"
                onClick={() => setUseLongName(true)}
                className={`btn-press rounded-full px-3 py-1.5 text-xs font-semibold ${
                  useLongName
                    ? 'bg-forest-900 text-ivory-50'
                    : 'text-forest-900 hover:bg-ivory-100'
                }`}
              >
                32-Char Name
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowGuides((prev) => !prev)}
              aria-pressed={showGuides}
              className={`btn-press inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold ${
                showGuides
                  ? 'border-gold-600 bg-ivory-200 text-forest-900'
                  : 'border-[rgba(184,138,46,0.34)] bg-ivory-50 text-ink-muted hover:text-forest-900'
              }`}
            >
              <Crosshair className="h-3.5 w-3.5 text-gold-700" aria-hidden="true" />
              <span>{showGuides ? 'Guides On' : 'Guides Off'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex flex-1 flex-col gap-4 p-4 lg:flex-row lg:items-start lg:p-6">
        <section
          aria-label="Live certificate canvas"
          className="royal-card flex min-w-0 flex-1 flex-col items-center justify-center rounded-[20px] p-3 sm:p-5"
        >
          {!template && (
            <div className="flex aspect-[2400/1697] w-full max-w-4xl flex-col items-center justify-center gap-2 text-sm text-forest-900">
              <Loader2 className="h-6 w-6 animate-spin text-gold-600" aria-hidden="true" />
              <span>Loading template…</span>
            </div>
          )}

          <canvas
            ref={canvasRef}
            className={`max-h-[74vh] w-full max-w-5xl rounded-lg border border-[rgba(184,138,46,0.45)] object-contain shadow-[0_14px_34px_-16px_rgba(11,51,37,0.28)] ${
              template ? 'block' : 'hidden'
            }`}
          />

          {renderMeta && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 tabular-nums text-xs text-ink-muted">
              <span>
                Player: <strong className="text-forest-900">{samplePlayer.name}</strong>{' '}
                ({samplePlayer.name.length} chars)
              </span>
              <span>
                Points: <strong className="text-forest-900">{samplePlayer.points}</strong>
              </span>
              <span>
                Standing:{' '}
                <strong className="text-forest-900">{renderMeta.ordinalStanding}</strong>
              </span>
              <span className={renderMeta.nameWasShrunk ? 'font-semibold text-gold-700' : ''}>
                Name font: {renderMeta.nameFontSizePx}px
                {renderMeta.nameWasShrunk
                  ? ` (auto-shrunk from ${renderMeta.nameStartFontSizePx}px)`
                  : ''}
              </span>
            </div>
          )}
        </section>

        {/* Floating Warm-Cream Calibration Sidebar */}
        <aside
          aria-label="Coordinate sliders"
          className="royal-portal-card w-full shrink-0 rounded-[20px] p-4 lg:sticky lg:top-[76px] lg:w-[344px]"
        >
          <div
            role="tablist"
            aria-label="Certificate text fields"
            className="grid grid-cols-3 gap-1 rounded-xl border border-[rgba(184,138,46,0.3)] bg-ivory-200/70 p-1"
          >
            {FIELD_META.map((item) => {
              const selected = activeField === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveField(item.key)}
                  className={`btn-press rounded-lg px-2 py-2 text-xs font-semibold ${
                    selected
                      ? 'bg-forest-900 text-ivory-50 shadow-sm'
                      : 'text-forest-900 hover:bg-ivory-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <p className="mt-2.5 text-[11px] text-ink-muted">
            Target line: <span className="font-medium text-forest-900">{currentMeta.hint}</span>
          </p>

          <div className="mt-3.5 space-y-3 border-t border-[rgba(184,138,46,0.24)] pt-3.5">
            <SliderControl
              id={`${activeField}-x`}
              label="X Center (%)"
              valuePct={roundRatio(currentField.xCenter * 100, 2)}
              min={0}
              max={100}
              step={0.1}
              onChange={(v) => updateFieldProp(activeField, 'xCenter', v)}
            />

            <SliderControl
              id={`${activeField}-y`}
              label="Y Baseline (%)"
              valuePct={roundRatio(currentField.yBaseline * 100, 2)}
              min={0}
              max={100}
              step={0.1}
              onChange={(v) => updateFieldProp(activeField, 'yBaseline', v)}
            />

            <SliderControl
              id={`${activeField}-size`}
              label="Font Size (%)"
              valuePct={roundRatio(currentField.fontSize * 100, 2)}
              min={1}
              max={8}
              step={0.1}
              onChange={(v) => updateFieldProp(activeField, 'fontSize', v)}
            />

            <SliderControl
              id={`${activeField}-width`}
              label="Max Width (%)"
              valuePct={roundRatio(currentField.maxWidth * 100, 2)}
              min={5}
              max={90}
              step={0.5}
              onChange={(v) => updateFieldProp(activeField, 'maxWidth', v)}
            />
          </div>

          <div className="mt-4 flex gap-2 border-t border-[rgba(184,138,46,0.24)] pt-4">
            <button
              type="button"
              onClick={handleCopyConfig}
              className="btn-press inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-forest-900 px-3.5 text-[13px] font-semibold text-ivory-50 shadow-cta-forest hover:bg-forest-800"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
                  <span>Copy CERT_CONFIG</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset sliders"
              title="Reset sliders to saved defaults"
              className="btn-press inline-flex min-h-[44px] w-11 shrink-0 items-center justify-center rounded-full border border-[rgba(184,138,46,0.45)] bg-ivory-50 text-forest-900 hover:bg-ivory-200"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <details className="mt-3 rounded-xl border border-[rgba(184,138,46,0.3)] bg-white">
            <summary className="cursor-pointer select-none px-3 py-2 text-[11px] font-semibold text-forest-900 hover:bg-ivory-100">
              Preview JSON object
            </summary>
            <pre className="max-h-52 overflow-auto border-t border-[rgba(184,138,46,0.2)] p-3 text-[11px] leading-relaxed text-forest-900">
              {formattedJson}
            </pre>
          </details>
        </aside>
      </div>

      <Toast toast={toast} />
    </div>
  );
}
