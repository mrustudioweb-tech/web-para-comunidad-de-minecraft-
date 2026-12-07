import { useState } from 'react';
import { AlertTriangle, Ban, Check, ChevronDown, Search } from 'lucide-react';
import type {
  ModPolicy,
  ModVerdict,
  RuleCategory,
  RuleEntry,
} from '../data/clanData';

interface RulesSectionProps {
  rules: RuleEntry[];
  mods: ModPolicy[];
}

const RULE_CATEGORIES: RuleCategory[] = [
  'Todas',
  'Convivencia',
  'PvP',
  'Técnico',
  'Integridad',
];

function VerdictDisplay({ verdict }: { verdict: ModVerdict }) {
  if (verdict === 'Permitido') {
    return (
      <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
        <Check className="h-3.5 w-3.5 shrink-0" />
        <span>Permitido</span>
      </span>
    );
  }
  if (verdict === 'Limitado en Torneo') {
    return (
      <span className="inline-flex items-center gap-1.5 font-medium text-amber-300">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        <span>Limitado en Torneo</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 font-medium text-red-400">
      <Ban className="h-3.5 w-3.5 shrink-0" />
      <span>Prohibido</span>
    </span>
  );
}

export function RulesSection({ rules, mods }: RulesSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<RuleCategory>('Todas');
  const [query, setQuery] = useState('');
  const [expandedRuleId, setExpandedRuleId] = useState<string>(rules[0]?.id ?? 'rule-01');
  const [pledgeAccepted, setPledgeAccepted] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredRules = rules.filter((rule) => {
    const matchesCat =
      selectedCategory === 'Todas' || rule.category === selectedCategory;
    const matchesQuery =
      !normalizedQuery ||
      rule.title.toLowerCase().includes(normalizedQuery) ||
      rule.summary.toLowerCase().includes(normalizedQuery) ||
      rule.chapter.toLowerCase().includes(normalizedQuery) ||
      rule.details.some((d) => d.toLowerCase().includes(normalizedQuery));
    return matchesCat && matchesQuery;
  });

  const filteredMods = mods.filter((mod) => {
    if (!normalizedQuery) return true;
    return (
      mod.name.toLowerCase().includes(normalizedQuery) ||
      mod.category.toLowerCase().includes(normalizedQuery) ||
      mod.verdict.toLowerCase().includes(normalizedQuery) ||
      mod.note.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <section id="reglas" className="scroll-mt-20 border-b border-white/10 bg-[#0B0E11] py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium tracking-wide text-[var(--shader-primary)]">
              Código de conducta y juego limpio
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              02. Reglamento oficial y mods
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
              Normativa aplicable al servidor supervivencia y a todos los torneos del clan. Utiliza el buscador para verificar clientes o reglas específicas.
            </p>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar regla o mod (ej. Litematica)..."
              aria-label="Buscar regla o mod"
              className="w-72 max-w-full rounded-sm border border-white/15 bg-[#12171D] py-2 pr-3 pl-9 text-sm text-white placeholder:text-slate-500 focus:border-[var(--shader-primary)] focus:outline-none"
            />
          </div>
        </div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Filtrar reglamento por sección"
          className="mt-6 flex flex-wrap items-center gap-1.5 border-b border-white/10 pb-4"
        >
          {RULE_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-sm px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--shader-primary)] text-slate-950'
                    : 'bg-[#12171D] text-slate-300 hover:bg-[#192028] hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Rule Chapters Accordion */}
          <div className="space-y-3 lg:col-span-6">
            <h3 className="font-display text-lg font-bold text-white">
              Capítulos del reglamento
            </h3>

            {filteredRules.length === 0 ? (
              <div className="deepslate-surface rounded-sm p-6 text-sm text-slate-400">
                No se encontraron capítulos del reglamento con ese término.
              </div>
            ) : (
              filteredRules.map((rule) => {
                const isOpen = expandedRuleId === rule.id;
                return (
                  <div
                    key={rule.id}
                    className="deepslate-surface overflow-hidden rounded-sm transition-colors"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setExpandedRuleId(isOpen ? '' : rule.id)}
                      className="flex w-full items-start justify-between gap-4 p-5 text-left hover:bg-white/[0.02]"
                    >
                      <div>
                        <p className="text-xs font-medium text-[var(--shader-primary)]">
                          {rule.chapter}
                        </p>
                        <p className="mt-1 font-display text-base font-bold text-white">
                          {rule.title}
                        </p>
                        <p className="mt-1 text-sm text-slate-300">{rule.summary}</p>
                      </div>
                      <ChevronDown
                        className={`mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[var(--shader-primary)]' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="border-t border-white/10 bg-[#0D1116] px-5 py-4 text-sm text-slate-300">
                        <ul className="list-disc space-y-2 pl-4">
                          {rule.details.map((detail, index) => (
                            <li key={index}>{detail}</li>
                          ))}
                        </ul>
                        <p className="mt-4 border-t border-white/10 pt-3 text-xs text-slate-400">
                          <span className="font-semibold text-slate-200">Sanción aplicable: </span>
                          {rule.sanction}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })
            )}

            <div className="deepslate-surface flex flex-wrap items-center justify-between gap-4 rounded-sm p-5">
              <div>
                <p className="text-sm font-semibold text-white">
                  Compromiso de juego limpio
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Requerido antes de disputar rondas oficiales del clan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPledgeAccepted((prev) => !prev)}
                aria-pressed={pledgeAccepted}
                className={`inline-flex items-center gap-2 rounded-sm px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  pledgeAccepted
                    ? 'border border-emerald-500/40 bg-emerald-950/50 text-emerald-300'
                    : 'bg-[var(--shader-primary)] text-slate-950 hover:brightness-110'
                }`}
              >
                {pledgeAccepted ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Reglamento aceptado
                  </>
                ) : (
                  'Aceptar reglamento'
                )}
              </button>
            </div>
          </div>

          {/* Mod Verification Table */}
          <div className="lg:col-span-6">
            <h3 className="font-display text-lg font-bold text-white">
              Verificador de modificaciones y clientes
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Consulta al instante si un mod de Fabric, Forge o paquete de recursos está autorizado.
            </p>

            <div className="deepslate-surface mt-3 overflow-x-auto rounded-sm">
              {filteredMods.length === 0 ? (
                <div className="p-6 text-sm text-slate-400">
                  No hay mods registrados que coincidan con "{query}". Si tienes dudas sobre otro mod, consúltalo por ticket antes de conectarte.
                </div>
              ) : (
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400">
                      <th className="px-4 py-3 font-medium">Mod / Cliente</th>
                      <th className="px-4 py-3 font-medium">Dictamen</th>
                      <th className="px-4 py-3 font-medium">Observación</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredMods.map((mod) => (
                      <tr key={mod.id} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-white">{mod.name}</p>
                          <p className="text-[11px] text-slate-400">{mod.category}</p>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <VerdictDisplay verdict={mod.verdict} />
                        </td>
                        <td className="px-4 py-3 text-slate-300">{mod.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
