import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  Calendar,
  Check,
  Database,
  LogIn,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  UserPlus,
} from 'lucide-react';
import type {
  ClanMember,
  ModPolicy,
  ModVerdict,
  RuleCategory,
  RuleEntry,
  TournamentMatch,
} from '../data/clanData';
import type {
  AdminEmailEntry,
  ClanConfigData,
  LiveClanMember,
  LiveClanProject,
  LiveTournament,
} from '../services/clanFirestore';
import {
  getTodayIsoDate,
  isValidIgn,
  sanitizeIdSlug,
  type TournamentStatus,
} from '../utils/dailySync';

type AdminSubTab =
  | 'general'
  | 'torneos'
  | 'reglas'
  | 'mods'
  | 'proyectos'
  | 'miembros'
  | 'admins';

interface AdminPanelSectionProps {
  user: User | null;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  hasRemoteSeed: boolean;
  config: ClanConfigData;
  tournaments: LiveTournament[];
  rules: RuleEntry[];
  mods: ModPolicy[];
  projects: LiveClanProject[];
  members: LiveClanMember[];
  adminEmails: AdminEmailEntry[];
  onSignIn: () => Promise<void>;
  onSeedDatabase: () => Promise<void>;
  onRefreshData: () => Promise<void>;
  onSaveConfig: (next: ClanConfigData) => Promise<void>;
  onSaveTournament: (
    id: string,
    payload: Omit<LiveTournament, 'id' | 'registeredTeams'>
  ) => Promise<void>;
  onDeleteTournament: (id: string) => Promise<void>;
  onSaveRule: (rule: RuleEntry) => Promise<void>;
  onDeleteRule: (id: string) => Promise<void>;
  onSaveMod: (mod: ModPolicy) => Promise<void>;
  onDeleteMod: (id: string) => Promise<void>;
  onSaveProject: (project: LiveClanProject) => Promise<void>;
  onSaveMember: (memberId: string, member: ClanMember) => Promise<void>;
  onDeleteMember: (memberId: string) => Promise<void>;
  onAddAdminEmail: (email: string, label: string) => Promise<void>;
  onRemoveAdminEmail: (email: string) => Promise<void>;
}

const IMAGE_PRESETS = [
  { label: 'Arena PvP Obsidiana', path: '/src/assets/images/tournament_pvp_arena_1796660834606.jpg' },
  { label: 'Ciudadela del End', path: '/src/assets/images/tournament_end_citadel_1796660834980.jpg' },
  { label: 'Forja Redstone', path: '/src/assets/images/tournament_redstone_forge_1796660837819.jpg' },
  { label: 'Fortaleza Central', path: '/src/assets/images/hero_obsidian_citadel_1796660834734.jpg' },
];

export function AdminPanelSection({
  user,
  isAdmin,
  isSuperAdmin,
  hasRemoteSeed,
  config,
  tournaments,
  rules,
  mods,
  projects,
  members,
  adminEmails,
  onSignIn,
  onSeedDatabase,
  onRefreshData,
  onSaveConfig,
  onSaveTournament,
  onDeleteTournament,
  onSaveRule,
  onDeleteRule,
  onSaveMod,
  onDeleteMod,
  onSaveProject,
  onSaveMember,
  onDeleteMember,
  onAddAdminEmail,
  onRemoveAdminEmail,
}: AdminPanelSectionProps) {
  const [subTab, setSubTab] = useState<AdminSubTab>('general');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  // General & Daily Challenge Form State
  const [cfgDraft, setCfgDraft] = useState<ClanConfigData>(config);

  // Tournament Editor State
  const [editingTourneyId, setEditingTourneyId] = useState<string>('');
  const [tTitle, setTTitle] = useState('');
  const [tCategory, setTCategory] = useState<LiveTournament['category']>('PvP / UHC');
  const [tStatus, setTStatus] = useState<TournamentStatus>('Inscripciones abiertas');
  const [tStartDate, setTStartDate] = useState(getTodayIsoDate());
  const [tDateLabel, setTDateLabel] = useState('');
  const [tFormat, setTFormat] = useState('');
  const [tPrize, setTPrize] = useState('');
  const [tMaxTeams, setTMaxTeams] = useState(16);
  const [tDescription, setTDescription] = useState('');
  const [tImagePath, setTImagePath] = useState(IMAGE_PRESETS[0].path);
  const [tBracket, setTBracket] = useState<TournamentMatch[]>([]);

  // Rule Editor State
  const [editingRuleId, setEditingRuleId] = useState('');
  const [rChapter, setRChapter] = useState('');
  const [rCategory, setRCategory] = useState<Exclude<RuleCategory, 'Todas'>>('Convivencia');
  const [rTitle, setRTitle] = useState('');
  const [rSummary, setRSummary] = useState('');
  const [rSanction, setRSanction] = useState('');
  const [rDetailsText, setRDetailsText] = useState('');

  // Mod Editor State
  const [editingModId, setEditingModId] = useState('');
  const [mName, setMName] = useState('');
  const [mCategory, setMCategory] = useState('');
  const [mVerdict, setMVerdict] = useState<ModVerdict>('Permitido');
  const [mNote, setMNote] = useState('');

  // Member Editor State
  const [editingMemberId, setEditingMemberId] = useState('');
  const [memIgn, setMemIgn] = useState('');
  const [memRole, setMemRole] = useState<ClanMember['role']>('Vanguardia');
  const [memSquad, setMemSquad] = useState('');
  const [memLevel, setMemLevel] = useState(10);
  const [memSpecialty, setMemSpecialty] = useState('');
  const [memStatus, setMemStatus] = useState<ClanMember['status']>('Conectado');

  // Admin Emails Editor State
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminLabel, setNewAdminLabel] = useState('');

  const notifyOk = (text: string) => {
    setErrorMsg('');
    setStatusMsg(text);
    window.setTimeout(() => setStatusMsg(''), 3500);
  };

  const runAction = async (fn: () => Promise<void>, okText: string) => {
    setBusy(true);
    setErrorMsg('');
    try {
      await fn();
      notifyOk(okText);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo completar la operación.');
    } finally {
      setBusy(false);
    }
  };

  const loadTourneyIntoForm = (t: LiveTournament) => {
    setEditingTourneyId(t.id);
    setTTitle(t.title);
    setTCategory(t.category);
    setTStatus(t.status);
    setTStartDate(t.startDateIso || getTodayIsoDate());
    setTDateLabel(t.dateLabel);
    setTFormat(t.format);
    setTPrize(t.prize);
    setTMaxTeams(t.maxTeams);
    setTDescription(t.description);
    setTImagePath(t.imagePath || IMAGE_PRESETS[0].path);
    setTBracket(t.bracket ?? []);
  };

  const resetTourneyForm = () => {
    setEditingTourneyId('');
    setTTitle('');
    setTCategory('PvP / UHC');
    setTStatus('Inscripciones abiertas');
    setTStartDate(getTodayIsoDate());
    setTDateLabel('');
    setTFormat('');
    setTPrize('');
    setTMaxTeams(16);
    setTDescription('');
    setTImagePath(IMAGE_PRESETS[0].path);
    setTBracket([]);
  };

  const loadRuleIntoForm = (r: RuleEntry) => {
    setEditingRuleId(r.id);
    setRChapter(r.chapter);
    setRCategory(r.category);
    setRTitle(r.title);
    setRSummary(r.summary);
    setRSanction(r.sanction);
    setRDetailsText(r.details.join('\n'));
  };

  const resetRuleForm = () => {
    setEditingRuleId('');
    setRChapter('');
    setRCategory('Convivencia');
    setRTitle('');
    setRSummary('');
    setRSanction('');
    setRDetailsText('');
  };

  const loadModIntoForm = (m: ModPolicy) => {
    setEditingModId(m.id);
    setMName(m.name);
    setMCategory(m.category);
    setMVerdict(m.verdict);
    setMNote(m.note);
  };

  const resetModForm = () => {
    setEditingModId('');
    setMName('');
    setMCategory('');
    setMVerdict('Permitido');
    setMNote('');
  };

  const loadMemberIntoForm = (m: LiveClanMember) => {
    setEditingMemberId(m.id);
    setMemIgn(m.ign);
    setMemRole(m.role);
    setMemSquad(m.squad);
    setMemLevel(m.level);
    setMemSpecialty(m.specialty);
    setMemStatus(m.status);
  };

  const resetMemberForm = () => {
    setEditingMemberId('');
    setMemIgn('');
    setMemRole('Vanguardia');
    setMemSquad('');
    setMemLevel(10);
    setMemSpecialty('');
    setMemStatus('Conectado');
  };

  if (!user) {
    return (
      <section className="mx-auto max-w-[1380px] px-3 py-6 sm:px-5">
        <div className="mc-panel mx-auto max-w-xl p-8 text-center">
          <Shield className="mx-auto h-10 w-10 text-amber-400" />
          <h2 className="mt-3 font-display text-2xl font-bold text-white">
            Acceso Exclusivo de Administradores
          </h2>
          <p className="mt-2 text-sm text-slate-300">
            Solo las cuentas autorizadas por la comandancia pueden acceder a la gestión del clan.
          </p>
          <button
            type="button"
            onClick={() => void onSignIn()}
            className="mc-btn-gold enchant-glint mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-extrabold"
          >
            <LogIn className="h-4 w-4" />
            Conectar con Google
          </button>
        </div>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="mx-auto max-w-[1380px] px-3 py-6 sm:px-5">
        <div className="mc-panel mx-auto max-w-xl p-8 text-center">
          <Shield className="mx-auto h-10 w-10 text-red-400" />
          <h2 className="mt-3 font-display text-2xl font-bold text-white">
            Acceso Restringido a Administradores
          </h2>
          <p className="mt-2 text-sm text-slate-300">
            Tu cuenta (<span className="font-mono text-white">{user.email}</span>) no figura en la lista de administradores autorizados para editar datos del clan.
          </p>
        </div>
      </section>
    );
  }

  const handleSaveConfigSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runAction(() => onSaveConfig(cfgDraft), 'Configuración general y reto del día actualizados en Firestore.');
  };

  const handleSaveTournamentSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (tTitle.trim().length < 3 || tDescription.trim().length < 8) {
      setErrorMsg('Completa el título (mín. 3 letras) y la descripción (mín. 8 letras).');
      return;
    }
    const id = editingTourneyId || sanitizeIdSlug(tTitle);
    const summary = tBracket
      .map((m) => `${m.round}: ${m.teamA} vs ${m.teamB}`)
      .slice(0, 2)
      .join(' | ');
    void runAction(async () => {
      await onSaveTournament(id, {
        title: tTitle.trim(),
        category: tCategory,
        status: tStatus,
        dateLabel: tDateLabel.trim() || tStartDate,
        startDateIso: tStartDate,
        format: tFormat.trim() || 'Escuadras 4v4',
        prize: tPrize.trim() || 'Premio oficial del clan',
        maxTeams: Number(tMaxTeams) || 16,
        description: tDescription.trim(),
        imagePath: tImagePath,
        bracketSummary: summary || undefined,
        bracket: tBracket,
      });
      resetTourneyForm();
    }, 'Torneo guardado en la base de datos.');
  };

  const handleSaveRuleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (rChapter.trim().length < 3 || rTitle.trim().length < 3 || rSummary.trim().length < 5) {
      setErrorMsg('Completa capítulo, título y resumen de la norma.');
      return;
    }
    const details = rDetailsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const id = editingRuleId || sanitizeIdSlug(rChapter);
    void runAction(async () => {
      await onSaveRule({
        id,
        chapter: rChapter.trim(),
        category: rCategory,
        title: rTitle.trim(),
        summary: rSummary.trim(),
        sanction: rSanction.trim() || 'Advertencia del consejo',
        details: details.length > 0 ? details : [rSummary.trim()],
      });
      resetRuleForm();
    }, 'Reglamento actualizado en Firestore.');
  };

  const handleSaveModSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mName.trim().length < 2 || mNote.trim().length < 4) {
      setErrorMsg('Completa el nombre del mod y la observación técnica.');
      return;
    }
    const id = editingModId || sanitizeIdSlug(mName);
    void runAction(async () => {
      await onSaveMod({
        id,
        name: mName.trim(),
        category: mCategory.trim() || 'Utilidad',
        verdict: mVerdict,
        note: mNote.trim(),
      });
      resetModForm();
    }, 'Política de mod guardada.');
  };

  const handleSaveMemberSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isValidIgn(memIgn)) {
      setErrorMsg('Introduce un IGN válido (3 a 16 caracteres alfanuméricos o guion bajo).');
      return;
    }
    const id = editingMemberId || sanitizeIdSlug(memIgn);
    void runAction(async () => {
      await onSaveMember(id, {
        ign: memIgn.trim(),
        role: memRole,
        squad: memSquad.trim() || 'Sin escuadra',
        level: Math.max(1, Math.min(500, Number(memLevel) || 1)),
        specialty: memSpecialty.trim() || 'Supervivencia',
        status: memStatus,
      });
      resetMemberForm();
    }, 'Miembro guardado en el directorio.');
  };

  const handleAddAdminSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = newAdminEmail.trim().toLowerCase();
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(cleanEmail)) {
      setErrorMsg('Introduce un correo electrónico de Google válido.');
      return;
    }
    void runAction(async () => {
      await onAddAdminEmail(cleanEmail, newAdminLabel.trim() || 'Administrador');
      setNewAdminEmail('');
      setNewAdminLabel('');
    }, `Permiso de administrador concedido a ${cleanEmail}.`);
  };

  const subTabs: Array<[AdminSubTab, string]> = [
    ['general', 'General y Reto Diario'],
    ['torneos', `Torneos (${tournaments.length})`],
    ['reglas', `Reglas (${rules.length})`],
    ['mods', `Mods (${mods.length})`],
    ['proyectos', `Proyectos (${projects.length})`],
    ['miembros', `Miembros (${members.length})`],
  ];
  if (isSuperAdmin) {
    subTabs.push(['admins', `Administradores (${adminEmails.length + 1})`]);
  }

  return (
    <section className="mx-auto max-w-[1380px] px-3 py-6 sm:px-5">
      <div className="mc-panel p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-4 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-semibold text-amber-400">
              Centro de Control Solo Administradores · {user.email}
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-white">
              Gestión Diaria del Clan
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!hasRemoteSeed && (
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  void runAction(
                    onSeedDatabase,
                    'Datos iniciales sincronizados en Firestore correctamente.'
                  )
                }
                className="mc-btn-emerald inline-flex items-center gap-2 px-3.5 py-2 text-xs font-extrabold disabled:opacity-60"
              >
                <Database className="h-3.5 w-3.5" />
                Cargar datos iniciales en Firestore
              </button>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={() =>
                void runAction(onRefreshData, 'Datos recargados desde Firestore.')
              }
              className="mc-btn-stone inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold disabled:opacity-60"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Sincronizar
            </button>
          </div>
        </div>

        {statusMsg && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 border border-emerald-500/40 bg-emerald-950/40 px-4 py-2.5 text-xs font-semibold text-emerald-200"
          >
            <Check className="h-4 w-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 border border-red-500/40 bg-red-950/40 px-4 py-2.5 text-xs text-red-200"
          >
            {errorMsg}
          </div>
        )}

        {/* Sub-navigation */}
        <div className="mt-5 flex flex-wrap gap-2 border-b border-white/10 pb-4">
          {subTabs.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`px-3.5 py-2 text-xs font-bold ${
                subTab === id ? 'mc-btn-stone-active' : 'mc-btn-stone'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* SUBTAB 1: GENERAL & RETO DIARIO */}
        {subTab === 'general' && (
          <form onSubmit={handleSaveConfigSubmit} className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="deepslate-surface space-y-4 p-5">
              <h3 className="font-display text-lg font-bold text-white">
                Portada y Conexión del Servidor
              </h3>

              <div>
                <label htmlFor="cfg-hero-title" className="block text-xs text-slate-300">
                  Título principal (Hero)
                </label>
                <input
                  id="cfg-hero-title"
                  type="text"
                  value={cfgDraft.heroTitle}
                  onChange={(e) => setCfgDraft({ ...cfgDraft, heroTitle: e.target.value })}
                  className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="cfg-hero-sub" className="block text-xs text-slate-300">
                  Subtítulo descriptivo
                </label>
                <input
                  id="cfg-hero-sub"
                  type="text"
                  value={cfgDraft.heroSubtitle}
                  onChange={(e) => setCfgDraft({ ...cfgDraft, heroSubtitle: e.target.value })}
                  className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="cfg-ip" className="block text-xs text-slate-300">
                    IP del Servidor Minecraft
                  </label>
                  <input
                    id="cfg-ip"
                    type="text"
                    value={cfgDraft.serverIp}
                    onChange={(e) => setCfgDraft({ ...cfgDraft, serverIp: e.target.value })}
                    className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 font-mono text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cfg-discord" className="block text-xs text-slate-300">
                    Invitación Discord
                  </label>
                  <input
                    id="cfg-discord"
                    type="text"
                    value={cfgDraft.discordInvite}
                    onChange={(e) => setCfgDraft({ ...cfgDraft, discordInvite: e.target.value })}
                    className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 font-mono text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cfg-members" className="block text-xs text-slate-300">
                  Contador de miembros activos
                </label>
                <input
                  id="cfg-members"
                  type="number"
                  min={1}
                  value={cfgDraft.activeMembersCount}
                  onChange={(e) =>
                    setCfgDraft({ ...cfgDraft, activeMembersCount: Number(e.target.value) || 1 })
                  }
                  className="mt-1 w-44 border-2 border-[#14171C] bg-[#13161B] px-3 py-2 font-mono text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="deepslate-surface flex flex-col justify-between space-y-4 p-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 font-display text-lg font-bold text-amber-300">
                    <Calendar className="h-4 w-4" />
                    Reto Diario del Clan
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCfgDraft({ ...cfgDraft, dailyChallengeDate: getTodayIsoDate() })}
                    className="mc-btn-stone px-2.5 py-1 text-[11px] font-bold"
                  >
                    Fijar fecha de hoy
                  </button>
                </div>

                <p className="text-xs text-slate-400">
                  Si la fecha coincide con el día actual, este reto reemplaza la rotación automática. Al cambiar de día, el sitio rota automáticamente si no publicas uno nuevo.
                </p>

                <div>
                  <label htmlFor="cfg-daily-title" className="block text-xs text-slate-300">
                    Misión del día
                  </label>
                  <input
                    id="cfg-daily-title"
                    type="text"
                    value={cfgDraft.dailyChallengeTitle}
                    onChange={(e) =>
                      setCfgDraft({ ...cfgDraft, dailyChallengeTitle: e.target.value })
                    }
                    className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cfg-daily-reward" className="block text-xs text-slate-300">
                      Recompensa
                    </label>
                    <input
                      id="cfg-daily-reward"
                      type="text"
                      value={cfgDraft.dailyChallengeReward}
                      onChange={(e) =>
                        setCfgDraft({ ...cfgDraft, dailyChallengeReward: e.target.value })
                      }
                      className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="cfg-daily-date" className="block text-xs text-slate-300">
                      Fecha activa (YYYY-MM-DD)
                    </label>
                    <input
                      id="cfg-daily-date"
                      type="date"
                      value={cfgDraft.dailyChallengeDate}
                      onChange={(e) =>
                        setCfgDraft({ ...cfgDraft, dailyChallengeDate: e.target.value })
                      }
                      className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 font-mono text-sm text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="mc-btn-gold enchant-glint w-full py-2.5 text-xs font-extrabold disabled:opacity-60"
              >
                GUARDAR CONFIGURACIÓN DIARIA
              </button>
            </div>
          </form>
        )}

        {/* SUBTAB 2: TORNEOS */}
        {subTab === 'torneos' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form onSubmit={handleSaveTournamentSubmit} className="deepslate-surface space-y-3 p-5 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">
                  {editingTourneyId ? 'Editar Torneo' : 'Crear Nuevo Torneo'}
                </h3>
                {editingTourneyId && (
                  <button
                    type="button"
                    onClick={resetTourneyForm}
                    className="mc-btn-stone px-2.5 py-1 text-[11px] font-bold"
                  >
                    Nuevo
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs text-slate-300">Título</label>
                <input
                  type="text"
                  value={tTitle}
                  onChange={(e) => setTTitle(e.target.value)}
                  placeholder="Ej. Copa Netherite Semanal"
                  className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs text-slate-300">Categoría</label>
                  <select
                    value={tCategory}
                    onChange={(e) => setTCategory(e.target.value as LiveTournament['category'])}
                    className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-2.5 py-2 text-xs text-white"
                  >
                    <option value="PvP / UHC">PvP / UHC</option>
                    <option value="Construcción">Construcción</option>
                    <option value="Técnico">Técnico</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-300">Estado base</label>
                  <select
                    value={tStatus}
                    onChange={(e) => setTStatus(e.target.value as TournamentStatus)}
                    className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-2.5 py-2 text-xs text-white"
                  >
                    <option value="Inscripciones abiertas">Inscripciones abiertas</option>
                    <option value="En curso">En curso</option>
                    <option value="Próximamente">Próximamente</option>
                    <option value="Finalizado">Finalizado</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs text-slate-300">Fecha inicio (auto-estado)</label>
                  <input
                    type="date"
                    value={tStartDate}
                    onChange={(e) => setTStartDate(e.target.value)}
                    className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-2.5 py-2 font-mono text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300">Etiqueta fecha/hora</label>
                  <input
                    type="text"
                    value={tDateLabel}
                    onChange={(e) => setTDateLabel(e.target.value)}
                    placeholder="Sábado 20:00 CET"
                    className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-2.5 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs text-slate-300">Formato</label>
                  <input
                    type="text"
                    value={tFormat}
                    onChange={(e) => setTFormat(e.target.value)}
                    placeholder="Tríos UHC"
                    className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-2.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300">Máx. escuadras</label>
                  <input
                    type="number"
                    min={2}
                    max={128}
                    value={tMaxTeams}
                    onChange={(e) => setTMaxTeams(Number(e.target.value) || 16)}
                    className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-2.5 py-2 font-mono text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300">Premio</label>
                <input
                  type="text"
                  value={tPrize}
                  onChange={(e) => setTPrize(e.target.value)}
                  placeholder="25,000 Esmeraldas + Rango"
                  className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300">Escenario visual</label>
                <select
                  value={tImagePath}
                  onChange={(e) => setTImagePath(e.target.value)}
                  className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-2.5 py-2 text-xs text-white"
                >
                  {IMAGE_PRESETS.map((img) => (
                    <option key={img.path} value={img.path}>
                      {img.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-300">Descripción</label>
                <textarea
                  rows={3}
                  value={tDescription}
                  onChange={(e) => setTDescription(e.target.value)}
                  className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="border-t border-white/10 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-amber-300">
                    Llaves del Bracket ({tBracket.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setTBracket([
                        ...tBracket,
                        {
                          round: `Ronda ${tBracket.length + 1}`,
                          teamA: 'Escuadra A',
                          scoreA: null,
                          teamB: 'Escuadra B',
                          scoreB: null,
                        },
                      ])
                    }
                    className="mc-btn-stone inline-flex items-center gap-1 px-2 py-1 text-[11px]"
                  >
                    <Plus className="h-3 w-3" />
                    Cruce
                  </button>
                </div>

                {tBracket.map((match, idx) => (
                  <div key={idx} className="mt-2 grid grid-cols-5 gap-1.5 bg-[#111419] p-2 text-[11px]">
                    <input
                      type="text"
                      value={match.round}
                      onChange={(e) => {
                        const copy = [...tBracket];
                        copy[idx] = { ...match, round: e.target.value };
                        setTBracket(copy);
                      }}
                      className="col-span-2 bg-[#1B2028] px-1.5 py-1 text-white"
                      placeholder="Ronda"
                    />
                    <input
                      type="text"
                      value={match.teamA}
                      onChange={(e) => {
                        const copy = [...tBracket];
                        copy[idx] = { ...match, teamA: e.target.value };
                        setTBracket(copy);
                      }}
                      className="bg-[#1B2028] px-1.5 py-1 text-white"
                      placeholder="Equipo A"
                    />
                    <input
                      type="text"
                      value={match.teamB}
                      onChange={(e) => {
                        const copy = [...tBracket];
                        copy[idx] = { ...match, teamB: e.target.value };
                        setTBracket(copy);
                      }}
                      className="bg-[#1B2028] px-1.5 py-1 text-white"
                      placeholder="Equipo B"
                    />
                    <button
                      type="button"
                      onClick={() => setTBracket(tBracket.filter((_, i) => i !== idx))}
                      className="text-red-400 hover:text-red-300"
                    >
                      Quitar
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={busy}
                className="mc-btn-gold w-full py-2.5 text-xs font-extrabold disabled:opacity-60"
              >
                {editingTourneyId ? 'ACTUALIZAR TORNEO' : 'PUBLICAR TORNEO'}
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {tournaments.map((t) => (
                <div
                  key={t.id}
                  className="deepslate-surface flex flex-wrap items-center justify-between gap-3 p-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[11px] text-amber-300">
                      {t.startDateIso} · {t.status} · {t.category}
                    </p>
                    <p className="font-display text-base font-bold text-white">{t.title}</p>
                    <p className="text-xs text-slate-400">
                      {t.registeredTeams.length}/{t.maxTeams} escuadras · {t.prize}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => loadTourneyIntoForm(t)}
                      className="mc-btn-stone px-3 py-1.5 text-xs font-bold"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void runAction(
                          () => onDeleteTournament(t.id),
                          `Torneo "${t.title}" eliminado.`
                        )
                      }
                      aria-label={`Eliminar torneo ${t.title}`}
                      className="border border-red-500/40 bg-red-950/50 p-2 text-red-300 hover:bg-red-900/60"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SUBTAB 3: REGLAS */}
        {subTab === 'reglas' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form onSubmit={handleSaveRuleSubmit} className="deepslate-surface space-y-3 p-5 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">
                  {editingRuleId ? 'Editar Norma' : 'Nueva Norma'}
                </h3>
                {editingRuleId && (
                  <button type="button" onClick={resetRuleForm} className="mc-btn-stone px-2 py-1 text-[11px]">
                    Nueva
                  </button>
                )}
              </div>
              <input
                type="text"
                value={rChapter}
                onChange={(e) => setRChapter(e.target.value)}
                placeholder="Ej. 05. Comercio y Aldeanos"
                className="w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-xs text-white"
              />
              <select
                value={rCategory}
                onChange={(e) => setRCategory(e.target.value as Exclude<RuleCategory, 'Todas'>)}
                className="w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-xs text-white"
              >
                <option value="Convivencia">Convivencia</option>
                <option value="PvP">PvP</option>
                <option value="Técnico">Técnico</option>
                <option value="Integridad">Integridad</option>
              </select>
              <input
                type="text"
                value={rTitle}
                onChange={(e) => setRTitle(e.target.value)}
                placeholder="Título de la regla"
                className="w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={rSummary}
                onChange={(e) => setRSummary(e.target.value)}
                placeholder="Resumen breve"
                className="w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={rSanction}
                onChange={(e) => setRSanction(e.target.value)}
                placeholder="Sanción aplicable"
                className="w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-xs text-white"
              />
              <textarea
                rows={3}
                value={rDetailsText}
                onChange={(e) => setRDetailsText(e.target.value)}
                placeholder="Un punto detallado por línea"
                className="w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-xs text-white"
              />
              <button type="submit" disabled={busy} className="mc-btn-gold w-full py-2.5 text-xs font-extrabold">
                GUARDAR REGLA
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {rules.map((r) => (
                <div key={r.id} className="deepslate-surface flex items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-mono text-[11px] text-amber-300">
                      {r.chapter} · {r.category}
                    </p>
                    <p className="font-display text-sm font-bold text-white">{r.title}</p>
                    <p className="text-xs text-slate-400">{r.summary}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => loadRuleIntoForm(r)} className="mc-btn-stone px-3 py-1.5 text-xs font-bold">
                      Editar
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void runAction(() => onDeleteRule(r.id), 'Regla eliminada.')}
                      className="border border-red-500/40 bg-red-950/50 p-2 text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SUBTAB 4: MODS */}
        {subTab === 'mods' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form onSubmit={handleSaveModSubmit} className="deepslate-surface space-y-3 p-5 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">
                  {editingModId ? 'Editar Mod' : 'Añadir Mod'}
                </h3>
                {editingModId && (
                  <button type="button" onClick={resetModForm} className="mc-btn-stone px-2 py-1 text-[11px]">
                    Nuevo
                  </button>
                )}
              </div>
              <input
                type="text"
                value={mName}
                onChange={(e) => setMName(e.target.value)}
                placeholder="Nombre del mod o cliente"
                className="w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={mCategory}
                onChange={(e) => setMCategory(e.target.value)}
                placeholder="Categoría (Rendimiento, Mapa, Combate...)"
                className="w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-xs text-white"
              />
              <select
                value={mVerdict}
                onChange={(e) => setMVerdict(e.target.value as ModVerdict)}
                className="w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-xs text-white"
              >
                <option value="Permitido">Permitido</option>
                <option value="Limitado en Torneo">Limitado en Torneo</option>
                <option value="Prohibido">Prohibido</option>
              </select>
              <textarea
                rows={3}
                value={mNote}
                onChange={(e) => setMNote(e.target.value)}
                placeholder="Nota técnica o condición"
                className="w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-xs text-white"
              />
              <button type="submit" disabled={busy} className="mc-btn-gold w-full py-2.5 text-xs font-extrabold">
                GUARDAR POLÍTICA DE MOD
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {mods.map((m) => (
                <div key={m.id} className="deepslate-surface flex items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-mono text-[11px] text-amber-300">
                      {m.verdict} · {m.category}
                    </p>
                    <p className="font-display text-sm font-bold text-white">{m.name}</p>
                    <p className="text-xs text-slate-400">{m.note}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => loadModIntoForm(m)} className="mc-btn-stone px-3 py-1.5 text-xs font-bold">
                      Editar
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void runAction(() => onDeleteMod(m.id), 'Mod eliminado.')}
                      className="border border-red-500/40 bg-red-950/50 p-2 text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SUBTAB 5: PROYECTOS */}
        {subTab === 'proyectos' && (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((proj) => (
              <div key={proj.id} className="deepslate-surface flex flex-col justify-between p-5">
                <div>
                  <h3 className="font-display text-base font-bold text-white">{proj.name}</h3>
                  <div className="mt-3 space-y-2 text-xs">
                    {proj.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between border-b border-white/10 pb-1.5">
                        <span className="text-slate-300">{item.label}</span>
                        <span className="font-mono text-amber-300 tabular-nums">
                          {item.contributed} / {item.required}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void runAction(
                        () =>
                          onSaveProject({
                            ...proj,
                            items: proj.items.map((i) => ({ ...i, contributed: 0 })),
                          }),
                        `Aportes de "${proj.name}" reiniciados a 0.`
                      )
                    }
                    className="mc-btn-stone flex-1 py-2 text-xs font-bold"
                  >
                    Reiniciar a 0
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void runAction(
                        () =>
                          onSaveProject({
                            ...proj,
                            items: proj.items.map((i) => ({ ...i, contributed: i.required })),
                          }),
                        `Proyecto "${proj.name}" marcado al 100%.`
                      )
                    }
                    className="mc-btn-emerald flex-1 py-2 text-xs font-bold"
                  >
                    Completar 100%
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* SUBTAB 6: MIEMBROS */}
        {subTab === 'miembros' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form onSubmit={handleSaveMemberSubmit} className="deepslate-surface space-y-3 p-5 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">
                  {editingMemberId ? 'Editar Miembro' : 'Registrar Miembro'}
                </h3>
                {editingMemberId && (
                  <button type="button" onClick={resetMemberForm} className="mc-btn-stone px-2 py-1 text-[11px]">
                    Nuevo
                  </button>
                )}
              </div>

              <input
                type="text"
                value={memIgn}
                onChange={(e) => setMemIgn(e.target.value)}
                placeholder="IGN de Minecraft (ej. Steve_Pro)"
                className="w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 font-mono text-xs text-white"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={memRole}
                  onChange={(e) => setMemRole(e.target.value as ClanMember['role'])}
                  className="border-2 border-[#14171C] bg-[#13161B] px-2.5 py-2 text-xs text-white"
                >
                  <option value="Comandante">Comandante</option>
                  <option value="Oficial">Oficial</option>
                  <option value="Ingeniero">Ingeniero</option>
                  <option value="Constructor">Constructor</option>
                  <option value="Vanguardia">Vanguardia</option>
                </select>
                <select
                  value={memStatus}
                  onChange={(e) => setMemStatus(e.target.value as ClanMember['status'])}
                  className="border-2 border-[#14171C] bg-[#13161B] px-2.5 py-2 text-xs text-white"
                >
                  <option value="Conectado">Conectado</option>
                  <option value="Desconectado">Desconectado</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={memSquad}
                  onChange={(e) => setMemSquad(e.target.value)}
                  placeholder="Escuadra"
                  className="border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-xs text-white"
                />
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={memLevel}
                  onChange={(e) => setMemLevel(Number(e.target.value) || 1)}
                  placeholder="Nivel"
                  className="border-2 border-[#14171C] bg-[#13161B] px-3 py-2 font-mono text-xs text-white"
                />
              </div>
              <input
                type="text"
                value={memSpecialty}
                onChange={(e) => setMemSpecialty(e.target.value)}
                placeholder="Especialidad"
                className="w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-xs text-white"
              />
              <button type="submit" disabled={busy} className="mc-btn-gold w-full py-2.5 text-xs font-extrabold">
                GUARDAR MIEMBRO
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {members.map((m) => (
                <div key={m.id} className="deepslate-surface flex items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-mono text-sm font-bold text-white">
                      {m.ign} · LVL {m.level}
                    </p>
                    <p className="text-xs text-amber-300">
                      {m.role} · {m.squad} ({m.status})
                    </p>
                    <p className="text-xs text-slate-400">{m.specialty}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => loadMemberIntoForm(m)} className="mc-btn-stone px-3 py-1.5 text-xs font-bold">
                      Editar
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void runAction(() => onDeleteMember(m.id), `Miembro ${m.ign} eliminado.`)}
                      className="border border-red-500/40 bg-red-950/50 p-2 text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SUBTAB 7: ADMINISTRADORES AUTORIZADOS (SUPER ADMIN ONLY) */}
        {subTab === 'admins' && isSuperAdmin && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form onSubmit={handleAddAdminSubmit} className="deepslate-surface space-y-3 p-5 lg:col-span-5">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                <UserPlus className="h-4 w-4 text-amber-400" />
                Autorizar Nuevo Administrador
              </h3>
              <p className="text-xs text-slate-400">
                Solo las cuentas de Google añadidas aquí (verificadas) podrán abrir la pestaña GESTIÓN y editar datos del clan.
              </p>

              <div>
                <label className="block text-xs text-slate-300">Correo de Google del admin</label>
                <input
                  type="email"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="ejemplo@gmail.com"
                  className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 font-mono text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300">Cargo / Nota</label>
                <input
                  type="text"
                  value={newAdminLabel}
                  onChange={(e) => setNewAdminLabel(e.target.value)}
                  placeholder="Ej. Oficial de Torneos"
                  className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-xs text-white"
                />
              </div>

              <button type="submit" disabled={busy} className="mc-btn-gold w-full py-2.5 text-xs font-extrabold">
                CONCEDER ACCESO ADMIN
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              <div className="deepslate-surface flex items-center justify-between p-4">
                <div>
                  <p className="font-mono text-sm font-bold text-amber-300">maruanesyar@gmail.com</p>
                  <p className="text-xs text-slate-400">Comandante Principal (Propietario)</p>
                </div>
                <span className="border border-emerald-500/40 bg-emerald-950/40 px-2.5 py-1 font-mono text-[11px] font-bold text-emerald-300">
                  PERMANENTE
                </span>
              </div>

              {adminEmails.map((entry) => (
                <div key={entry.email} className="deepslate-surface flex items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-mono text-sm font-bold text-white">{entry.email}</p>
                    <p className="text-xs text-slate-400">{entry.label}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void runAction(
                        () => onRemoveAdminEmail(entry.email),
                        `Acceso revocado para ${entry.email}.`
                      )
                    }
                    className="border border-red-500/40 bg-red-950/50 px-3 py-1.5 text-xs font-bold text-red-300"
                  >
                    Revocar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
