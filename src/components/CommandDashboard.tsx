import { useState, type MouseEvent } from 'react';
import { Calendar, Check, Copy, RotateCcw } from 'lucide-react';
import type {
  ClanConfigData,
  LiveClanMember,
  LiveClanProject,
  LiveTournament,
} from '../services/clanFirestore';
import { projectToCalcSpec } from '../services/clanFirestore';
import { HERO_CITADEL_IMAGE } from '../utils/clanImages';
import type { DailyChallenge } from '../utils/dailySync';
import {
  calculateProjectProgressFromSpec,
  type ProjectSlotItem,
} from '../utils/minecraftCalc';
import {
  PixelAvatarTile,
  PixelChestIcon,
  PixelDiamondIcon,
  PixelEmeraldIcon,
  PixelGoldIngotIcon,
  PixelIronIngotIcon,
  PixelNetheriteBlockIcon,
  PixelObsidianIcon,
  PixelPickaxeIcon,
  PixelRedstoneDustIcon,
  PixelScrollIcon,
  PixelShieldHeartIcon,
  PixelSwordIcon,
  PixelTntIcon,
  PixelTrophyIcon,
} from './MinecraftPixelArt';
import { AmbientParticles } from './AmbientParticles';
import { VoxelTorchIcon } from './VoxelIcons';
import type { ActiveTab } from './Header';

interface CommandDashboardProps {
  ambiance: 'torch' | 'soul';
  onChangeAmbiance: (mode: 'torch' | 'soul') => void;
  config: ClanConfigData;
  dailyChallenge: DailyChallenge;
  tournaments: LiveTournament[];
  projects: LiveClanProject[];
  members: LiveClanMember[];
  isAdmin: boolean;
  serverStatus: { online: boolean; playersOnline: number; playersMax: number } | null;
  onContributeProjectSlot: (projectId: string, itemId: string, delta: number) => Promise<void>;
  onResetProject: (projectId: string) => Promise<void>;
  onNavigateTab: (tab: ActiveTab) => void;
  onOpenJoinModal: (tournamentId: string) => void;
  onOpenBracketModal: (tournament: LiveTournament) => void;
}

function MaterialIcon({ iconKey }: { iconKey: ProjectSlotItem['iconKey'] }) {
  switch (iconKey) {
    case 'netherite':
      return <PixelNetheriteBlockIcon className="h-7 w-7" />;
    case 'diamond':
      return <PixelDiamondIcon className="h-7 w-7" />;
    case 'gold':
      return <PixelGoldIngotIcon className="h-7 w-7" />;
    case 'emerald':
      return <PixelEmeraldIcon className="h-7 w-7" />;
    case 'obsidian':
      return <PixelObsidianIcon className="h-7 w-7" />;
    case 'iron':
      return <PixelIronIngotIcon className="h-7 w-7" />;
    case 'redstone':
      return <PixelRedstoneDustIcon className="h-7 w-7" />;
  }
}

export function CommandDashboard({
  ambiance,
  onChangeAmbiance,
  config,
  dailyChallenge,
  tournaments,
  projects,
  members,
  isAdmin,
  serverStatus,
  onContributeProjectSlot,
  onResetProject,
  onNavigateTab,
  onOpenJoinModal,
  onOpenBracketModal,
}: CommandDashboardProps) {
  const [copiedIp, setCopiedIp] = useState(false);
  const [copiedDiscord, setCopiedDiscord] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id ?? 'faro-netherite-4');
  const [projectNotice, setProjectNotice] = useState('');
  const [spotlight, setSpotlight] = useState({ x: 35, y: 40 });
  const [imgError, setImgError] = useState(false);

  const featuredTournament = tournaments[0];
  const activeProject = projects.find((p) => p.id === selectedProjectId) ?? projects[0];
  const progress = calculateProjectProgressFromSpec(projectToCalcSpec(activeProject));
  const missingItems = progress.rows.filter((r) => r.missing > 0);

  const handleCopyIp = async () => {
    try {
      await navigator.clipboard?.writeText(config.serverIp);
    } catch {
      // ignore clipboard restrictions
    }
    setCopiedIp(true);
    window.setTimeout(() => setCopiedIp(false), 2200);
  };

  const handleCopyDiscord = async () => {
    try {
      await navigator.clipboard?.writeText(config.discordInvite);
    } catch {
      // ignore
    }
    setCopiedDiscord(true);
    window.setTimeout(() => setCopiedDiscord(false), 2200);
  };

  const handleIncrementSlot = async (itemId: string) => {
    if (!activeProject) return;
    await onContributeProjectSlot(activeProject.id, itemId, 16);
    if (!isAdmin) {
      setProjectNotice('Simulación local. Solo los administradores guardan cambios oficiales.');
      window.setTimeout(() => setProjectNotice(''), 3500);
    }
  };

  const handleResetProjectClick = async () => {
    if (!activeProject) return;
    await onResetProject(activeProject.id);
  };

  const handleHeroMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlight({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  const ipStatusText = copiedIp
    ? 'Lista para conectar'
    : serverStatus?.online
      ? `[EN LÍNEA: ${serverStatus.playersOnline}/${serverStatus.playersMax}]`
      : '[SERVIDOR ACTIVO · CLIC COPIAR]';

  return (
    <div className="mx-auto max-w-[1380px] px-3 py-4 sm:px-5 lg:py-5">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* LEFT / MAIN COLUMN (8 cols) */}
        <div className="flex flex-col gap-4 lg:col-span-8">
          {/* HERO BANNER */}
          <section
            onMouseMove={handleHeroMove}
            className="mc-panel relative overflow-hidden"
          >
            <div className="shader-godrays absolute inset-0" aria-hidden="true" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(480px circle at ${spotlight.x}% ${spotlight.y}%, var(--shader-primary-soft), transparent 65%)`,
              }}
            />
            <AmbientParticles ambiance={ambiance} />

            <div className="relative z-10 grid grid-cols-1 items-stretch md:grid-cols-12">
              {/* Fortress Visual Left */}
              <div className="relative min-h-[210px] border-b-2 border-[#14171C] bg-[#12161B] md:col-span-5 md:border-r-2 md:border-b-0">
                {!imgError ? (
                  <img
                    src={HERO_CITADEL_IMAGE}
                    alt="Fortaleza Bastión Obsidiana iluminada con faros de luz"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover md:min-h-[268px]"
                  />
                ) : (
                  <div className="flex h-full min-h-[240px] items-center justify-center bg-[#151920] p-6">
                    <PixelTrophyIcon className="h-12 w-12 text-amber-400" />
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#20242B]/90"
                />

                {/* Shader Ambiance Switcher inside Hero Corner */}
                <div
                  role="group"
                  aria-label="Iluminación shader"
                  className="absolute bottom-2.5 left-2.5 flex items-center gap-1 border border-black/80 bg-[#181C22]/90 p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => onChangeAmbiance('torch')}
                    className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold whitespace-nowrap shrink-0 ${
                      ambiance === 'torch'
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <VoxelTorchIcon className="h-3 w-3" />
                    Antorcha
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeAmbiance('soul')}
                    className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold whitespace-nowrap shrink-0 ${
                      ambiance === 'soul'
                        ? 'bg-teal-400 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <VoxelTorchIcon className="h-3 w-3" />
                    Almas
                  </button>
                </div>
              </div>

              {/* Hero Copy & Dual Beveled CTAs Right */}
              <div className="flex flex-col justify-between bg-gradient-to-br from-[#232830]/95 via-[#1C2027]/95 to-[#16191F]/95 p-5 sm:p-6 md:col-span-7">
                <div>
                  <h1
                    className="font-display text-3xl font-extrabold tracking-tight text-amber-300 drop-shadow-[0_3px_0_rgba(0,0,0,0.9)] sm:text-4xl"
                    style={{ textWrap: 'balance' }}
                  >
                    {config.heroTitle}
                  </h1>
                  <p className="mt-2 text-xs font-medium text-slate-300 sm:text-sm">
                    {config.heroSubtitle}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenJoinModal(featuredTournament?.id ?? 'copa-obsidiana-uhc')
                      }
                      className="mc-btn-gold enchant-glint inline-flex items-center gap-2 px-4 py-2.5 font-display text-xs font-extrabold tracking-wide whitespace-nowrap shrink-0"
                    >
                      <PixelSwordIcon className="h-4 w-4" />
                      <span>INSCRIPCIÓN TORNEO</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigateTab('calculadora')}
                      className="mc-btn-diamond enchant-glint inline-flex items-center gap-2 px-4 py-2.5 font-display text-xs font-extrabold tracking-wide whitespace-nowrap shrink-0"
                    >
                      <PixelPickaxeIcon className="h-4 w-4" />
                      <span>CALCULADORA DE CRAFTEO</span>
                    </button>
                  </div>
                </div>

                {/* 3 Clan Hero Stats */}
                <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-3.5 text-xs">
                  <div className="flex items-center gap-2">
                    <PixelChestIcon className="h-5 w-5 shrink-0" />
                    <div>
                      <p className="text-[11px] text-slate-400">Miembros</p>
                      <p className="font-mono font-bold text-white tabular-nums">
                        {config.activeMembersCount}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <PixelTrophyIcon className="h-5 w-5 shrink-0" />
                    <div>
                      <p className="text-[11px] text-slate-400">Torneos</p>
                      <p className="font-mono font-bold text-white tabular-nums">
                        {tournaments.length} Activos
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <PixelObsidianIcon className="h-5 w-5 shrink-0" />
                    <div>
                      <p className="text-[11px] text-slate-400">Victoria Clan</p>
                      <p className="font-mono font-bold text-amber-300 tabular-nums">
                        #1 Rango
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* RETO DIARIO AUTOMÁTICO / ADMIN */}
          <section
            aria-label="Reto diario del clan"
            className="mc-panel flex flex-wrap items-center justify-between gap-3 border-amber-500/30 bg-[#1B1F27] px-4 py-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="mc-slot-dark flex h-10 w-10 shrink-0 items-center justify-center">
                <Calendar className="h-5 w-5 text-amber-300" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="font-display font-extrabold tracking-wide text-amber-300">
                    RETO DEL DÍA ({dailyChallenge.date})
                  </span>
                  <span className="font-mono text-emerald-300">
                    {dailyChallenge.source === 'admin' ? 'Edición Comandante' : 'Rotación Diaria'}
                  </span>
                </div>
                <p className="truncate text-xs font-semibold text-white sm:text-sm">
                  {dailyChallenge.title}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <p className="text-[11px] text-slate-400">Recompensa</p>
              <p className="font-mono text-xs font-bold text-amber-200">{dailyChallenge.reward}</p>
            </div>
          </section>

          {/* BOTTOM-LEFT 2-COLUMN SPLIT: TORNEOS & REGLAS */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* TORNEOS & COMPETICIÓN (Obsidian & Gold Frame) */}
            <section className="mc-obsidian-frame flex flex-col justify-between p-4">
              <div>
                <div className="border-b border-purple-500/30 pb-2 text-center">
                  <h2 className="font-display text-base font-extrabold tracking-wide text-amber-200">
                    TORNEOS & COMPETICIÓN
                  </h2>
                </div>

                <div className="mt-3 flex items-center justify-center gap-2 border border-amber-500/40 bg-[#2A1D12]/80 px-3 py-1.5 text-center">
                  <PixelTrophyIcon className="h-4 w-4 shrink-0" />
                  <span className="truncate font-display text-xs font-bold text-amber-200">
                    TORNEO ACTUAL: {featuredTournament?.title.toUpperCase()}
                  </span>
                </div>

                {/* Live Bracket Schematic */}
                <div className="mt-3 border border-purple-500/25 bg-[#0D0A14] p-3.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono text-slate-400">
                      {featuredTournament?.status ?? 'Llave Semifinal'}
                    </span>
                    <span className="font-mono font-bold text-red-400">
                      {featuredTournament?.registeredTeams.length ?? 0}/{featuredTournament?.maxTeams ?? 16} ESCUADRAS
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-5 items-center gap-2 text-center">
                    {/* Left Semifinalists */}
                    <div className="space-y-3">
                      <div className="mc-slot-dark flex items-center justify-center p-1.5">
                        <PixelObsidianIcon className="h-5 w-5" />
                      </div>
                      <div className="mc-slot-dark flex items-center justify-center p-1.5">
                        <PixelDiamondIcon className="h-5 w-5" />
                      </div>
                    </div>

                    {/* Left Redstone Connector */}
                    <div className="flex flex-col items-center gap-1">
                      <div className="h-0.5 w-full bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.8)]" />
                      <span className="font-mono text-[10px] text-red-300">Nether</span>
                    </div>

                    {/* Center Prize Node */}
                    <div className="flex flex-col items-center gap-1">
                      <div className="flex items-center gap-1.5 border border-amber-500/40 bg-[#1B1626] px-2 py-1.5">
                        <PixelChestIcon className="h-5 w-5" />
                        <PixelEmeraldIcon className="h-5 w-5" />
                      </div>
                    </div>

                    {/* Right Connector */}
                    <div className="flex flex-col items-center gap-1">
                      <div className="h-0.5 w-full bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.8)]" />
                      <span className="font-mono text-[10px] text-cyan-300">End</span>
                    </div>

                    {/* Right Semifinalists */}
                    <div className="space-y-3">
                      <div className="mc-slot-dark flex items-center justify-center p-1.5">
                        <PixelNetheriteBlockIcon className="h-5 w-5" />
                      </div>
                      <div className="mc-slot-dark flex items-center justify-center p-1.5">
                        <PixelGoldIngotIcon className="h-5 w-5" />
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-center text-xs font-semibold text-emerald-300">
                    Premio: {featuredTournament?.prize}
                  </p>

                  {/* VS Avatar Strip */}
                  <div className="mt-3 flex items-center justify-between gap-1 border-t border-white/10 pt-2.5">
                    <div className="flex items-center gap-1">
                      {[0, 1, 2, 3].map((v) => (
                        <PixelAvatarTile key={v} variant={v} className="h-5 w-5 border border-black" />
                      ))}
                    </div>
                    <span className="font-display text-xs font-extrabold text-amber-300">VS</span>
                    <div className="flex items-center gap-1">
                      {[4, 5, 1, 2].map((v, i) => (
                        <PixelAvatarTile key={i} variant={v} className="h-5 w-5 border border-black" />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => featuredTournament && onOpenBracketModal(featuredTournament)}
                  className="mc-btn-stone flex-1 py-2 text-xs font-bold"
                >
                  Ver Bracket / Llaves
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('torneos')}
                  className="mc-btn-stone-active flex-1 py-2 text-xs font-bold"
                >
                  Todos los Torneos
                </button>
              </div>
            </section>

            {/* REGLAS Y CÓDIGO DE HONOR (Oak + Aged Parchment) */}
            <section className="mc-oak-plank flex flex-col justify-between border-2 border-[#231910] p-3">
              <div>
                <h2 className="pb-2 text-center font-display text-base font-extrabold tracking-wide text-amber-100 drop-shadow-[0_1px_0_rgba(0,0,0,0.9)]">
                  REGLAS Y CÓDIGO DE HONOR
                </h2>

                <div className="mc-parchment p-3.5">
                  <div className="flex items-center justify-center gap-2 border border-[#A68254] bg-[#D9BE8F]/70 px-3 py-1.5">
                    <PixelScrollIcon className="h-4 w-4 shrink-0" />
                    <span className="font-display text-xs font-extrabold tracking-wide text-[#3B2613]">
                      LEYES DEL CLAN (CÓDIGO DE HONOR)
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="flex items-start gap-2 border border-[#B99667] bg-[#F7EEDB] p-2.5">
                      <PixelSwordIcon className="mt-0.5 h-5 w-5 shrink-0" />
                      <div>
                        <p className="font-display text-xs font-extrabold text-[#2E1E0F]">
                          I. JUEGO LIMPIO
                        </p>
                        <p className="text-[11px] leading-tight text-[#5E462F]">
                          No Hacks, No X-Ray
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 border border-[#B99667] bg-[#F7EEDB] p-2.5">
                      <PixelShieldHeartIcon className="mt-0.5 h-5 w-5 shrink-0" />
                      <div>
                        <p className="font-display text-xs font-extrabold text-[#2E1E0F]">
                          II. RESPETO MUTUO
                        </p>
                        <p className="text-[11px] leading-tight text-[#5E462F]">
                          No toxicidad ni insultos
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 border border-[#B99667] bg-[#F7EEDB] p-2.5">
                      <PixelTntIcon className="mt-0.5 h-5 w-5 shrink-0" />
                      <div>
                        <p className="font-display text-xs font-extrabold text-[#2E1E0F]">
                          III. NO GRIEFING
                        </p>
                        <p className="text-[11px] leading-tight text-[#5E462F]">
                          Respeto a construcciones
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 border border-[#B99667] bg-[#F7EEDB] p-2.5">
                      <PixelTrophyIcon className="mt-0.5 h-5 w-5 shrink-0" />
                      <div>
                        <p className="font-display text-xs font-extrabold text-[#2E1E0F]">
                          IV. LEALTAD
                        </p>
                        <p className="text-[11px] leading-tight text-[#5E462F]">
                          Participar en eventos
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigateTab('reglas')}
                className="mc-btn-stone-active mt-3 flex w-full items-center justify-center gap-2 py-2 text-xs font-bold"
              >
                <PixelScrollIcon className="h-4 w-4" />
                <span>Leer Reglamento Completo y Mods</span>
              </button>
            </section>
          </div>
        </div>

        {/* RIGHT SIDEBAR COLUMN (4 cols) */}
        <aside className="flex flex-col gap-4 lg:col-span-4">
          {/* IP Status & Join CTA Bar */}
          <div className="mc-panel flex items-stretch gap-2 p-2.5">
            <button
              type="button"
              onClick={handleCopyIp}
              aria-label="Copiar dirección IP del servidor"
              className="flex flex-1 items-center gap-2.5 border border-white/10 bg-[#171A20] px-3 py-2 text-left hover:border-emerald-400/50"
            >
              <PixelEmeraldIcon className="h-5 w-5 shrink-0" />
              <div className="min-w-0">
                <p className="truncate font-mono text-xs font-semibold text-white">
                  {copiedIp ? 'IP Copiada al portapapeles' : `IP: ${config.serverIp}`}
                </p>
                <p className="font-mono text-[11px] text-emerald-400 tabular-nums">
                  {ipStatusText}
                </p>
              </div>
              {copiedIp ? (
                <Check className="ml-auto h-3.5 w-3.5 shrink-0 text-emerald-400" />
              ) : (
                <Copy className="ml-auto h-3.5 w-3.5 shrink-0 text-slate-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                onOpenJoinModal(featuredTournament?.id ?? 'copa-obsidiana-uhc')
              }
              className="mc-btn-emerald enchant-glint px-3.5 py-2 font-display text-xs font-extrabold whitespace-nowrap shrink-0"
            >
              ¡UNIRSE AL CLAN!
            </button>
          </div>

          {/* CALCULADORA DE PROYECTOS & CONSTRUCCIÓN (Minecraft Inventory UI) */}
          <section className="mc-panel flex flex-col">
            <div className="mc-oak-plank flex items-center justify-between gap-2 px-3.5 py-2">
              <div className="flex items-center gap-2">
                <PixelPickaxeIcon className="h-4 w-4 shrink-0" />
                <h2 className="font-display text-xs font-extrabold tracking-wide text-amber-100">
                  CALCULADORA DE PROYECTOS & CONSTRUCCIÓN
                </h2>
              </div>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => void handleResetProjectClick()}
                  aria-label="Reiniciar aportes del proyecto"
                  className="text-amber-200/80 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="p-3.5">
              <label htmlFor="dash-project-select" className="block text-xs text-slate-300">
                Proyecto:
              </label>
              <select
                id="dash-project-select"
                value={activeProject?.id ?? ''}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="mt-1 w-full border-2 border-[#14171C] bg-[#363B44] px-3 py-2 font-display text-xs font-bold text-white focus:border-amber-400 focus:outline-none"
              >
                {projects.map((proj) => (
                  <option key={proj.id} value={proj.id}>
                    {proj.name}
                  </option>
                ))}
              </select>

              {projectNotice && (
                <p className="mt-2 border border-amber-500/40 bg-amber-950/40 px-2.5 py-1.5 text-[11px] text-amber-200">
                  {projectNotice}
                </p>
              )}

              {/* Authentic Minecraft Recessed Inventory Slots */}
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <p className="mb-1.5 text-[11px] font-semibold text-slate-300">
                    Requerido:
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {progress.rows.map((item) => (
                      <div
                        key={`req-${item.id}`}
                        title={item.label}
                        className="mc-slot relative flex h-14 items-center justify-center"
                      >
                        <MaterialIcon iconKey={item.iconKey} />
                        <span className="absolute right-1 bottom-0.5 font-mono text-[11px] font-extrabold text-white drop-shadow-[0_1px_1px_rgba(0,0,0,1)] tabular-nums">
                          {item.required.toLocaleString('es-ES')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 text-[11px] font-semibold text-slate-300">
                    Aportados (clic +16):
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {progress.rows.map((item) => (
                      <button
                        key={`contrib-${item.id}`}
                        type="button"
                        onClick={() => void handleIncrementSlot(item.id)}
                        aria-label={`Aportar 16 de ${item.label}, actual ${item.contributed}`}
                        className="mc-slot relative flex h-14 items-center justify-center hover:brightness-110 active:scale-[0.97]"
                      >
                        <MaterialIcon iconKey={item.iconKey} />
                        <span className="absolute right-1 bottom-0.5 font-mono text-[11px] font-extrabold text-amber-200 drop-shadow-[0_1px_1px_rgba(0,0,0,1)] tabular-nums">
                          {item.contributed.toLocaleString('es-ES')}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Resource Progress XP Bar */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300">Progreso de recursos</span>
                  <span
                    data-testid="project-progress-pct"
                    className="font-mono font-bold text-lime-300 tabular-nums"
                  >
                    {progress.completionPercent}% Completado
                  </span>
                </div>
                <div className="mt-1.5 h-3.5 w-full border-2 border-black bg-[#171A1F] p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-lime-500 via-emerald-400 to-amber-400 transition-all duration-300"
                    style={{ width: `${progress.completionPercent}%` }}
                  />
                </div>
              </div>

              {/* Missing Resources List */}
              <div className="mt-3 border-t border-white/10 pt-2.5 text-xs">
                <p className="font-semibold text-slate-300">Faltan:</p>
                {missingItems.length === 0 ? (
                  <p className="mt-1 font-mono font-bold text-emerald-400">
                    Proyecto completado al 100%
                  </p>
                ) : (
                  <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-slate-200 tabular-nums">
                    {missingItems.map((m) => (
                      <span key={m.id} className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                        <span className="font-bold text-amber-300">{m.missing}</span>
                        <span>{m.label}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onNavigateTab('calculadora')}
                className="mc-btn-stone-active mt-4 flex w-full items-center justify-center gap-2 py-2.5 font-display text-xs font-bold"
              >
                <PixelPickaxeIcon className="h-4 w-4" />
                <span>CALCULAR MATERIALES Y PORTALES</span>
              </button>
            </div>
          </section>

          {/* XP Counter & Redstone Node + Discord + Mini Chat */}
          <div className="mc-panel p-3.5">
            <div className="mb-3 flex items-center gap-3">
              <span className="font-mono text-xs font-extrabold text-lime-400">XP</span>
              <div className="redstone-wire h-1 flex-1" />
              <span className="font-mono text-xs font-bold text-lime-300 tabular-nums">
                (2,450)
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleCopyDiscord}
                className="flex flex-col items-center justify-center border-2 border-[#232854] bg-gradient-to-b from-[#4F5BD5] to-[#3B44A8] px-3 py-3 text-center text-white hover:brightness-110"
              >
                <span className="font-display text-xs font-extrabold">
                  {copiedDiscord ? 'INVITACIÓN COPIADA' : 'ÚNETE AL DISCORD'}
                </span>
                <span className="mt-0.5 font-mono text-[11px] text-indigo-100 tabular-nums">
                  {config.discordInvite}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('foro')}
                className="border-2 border-[#14171C] bg-[#161A20] p-2 text-left hover:border-amber-400/50"
              >
                <p className="font-mono text-[10px] font-bold text-amber-300">
                  Actividad del Clan
                </p>
                <div className="mt-1.5 space-y-1">
                  {members.slice(0, 3).map((m, idx) => (
                    <div key={m.id} className="flex items-center gap-1.5 text-[11px]">
                      <PixelAvatarTile variant={idx} className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate font-mono text-slate-200">{m.ign}</span>
                      <span className="ml-auto font-mono text-[10px] text-emerald-400">
                        LVL {m.level}
                      </span>
                    </div>
                  ))}
                </div>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
