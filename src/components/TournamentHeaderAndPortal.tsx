import React, { useState } from 'react';
import {
  Search,
  Download,
  Calendar,
  MapPin,
  Award,
  Users,
  FileCheck,
  Menu,
  X,
  Crown,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { TOURNAMENT } from '../data/tournament';
import { LaurelWreath } from './ChessIcons';

export interface TournamentHeaderAndPortalProps {
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  onSearchSubmit?: (e: React.FormEvent<HTMLFormElement>) => void;
  brochureUrl?: string;
  isPendingResults?: boolean;
  inputRef?: React.RefObject<HTMLInputElement>;
  children?: React.ReactNode;
}

export default function TournamentHeaderAndPortal({
  searchQuery = '',
  onSearchChange = () => {},
  onSearchSubmit = (e) => e.preventDefault(),
  brochureUrl = '/brochure.pdf',
  isPendingResults = false,
  inputRef,
  children,
}: TournamentHeaderAndPortalProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroImgMissing, setHeroImgMissing] = useState(false);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F8F3E7] font-['Plus_Jakarta_Sans',sans-serif] text-[#14261E]">
      {/* ================= STICKY NAVBAR ================= */}
      <header className="sticky top-0 z-50 border-b border-[#E5D8BC] bg-[#FAF6EC]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-20 sm:px-6 lg:px-8">
          {/* Brand */}
          <a href="#home" className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0B3325] text-[#E6C775] shadow-sm">
              <Crown className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="truncate border-l border-[#D8C7A4] pl-3 leading-tight">
              <div className="truncate font-['Cinzel',serif] text-sm font-bold text-[#0B3325] sm:text-base">
                Shankar Shet Memorial
              </div>
              <div className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#5C584F] sm:text-[10px]">
                FIDE Rated Rapid Chess Tournament
              </div>
            </div>
          </a>

          {/* Desktop Nav */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-8 text-sm font-medium text-[#2A3B33] lg:flex"
          >
            <a
              href="#home"
              className="border-b-2 border-[#C59B38] pb-1 font-semibold text-[#0B3325]"
            >
              Home
            </a>
            <a href="#tournament-info" className="transition-colors hover:text-[#0B3325]">
              Tournament
            </a>
            <a href="#podium-section" className="transition-colors hover:text-[#0B3325]">
              Results
            </a>
            <a href="#certificates" className="transition-colors hover:text-[#0B3325]">
              Certificates
            </a>
            <a href="#tournament-info" className="transition-colors hover:text-[#0B3325]">
              Downloads
            </a>
          </nav>

          {/* Desktop CTA */}
          <div className="hidden lg:block">
            <a
              href={brochureUrl}
              download="Shankar_Shet_Memorial_2026_Brochure.pdf"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#C59B38]/40 bg-[#0B3325] px-5 py-2.5 text-sm font-medium text-[#FAF6EC] shadow-sm transition-colors hover:bg-[#134735]"
            >
              <Download className="h-4 w-4 text-[#E0BC63]" aria-hidden="true" />
              Download Brochure
            </a>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg p-2 text-[#0B3325] hover:bg-[#EFE6D2] lg:hidden"
            aria-label="Toggle Menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Menu className="h-6 w-6" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="space-y-3 border-t border-[#E5D8BC] bg-[#FAF6EC] px-4 py-4 shadow-lg lg:hidden">
            {[
              { label: 'Home', href: '#home' },
              { label: 'Tournament', href: '#tournament-info' },
              { label: 'Results', href: '#podium-section' },
              { label: 'Certificates', href: '#certificates' },
              { label: 'Downloads', href: '#tournament-info' },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block border-b border-[#EFE6D2] py-2 text-sm font-medium text-[#0B3325]"
              >
                {item.label}
              </a>
            ))}
            <a
              href={brochureUrl}
              download="Shankar_Shet_Memorial_2026_Brochure.pdf"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg border border-[#C59B38] bg-[#0B3325] py-3 text-sm font-semibold text-[#FAF6EC]"
            >
              <Download className="h-4 w-4 text-[#E0BC63]" aria-hidden="true" />
              Download Brochure
            </a>
          </div>
        )}
      </header>

      {/* ================= HERO SECTION ================= */}
      <section
        id="home"
        className="relative overflow-hidden bg-[#EFE3CA]"
        style={{
          backgroundImage:
            'linear-gradient(180deg, #FBF7EE 0%, #F5ECDC 52%, #EFE3CA 100%)',
        }}
      >
        {/* Subtle Chessboard Pattern (Top-Left, softly masked) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 h-60 w-60 opacity-[0.065] sm:h-72 sm:w-72"
          style={{
            backgroundImage:
              'linear-gradient(45deg, #8C7343 25%, transparent 25%), linear-gradient(-45deg, #8C7343 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #8C7343 75%), linear-gradient(-45deg, transparent 75%, #8C7343 75%)',
            backgroundSize: '42px 42px',
            backgroundPosition: '0 0, 0 21px, 21px -21px, -21px 0px',
            maskImage: 'radial-gradient(circle at top left, black 18%, transparent 72%)',
            WebkitMaskImage:
              'radial-gradient(circle at top left, black 18%, transparent 72%)',
          }}
        />

        {/* DESKTOP Right-Side Curved Photo Panel */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-[42%] bg-[#0B3325] lg:block"
        >
          <div className="relative h-full w-full">
            {!heroImgMissing && (
              <img
                src="/hero-chess.jpg"
                alt="Gold and black chess pieces"
                onError={() => setHeroImgMissing(true)}
                className="h-full w-full object-cover object-[60%_28%]"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B3325]/20 via-transparent to-[#0B3325]/15" />
            <svg
              viewBox="0 0 120 600"
              preserveAspectRatio="none"
              className="absolute inset-y-0 -left-0.5 h-full w-28"
            >
              <defs>
                <linearGradient id="seamCreamGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#F4EBDA" />
                  <stop offset="52%" stopColor="#F2E7D3" />
                  <stop offset="100%" stopColor="#EDE2CA" />
                </linearGradient>
              </defs>
              <path d="M0,0 L120,0 C75,180 40,420 0,600 Z" fill="url(#seamCreamGrad)" />
              <path
                d="M120,0 C75,180 40,420 0,600"
                fill="none"
                stroke="#C59B38"
                strokeWidth="5"
              />
            </svg>
          </div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-3 pt-6 sm:px-6 sm:pb-6 sm:pt-10 lg:px-8 lg:pb-28 lg:pt-14">
          <div className="text-center lg:w-[55%]">
            <p className="font-['Cinzel',serif] text-xs font-bold uppercase tracking-[0.22em] text-[#1A3327] sm:text-sm">
              5th Late Shri.
            </p>

            <h1 className="mt-1 font-['Cinzel',serif] text-[2.05rem] font-extrabold leading-[1.06] tracking-[0.03em] text-[#0B3325] min-[400px]:text-[2.3rem] sm:text-5xl xl:text-[3.6rem]">
              SHANKAR SHET
            </h1>

            {/* — MEMORIAL — */}
            <div className="mx-auto mt-1.5 flex max-w-[290px] items-center justify-center gap-3 sm:max-w-none sm:gap-4">
              <span
                className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent to-[#C59B38] sm:w-24 sm:flex-none"
                aria-hidden="true"
              />
              <span className="font-['Cinzel',serif] text-[15px] font-semibold tracking-[0.3em] text-[#14261E] sm:text-2xl sm:tracking-[0.35em]">
                MEMORIAL
              </span>
              <span
                className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent to-[#C59B38] sm:w-24 sm:flex-none"
                aria-hidden="true"
              />
            </div>

            {/* Forest Green Hexagonal Ribbon + Detailed Antique-Gold Laurels */}
            <div className="mt-4 flex items-center justify-center gap-1.5 sm:mt-5 sm:gap-3">
              <LaurelWreath className="h-12 w-7 shrink-0 text-[#C59B38] sm:h-14 sm:w-8" />

              <div className="royal-ribbon-wrap max-w-[78vw] shadow-[0_8px_20px_-10px_rgba(11,51,37,0.45)] sm:max-w-none">
                <div className="royal-ribbon-inner px-4 py-2 text-center sm:px-7 sm:py-2.5">
                  <span className="block font-['Cinzel',serif] text-[10.5px] font-semibold uppercase leading-snug tracking-[0.07em] text-[#FAF6EC] min-[400px]:text-[11px] sm:whitespace-nowrap sm:text-xs xl:text-sm">
                    1st Open FIDE Rated
                    <br className="sm:hidden" />
                    <span className="hidden sm:inline"> </span>
                    Rapid Chess Tournament 2026
                  </span>
                </div>
              </div>

              <LaurelWreath
                flip
                className="h-12 w-7 shrink-0 text-[#C59B38] sm:h-14 sm:w-8"
              />
            </div>

            {/* Single-Row Metadata Bar (Desktop) */}
            <div className="mt-7 hidden items-center justify-center gap-4 text-xs text-[#2A3B33] lg:flex xl:gap-5 xl:text-[13px]">
              <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
                <Calendar className="h-4 w-4 shrink-0 text-[#B88A2E]" aria-hidden="true" />
                <span className="font-medium">27 December 2026</span>
              </div>
              <span className="h-7 w-px shrink-0 bg-[#D4C3A1]" aria-hidden="true" />
              <div className="flex items-center gap-2 text-left leading-tight">
                <MapPin className="h-4 w-4 shrink-0 text-[#B88A2E]" aria-hidden="true" />
                <span className="font-medium">
                  Raghavendra Kalyana Mantapa,
                  <br />
                  Siddapur, Karnataka
                </span>
              </div>
              <span className="h-7 w-px shrink-0 bg-[#D4C3A1]" aria-hidden="true" />
              <div className="flex shrink-0 items-center gap-2 text-left leading-tight">
                <Crown className="h-4 w-4 shrink-0 text-[#B88A2E]" aria-hidden="true" />
                <span className="font-medium">
                  FIDE Rated Rapid
                  <br />
                  9 Rounds
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* MOBILE / TABLET: Crisp Centered Rectangular Chess Photo Banner */}
        <div
          aria-hidden="true"
          className="relative mt-2 w-full overflow-hidden border-y-[3px] border-[#C59B38] bg-[#0B3325] lg:hidden"
        >
          <div className="relative aspect-[4/3] w-full max-h-[340px] sm:aspect-[16/10]">
            {!heroImgMissing && (
              <img
                src="/hero-chess.jpg"
                alt="Gold and black chess pieces"
                onError={() => setHeroImgMissing(true)}
                className="h-full w-full object-cover object-[88%_50%]"
              />
            )}
          </div>
        </div>
      </section>

      {/* ================= FLOATING E-CERTIFICATE PORTAL CARD ================= */}
      <section
        id="certificates"
        className="relative z-20 mx-auto mt-5 max-w-4xl scroll-mt-24 px-4 sm:mt-6 sm:px-6 lg:-mt-20"
      >
        <div className="rounded-2xl border border-[#DFD1B3] bg-[#FFFDF8] p-5 shadow-[0_14px_40px_rgba(11,51,37,0.10)] sm:p-8">
          {/* Card Heading */}
          <div className="flex items-center justify-center gap-3 sm:gap-4">
            <span className="h-[1px] w-8 bg-[#C59B38] sm:w-20" aria-hidden="true" />
            <h2 className="whitespace-nowrap text-center font-['Cinzel',serif] text-[1.22rem] font-bold text-[#0B3325] min-[400px]:text-xl sm:text-3xl">
              E&#8209;Certificate Portal
            </h2>
            <span className="h-[1px] w-8 bg-[#C59B38] sm:w-20" aria-hidden="true" />
          </div>

          {isPendingResults ? (
            <div className="mt-2 flex flex-col items-center text-center">
              <p className="text-balance text-[13.5px] leading-relaxed text-[#5C584F] sm:text-base">
                Official standings and <span className="whitespace-nowrap">E&#8209;Certificates</span> will be available here after Round 9 concludes.
              </p>

              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#C59B38]/60 bg-[#FAF6EC] px-4 py-1.5 text-xs font-semibold text-[#0B3325]">
                <Clock className="h-3.5 w-3.5 text-[#B88A2E]" aria-hidden="true" />
                <span>Final results to be announced</span>
              </div>

              <a
                href={TOURNAMENT.chessResultsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#0B3325] px-7 text-sm font-semibold text-[#FAF6EC] shadow-sm hover:bg-[#134735] sm:w-auto sm:text-[15px]"
              >
                <span>Follow Live Pairings (Chess-Results)</span>
                <ExternalLink className="h-4 w-4 shrink-0 text-[#E0BC63]" aria-hidden="true" />
              </a>
            </div>
          ) : (
            <>
              <p className="mt-2 text-balance text-center text-[13.5px] leading-relaxed text-[#5C584F] sm:text-base">
                Search by Player Name to download your{' '}
                <span className="whitespace-nowrap">E&#8209;Certificate</span>
              </p>

              {/* Search Form (16px font on mobile prevents iOS auto-zoom) */}
              <form onSubmit={onSearchSubmit} className="mt-4 flex flex-col gap-3 sm:mt-5 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7A7467]"
                    aria-hidden="true"
                  />
                  <input
                    ref={inputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Enter Player Name"
                    autoComplete="off"
                    spellCheck={false}
                    enterKeyHint="search"
                    className="min-h-[48px] w-full rounded-xl border border-[#D8C9AA] bg-[#FAF6EC]/70 pl-12 pr-11 text-base text-[#14261E] placeholder-[#7A7467] focus:border-[#0B3325] focus:outline-none focus:ring-2 focus:ring-[#C59B38]/50 [&::-webkit-search-cancel-button]:hidden"
                  />
                  {searchQuery.trim().length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        onSearchChange('');
                        inputRef?.current?.focus();
                      }}
                      aria-label="Clear search"
                      className="absolute right-1.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[#5C584F] hover:bg-[#EFE6D2] hover:text-[#0B3325]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  className="min-h-[48px] cursor-pointer rounded-xl bg-[#0B3325] px-8 text-base font-semibold text-[#FAF6EC] shadow-sm transition-colors hover:bg-[#134735]"
                >
                  Search
                </button>
              </form>
            </>
          )}
        </div>

        {/* 4 Highlight Badges (4-col strip on Desktop, 2x2 cards on Mobile) */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-6 sm:gap-4 lg:grid-cols-4">
          {[
            { icon: Award, line1: 'FIDE Rated', line2: 'Tournament' },
            { icon: Users, line1: '200+', line2: 'Participants' },
            { icon: Crown, line1: '9 Rounds', line2: 'Rapid Format' },
            { icon: FileCheck, line1: 'Digital', line2: 'Certificates' },
          ].map(({ icon: Icon, line1, line2 }) => (
            <div
              key={line1}
              className="flex items-center justify-start gap-2.5 rounded-xl border border-[#E5D8BC] bg-[#FFFDF8]/90 px-3 py-2.5 sm:gap-3 sm:p-3.5 lg:justify-center lg:rounded-none lg:border-0 lg:border-r lg:bg-transparent lg:px-4 lg:py-2 lg:last:border-r-0"
            >
              <Icon
                className="h-6 w-6 shrink-0 stroke-[1.75] text-[#B88A2E] sm:h-7 sm:w-7"
                aria-hidden="true"
              />
              <div className="text-xs font-semibold leading-tight text-[#14261E] sm:text-sm">
                <div>{line1}</div>
                <div className="font-medium text-[#5C584F]">{line2}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile Full-Width Gold-Bordered Brochure CTA */}
        <div className="mt-4 sm:mt-5 lg:hidden">
          <a
            href={brochureUrl}
            download="Shankar_Shet_Memorial_2026_Brochure.pdf"
            className="flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-full border-2 border-[#C59B38] bg-[#0B3325] font-semibold text-[#FAF6EC] shadow-md transition-colors hover:bg-[#134735]"
          >
            <Download className="h-5 w-5 text-[#E0BC63]" aria-hidden="true" />
            Download Brochure
          </a>
        </div>
      </section>

      {/* ================= EXISTING RESULTS / PODIUM / SCHEDULE ================= */}
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
