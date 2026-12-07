import { useState, type MouseEvent } from 'react';
import { Check, Copy, ArrowRight } from 'lucide-react';
import { CLAN_INFO } from '../data/clanData';
import { HERO_CITADEL_IMAGE } from '../utils/clanImages';
import { AmbientParticles } from './AmbientParticles';
import { VoxelTorchIcon } from './VoxelIcons';

interface HeroSectionProps {
  ambiance: 'torch' | 'soul';
  onChangeAmbiance: (mode: 'torch' | 'soul') => void;
  totalRegistrations: number;
}

export function HeroSection({
  ambiance,
  onChangeAmbiance,
  totalRegistrations,
}: HeroSectionProps) {
  const [copiedIp, setCopiedIp] = useState(false);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 38 });
  const [imgError, setImgError] = useState(false);

  const handleCopyIp = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(CLAN_INFO.serverIp);
      }
      setCopiedIp(true);
      window.setTimeout(() => setCopiedIp(false), 2400);
    } catch {
      setCopiedIp(true);
      window.setTimeout(() => setCopiedIp(false), 2400);
    }
  };

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpotlight({ x, y });
  };

  return (
    <section
      id="inicio"
      onMouseMove={handleMouseMove}
      className="relative scroll-mt-20 overflow-hidden border-b border-white/10 bg-[#0B0E11]"
    >
      {/* Background Voxel Grid & Shader Volumetric Lighting */}
      <div className="voxel-grid-bg absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="shader-godrays absolute inset-0" aria-hidden="true" />

      {/* Interactive Torchlight / Soul Lantern Cursor Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(560px circle at ${spotlight.x}% ${spotlight.y}%, var(--shader-primary-soft), transparent 65%)`,
        }}
      />

      <AmbientParticles ambiance={ambiance} />

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-10 pb-12 sm:px-6 lg:pt-14 lg:pb-16">
        {/* Lighting Ambiance Switcher (Placed inside Hero Workspace Bar, never in Header) */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex flex-col gap-1 text-xs text-slate-400 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <span>{CLAN_INFO.version}</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span>{CLAN_INFO.region}</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="font-mono text-slate-300">{CLAN_INFO.discordInvite}</span>
          </div>

          <div
            role="group"
            aria-label="Iluminación ambiental"
            className="inline-flex items-center gap-1 rounded-sm border border-white/10 bg-[#12171D] p-1"
          >
            <button
              type="button"
              onClick={() => onChangeAmbiance('torch')}
              className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                ambiance === 'torch'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <VoxelTorchIcon className="h-3.5 w-3.5" />
              Antorcha Ámbar
            </button>
            <button
              type="button"
              onClick={() => onChangeAmbiance('soul')}
              className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                ambiance === 'soul'
                  ? 'bg-teal-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <VoxelTorchIcon className="h-3.5 w-3.5" />
              Fuego de Almas
            </button>
          </div>
        </div>

        {/* Hero Split Grid */}
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs font-medium tracking-wide text-[var(--shader-primary)]">
                Comunidad competitiva e ingeniería técnica
              </p>
              <h1
                className="mt-3 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.35rem] lg:leading-[1.06]"
                style={{ textWrap: 'balance' }}
              >
                Forja tu leyenda en la ciudadela de obsidiana
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
                Organizamos torneos semanales de PvP, UHC y Redstone bajo un reglamento transparente.
                Planifica portales del Nether, calcula materiales de construcción y registra tu escuadra en segundos.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#torneos"
                className="enchant-glint inline-flex items-center gap-2 rounded-sm bg-[var(--shader-primary)] px-5 py-3 text-sm font-semibold text-slate-950 transition-transform duration-150 hover:brightness-110 active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                Explorar Torneos
                <ArrowRight className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={handleCopyIp}
                aria-label="Copiar dirección IP del servidor"
                className="inline-flex items-center gap-2.5 rounded-sm border border-white/15 bg-[#12171D] px-4 py-3 font-mono text-xs font-medium text-slate-100 transition-colors hover:border-[var(--shader-primary)]/60 hover:bg-[#171E26] whitespace-nowrap shrink-0"
              >
                {copiedIp ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    <span>IP Copiada: {CLAN_INFO.serverIp}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-[var(--shader-primary)]" />
                    <span>Copiar IP: {CLAN_INFO.serverIp}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="deepslate-elevated relative h-full min-h-[260px] overflow-hidden rounded-sm">
              {!imgError ? (
                <img
                  src={HERO_CITADEL_IMAGE}
                  alt="Ciudadela de obsidiana iluminada con faros de luz y antorchas en Minecraft"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover lg:min-h-[360px]"
                />
              ) : (
                <div className="flex h-full min-h-[300px] flex-col items-center justify-center bg-gradient-to-br from-[#161C24] via-[#0F141A] to-[#0B0E11] p-8 text-center">
                  <VoxelTorchIcon className="h-10 w-10 text-[var(--shader-primary)]" />
                  <p className="mt-3 font-display text-lg font-semibold text-white">
                    Bastión Obsidiana
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    Ciudadela principal del clan
                  </p>
                </div>
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0E11]/90 via-[#0B0E11]/20 to-transparent"
              />
              <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200">
                <span className="font-medium">Sector Central · Spawn Protegido</span>
                <span className="font-mono text-slate-300 tabular-nums">X: 0 · Y: 72 · Z: 0</span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Clan Metric Strip Below Hero Split */}
        <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-white/10 bg-white/10 lg:grid-cols-4">
          <div className="bg-[#10151B] px-5 py-4">
            <p className="text-xs text-slate-400">Miembros verificados</p>
            <p className="mt-1 font-display text-2xl font-bold text-white tabular-nums">
              {CLAN_INFO.activeMembers}
            </p>
          </div>
          <div className="bg-[#10151B] px-5 py-4">
            <p className="text-xs text-slate-400">Torneos disputados</p>
            <p className="mt-1 font-display text-2xl font-bold text-white tabular-nums">
              {CLAN_INFO.tournamentsHosted}
            </p>
          </div>
          <div className="bg-[#10151B] px-5 py-4">
            <p className="text-xs text-slate-400">Escuadras inscritas</p>
            <p className="mt-1 font-display text-2xl font-bold text-[var(--shader-primary)] tabular-nums">
              {totalRegistrations}
            </p>
          </div>
          <div className="bg-[#10151B] px-5 py-4">
            <p className="text-xs text-slate-400">Rendimiento del nodo</p>
            <p className="mt-1 font-display text-2xl font-bold text-white tabular-nums">
              20.0 TPS
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
