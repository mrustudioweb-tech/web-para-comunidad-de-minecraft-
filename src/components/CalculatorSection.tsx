import { useState } from 'react';
import { ArrowLeftRight, Boxes, Compass, Sparkles } from 'lucide-react';
import {
  MINECRAFT_RECIPES,
  calculateAnvilPenalty,
  calculateCraftingRequirements,
  calculateTravelMetrics,
  calculateXpRequired,
  convertNetherToOverworld,
  convertOverworldToNether,
} from '../utils/minecraftCalc';

type CalcTab = 'portals' | 'materials' | 'xp';

export function CalculatorSection() {
  const [activeTab, setActiveTab] = useState<CalcTab>('portals');

  // Tab 1: Portals & Travel state
  const [direction, setDirection] = useState<'ow-to-nether' | 'nether-to-ow'>('ow-to-nether');
  const [coordX, setCoordX] = useState('1600');
  const [coordY, setCoordY] = useState('64');
  const [coordZ, setCoordZ] = useState('-800');

  const [destX, setDestX] = useState('2400');
  const [destZ, setDestZ] = useState('1200');

  // Tab 2: Materials state
  const [selectedRecipeId, setSelectedRecipeId] = useState(MINECRAFT_RECIPES[0].id);
  const [craftQty, setCraftQty] = useState('1');

  // Tab 3: XP & Anvil state
  const [startLvl, setStartLvl] = useState('0');
  const [targetLvl, setTargetLvl] = useState('30');
  const [anvilUses, setAnvilUses] = useState('2');
  const [anvilBaseCost, setAnvilBaseCost] = useState('8');

  const numX = Number(coordX) || 0;
  const numY = Number(coordY) || 64;
  const numZ = Number(coordZ) || 0;

  const portalResult =
    direction === 'ow-to-nether'
      ? convertOverworldToNether(numX, numY, numZ)
      : convertNetherToOverworld(numX, numY, numZ);

  const travelEstimate = calculateTravelMetrics(
    numX,
    numZ,
    Number(destX) || 0,
    Number(destZ) || 0
  );

  const craftingResult = calculateCraftingRequirements(
    selectedRecipeId,
    Number(craftQty) || 1
  );

  const xpResult = calculateXpRequired(Number(startLvl) || 0, Number(targetLvl) || 0);
  const anvilResult = calculateAnvilPenalty(
    Number(anvilUses) || 0,
    Number(anvilBaseCost) || 1
  );

  const handleSwapCoordinates = () => {
    setCoordX(String(portalResult.x));
    setCoordY(String(portalResult.y));
    setCoordZ(String(portalResult.z));
    setDirection((prev) =>
      prev === 'ow-to-nether' ? 'nether-to-ow' : 'ow-to-nether'
    );
  };

  return (
    <section id="calculadora" className="scroll-mt-20 border-b border-white/10 bg-[#0D1116] py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium tracking-wide text-[var(--shader-primary)]">
              Herramientas técnicas de ingeniería
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              03. Calculadora de Minecraft
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
              Enlaza portales del Nether con precisión de bloque, estima materiales por shulker boxes y optimiza tus encantamientos antes de llegar al límite del yunque.
            </p>
          </div>
        </div>

        {/* Calculator Tool Tabs */}
        <div
          role="tablist"
          aria-label="Herramientas de la calculadora"
          className="mt-8 flex flex-wrap gap-2 border-b border-white/10 pb-4"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'portals'}
            onClick={() => setActiveTab('portals')}
            className={`inline-flex items-center gap-2 rounded-sm px-4 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
              activeTab === 'portals'
                ? 'bg-[var(--shader-primary)] text-slate-950'
                : 'bg-[#12171D] text-slate-300 hover:bg-[#192028] hover:text-white'
            }`}
          >
            <Compass className="h-4 w-4" />
            Portales del Nether
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'materials'}
            onClick={() => setActiveTab('materials')}
            className={`inline-flex items-center gap-2 rounded-sm px-4 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
              activeTab === 'materials'
                ? 'bg-[var(--shader-primary)] text-slate-950'
                : 'bg-[#12171D] text-slate-300 hover:bg-[#192028] hover:text-white'
            }`}
          >
            <Boxes className="h-4 w-4" />
            Materiales y Shulkers
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'xp'}
            onClick={() => setActiveTab('xp')}
            className={`inline-flex items-center gap-2 rounded-sm px-4 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
              activeTab === 'xp'
                ? 'bg-[var(--shader-primary)] text-slate-950'
                : 'bg-[#12171D] text-slate-300 hover:bg-[#192028] hover:text-white'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            Experiencia y Yunque
          </button>
        </div>

        {/* TAB 1: Portals & Travel */}
        {activeTab === 'portals' && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="deepslate-surface rounded-sm p-6 lg:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <h3 className="font-display text-lg font-bold text-white">
                  Conversor de coordenadas
                </h3>
                <button
                  type="button"
                  onClick={handleSwapCoordinates}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 bg-[#0B0E11] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-[var(--shader-primary)]"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5 text-[var(--shader-primary)]" />
                  {direction === 'ow-to-nether'
                    ? 'Overworld a Nether'
                    : 'Nether a Overworld'}
                </button>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="calc-x" className="block text-xs text-slate-400">
                    Coordenada X
                  </label>
                  <input
                    id="calc-x"
                    type="number"
                    value={coordX}
                    onChange={(e) => setCoordX(e.target.value)}
                    className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#0B0E11] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[var(--shader-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="calc-y" className="block text-xs text-slate-400">
                    Altura Y
                  </label>
                  <input
                    id="calc-y"
                    type="number"
                    value={coordY}
                    onChange={(e) => setCoordY(e.target.value)}
                    className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#0B0E11] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[var(--shader-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="calc-z" className="block text-xs text-slate-400">
                    Coordenada Z
                  </label>
                  <input
                    id="calc-z"
                    type="number"
                    value={coordZ}
                    onChange={(e) => setCoordZ(e.target.value)}
                    className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#0B0E11] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[var(--shader-primary)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 rounded-sm border border-white/10 bg-[#0B0E11] p-5">
                <p className="text-xs font-medium text-[var(--shader-primary)]">
                  {direction === 'ow-to-nether'
                    ? 'Posición exacta del portal en el Nether'
                    : 'Posición exacta del portal en el Overworld'}
                </p>
                <div
                  data-testid="portal-output"
                  className="mt-2 font-mono text-2xl font-bold text-white tabular-nums"
                >
                  X: {portalResult.x} · Y: {portalResult.y} · Z: {portalResult.z}
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-3 text-xs">
                  <div>
                    <dt className="text-slate-400">Chunk de destino</dt>
                    <dd className="mt-0.5 font-mono text-slate-200 tabular-nums">
                      ({portalResult.chunkX}, {portalResult.chunkZ})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Archivo de región</dt>
                    <dd className="mt-0.5 font-mono text-slate-200">
                      {portalResult.regionFile}
                    </dd>
                  </div>
                </dl>

                {portalResult.isNetherRoof && (
                  <p className="mt-3 rounded-sm border border-amber-500/35 bg-amber-950/30 px-3 py-2 text-xs text-amber-200">
                    Aviso: La altura Y={portalResult.y} supera la capa de bedrock del techo del Nether (Y=128).
                  </p>
                )}
              </div>
            </div>

            {/* Travel Time Estimator */}
            <div className="deepslate-surface rounded-sm p-6 lg:col-span-6">
              <div className="border-b border-white/10 pb-4">
                <h3 className="font-display text-lg font-bold text-white">
                  Distancia y tiempo de viaje
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Calcula el trayecto desde tus coordenadas origen hasta un punto objetivo del Overworld.
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="dest-x" className="block text-xs text-slate-400">
                    Destino Overworld X
                  </label>
                  <input
                    id="dest-x"
                    type="number"
                    value={destX}
                    onChange={(e) => setDestX(e.target.value)}
                    className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#0B0E11] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[var(--shader-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="dest-z" className="block text-xs text-slate-400">
                    Destino Overworld Z
                  </label>
                  <input
                    id="dest-z"
                    type="number"
                    value={destZ}
                    onChange={(e) => setDestZ(e.target.value)}
                    className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#0B0E11] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[var(--shader-primary)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between rounded-sm border border-white/10 bg-[#0B0E11] px-4 py-3 text-xs">
                <span className="text-slate-400">Distancia lineal Overworld</span>
                <span className="font-mono text-base font-bold text-white tabular-nums">
                  {travelEstimate.distance2D.toLocaleString('es-ES')} bloques
                </span>
              </div>

              <div className="mt-4 divide-y divide-white/10 rounded-sm border border-white/10 bg-[#0B0E11]">
                {travelEstimate.metrics.map((m) => (
                  <div
                    key={m.method}
                    className="flex items-center justify-between gap-4 px-4 py-2.5 text-xs"
                  >
                    <span className="text-slate-300">{m.method}</span>
                    <span className="font-mono font-semibold text-[var(--shader-primary)] tabular-nums">
                      {m.formattedTime}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Crafting & Shulkers */}
        {activeTab === 'materials' && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="deepslate-surface rounded-sm p-6 lg:col-span-5">
              <h3 className="font-display text-lg font-bold text-white">
                Configuración de crafteo
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Selecciona una estructura o componente técnico y la cantidad deseada.
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label htmlFor="recipe-select" className="block text-xs text-slate-300">
                    Proyecto o bloque
                  </label>
                  <select
                    id="recipe-select"
                    value={selectedRecipeId}
                    onChange={(e) => setSelectedRecipeId(e.target.value)}
                    className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#0B0E11] px-3 py-2.5 text-sm text-white focus:border-[var(--shader-primary)] focus:outline-none"
                  >
                    {MINECRAFT_RECIPES.map((recipe) => (
                      <option key={recipe.id} value={recipe.id}>
                        {recipe.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="recipe-qty" className="block text-xs text-slate-300">
                    Cantidad
                  </label>
                  <input
                    id="recipe-qty"
                    type="number"
                    min={1}
                    max={10000}
                    value={craftQty}
                    onChange={(e) => setCraftQty(e.target.value)}
                    className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#0B0E11] px-3 py-2.5 font-mono text-sm text-white tabular-nums focus:border-[var(--shader-primary)] focus:outline-none"
                  />
                  <div className="mt-2 flex gap-2">
                    {[1, 16, 64, 128].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setCraftQty(String(preset))}
                        className="rounded-sm border border-white/10 bg-[#0B0E11] px-3 py-1 font-mono text-xs text-slate-300 hover:border-[var(--shader-primary)] hover:text-white"
                      >
                        x{preset}
                      </button>
                    ))}
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-xs">
                  <div className="rounded-sm border border-white/10 bg-[#0B0E11] p-3">
                    <dt className="text-slate-400">Stacks (x64)</dt>
                    <dd
                      data-testid="crafting-stacks"
                      className="mt-1 font-mono text-base font-bold text-white tabular-nums"
                    >
                      {craftingResult.stacks} stacks + {craftingResult.remainder}
                    </dd>
                  </div>
                  <div className="rounded-sm border border-white/10 bg-[#0B0E11] p-3">
                    <dt className="text-slate-400">Cajas de Shulker</dt>
                    <dd className="mt-1 font-mono text-base font-bold text-[var(--shader-primary)] tabular-nums">
                      {craftingResult.shulkerBoxes} cajas
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="deepslate-surface rounded-sm p-6 lg:col-span-7">
              <h3 className="font-display text-lg font-bold text-white">
                Desglose de materias primas
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Total necesario para {craftingResult.quantity} unidad(es) de {craftingResult.recipeName}.
              </p>

              <div className="mt-4 overflow-x-auto rounded-sm border border-white/10 bg-[#0B0E11]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400">
                      <th className="px-4 py-3 font-medium">Material base</th>
                      <th className="px-4 py-3 text-right font-medium">Unidades</th>
                      <th className="px-4 py-3 text-right font-medium">Equivalente en Stacks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {craftingResult.materials.map((mat) => (
                      <tr key={mat.id}>
                        <td className="px-4 py-3 font-medium text-white">{mat.name}</td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-[var(--shader-primary)] tabular-nums">
                          {mat.amount.toLocaleString('es-ES')}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-slate-300 tabular-nums">
                          {mat.stacks} st + {mat.remainder}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: XP & Anvil Cost */}
        {activeTab === 'xp' && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="deepslate-surface rounded-sm p-6 lg:col-span-6">
              <h3 className="font-display text-lg font-bold text-white">
                Calculadora de Experiencia (XP)
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Curva exacta de Minecraft Java para planificar sesiones de encantamiento en la granja de Endermen.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="xp-start" className="block text-xs text-slate-400">
                    Nivel inicial
                  </label>
                  <input
                    id="xp-start"
                    type="number"
                    min={0}
                    max={500}
                    value={startLvl}
                    onChange={(e) => setStartLvl(e.target.value)}
                    className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#0B0E11] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[var(--shader-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="xp-target" className="block text-xs text-slate-400">
                    Nivel objetivo
                  </label>
                  <input
                    id="xp-target"
                    type="number"
                    min={0}
                    max={500}
                    value={targetLvl}
                    onChange={(e) => setTargetLvl(e.target.value)}
                    className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#0B0E11] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[var(--shader-primary)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStartLvl('0');
                    setTargetLvl('30');
                  }}
                  className="rounded-sm border border-white/10 bg-[#0B0E11] px-3 py-1 font-mono text-xs text-slate-300 hover:border-[var(--shader-primary)]"
                >
                  Nivel 0 a 30
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStartLvl('27');
                    setTargetLvl('30');
                  }}
                  className="rounded-sm border border-white/10 bg-[#0B0E11] px-3 py-1 font-mono text-xs text-slate-300 hover:border-[var(--shader-primary)]"
                >
                  Nivel 27 a 30
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStartLvl('0');
                    setTargetLvl('50');
                  }}
                  className="rounded-sm border border-white/10 bg-[#0B0E11] px-3 py-1 font-mono text-xs text-slate-300 hover:border-[var(--shader-primary)]"
                >
                  Nivel 0 a 50
                </button>
              </div>

              <div className="mt-5 rounded-sm border border-white/10 bg-[#0B0E11] p-5">
                <p className="text-xs text-slate-400">Puntos de experiencia requeridos</p>
                <p
                  data-testid="xp-delta-output"
                  className="mt-1 font-mono text-3xl font-bold text-[var(--shader-primary)] tabular-nums"
                >
                  {xpResult.xpDelta.toLocaleString('es-ES')} XP
                </p>
                <p className="mt-2 text-xs text-slate-300 tabular-nums">
                  Equivalente aproximado a {xpResult.bottlesEstimate.toLocaleString('es-ES')} frascos de experiencia.
                </p>
              </div>
            </div>

            <div className="deepslate-surface rounded-sm p-6 lg:col-span-6">
              <h3 className="font-display text-lg font-bold text-white">
                Simulador de Penalización de Yunque
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Evita el bloqueo de "Demasiado caro" (40 niveles) combinando libros en orden óptimo.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="anvil-uses" className="block text-xs text-slate-400">
                    Usos previos en yunque
                  </label>
                  <input
                    id="anvil-uses"
                    type="number"
                    min={0}
                    max={10}
                    value={anvilUses}
                    onChange={(e) => setAnvilUses(e.target.value)}
                    className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#0B0E11] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[var(--shader-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="anvil-base" className="block text-xs text-slate-400">
                    Coste base del encantamiento
                  </label>
                  <input
                    id="anvil-base"
                    type="number"
                    min={1}
                    max={60}
                    value={anvilBaseCost}
                    onChange={(e) => setAnvilBaseCost(e.target.value)}
                    className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#0B0E11] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-[var(--shader-primary)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5 rounded-sm border border-white/10 bg-[#0B0E11] p-5">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-400">Coste total de la fusión</span>
                  <span
                    className={`font-mono text-2xl font-bold tabular-nums ${
                      anvilResult.tooExpensive ? 'text-red-400' : 'text-emerald-400'
                    }`}
                  >
                    {anvilResult.totalLevels} niveles
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-300 tabular-nums">
                  Penalización acumulada por trabajo previo: +{anvilResult.penaltyLevels} niveles.
                </p>
                <p
                  className={`mt-3 rounded-sm border px-3 py-2 text-xs ${
                    anvilResult.tooExpensive
                      ? 'border-red-500/40 bg-red-950/35 text-red-200'
                      : 'border-emerald-500/35 bg-emerald-950/30 text-emerald-200'
                  }`}
                >
                  {anvilResult.tooExpensive
                    ? 'Bloqueado en Supervivencia: supera el límite máximo de 39 niveles ("Demasiado caro").'
                    : 'Operación válida en Supervivencia dentro del límite del yunque.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
