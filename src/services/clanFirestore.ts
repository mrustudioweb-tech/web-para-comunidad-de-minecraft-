import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  CLAN_INFO,
  CLAN_MEMBERS,
  CLAN_RULES,
  INITIAL_FORUM_POSTS,
  INITIAL_TOURNAMENTS,
  MOD_POLICIES,
  type ClanMember,
  type ForumPost,
  type ModPolicy,
  type RuleEntry,
  type Tournament,
  type TournamentMatch,
} from '../data/clanData';
import {
  CLAN_PROJECTS,
  type ClanProjectSpec,
  type ProjectSlotItem,
} from '../utils/minecraftCalc';
import {
  clampText,
  getTodayIsoDate,
  offsetIsoDate,
  sanitizeIdSlug,
  sanitizeIgn,
  type TournamentStatus,
} from '../utils/dailySync';

export const ADMIN_EMAIL = 'maruanesyar@gmail.com';

export interface ClanConfigData {
  serverIp: string;
  discordInvite: string;
  heroTitle: string;
  heroSubtitle: string;
  dailyChallengeTitle: string;
  dailyChallengeReward: string;
  dailyChallengeDate: string;
  activeMembersCount: number;
}

export interface LiveProjectItem extends ProjectSlotItem {
  contributed: number;
}

export interface LiveClanProject {
  id: string;
  name: string;
  items: LiveProjectItem[];
}

export interface LiveTournament extends Omit<Tournament, 'status'> {
  status: TournamentStatus;
  startDateIso: string;
  bracketSummary?: string;
}

export interface LiveForumPost extends ForumPost {
  authorUid?: string;
}

export interface LiveClanMember extends ClanMember {
  id: string;
}

export interface ClanSnapshotBundle {
  config: ClanConfigData;
  tournaments: LiveTournament[];
  projects: LiveClanProject[];
  rules: RuleEntry[];
  mods: ModPolicy[];
  forumPosts: LiveForumPost[];
  members: LiveClanMember[];
  hasRemoteSeed: boolean;
}

export function getDefaultClanConfig(todayIso = getTodayIsoDate()): ClanConfigData {
  return {
    serverIp: CLAN_INFO.serverIp,
    discordInvite: CLAN_INFO.discordInvite,
    heroTitle: 'EL CLAN MÁS FUERTE DE MINECRAFT',
    heroSubtitle: 'Torneos semanales · Calculadora de bloques · Reglas de honor · Servidor propio',
    dailyChallengeTitle: 'Expedición al Bastión: Recolecta 12 Escombros Ancestrales en el Nether',
    dailyChallengeReward: '350 XP de Clan + 4 Lingotes de Oro',
    dailyChallengeDate: todayIso,
    activeMembersCount: CLAN_INFO.activeMembers,
  };
}

export function getDefaultTournaments(todayIso = getTodayIsoDate()): LiveTournament[] {
  const offsets = [3, 0, 6, 12];
  return INITIAL_TOURNAMENTS.map((t, index) => ({
    ...t,
    startDateIso: offsetIsoDate(todayIso, offsets[index] ?? 5 + index * 3),
    bracketSummary: t.bracket
      .map((m) => `${m.round}: ${m.teamA} vs ${m.teamB}`)
      .slice(0, 2)
      .join(' | '),
  }));
}

export function getDefaultProjects(): LiveClanProject[] {
  return CLAN_PROJECTS.map((proj) => ({
    id: proj.id,
    name: proj.name,
    items: proj.items.map((item) => ({
      ...item,
      contributed: item.defaultContributed,
    })),
  }));
}

export function getDefaultMembers(): LiveClanMember[] {
  return CLAN_MEMBERS.map((m) => ({
    ...m,
    id: sanitizeIdSlug(m.ign),
  }));
}

export interface AdminEmailEntry {
  email: string;
  label: string;
}

export function checkIsSuperAdmin(user: User | null): boolean {
  return Boolean(user && user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL);
}

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  const emailLower = user.email?.toLowerCase() ?? '';
  if (emailLower === ADMIN_EMAIL) return true;
  try {
    const uidSnap = await getDoc(doc(db, 'admins', user.uid));
    if (uidSnap.exists()) return true;
    if (emailLower) {
      const emailSnap = await getDoc(doc(db, 'adminEmails', emailLower));
      if (emailSnap.exists()) return true;
    }
    return false;
  } catch {
    return false;
  }
}

function formatFirestoreTimestamp(ts: unknown): string {
  if (ts && typeof ts === 'object' && 'toDate' in ts && typeof (ts as Timestamp).toDate === 'function') {
    return (ts as Timestamp).toDate().toLocaleString('es-ES', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return 'Sincronizado';
}

export async function fetchPublicClanData(): Promise<ClanSnapshotBundle> {
  const todayIso = getTodayIsoDate();
  let config = getDefaultClanConfig(todayIso);
  let hasRemoteSeed = false;

  try {
    const configSnap = await getDoc(doc(db, 'clanConfig', 'main'));
    if (configSnap.exists()) {
      const data = configSnap.data();
      hasRemoteSeed = true;
      config = {
        serverIp: String(data.serverIp ?? config.serverIp),
        discordInvite: String(data.discordInvite ?? config.discordInvite),
        heroTitle: String(data.heroTitle ?? config.heroTitle),
        heroSubtitle: String(data.heroSubtitle ?? config.heroSubtitle),
        dailyChallengeTitle: String(data.dailyChallengeTitle ?? config.dailyChallengeTitle),
        dailyChallengeReward: String(data.dailyChallengeReward ?? config.dailyChallengeReward),
        dailyChallengeDate: String(data.dailyChallengeDate ?? config.dailyChallengeDate),
        activeMembersCount: Number(data.activeMembersCount ?? config.activeMembersCount),
      };
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'clanConfig/main');
  }

  let tournaments: LiveTournament[] = [];
  try {
    const tSnap = await getDocs(query(collection(db, 'tournaments'), orderBy('startDateIso', 'asc'), limit(30)));
    if (!tSnap.empty) {
      hasRemoteSeed = true;
      tournaments = await Promise.all(
        tSnap.docs.map(async (docSnap) => {
          const d = docSnap.data();
          let registrations: Array<{ teamName: string; captainIgn: string; discord: string }> = [];
          try {
            const regSnap = await getDocs(
              query(collection(db, 'tournaments', docSnap.id, 'registrations'), limit(50))
            );
            registrations = regSnap.docs.map((r) => {
              const rd = r.data();
              return {
                teamName: String(rd.teamName ?? ''),
                captainIgn: String(rd.captainIgn ?? ''),
                discord: 'Privado',
              };
            });
          } catch (regErr) {
            handleFirestoreError(regErr, OperationType.LIST, `tournaments/${docSnap.id}/registrations`);
          }

          const rawBracket = Array.isArray(d.bracket) ? (d.bracket as TournamentMatch[]) : [];
          return {
            id: docSnap.id,
            title: String(d.title ?? ''),
            category: d.category as LiveTournament['category'],
            status: d.status as TournamentStatus,
            dateLabel: String(d.dateLabel ?? ''),
            startDateIso: String(d.startDateIso ?? todayIso),
            format: String(d.format ?? ''),
            prize: String(d.prize ?? ''),
            maxTeams: Number(d.maxTeams ?? 16),
            description: String(d.description ?? ''),
            imagePath: typeof d.imagePath === 'string' ? d.imagePath : undefined,
            bracketSummary: typeof d.bracketSummary === 'string' ? d.bracketSummary : undefined,
            registeredTeams: registrations,
            bracket: rawBracket,
          };
        })
      );
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'tournaments');
  }

  let projects: LiveClanProject[] = [];
  try {
    const pSnap = await getDocs(query(collection(db, 'projects'), limit(20)));
    if (!pSnap.empty) {
      hasRemoteSeed = true;
      projects = pSnap.docs.map((docSnap) => {
        const d = docSnap.data();
        const rawItems = Array.isArray(d.items) ? d.items : [];
        return {
          id: docSnap.id,
          name: String(d.name ?? ''),
          items: rawItems.map((item: Record<string, unknown>) => ({
            id: String(item.id ?? 'item'),
            label: String(item.label ?? 'Material'),
            iconKey: (item.iconKey as ProjectSlotItem['iconKey']) ?? 'obsidian',
            required: Number(item.required ?? 64),
            defaultContributed: Number(item.contributed ?? 0),
            contributed: Number(item.contributed ?? 0),
          })),
        };
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'projects');
  }

  let rules: RuleEntry[] = [];
  try {
    const rSnap = await getDocs(query(collection(db, 'rules'), orderBy('chapter', 'asc'), limit(30)));
    if (!rSnap.empty) {
      hasRemoteSeed = true;
      rules = rSnap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          chapter: String(d.chapter ?? ''),
          category: d.category as RuleEntry['category'],
          title: String(d.title ?? ''),
          summary: String(d.summary ?? ''),
          sanction: String(d.sanction ?? ''),
          details: Array.isArray(d.details) ? d.details.map(String) : ['Norma oficial del clan.'],
        };
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'rules');
  }

  let mods: ModPolicy[] = [];
  try {
    const mSnap = await getDocs(query(collection(db, 'mods'), limit(50)));
    if (!mSnap.empty) {
      hasRemoteSeed = true;
      mods = mSnap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          name: String(d.name ?? ''),
          category: String(d.category ?? ''),
          verdict: d.verdict as ModPolicy['verdict'],
          note: String(d.note ?? ''),
        };
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'mods');
  }

  let forumPosts: LiveForumPost[] = [];
  try {
    const fSnap = await getDocs(query(collection(db, 'forumPosts'), orderBy('createdAt', 'desc'), limit(40)));
    if (!fSnap.empty) {
      hasRemoteSeed = true;
      forumPosts = fSnap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          authorUid: typeof d.authorUid === 'string' ? d.authorUid : undefined,
          authorIgn: String(d.authorIgn ?? 'Jugador_MC'),
          role: String(d.role ?? 'Vanguardia'),
          title: String(d.title ?? ''),
          category: d.category as ForumPost['category'],
          timestamp: formatFirestoreTimestamp(d.createdAt),
          body: String(d.body ?? ''),
          replies: Number(d.replies ?? 0),
        };
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'forumPosts');
  }

  let members: LiveClanMember[] = [];
  try {
    const memSnap = await getDocs(query(collection(db, 'members'), limit(50)));
    if (!memSnap.empty) {
      hasRemoteSeed = true;
      members = memSnap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          ign: String(d.ign ?? 'Jugador_MC'),
          role: d.role as ClanMember['role'],
          squad: String(d.squad ?? 'Sin escuadra'),
          level: Number(d.level ?? 1),
          specialty: String(d.specialty ?? 'Exploración'),
          status: d.status as ClanMember['status'],
        };
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'members');
  }

  return {
    config,
    tournaments: tournaments.length > 0 ? tournaments : getDefaultTournaments(todayIso),
    projects: projects.length > 0 ? projects : getDefaultProjects(),
    rules: rules.length > 0 ? rules : CLAN_RULES,
    mods: mods.length > 0 ? mods : MOD_POLICIES,
    forumPosts: forumPosts.length > 0 ? forumPosts : INITIAL_FORUM_POSTS,
    members: members.length > 0 ? members : getDefaultMembers(),
    hasRemoteSeed,
  };
}

export async function seedInitialDatabaseAsAdmin(adminUid: string): Promise<void> {
  const todayIso = getTodayIsoDate();
  const batch = writeBatch(db);

  const cfg = getDefaultClanConfig(todayIso);
  batch.set(doc(db, 'clanConfig', 'main'), {
    ...cfg,
    updatedAt: serverTimestamp(),
  });

  for (const t of getDefaultTournaments(todayIso)) {
    batch.set(doc(db, 'tournaments', t.id), {
      title: clampText(t.title, 100),
      category: t.category,
      status: t.status,
      dateLabel: clampText(t.dateLabel, 60),
      startDateIso: t.startDateIso,
      format: clampText(t.format, 80),
      prize: clampText(t.prize, 140),
      maxTeams: Math.max(2, Math.min(128, Math.floor(t.maxTeams))),
      description: clampText(t.description, 500),
      ...(t.imagePath ? { imagePath: clampText(t.imagePath, 160) } : {}),
      ...(t.bracketSummary ? { bracketSummary: clampText(t.bracketSummary, 240) } : {}),
      bracket: t.bracket.slice(0, 16),
      updatedAt: serverTimestamp(),
    });
  }

  for (const p of getDefaultProjects()) {
    batch.set(doc(db, 'projects', p.id), {
      name: clampText(p.name, 80),
      items: p.items.map((item) => ({
        id: clampText(item.id, 40),
        label: clampText(item.label, 60),
        iconKey: item.iconKey,
        required: Math.max(1, Math.floor(item.required)),
        contributed: Math.max(0, Math.floor(item.contributed)),
      })),
      updatedAt: serverTimestamp(),
    });
  }

  for (const r of CLAN_RULES) {
    batch.set(doc(db, 'rules', r.id), {
      chapter: clampText(r.chapter, 60),
      category: r.category,
      title: clampText(r.title, 100),
      summary: clampText(r.summary, 280),
      sanction: clampText(r.sanction, 160),
      details: r.details.slice(0, 10).map((d) => clampText(d, 300)),
      updatedAt: serverTimestamp(),
    });
  }

  for (const m of MOD_POLICIES) {
    batch.set(doc(db, 'mods', m.id), {
      name: clampText(m.name, 80),
      category: clampText(m.category, 40),
      verdict: m.verdict,
      note: clampText(m.note, 200),
      updatedAt: serverTimestamp(),
    });
  }

  for (const post of INITIAL_FORUM_POSTS) {
    batch.set(doc(db, 'forumPosts', post.id), {
      authorUid: adminUid,
      authorIgn: sanitizeIgn(post.authorIgn),
      role: clampText(post.role, 24),
      title: clampText(post.title, 100),
      category: post.category,
      body: clampText(post.body, 1000),
      replies: 0,
      createdAt: serverTimestamp(),
    });
  }

  for (const member of getDefaultMembers()) {
    batch.set(doc(db, 'members', member.id), {
      ign: sanitizeIgn(member.ign),
      role: member.role,
      squad: clampText(member.squad, 40),
      level: Math.max(1, Math.min(500, Math.floor(member.level))),
      specialty: clampText(member.specialty, 80),
      status: member.status,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'batch_seed');
  }
}

export async function saveClanConfig(config: ClanConfigData): Promise<void> {
  const path = 'clanConfig/main';
  try {
    await setDoc(doc(db, 'clanConfig', 'main'), {
      serverIp: clampText(config.serverIp, 80),
      discordInvite: clampText(config.discordInvite, 100),
      heroTitle: clampText(config.heroTitle, 100),
      heroSubtitle: clampText(config.heroSubtitle, 180),
      dailyChallengeTitle: clampText(config.dailyChallengeTitle, 120),
      dailyChallengeReward: clampText(config.dailyChallengeReward, 120),
      dailyChallengeDate: config.dailyChallengeDate,
      activeMembersCount: Math.max(1, Math.min(1_000_000, Math.floor(config.activeMembersCount))),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveTournament(
  id: string,
  payload: {
    title: string;
    category: LiveTournament['category'];
    status: TournamentStatus;
    dateLabel: string;
    startDateIso: string;
    format: string;
    prize: string;
    maxTeams: number;
    description: string;
    imagePath?: string;
    bracketSummary?: string;
    bracket?: TournamentMatch[];
  }
): Promise<void> {
  const safeId = sanitizeIdSlug(id);
  const path = `tournaments/${safeId}`;
  try {
    await setDoc(doc(db, 'tournaments', safeId), {
      title: clampText(payload.title, 100),
      category: payload.category,
      status: payload.status,
      dateLabel: clampText(payload.dateLabel, 60),
      startDateIso: payload.startDateIso,
      format: clampText(payload.format, 80),
      prize: clampText(payload.prize, 140),
      maxTeams: Math.max(2, Math.min(128, Math.floor(payload.maxTeams))),
      description: clampText(payload.description, 500),
      ...(payload.imagePath ? { imagePath: clampText(payload.imagePath, 160) } : {}),
      ...(payload.bracketSummary
        ? { bracketSummary: clampText(payload.bracketSummary, 240) }
        : {}),
      ...(payload.bracket ? { bracket: payload.bracket.slice(0, 16) } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removeTournament(id: string): Promise<void> {
  const path = `tournaments/${id}`;
  try {
    await deleteDoc(doc(db, 'tournaments', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function registerSquadInTournament(
  tournamentId: string,
  user: User,
  payload: { teamName: string; captainIgn: string; discord: string }
): Promise<void> {
  const regId = `${user.uid.slice(0, 12)}-${Date.now()}`;
  const regPath = `tournaments/${tournamentId}/registrations/${regId}`;
  const privatePath = `users/${user.uid}/private/contact`;

  try {
    await setDoc(doc(db, 'users', user.uid, 'private', 'contact'), {
      discord: clampText(payload.discord, 40),
      ...(user.email ? { email: clampText(user.email, 120) } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, privatePath);
  }

  try {
    await setDoc(doc(db, 'tournaments', tournamentId, 'registrations', regId), {
      tournamentId,
      teamName: clampText(payload.teamName, 40),
      captainIgn: sanitizeIgn(payload.captainIgn),
      ownerUid: user.uid,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, regPath);
  }
}

export async function updateProjectItems(
  projectId: string,
  name: string,
  items: LiveProjectItem[]
): Promise<void> {
  const path = `projects/${projectId}`;
  try {
    await updateDoc(doc(db, 'projects', projectId), {
      name: clampText(name, 80),
      items: items.slice(0, 6).map((item) => ({
        id: clampText(item.id, 40),
        label: clampText(item.label, 60),
        iconKey: item.iconKey,
        required: Math.max(1, Math.floor(item.required)),
        contributed: Math.max(0, Math.floor(item.contributed)),
      })),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function saveRule(rule: RuleEntry): Promise<void> {
  const safeId = sanitizeIdSlug(rule.id);
  const path = `rules/${safeId}`;
  try {
    await setDoc(doc(db, 'rules', safeId), {
      chapter: clampText(rule.chapter, 60),
      category: rule.category,
      title: clampText(rule.title, 100),
      summary: clampText(rule.summary, 280),
      sanction: clampText(rule.sanction, 160),
      details: rule.details.slice(0, 10).map((d) => clampText(d, 300)),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removeRule(id: string): Promise<void> {
  const path = `rules/${id}`;
  try {
    await deleteDoc(doc(db, 'rules', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveModPolicy(mod: ModPolicy): Promise<void> {
  const safeId = sanitizeIdSlug(mod.id);
  const path = `mods/${safeId}`;
  try {
    await setDoc(doc(db, 'mods', safeId), {
      name: clampText(mod.name, 80),
      category: clampText(mod.category, 40),
      verdict: mod.verdict,
      note: clampText(mod.note, 200),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removeModPolicy(id: string): Promise<void> {
  const path = `mods/${id}`;
  try {
    await deleteDoc(doc(db, 'mods', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function createForumPost(
  user: User,
  payload: { authorIgn: string; title: string; category: ForumPost['category']; body: string }
): Promise<string> {
  const postId = `post-${Date.now()}`;
  const path = `forumPosts/${postId}`;
  try {
    await setDoc(doc(db, 'forumPosts', postId), {
      authorUid: user.uid,
      authorIgn: sanitizeIgn(payload.authorIgn),
      role: 'Vanguardia',
      title: clampText(payload.title, 100),
      category: payload.category,
      body: clampText(payload.body, 1000),
      replies: 0,
      createdAt: serverTimestamp(),
    });
    return postId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function removeForumPost(id: string): Promise<void> {
  const path = `forumPosts/${id}`;
  try {
    await deleteDoc(doc(db, 'forumPosts', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveMemberProfile(
  memberId: string,
  member: Omit<ClanMember, 'role'> & { role: ClanMember['role'] }
): Promise<void> {
  const safeId = sanitizeIdSlug(memberId);
  const path = `members/${safeId}`;
  try {
    await setDoc(doc(db, 'members', safeId), {
      ign: sanitizeIgn(member.ign),
      role: member.role,
      squad: clampText(member.squad, 40),
      level: Math.max(1, Math.min(500, Math.floor(member.level))),
      specialty: clampText(member.specialty, 80),
      status: member.status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removeMemberProfile(memberId: string): Promise<void> {
  const path = `members/${memberId}`;
  try {
    await deleteDoc(doc(db, 'members', memberId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchAdminEmails(): Promise<AdminEmailEntry[]> {
  const path = 'adminEmails';
  try {
    const snap = await getDocs(query(collection(db, 'adminEmails'), limit(50)));
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        email: String(d.email ?? docSnap.id),
        label: String(d.label ?? 'Administrador'),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function addAdminEmail(
  superAdminUser: User,
  email: string,
  label: string
): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const path = `adminEmails/${normalized}`;
  try {
    await setDoc(doc(db, 'adminEmails', normalized), {
      email: normalized,
      label: clampText(label || 'Administrador', 60),
      addedBy: superAdminUser.uid,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function removeAdminEmail(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const path = `adminEmails/${normalized}`;
  try {
    await deleteDoc(doc(db, 'adminEmails', normalized));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function projectToCalcSpec(proj: LiveClanProject): ClanProjectSpec {
  return {
    id: proj.id,
    name: proj.name,
    items: proj.items.map((item) => ({
      ...item,
      defaultContributed: item.contributed,
    })),
  };
}

