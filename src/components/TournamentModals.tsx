import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { Calendar, LogIn, Users, X } from 'lucide-react';
import type { LiveTournament } from '../services/clanFirestore';

interface BracketModalProps {
  tournament: LiveTournament | null;
  onClose: () => void;
  onOpenRegistration: (tournamentId: string) => void;
}

export function BracketModal({
  tournament,
  onClose,
  onOpenRegistration,
}: BracketModalProps) {
  if (!tournament) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bracket-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="mc-panel max-h-[85vh] w-full max-w-2xl overflow-y-auto p-6">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-xs font-semibold text-amber-400">
              {tournament.category} · {tournament.dateLabel}
            </p>
            <h3
              id="bracket-dialog-title"
              className="mt-1 font-display text-2xl font-bold text-white"
            >
              {tournament.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de llaves"
            className="mc-btn-stone inline-flex h-10 w-10 items-center justify-center"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6">
          <h4 className="flex items-center gap-2 font-display text-sm font-bold text-white">
            <Calendar className="h-4 w-4 text-amber-400" />
            Enfrentamientos y Llaves
          </h4>
          <div className="mt-3 space-y-2.5">
            {tournament.bracket.length === 0 ? (
              <p className="border border-white/10 bg-[#171A20] px-4 py-3 text-xs text-slate-400">
                {tournament.bracketSummary || 'Llaves pendientes de sorteo por el comité.'}
              </p>
            ) : (
              tournament.bracket.map((match, idx) => (
                <div
                  key={`${match.round}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-[#171A20] px-4 py-3 text-sm"
                >
                  <span className="font-mono text-xs text-slate-400">{match.round}</span>
                  <div className="flex items-center gap-3 font-medium">
                    <span
                      className={
                        match.winner === match.teamA ? 'font-bold text-amber-300' : 'text-white'
                      }
                    >
                      {match.teamA}
                    </span>
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      {match.scoreA !== null ? `${match.scoreA} - ${match.scoreB}` : 'vs'}
                    </span>
                    <span
                      className={
                        match.winner === match.teamB ? 'font-bold text-amber-300' : 'text-white'
                      }
                    >
                      {match.teamB}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="mt-6">
          <h4 className="flex items-center gap-2 font-display text-sm font-bold text-white">
            <Users className="h-4 w-4 text-amber-400" />
            Escuadras inscritas ({tournament.registeredTeams.length})
          </h4>
          <ul className="mt-3 divide-y divide-white/10 border border-white/10 bg-[#171A20]">
            {tournament.registeredTeams.length === 0 ? (
              <li className="px-4 py-3 text-xs text-slate-400">
                Aún no hay escuadras inscritas en Firestore. Sé el primero en registrarte.
              </li>
            ) : (
              tournament.registeredTeams.map((team, idx) => (
                <li
                  key={`${team.teamName}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs"
                >
                  <span className="font-semibold text-white">{team.teamName}</span>
                  <span className="font-mono text-slate-300">
                    Capitán: {team.captainIgn}
                  </span>
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="mt-6 flex justify-end gap-3 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="mc-btn-stone px-4 py-2 text-xs font-bold"
          >
            Cerrar
          </button>
          {tournament.status !== 'Finalizado' && (
            <button
              type="button"
              onClick={() => {
                const id = tournament.id;
                onClose();
                onOpenRegistration(id);
              }}
              className="mc-btn-gold px-4 py-2 text-xs font-extrabold"
            >
              Inscribir mi escuadra
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface RegistrationModalProps {
  tournaments: LiveTournament[];
  selectedTournamentId: string | null;
  user: User | null;
  onSignIn: () => Promise<void>;
  onClose: () => void;
  onRegisterSquad: (
    tournamentId: string,
    payload: { teamName: string; captainIgn: string; discord: string }
  ) => Promise<void>;
}

export function RegistrationModal({
  tournaments,
  selectedTournamentId,
  user,
  onSignIn,
  onClose,
  onRegisterSquad,
}: RegistrationModalProps) {
  const [teamName, setTeamName] = useState('');
  const [captainIgn, setCaptainIgn] = useState('');
  const [discord, setDiscord] = useState('');
  const [targetTournamentId, setTargetTournamentId] = useState('');
  const [formError, setFormError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!selectedTournamentId) return null;

  const effectiveTournamentId =
    targetTournamentId || selectedTournamentId || tournaments[0]?.id || '';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      setFormError('Conecta primero tu cuenta de Google para guardar la inscripción.');
      return;
    }

    const cleanTeam = teamName.trim();
    const cleanIgn = captainIgn.trim();
    const cleanDiscord = discord.trim();

    if (cleanTeam.length < 3 || cleanTeam.length > 40) {
      setFormError('El nombre de la escuadra debe tener entre 3 y 40 caracteres.');
      return;
    }
    if (!/^[a-zA-Z0-9_]{3,16}$/.test(cleanIgn)) {
      setFormError(
        'Introduce un usuario de Minecraft válido (3 a 16 caracteres alfanuméricos o guion bajo).'
      );
      return;
    }
    if (cleanDiscord.length < 2 || cleanDiscord.length > 40) {
      setFormError('Introduce tu usuario de Discord para coordinar los enfrentamientos.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      await onRegisterSquad(effectiveTournamentId, {
        teamName: cleanTeam,
        captainIgn: cleanIgn,
        discord: cleanDiscord,
      });

      setSubmitSuccess(`Escuadra "${cleanTeam}" inscrita en Firestore correctamente.`);
      setTeamName('');
      setCaptainIgn('');
      setDiscord('');

      window.setTimeout(() => {
        setSubmitSuccess('');
        onClose();
      }, 950);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'No se pudo completar la inscripción.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="register-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="mc-panel w-full max-w-lg p-6">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-xs font-semibold text-amber-400">Registro oficial del clan</p>
            <h3
              id="register-dialog-title"
              className="mt-1 font-display text-xl font-bold text-white"
            >
              Inscribir Escuadra en Torneo
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar formulario de inscripción"
            className="mc-btn-stone inline-flex h-10 w-10 items-center justify-center"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!user && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-amber-500/40 bg-amber-950/40 p-3 text-xs text-amber-200">
            <span>Conecta tu cuenta de Google para validar la inscripción en Firestore.</span>
            <button
              type="button"
              onClick={() => void onSignIn()}
              className="mc-btn-emerald inline-flex items-center gap-1.5 px-3 py-1.5 font-extrabold"
            >
              <LogIn className="h-3.5 w-3.5" />
              Conectar
            </button>
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
          <div>
            <label htmlFor="reg-tournament" className="block text-xs font-medium text-slate-300">
              Torneo seleccionado
            </label>
            <select
              id="reg-tournament"
              value={effectiveTournamentId}
              onChange={(e) => setTargetTournamentId(e.target.value)}
              className="mt-1.5 w-full border-2 border-[#14171C] bg-[#15181E] px-3 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
            >
              {tournaments
                .filter((t) => t.status !== 'Finalizado')
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.registeredTeams.length}/{t.maxTeams})
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label htmlFor="reg-team" className="block text-xs font-medium text-slate-300">
              Nombre de la escuadra
            </label>
            <input
              id="reg-team"
              type="text"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="Ej. Guardia Basalto"
              className="mt-1.5 w-full border-2 border-[#14171C] bg-[#15181E] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-ign" className="block text-xs font-medium text-slate-300">
              Usuario de Minecraft del capitán (IGN)
            </label>
            <input
              id="reg-ign"
              type="text"
              value={captainIgn}
              onChange={(e) => setCaptainIgn(e.target.value)}
              placeholder="Ej. Kaelen_MC"
              className="mt-1.5 w-full border-2 border-[#14171C] bg-[#15181E] px-3 py-2.5 font-mono text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-discord" className="block text-xs font-medium text-slate-300">
              Usuario de Discord (privado para organizadores)
            </label>
            <input
              id="reg-discord"
              type="text"
              value={discord}
              onChange={(e) => setDiscord(e.target.value)}
              placeholder="Ej. kaelen#4401"
              className="mt-1.5 w-full border-2 border-[#14171C] bg-[#15181E] px-3 py-2.5 font-mono text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
            />
          </div>

          {formError && (
            <p
              role="alert"
              className="border border-red-500/40 bg-red-950/40 px-3 py-2 text-xs text-red-200"
            >
              {formError}
            </p>
          )}

          {submitSuccess && (
            <p
              role="status"
              className="border border-emerald-500/40 bg-emerald-950/40 px-3 py-2 text-xs text-emerald-200"
            >
              {submitSuccess}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="mc-btn-stone px-4 py-2 text-xs font-bold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="mc-btn-gold enchant-glint px-5 py-2 text-xs font-extrabold disabled:opacity-60"
            >
              {submitting ? 'Guardando...' : 'Confirmar Inscripción'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
