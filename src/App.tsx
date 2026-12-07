import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, doc, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType, signInWithGoogle, signOutUser } from './firebase';
import {
  CLAN_RULES,
  INITIAL_FORUM_POSTS,
  MOD_POLICIES,
  type ClanMember,
  type ForumPost,
  type ModPolicy,
  type RuleEntry,
} from './data/clanData';
import {
  addAdminEmail,
  checkIsAdmin,
  checkIsSuperAdmin,
  createForumPost,
  fetchAdminEmails,
  fetchPublicClanData,
  getDefaultClanConfig,
  getDefaultMembers,
  getDefaultProjects,
  getDefaultTournaments,
  registerSquadInTournament,
  removeAdminEmail,
  removeForumPost,
  removeMemberProfile,
  removeModPolicy,
  removeRule,
  removeTournament,
  saveClanConfig,
  saveMemberProfile,
  saveModPolicy,
  saveRule,
  saveTournament,
  seedInitialDatabaseAsAdmin,
  updateProjectItems,
  type AdminEmailEntry,
  type ClanConfigData,
  type LiveClanMember,
  type LiveClanProject,
  type LiveForumPost,
  type LiveTournament,
} from './services/clanFirestore';
import {
  computeEffectiveTournamentStatus,
  getDailyChallengeForDate,
  getTodayIsoDate,
} from './utils/dailySync';
import { Header, type ActiveTab } from './components/Header';
import { CommandDashboard } from './components/CommandDashboard';
import { TournamentsSection } from './components/TournamentsSection';
import { RulesSection } from './components/RulesSection';
import { CalculatorSection } from './components/CalculatorSection';
import { ForumSection } from './components/ForumSection';
import { MembersSection } from './components/MembersSection';
import { AdminPanelSection } from './components/AdminPanelSection';
import { BracketModal, RegistrationModal } from './components/TournamentModals';
import { Footer } from './components/Footer';

const AMBIANCE_KEY = 'bastion_obsidiana_ambiance_v1';
const IGN_KEY = 'bastion_obsidiana_ign_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('inicio');
  const [todayIso, setTodayIso] = useState<string>(() => getTodayIsoDate());

  const [ambiance, setAmbiance] = useState<'torch' | 'soul'>(() => {
    try {
      const saved = localStorage.getItem(AMBIANCE_KEY);
      return saved === 'soul' ? 'soul' : 'torch';
    } catch {
      return 'torch';
    }
  });

  const [playerIgn, setPlayerIgn] = useState<string>(() => {
    try {
      return localStorage.getItem(IGN_KEY) || 'Steve_Pro';
    } catch {
      return 'Steve_Pro';
    }
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [adminEmails, setAdminEmails] = useState<AdminEmailEntry[]>([]);

  const [config, setConfig] = useState<ClanConfigData>(() => getDefaultClanConfig(todayIso));
  const [tournaments, setTournaments] = useState<LiveTournament[]>(() =>
    getDefaultTournaments(todayIso)
  );
  const [projects, setProjects] = useState<LiveClanProject[]>(() => getDefaultProjects());
  const [rules, setRules] = useState<RuleEntry[]>(CLAN_RULES);
  const [mods, setMods] = useState<ModPolicy[]>(MOD_POLICIES);
  const [forumPosts, setForumPosts] = useState<LiveForumPost[]>(INITIAL_FORUM_POSTS);
  const [members, setMembers] = useState<LiveClanMember[]>(() => getDefaultMembers());
  const [hasRemoteSeed, setHasRemoteSeed] = useState(false);

  const [serverStatus, setServerStatus] = useState<{
    online: boolean;
    playersOnline: number;
    playersMax: number;
  } | null>(null);

  const [joinTournamentId, setJoinTournamentId] = useState<string | null>(null);
  const [bracketTournament, setBracketTournament] = useState<LiveTournament | null>(null);
  const [authNotice, setAuthNotice] = useState('');

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        const nextIso = getTodayIsoDate();
        setTodayIso((prev) => (prev !== nextIso ? nextIso : prev));
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(AMBIANCE_KEY, ambiance);
    } catch {
      // ignore
    }
  }, [ambiance]);

  useEffect(() => {
    try {
      localStorage.setItem(IGN_KEY, playerIgn);
    } catch {
      // ignore
    }
  }, [playerIgn]);

  const refreshAllFromFirestore = useCallback(async () => {
    const bundle = await fetchPublicClanData();
    setConfig(bundle.config);
    setTournaments(bundle.tournaments);
    setProjects(bundle.projects);
    setRules(bundle.rules);
    setMods(bundle.mods);
    setForumPosts(bundle.forumPosts);
    setMembers(bundle.members);
    setHasRemoteSeed(bundle.hasRemoteSeed);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      const superFlag = checkIsSuperAdmin(nextUser);
      setIsSuperAdmin(superFlag);
      if (nextUser) {
        void checkIsAdmin(nextUser).then((ok) => setIsAdmin(ok));
        if (superFlag) {
          void fetchAdminEmails().then((list) => setAdminEmails(list));
        } else {
          setAdminEmails([]);
        }
      } else {
        setIsAdmin(false);
        setAdminEmails([]);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    void refreshAllFromFirestore();
  }, [refreshAllFromFirestore]);

  const uid = user?.uid ?? null;
  useEffect(() => {
    if (!authReady || !uid) return;

    const unsubConfig = onSnapshot(
      doc(db, 'clanConfig', 'main'),
      (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        setHasRemoteSeed(true);
        setConfig((prev) => ({
          serverIp: String(d.serverIp ?? prev.serverIp),
          discordInvite: String(d.discordInvite ?? prev.discordInvite),
          heroTitle: String(d.heroTitle ?? prev.heroTitle),
          heroSubtitle: String(d.heroSubtitle ?? prev.heroSubtitle),
          dailyChallengeTitle: String(d.dailyChallengeTitle ?? prev.dailyChallengeTitle),
          dailyChallengeReward: String(d.dailyChallengeReward ?? prev.dailyChallengeReward),
          dailyChallengeDate: String(d.dailyChallengeDate ?? prev.dailyChallengeDate),
          activeMembersCount: Number(d.activeMembersCount ?? prev.activeMembersCount),
        }));
      },
      (err) => handleFirestoreError(err, OperationType.GET, 'clanConfig/main')
    );

    const unsubProjects = onSnapshot(
      query(collection(db, 'projects'), limit(20)),
      (snap) => {
        if (snap.empty) return;
        setHasRemoteSeed(true);
        setProjects(
          snap.docs.map((docSnap) => {
            const d = docSnap.data();
            const rawItems = Array.isArray(d.items) ? d.items : [];
            return {
              id: docSnap.id,
              name: String(d.name ?? ''),
              items: rawItems.map((item: Record<string, unknown>) => ({
                id: String(item.id ?? 'item'),
                label: String(item.label ?? 'Material'),
                iconKey: (item.iconKey as LiveClanProject['items'][0]['iconKey']) ?? 'obsidian',
                required: Number(item.required ?? 64),
                defaultContributed: Number(item.contributed ?? 0),
                contributed: Number(item.contributed ?? 0),
              })),
            };
          })
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'projects')
    );

    const unsubForum = onSnapshot(
      query(collection(db, 'forumPosts'), orderBy('createdAt', 'desc'), limit(40)),
      (snap) => {
        if (snap.empty) return;
        setHasRemoteSeed(true);
        setForumPosts(
          snap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              authorUid: typeof d.authorUid === 'string' ? d.authorUid : undefined,
              authorIgn: String(d.authorIgn ?? 'Jugador_MC'),
              role: String(d.role ?? 'Vanguardia'),
              title: String(d.title ?? ''),
              category: d.category as ForumPost['category'],
              timestamp: 'En vivo',
              body: String(d.body ?? ''),
              replies: Number(d.replies ?? 0),
            };
          })
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'forumPosts')
    );

    return () => {
      unsubConfig();
      unsubProjects();
      unsubForum();
    };
  }, [authReady, uid]);

  useEffect(() => {
    const host = config.serverIp.trim();
    if (!host) return;
    const controller = new AbortController();
    fetch(`https://api.mcsrvstat.us/3/${encodeURIComponent(host)}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json && json.online) {
          setServerStatus({
            online: true,
            playersOnline: Number(json.players?.online ?? 0),
            playersMax: Number(json.players?.max ?? 1200),
          });
        } else {
          setServerStatus({ online: false, playersOnline: 0, playersMax: 0 });
        }
      })
      .catch(() => {
        // Ignore network/abort errors cleanly
      });

    return () => controller.abort();
  }, [config.serverIp]);

  const effectiveTournaments = useMemo(
    () =>
      tournaments.map((t) => ({
        ...t,
        status: computeEffectiveTournamentStatus(t.status, t.startDateIso, todayIso),
      })),
    [tournaments, todayIso]
  );

  const dailyChallenge = useMemo(
    () =>
      getDailyChallengeForDate(todayIso, {
        title: config.dailyChallengeTitle,
        reward: config.dailyChallengeReward,
        date: config.dailyChallengeDate,
      }),
    [todayIso, config.dailyChallengeTitle, config.dailyChallengeReward, config.dailyChallengeDate]
  );

  const handleSignIn = async () => {
    setAuthNotice('');
    try {
      await signInWithGoogle();
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err ? String((err as { code: string }).code) : '';
      if (code === 'auth/unauthorized-domain') {
        setAuthNotice(
          `Este dominio (${window.location.hostname}) aún no está autorizado en Firebase Auth. Añádelo en Firebase Console > Authentication > Settings > Authorized domains.`
        );
      } else if (code === 'auth/popup-blocked') {
        setAuthNotice('El navegador bloqueó la ventana emergente de Google. Permite los pop-ups para iniciar sesión.');
      } else if (code && code !== 'auth/popup-closed-by-user') {
        setAuthNotice('No se pudo completar el inicio de sesión con Google.');
      }
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    if (activeTab === 'admin') {
      setActiveTab('inicio');
    }
  };

  const handleRegisterSquad = async (
    tournamentId: string,
    payload: { teamName: string; captainIgn: string; discord: string }
  ) => {
    if (!user) return;
    await registerSquadInTournament(tournamentId, user, payload);
    await refreshAllFromFirestore();
  };

  const handleContributeProjectSlot = async (
    projectId: string,
    itemId: string,
    delta: number
  ) => {
    const target = projects.find((p) => p.id === projectId);
    if (!target) return;
    const nextItems = target.items.map((item) =>
      item.id === itemId
        ? { ...item, contributed: item.contributed + delta, defaultContributed: item.contributed + delta }
        : item
    );

    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, items: nextItems } : p))
    );

    // Strictly only admins persist changes to shared Firestore projects
    if (isAdmin && hasRemoteSeed) {
      await updateProjectItems(projectId, target.name, nextItems);
    }
  };

  const handleResetProject = async (projectId: string) => {
    if (!isAdmin) return;
    const target = projects.find((p) => p.id === projectId);
    if (!target) return;
    const nextItems = target.items.map((item) => ({
      ...item,
      contributed: 0,
      defaultContributed: 0,
    }));

    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, items: nextItems } : p))
    );

    if (hasRemoteSeed) {
      await updateProjectItems(projectId, target.name, nextItems);
    }
  };

  const handleSelectTab = (tab: ActiveTab) => {
    if (tab === 'admin' && !isAdmin) return;
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <div
      data-ambiance={ambiance}
      className="flex min-h-screen flex-col bg-[#1C1F24] text-[#E6EDF3]"
    >
      <Header
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        playerIgn={playerIgn}
        onUpdateIgn={setPlayerIgn}
        user={user}
        isAdmin={isAdmin}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      {authNotice && (
        <div
          role="alert"
          className="border-b border-amber-500/40 bg-amber-950/90 px-4 py-2 text-center text-xs font-medium text-amber-100"
        >
          <span>{authNotice}</span>
          <button
            type="button"
            onClick={() => setAuthNotice('')}
            className="ml-3 font-bold underline hover:text-white"
          >
            Cerrar
          </button>
        </div>
      )}

      <div className="flex flex-1">
        <div
          aria-hidden="true"
          className="mc-stone-bricks hidden w-7 shrink-0 border-r-2 border-[#14171C] xl:block"
        />

        <main className="min-w-0 flex-1 bg-[#1C1F24]">
          {activeTab === 'inicio' && (
            <CommandDashboard
              ambiance={ambiance}
              onChangeAmbiance={setAmbiance}
              config={config}
              dailyChallenge={dailyChallenge}
              tournaments={effectiveTournaments}
              projects={projects}
              members={members}
              isAdmin={isAdmin}
              serverStatus={serverStatus}
              onContributeProjectSlot={handleContributeProjectSlot}
              onResetProject={handleResetProject}
              onNavigateTab={handleSelectTab}
              onOpenJoinModal={(id) => setJoinTournamentId(id)}
              onOpenBracketModal={(t) => setBracketTournament(t)}
            />
          )}

          {activeTab === 'torneos' && (
            <TournamentsSection
              tournaments={effectiveTournaments}
              onOpenJoinModal={(id) => setJoinTournamentId(id)}
              onOpenBracketModal={(t) => setBracketTournament(t)}
            />
          )}

          {activeTab === 'reglas' && (
            <div className="mx-auto max-w-[1380px] px-3 py-6 sm:px-5">
              <div className="mc-panel overflow-hidden">
                <RulesSection rules={rules} mods={mods} />
              </div>
            </div>
          )}

          {activeTab === 'calculadora' && (
            <div className="mx-auto max-w-[1380px] px-3 py-6 sm:px-5">
              <div className="mc-panel overflow-hidden">
                <CalculatorSection />
              </div>
            </div>
          )}

          {activeTab === 'foro' && (
            <ForumSection
              playerIgn={playerIgn}
              posts={forumPosts}
              user={user}
              isAdmin={isAdmin}
              onSignIn={handleSignIn}
              onCreatePost={async (payload) => {
                if (!user) return;
                await createForumPost(user, payload);
                await refreshAllFromFirestore();
              }}
              onDeletePost={async (id) => {
                await removeForumPost(id);
                await refreshAllFromFirestore();
              }}
            />
          )}

          {activeTab === 'miembros' && <MembersSection members={members} />}

          {activeTab === 'admin' && (
            <AdminPanelSection
              user={user}
              isAdmin={isAdmin}
              isSuperAdmin={isSuperAdmin}
              hasRemoteSeed={hasRemoteSeed}
              config={config}
              tournaments={tournaments}
              rules={rules}
              mods={mods}
              projects={projects}
              members={members}
              adminEmails={adminEmails}
              onSignIn={handleSignIn}
              onSeedDatabase={async () => {
                if (!user || !isAdmin) return;
                await seedInitialDatabaseAsAdmin(user.uid);
                await refreshAllFromFirestore();
              }}
              onRefreshData={refreshAllFromFirestore}
              onSaveConfig={async (next) => {
                if (!isAdmin) return;
                await saveClanConfig(next);
                await refreshAllFromFirestore();
              }}
              onSaveTournament={async (id, payload) => {
                if (!isAdmin) return;
                await saveTournament(id, payload);
                await refreshAllFromFirestore();
              }}
              onDeleteTournament={async (id) => {
                if (!isAdmin) return;
                await removeTournament(id);
                await refreshAllFromFirestore();
              }}
              onSaveRule={async (rule) => {
                if (!isAdmin) return;
                await saveRule(rule);
                await refreshAllFromFirestore();
              }}
              onDeleteRule={async (id) => {
                if (!isAdmin) return;
                await removeRule(id);
                await refreshAllFromFirestore();
              }}
              onSaveMod={async (mod) => {
                if (!isAdmin) return;
                await saveModPolicy(mod);
                await refreshAllFromFirestore();
              }}
              onDeleteMod={async (id) => {
                if (!isAdmin) return;
                await removeModPolicy(id);
                await refreshAllFromFirestore();
              }}
              onSaveProject={async (project) => {
                if (!isAdmin) return;
                await updateProjectItems(project.id, project.name, project.items);
                await refreshAllFromFirestore();
              }}
              onSaveMember={async (memberId, member) => {
                if (!isAdmin) return;
                await saveMemberProfile(memberId, member);
                await refreshAllFromFirestore();
              }}
              onDeleteMember={async (memberId) => {
                if (!isAdmin) return;
                await removeMemberProfile(memberId);
                await refreshAllFromFirestore();
              }}
              onAddAdminEmail={async (email, label) => {
                if (!user || !isSuperAdmin) return;
                await addAdminEmail(user, email, label);
                setAdminEmails(await fetchAdminEmails());
              }}
              onRemoveAdminEmail={async (email) => {
                if (!isSuperAdmin) return;
                await removeAdminEmail(email);
                setAdminEmails(await fetchAdminEmails());
              }}
            />
          )}
        </main>

        <div
          aria-hidden="true"
          className="mc-stone-bricks hidden w-7 shrink-0 border-l-2 border-[#14171C] xl:block"
        />
      </div>

      <Footer
        ambiance={ambiance}
        serverIp={config.serverIp}
        isAdmin={isAdmin}
        onSelectTab={handleSelectTab}
      />

      <BracketModal
        tournament={bracketTournament}
        onClose={() => setBracketTournament(null)}
        onOpenRegistration={(id) => setJoinTournamentId(id)}
      />

      <RegistrationModal
        tournaments={effectiveTournaments}
        selectedTournamentId={joinTournamentId}
        user={user}
        onSignIn={handleSignIn}
        onClose={() => setJoinTournamentId(null)}
        onRegisterSquad={handleRegisterSquad}
      />
    </div>
  );
}
