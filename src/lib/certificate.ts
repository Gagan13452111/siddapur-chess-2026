import { jsPDF } from 'jspdf';
import { TOURNAMENT } from '../data/tournament';
import { formatOrdinal, sanitizeFileName, type PlayerRecord } from './players';

/**
 * Percentage-based coordinate configuration for stamping dynamic text onto
 * `/public/certificate.jpg` (at full original resolution).
 *
 * All values are normalized ratios (0..1) of the certificate image width/height,
 * so adjusting alignment for any scan resolution only requires editing this object.
 */
export interface FieldConfig {
  /** Horizontal center point (0..1 of canvas width) */
  xCenter: number;
  /** Baseline Y position (0..1 of canvas height) */
  yBaseline: number;
  /** Maximum allowed text width (0..1 of canvas width) before auto-shrinking */
  maxWidth: number;
  /** Starting font size (0..1 of canvas height) */
  fontSize: number;
  /** Minimum font size floor (0..1 of canvas height) when auto-shrinking */
  minFontSize: number;
}

export interface CertFieldsConfig {
  playerName: FieldConfig;
  points: FieldConfig;
  standing: FieldConfig;
}

export const CERT_CONFIG: {
  imageUrl: string;
  fallbackWidth: number;
  fallbackHeight: number;
  textColor: string;
  fontFamily: string;
  fontWeight: string;
  fontStyle: string;
  fields: CertFieldsConfig;
} = {
  imageUrl: '/certificate.jpg',
  fallbackWidth: 2400,
  fallbackHeight: 1697,
  textColor: '#0B1D3A',
  fontFamily: '"Plus Jakarta Sans", "Segoe UI", Arial, sans-serif',
  fontWeight: '700',
  fontStyle: 'normal',
  fields: {
    /** Line: "This is to certify that Mast./Kum./Mr./Mrs. ____________" (Y=716, X=1085..1741 on 2000x1414) */
    playerName: {
      xCenter: 0.7065,
      yBaseline: 0.5,
      maxWidth: 0.3185,
      fontSize: 0.0265,
      minFontSize: 0.015,
    },
    /** Line: "He/She has secured _____ points" (Y=1012, X=693..823 on 2000x1414) */
    points: {
      xCenter: 0.379,
      yBaseline: 0.7093,
      maxWidth: 0.0575,
      fontSize: 0.027,
      minFontSize: 0.018,
    },
    /** Line: "and was placed _____ ." (Y=1013, X=1449..1690 on 2000x1414) */
    standing: {
      xCenter: 0.7848,
      yBaseline: 0.71,
      maxWidth: 0.111,
      fontSize: 0.027,
      minFontSize: 0.018,
    },
  },
};

export interface CertificateRenderMeta {
  width: number;
  height: number;
  source: 'image' | 'fallback';
  nameFontSizePx: number;
  nameStartFontSizePx: number;
  nameWasShrunk: boolean;
  ordinalStanding: string;
}

export interface RenderedCertificate extends CertificateRenderMeta {
  dataUrl: string;
}

export type LoadedTemplate =
  | { kind: 'image'; image: HTMLImageElement; width: number; height: number }
  | { kind: 'fallback'; width: number; height: number };

let cachedTemplatePromise: Promise<LoadedTemplate> | null = null;
let fontReadyPromise: Promise<void> | null = null;

/**
 * Ensures the crisp upright bold sans-serif font is ready before drawing onto canvas,
 * falling back gracefully to Segoe UI / Arial if offline or blocked.
 */
export function ensureCertificateFont(): Promise<void> {
  if (!fontReadyPromise) {
    fontReadyPromise = (async () => {
      if (typeof document === 'undefined' || !('fonts' in document)) return;
      try {
        await Promise.race([
          document.fonts.load(
            `${CERT_CONFIG.fontStyle} ${CERT_CONFIG.fontWeight} 56px "Plus Jakarta Sans"`
          ),
          new Promise<void>((resolve) => window.setTimeout(resolve, 1800)),
        ]);
      } catch {
        // System sans-serif fallback handles offline environments seamlessly.
      }
    })();
  }
  return fontReadyPromise;
}

/**
 * Attempts to load `/certificate.jpg` at full original resolution.
 * Falls back to a high-res print-ready template canvas if the file is not placed yet.
 */
export function loadTemplate(): Promise<LoadedTemplate> {
  if (!cachedTemplatePromise) {
    cachedTemplatePromise = new Promise<LoadedTemplate>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';

      img.onload = () => {
        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
          resolve({
            kind: 'image',
            image: img,
            width: img.naturalWidth,
            height: img.naturalHeight,
          });
        } else {
          resolve({
            kind: 'fallback',
            width: CERT_CONFIG.fallbackWidth,
            height: CERT_CONFIG.fallbackHeight,
          });
        }
      };

      img.onerror = () => {
        resolve({
          kind: 'fallback',
          width: CERT_CONFIG.fallbackWidth,
          height: CERT_CONFIG.fallbackHeight,
        });
      };

      img.src = CERT_CONFIG.imageUrl;
    });
  }
  return cachedTemplatePromise;
}

/**
 * Allows retrying `/certificate.jpg` if the file is added later during the session.
 */
export function resetTemplateCache(): void {
  cachedTemplatePromise = null;
}

/**
 * Draws a crisp, print-ready fallback certificate template aligned exactly to
 * `CERT_CONFIG.fields` so the live engine is fully usable before `/public/certificate.jpg`
 * is dropped in.
 */
function drawFallbackTemplate(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  // Deep midnight navy outer frame
  ctx.fillStyle = '#061326';
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural chessboard tint along the navy border
  ctx.save();
  ctx.fillStyle = 'rgba(212, 175, 55, 0.045)';
  const tile = 64;
  for (let y = 0; y < height; y += tile) {
    for (let x = 0; x < width; x += tile) {
      if ((x / tile + y / tile) % 2 === 0) {
        ctx.fillRect(x, y, tile, tile);
      }
    }
  }
  ctx.restore();

  // Ivory parchment interior surface for crisp deep-navy (#0B1D3A) printed text
  const outerPad = width * 0.042;
  ctx.fillStyle = '#FBF9F2';
  ctx.fillRect(outerPad, outerPad, width - outerPad * 2, height - outerPad * 2);

  // Double metallic gold borders
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 10;
  ctx.strokeRect(
    outerPad + 10,
    outerPad + 10,
    width - (outerPad + 10) * 2,
    height - (outerPad + 10) * 2
  );

  ctx.strokeStyle = '#0B1D3A';
  ctx.lineWidth = 3;
  ctx.strokeRect(
    outerPad + 28,
    outerPad + 28,
    width - (outerPad + 28) * 2,
    height - (outerPad + 28) * 2
  );

  // Gold filigree corner accents
  const cornerLen = 78;
  const cOff = outerPad + 46;
  ctx.strokeStyle = '#C69C24';
  ctx.lineWidth = 5;
  const corners = [
    [cOff, cOff, 1, 1],
    [width - cOff, cOff, -1, 1],
    [cOff, height - cOff, 1, -1],
    [width - cOff, height - cOff, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * cornerLen);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * cornerLen, cy);
    ctx.stroke();
  }

  // Deep navy header banner
  const bannerW = width * 0.56;
  const bannerH = height * 0.068;
  const bannerX = (width - bannerW) / 2;
  const bannerY = height * 0.092;
  ctx.fillStyle = '#061326';
  ctx.fillRect(bannerX, bannerY, bannerW, bannerH);
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 3;
  ctx.strokeRect(bannerX, bannerY, bannerW, bannerH);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#E8C962';
  ctx.font = `700 ${Math.round(height * 0.025)}px "Cinzel", Georgia, serif`;
  ctx.fillText(
    TOURNAMENT.edition.toUpperCase(),
    width / 2,
    bannerY + bannerH * 0.52
  );

  // Subtitle
  ctx.fillStyle = '#0B1D3A';
  ctx.font = `600 ${Math.round(height * 0.024)}px "Cinzel", Georgia, serif`;
  ctx.fillText(TOURNAMENT.subtitle, width / 2, height * 0.215);

  ctx.fillStyle = '#334B6E';
  ctx.font = `500 ${Math.round(height * 0.0175)}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText(
    `${TOURNAMENT.date}   •   ${TOURNAMENT.venue}`,
    width / 2,
    height * 0.258
  );

  // Main Certificate Title
  ctx.fillStyle = '#0B1D3A';
  ctx.font = `700 ${Math.round(height * 0.064)}px "Cinzel", Georgia, serif`;
  ctx.fillText('CERTIFICATE', width / 2, height * 0.355);

  // Decorative gold rule beneath heading
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(width * 0.3, height * 0.402);
  ctx.lineTo(width * 0.7, height * 0.402);
  ctx.stroke();

  ctx.fillStyle = '#18B6E8';
  ctx.font = `700 ${Math.round(height * 0.02)}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText('OF PARTICIPATION & MERIT', width / 2, height * 0.432);

  // Printed certificate body wording with exact blank lines derived from CERT_CONFIG.fields
  const bodySize = Math.round(height * 0.0235);
  ctx.fillStyle = '#1C3050';
  ctx.font = `500 ${bodySize}px Georgia, "Times New Roman", serif`;
  ctx.textBaseline = 'alphabetic';

  // Line 1: "This is to certify that Mast./Kum./Mr./Mrs. ____________"
  const nameField = CERT_CONFIG.fields.playerName;
  const line1Y = height * nameField.yBaseline;
  const line1Start = width * (nameField.xCenter - nameField.maxWidth / 2) - 18;
  const line1End = width * (nameField.xCenter + nameField.maxWidth / 2) + 18;
  ctx.textAlign = 'right';
  ctx.fillText('This is to certify that Mast./Kum./Mr./Mrs.', line1Start - 16, line1Y);
  drawBlankLine(ctx, line1Start, line1End, line1Y + 8);

  // Line 2: "He/She has secured _____ points out of 9 rounds"
  const pointsField = CERT_CONFIG.fields.points;
  const line2Y = height * pointsField.yBaseline;
  const line2Start = width * (pointsField.xCenter - pointsField.maxWidth / 2) - 10;
  const line2End = width * (pointsField.xCenter + pointsField.maxWidth / 2) + 10;
  ctx.textAlign = 'right';
  ctx.fillText('He/She has secured', line2Start - 16, line2Y);
  drawBlankLine(ctx, line2Start, line2End, line2Y + 8);
  ctx.textAlign = 'left';
  ctx.fillText(
    `points out of ${TOURNAMENT.totalRounds} rounds`,
    line2End + 16,
    line2Y
  );

  // Line 3: "and was placed _____ ."
  const standingField = CERT_CONFIG.fields.standing;
  const line3Y = height * standingField.yBaseline;
  const line3Start = width * (standingField.xCenter - standingField.maxWidth / 2) - 10;
  const line3End = width * (standingField.xCenter + standingField.maxWidth / 2) + 10;
  ctx.textAlign = 'right';
  ctx.fillText('and was placed', line3Start - 16, line3Y);
  drawBlankLine(ctx, line3Start, line3End, line3Y + 8);
  ctx.textAlign = 'left';
  ctx.fillText('.', line3End + 12, line3Y);

  // Official event code stamp
  ctx.textAlign = 'center';
  ctx.fillStyle = '#536A8A';
  ctx.font = `500 ${Math.round(height * 0.0155)}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText(
    `FIDE Event ID: ${TOURNAMENT.eventCodes.fide}   •   KSCA: ${TOURNAMENT.eventCodes.ksca}   •   UKDCA: ${TOURNAMENT.eventCodes.ukdca}`,
    width / 2,
    height * 0.79
  );

  // Signature block
  const sigY = height * 0.875;
  ctx.strokeStyle = '#0B1D3A';
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(width * 0.14, sigY);
  ctx.lineTo(width * 0.38, sigY);
  ctx.moveTo(width * 0.62, sigY);
  ctx.lineTo(width * 0.86, sigY);
  ctx.stroke();

  ctx.fillStyle = '#0B1D3A';
  ctx.font = `700 ${Math.round(height * 0.02)}px "Cinzel", Georgia, serif`;
  ctx.fillText(TOURNAMENT.chiefArbiter, width * 0.26, sigY + height * 0.028);
  ctx.fillText('Organizing Committee', width * 0.74, sigY + height * 0.028);

  ctx.fillStyle = '#4B6282';
  ctx.font = `500 ${Math.round(height * 0.015)}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText('Chief Arbiter', width * 0.26, sigY + height * 0.05);
  ctx.fillText(
    'Vinayak Jewellers (Siddapur) & Bhat Chess School (Sirsi)',
    width * 0.74,
    sigY + height * 0.05
  );

  // Center seal medallion
  const sealX = width / 2;
  const sealY = height * 0.878;
  const sealR = height * 0.042;
  ctx.beginPath();
  ctx.arc(sealX, sealY, sealR, 0, Math.PI * 2);
  ctx.fillStyle = '#061326';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#D4AF37';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(sealX, sealY, sealR - 8, 0, Math.PI * 2);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
  ctx.stroke();

  ctx.fillStyle = '#E8C962';
  ctx.font = `700 ${Math.round(height * 0.014)}px "Cinzel", Georgia, serif`;
  ctx.fillText('OFFICIAL', sealX, sealY - 6);
  ctx.fillStyle = '#18B6E8';
  ctx.font = `600 ${Math.round(height * 0.013)}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText('2026', sealX, sealY + 14);
}

function drawBlankLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  x2: number,
  y: number
): void {
  ctx.save();
  ctx.strokeStyle = '#2B4263';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();
  ctx.restore();
}

/**
 * Stamps text centered on the target baseline using step-by-step auto-shrink
 * until `measureText(text).width <= maxWidthPx` (or `minFontSizePx` is reached).
 */
function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  field: FieldConfig,
  width: number,
  height: number
): { fontSizePx: number; startPx: number; wasShrunk: boolean } {
  const startPx = Math.round(height * field.fontSize);
  const minPx = Math.max(12, Math.round(height * field.minFontSize));
  const maxWidthPx = width * field.maxWidth;
  const xPx = width * field.xCenter;
  const yPx = height * field.yBaseline;

  let fontSizePx = startPx;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = CERT_CONFIG.textColor;

  while (fontSizePx > minPx) {
    ctx.font = `${CERT_CONFIG.fontStyle} ${CERT_CONFIG.fontWeight} ${fontSizePx}px ${CERT_CONFIG.fontFamily}`;
    if (ctx.measureText(text).width <= maxWidthPx) {
      break;
    }
    fontSizePx -= 1;
  }

  ctx.font = `${CERT_CONFIG.fontStyle} ${CERT_CONFIG.fontWeight} ${fontSizePx}px ${CERT_CONFIG.fontFamily}`;
  ctx.fillText(text, xPx, yPx, maxWidthPx);

  return { fontSizePx, startPx, wasShrunk: fontSizePx < startPx };
}

function drawCalibrationGuide(
  ctx: CanvasRenderingContext2D,
  field: FieldConfig,
  label: string,
  isActive: boolean,
  width: number,
  height: number
): void {
  const xCenter = width * field.xCenter;
  const yBaseline = height * field.yBaseline;
  const boxW = width * field.maxWidth;
  const boxH = height * field.fontSize * 1.15;
  const xLeft = xCenter - boxW / 2;
  const yTop = yBaseline - boxH * 0.86;

  ctx.save();
  const color = isActive ? '#18B6E8' : 'rgba(212, 175, 55, 0.72)';

  // Subtle translucent fill on active field box
  if (isActive) {
    ctx.fillStyle = 'rgba(24, 182, 232, 0.1)';
    ctx.fillRect(xLeft, yTop, boxW, boxH);
  }

  // Max-width bounding box
  ctx.strokeStyle = color;
  ctx.lineWidth = isActive ? 3 : 2;
  ctx.setLineDash([10, 6]);
  ctx.strokeRect(xLeft, yTop, boxW, boxH);

  // Baseline rule across max-width
  ctx.setLineDash([]);
  ctx.lineWidth = isActive ? 2.5 : 1.5;
  ctx.beginPath();
  ctx.moveTo(xLeft - 18, yBaseline);
  ctx.lineTo(xLeft + boxW + 18, yBaseline);
  ctx.stroke();

  // Center X tick crosshair
  ctx.beginPath();
  ctx.moveTo(xCenter, yTop - 16);
  ctx.lineTo(xCenter, yBaseline + 16);
  ctx.stroke();

  // Crisp small tag label
  const tagFontPx = Math.max(18, Math.round(height * 0.013));
  ctx.font = `700 ${tagFontPx}px "Plus Jakarta Sans", system-ui, sans-serif`;
  const tagText = label.toUpperCase();
  const tagPadX = 10;
  const tagW = ctx.measureText(tagText).width + tagPadX * 2;
  const tagH = tagFontPx + 10;
  const tagX = xLeft;
  const tagY = Math.max(4, yTop - tagH - 6);

  ctx.fillStyle = isActive ? '#0B2B45' : '#1E1A0C';
  ctx.fillRect(tagX, tagY, tagW, tagH);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(tagX, tagY, tagW, tagH);

  ctx.fillStyle = isActive ? '#89DEF9' : '#F3DE96';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(tagText, tagX + tagPadX, tagY + tagH / 2 + 1);

  ctx.restore();
}

export interface DrawCertificateOptions {
  fields?: CertFieldsConfig;
  showGuides?: boolean;
  activeGuideField?: keyof CertFieldsConfig | null;
}

/**
 * Synchronously draws a stamped certificate onto any provided `<canvas>` using an
 * already-loaded template — ideal for 60fps real-time calibration slider updates.
 */
export function drawCertificateToCanvas(
  canvas: HTMLCanvasElement,
  template: LoadedTemplate,
  player: PlayerRecord,
  options: DrawCertificateOptions = {}
): CertificateRenderMeta {
  const fields = options.fields ?? CERT_CONFIG.fields;

  if (canvas.width !== template.width) canvas.width = template.width;
  if (canvas.height !== template.height) canvas.height = template.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context.');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (template.kind === 'image') {
    ctx.drawImage(template.image, 0, 0, canvas.width, canvas.height);
  } else {
    drawFallbackTemplate(ctx, canvas.width, canvas.height);
  }

  const ordinalStanding = formatOrdinal(player.rank);

  if (options.showGuides) {
    const active = options.activeGuideField ?? null;
    drawCalibrationGuide(ctx, fields.playerName, 'Name', active === 'playerName', canvas.width, canvas.height);
    drawCalibrationGuide(ctx, fields.points, 'Points', active === 'points', canvas.width, canvas.height);
    drawCalibrationGuide(ctx, fields.standing, 'Standing', active === 'standing', canvas.width, canvas.height);
  }

  // Stamp the 3 dynamic text fields
  const nameResult = drawFittedText(ctx, player.name, fields.playerName, canvas.width, canvas.height);
  drawFittedText(ctx, player.points, fields.points, canvas.width, canvas.height);
  drawFittedText(ctx, ordinalStanding, fields.standing, canvas.width, canvas.height);

  return {
    width: canvas.width,
    height: canvas.height,
    source: template.kind,
    nameFontSizePx: nameResult.fontSizePx,
    nameStartFontSizePx: nameResult.startPx,
    nameWasShrunk: nameResult.wasShrunk,
    ordinalStanding,
  };
}

/**
 * Renders a player's stamped certificate onto an offscreen HTML5 `<canvas>` at full resolution.
 */
async function renderCertificateCanvas(
  player: PlayerRecord,
  options: DrawCertificateOptions = {}
): Promise<{
  canvas: HTMLCanvasElement;
  meta: CertificateRenderMeta;
}> {
  const [template] = await Promise.all([loadTemplate(), ensureCertificateFont()]);
  const canvas = document.createElement('canvas');
  const meta = drawCertificateToCanvas(canvas, template, player, options);
  return { canvas, meta };
}

/**
 * Generates a high-resolution PNG data URL and metadata for the preview modal.
 */
export async function generateCertificatePreview(
  player: PlayerRecord
): Promise<RenderedCertificate> {
  const { canvas, meta } = await renderCertificateCanvas(player);
  const dataUrl = canvas.toDataURL('image/png');
  return { dataUrl, ...meta };
}

/**
 * Triggers a client-side download of a Blob or ObjectURL.
 */
function triggerDownload(url: string, filename: string, revokeAfter = false): void {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  if (revokeAfter) {
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

/**
 * Exports the stamped full-res canvas into a crisp print-ready landscape PDF
 * sized proportionally to A4 landscape width (`841.89 pt`).
 */
export async function downloadCertificatePdf(player: PlayerRecord): Promise<string> {
  const { canvas } = await renderCertificateCanvas(player);
  const imgData = canvas.toDataURL('image/png');

  // Preserve exact aspect ratio while matching print-ready A4 landscape width (297mm ≈ 841.89pt)
  const pdfWidthPt = 841.89;
  const pdfHeightPt = pdfWidthPt * (canvas.height / canvas.width);

  const pdf = new jsPDF({
    orientation: canvas.width >= canvas.height ? 'landscape' : 'portrait',
    unit: 'pt',
    format: [pdfWidthPt, pdfHeightPt],
    compress: true,
  });

  pdf.addImage(imgData, 'PNG', 0, 0, pdfWidthPt, pdfHeightPt, undefined, 'FAST');

  const filename = `${sanitizeFileName(player.name)}_Certificate.pdf`;
  pdf.save(filename);
  return filename;
}

/**
 * Exports the stamped full-res canvas as a high-resolution PNG for WhatsApp / Instagram sharing.
 */
export async function downloadCertificatePng(player: PlayerRecord): Promise<string> {
  const { canvas } = await renderCertificateCanvas(player);
  const filename = `${sanitizeFileName(player.name)}_Certificate.png`;

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png')
  );

  if (blob) {
    const objectUrl = URL.createObjectURL(blob);
    triggerDownload(objectUrl, filename, true);
  } else {
    triggerDownload(canvas.toDataURL('image/png'), filename, false);
  }

  return filename;
}
