import { useState } from 'react';
import { Search, Swords, Trophy } from 'lucide-react';
import { TOP_SQUADS, type TournamentCategory } from '../data/clanData';
import type { LiveTournament } from '../services/clanFirestore';
import { resolveTournamentImage } from '../utils/clanImages';
import { VoxelCrestIcon } from './VoxelIcons';

interface TournamentsSectionProps {
  tournaments: LiveTournament[];
  onOpenJoinModal: (tournamentId: string) => void;
  onOpenBracketModal: (tournament: LiveTournament) => void;
}

const CATEGORIES: TournamentCategory[] = ['Todos', 'PvP / UHC', 'Construcción', 'Técnico'];

export function TournamentsSection({
  tournaments,
  onOpenJoinModal,
  onOpenBracketModal,
}: TournamentsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<TournamentCategory>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const filteredTournaments = tournaments.filter((t) => {
    const matchesCat = activeCategory === 'Todos' || t.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.format.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <section id="torneos" className="mx-auto max-w-[1380px] px-3 py-6 sm:px-5">
      <div className="mc-panel p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold text-amber-400">Calendario competitivo</p>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-white">
              Torneos activos y llaves
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-300">
              Competiciones oficiales del clan con estado actualizado automáticamente según el calendario y arbitraje en vivo.
            </p>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar torneo..."
              aria-label="Buscar torneo"
              className="w-56 border-2 border-[#14171C] bg-[#15181E] py-2 pr-3 pl-9 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Category Filter */}
        <div
          role="tablist"
          aria-label="Filtrar torneos por modalidad"
          className="mt-6 flex flex-wrap items-center gap-2 border-b border-white/10 pb-4"
        >
          {CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(category)}
                className={`px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 ${
                  active ? 'mc-btn-stone-active' : 'mc-btn-stone'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Tournaments Grid */}
        {filteredTournaments.length === 0 ? (
          <div className="deepslate-surface mt-8 p-10 text-center">
            <p className="font-display text-lg font-semibold text-white">
              No hay torneos que coincidan con tu búsqueda
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Prueba otra categoría o limpia el filtro de texto.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('Todos');
                setSearchQuery('');
              }}
              className="mc-btn-stone mt-4 px-4 py-2 text-xs font-bold"
            >
              Restablecer filtros
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {filteredTournaments.map((tournament) => {
              const resolvedImage = resolveTournamentImage(tournament.imagePath);
              const showFallbackVisual =
                !resolvedImage || brokenImages[tournament.id];
              const isFinished = tournament.status === 'Finalizado';

              return (
                <article
                  key={tournament.id}
                  data-testid={`tournament-card-${tournament.id}`}
                  className="deepslate-surface flex flex-col overflow-hidden"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden border-b-2 border-[#14171C] bg-[#12161B]">
                    {!showFallbackVisual ? (
                      <img
                        src={resolvedImage}
                        alt={tournament.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImages((prev) => ({
                            ...prev,
                            [tournament.id]: true,
                          }))
                        }
                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="voxel-grid-bg flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1C222B] via-[#13171D] to-[#0E1116] p-6 text-center">
                        <VoxelCrestIcon className="h-14 w-14 text-amber-400" />
                        <p className="mt-3 font-display text-lg font-semibold text-white">
                          {tournament.category}
                        </p>
                        <p className="mt-1 font-mono text-xs text-slate-400">
                          Parcelas 64x64 · Pizarra Profunda
                        </p>
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1F242B] via-transparent to-transparent"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span
                          className={`font-semibold ${
                            isFinished ? 'text-slate-400' : 'text-amber-400'
                          }`}
                        >
                          {tournament.status}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{tournament.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{tournament.dateLabel}</span>
                      </div>

                      <h3 className="mt-2 font-display text-xl font-bold text-white">
                        {tournament.title}
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-slate-300">
                        {tournament.description}
                      </p>

                      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-xs">
                        <div>
                          <dt className="text-slate-400">Formato</dt>
                          <dd className="mt-0.5 font-medium text-slate-200">
                            {tournament.format}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-400">Cupos inscritos</dt>
                          <dd className="mt-0.5 font-mono font-semibold text-white tabular-nums">
                            {tournament.registeredTeams.length} / {tournament.maxTeams} escuadras
                          </dd>
                        </div>
                        <div className="col-span-2">
                          <dt className="text-slate-400">Premio</dt>
                          <dd className="mt-0.5 font-medium text-slate-200">
                            {tournament.prize}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-3 pt-2">
                      {!isFinished && (
                        <button
                          type="button"
                          onClick={() => onOpenJoinModal(tournament.id)}
                          className="mc-btn-gold enchant-glint inline-flex items-center gap-2 px-4 py-2 text-xs font-extrabold whitespace-nowrap shrink-0"
                        >
                          <Swords className="h-3.5 w-3.5" />
                          Inscribirse
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenBracketModal(tournament)}
                        className="mc-btn-stone inline-flex items-center gap-2 px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0"
                      >
                        <Trophy className="h-3.5 w-3.5 text-amber-300" />
                        Ver Llaves y Escuadras
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Top Clan Squads Table */}
        <div className="mt-10">
          <h3 className="font-display text-lg font-bold text-white">
            Escuadras destacadas de la temporada
          </h3>
          <div className="deepslate-surface mt-3 overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs text-slate-400">
                  <th className="px-5 py-3 font-medium">Puesto</th>
                  <th className="px-5 py-3 font-medium">Escuadra</th>
                  <th className="px-5 py-3 font-medium">Capitán IGN</th>
                  <th className="px-5 py-3 font-medium">Especialidad</th>
                  <th className="px-5 py-3 text-right font-medium">Trofeos</th>
                  <th className="px-5 py-3 text-right font-medium">Efectividad</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {TOP_SQUADS.map((squad) => (
                  <tr key={squad.rank} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-amber-400 tabular-nums">
                      0{squad.rank}
                    </td>
                    <td className="px-5 py-3 font-semibold text-white">{squad.squadName}</td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-300">
                      {squad.leaderIgn}
                    </td>
                    <td className="px-5 py-3 text-slate-300">{squad.division}</td>
                    <td className="px-5 py-3 text-right font-mono font-semibold text-white tabular-nums">
                      {squad.trophies}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-slate-300 tabular-nums">
                      {squad.winRate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
