import { useState } from 'react';
import { Search } from 'lucide-react';
import type { LiveClanMember } from '../services/clanFirestore';
import { PixelAvatarTile } from './MinecraftPixelArt';

interface MembersSectionProps {
  members: LiveClanMember[];
}

export function MembersSection({ members }: MembersSectionProps) {
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('Todos');

  const filtered = members.filter((m) => {
    const matchesRole = roleFilter === 'Todos' || m.role === roleFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      m.ign.toLowerCase().includes(q) ||
      m.squad.toLowerCase().includes(q) ||
      m.specialty.toLowerCase().includes(q);
    return matchesRole && matchesQuery;
  });

  return (
    <section className="mx-auto max-w-[1380px] px-3 py-6 sm:px-5">
      <div className="mc-panel p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold text-amber-400">Censo de jugadores</p>
            <h2 className="mt-1 font-display text-3xl font-bold text-white">
              Miembros y Escuadras Activas
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar IGN o escuadra..."
                aria-label="Buscar miembro o escuadra"
                className="w-56 border-2 border-[#14171C] bg-[#13161B] py-1.5 pr-3 pl-9 text-sm text-white focus:border-amber-400 focus:outline-none"
              />
            </div>

            {['Todos', 'Comandante', 'Oficial', 'Ingeniero', 'Constructor', 'Vanguardia'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`px-3 py-1.5 text-xs font-bold ${
                  roleFilter === r ? 'mc-btn-stone-active' : 'mc-btn-stone'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((member, idx) => (
            <div key={member.id} className="deepslate-surface flex items-start gap-3.5 p-4">
              <PixelAvatarTile variant={idx} className="h-11 w-11 shrink-0 border-2 border-black" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-mono text-sm font-bold text-white">
                    {member.ign}
                  </p>
                  <span
                    className={`font-mono text-[11px] font-bold ${
                      member.status === 'Conectado' ? 'text-emerald-400' : 'text-slate-400'
                    }`}
                  >
                    {member.status}
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-semibold text-amber-300">
                  {member.role} · {member.squad}
                </p>
                <p className="mt-1.5 text-xs text-slate-300">{member.specialty}</p>
                <p className="mt-2 font-mono text-[11px] text-slate-400 tabular-nums">
                  Nivel de Clan: LVL {member.level}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
