export interface CoordinateResult {
  x: number;
  y: number;
  z: number;
  chunkX: number;
  chunkZ: number;
  regionX: number;
  regionZ: number;
  regionFile: string;
  isNetherRoof: boolean;
}

export interface TravelMetric {
  method: string;
  speedBlocksPerSec: number;
  seconds: number;
  formattedTime: string;
}

export interface TravelEstimate {
  distance2D: number;
  netherDistance2D: number;
  metrics: TravelMetric[];
}

export interface RawMaterialLine {
  id: string;
  name: string;
  amount: number;
  stacks: number;
  remainder: number;
}

export interface RecipeDefinition {
  id: string;
  name: string;
  category: 'Construccion' | 'Redstone' | 'Combate';
  outputLabel: string;
  stackSize: number;
  baseIngredients: Array<{ id: string; name: string; perUnit: number }>;
}

export interface MaterialCalculationResult {
  recipeName: string;
  quantity: number;
  totalBlocksOrItems: number;
  stacks: number;
  remainder: number;
  shulkerBoxes: number;
  materials: RawMaterialLine[];
}

export interface XpCalculationResult {
  startLevel: number;
  targetLevel: number;
  totalXpAtStart: number;
  totalXpAtTarget: number;
  xpDelta: number;
  bottlesEstimate: number;
}

export interface AnvilPenaltyResult {
  priorUses: number;
  penaltyLevels: number;
  baseCost: number;
  totalLevels: number;
  tooExpensive: boolean;
}

export const MINECRAFT_RECIPES: RecipeDefinition[] = [
  {
    id: 'beacon-pyramid',
    name: 'Pirámide de Faro Completa (4 niveles)',
    category: 'Construccion',
    outputLabel: 'bloques minerales',
    stackSize: 64,
    baseIngredients: [
      { id: 'mineral-block', name: 'Bloques de Hierro / Esmeralda (164)', perUnit: 164 },
      { id: 'ingot', name: 'Lingotes equivalentes (x9)', perUnit: 1476 },
      { id: 'nether-star', name: 'Estrella del Nether', perUnit: 1 },
      { id: 'obsidian', name: 'Obsidiana (base del Faro)', perUnit: 3 },
      { id: 'glass', name: 'Cristal (cúpula del Faro)', perUnit: 5 },
    ],
  },
  {
    id: 'enchanting-setup',
    name: 'Mesa de Encantamientos + 15 Librerías',
    category: 'Construccion',
    outputLabel: 'bloques totales',
    stackSize: 64,
    baseIngredients: [
      { id: 'books', name: 'Libros (3 por librería + 1 mesa)', perUnit: 46 },
      { id: 'leather', name: 'Cuero', perUnit: 46 },
      { id: 'sugarcane', name: 'Caña de azúcar (para papel)', perUnit: 138 },
      { id: 'planks', name: 'Tablones de madera (librerías)', perUnit: 90 },
      { id: 'obsidian', name: 'Obsidiana', perUnit: 4 },
      { id: 'diamond', name: 'Diamantes', perUnit: 2 },
    ],
  },
  {
    id: 'hopper',
    name: 'Tolva (Hopper)',
    category: 'Redstone',
    outputLabel: 'tolvas',
    stackSize: 64,
    baseIngredients: [
      { id: 'iron-ingot', name: 'Lingotes de hierro', perUnit: 5 },
      { id: 'planks', name: 'Tablones de madera (para cofre)', perUnit: 8 },
    ],
  },
  {
    id: 'sticky-piston',
    name: 'Pistón Pegajoso',
    category: 'Redstone',
    outputLabel: 'pistones',
    stackSize: 64,
    baseIngredients: [
      { id: 'planks', name: 'Tablones de madera', perUnit: 3 },
      { id: 'cobblestone', name: 'Roca (Cobblestone)', perUnit: 4 },
      { id: 'iron-ingot', name: 'Lingote de hierro', perUnit: 1 },
      { id: 'redstone', name: 'Polvo de Redstone', perUnit: 1 },
      { id: 'slimeball', name: 'Bola de Slime', perUnit: 1 },
    ],
  },
  {
    id: 'observer',
    name: 'Observador',
    category: 'Redstone',
    outputLabel: 'observadores',
    stackSize: 64,
    baseIngredients: [
      { id: 'cobblestone', name: 'Roca (Cobblestone)', perUnit: 6 },
      { id: 'redstone', name: 'Polvo de Redstone', perUnit: 2 },
      { id: 'quartz', name: 'Cuarzo del Nether', perUnit: 1 },
    ],
  },
  {
    id: 'netherite-block',
    name: 'Bloque de Netherite',
    category: 'Combate',
    outputLabel: 'bloques de Netherite',
    stackSize: 64,
    baseIngredients: [
      { id: 'ancient-debris', name: 'Escombros ancestrales (Ancient Debris)', perUnit: 36 },
      { id: 'gold-ingot', name: 'Lingotes de oro', perUnit: 36 },
    ],
  },
];

export function convertOverworldToNether(x: number, y: number, z: number): CoordinateResult {
  const safeX = Number.isFinite(x) ? x : 0;
  const safeY = Number.isFinite(y) ? y : 64;
  const safeZ = Number.isFinite(z) ? z : 0;

  const nx = Math.round(safeX / 8);
  const nz = Math.round(safeZ / 8);
  const ny = Math.max(0, Math.min(255, Math.round(safeY)));
  const chunkX = Math.floor(nx / 16);
  const chunkZ = Math.floor(nz / 16);
  const regionX = Math.floor(chunkX / 32);
  const regionZ = Math.floor(chunkZ / 32);

  return {
    x: nx,
    y: ny,
    z: nz,
    chunkX,
    chunkZ,
    regionX,
    regionZ,
    regionFile: `r.${regionX}.${regionZ}.mca`,
    isNetherRoof: ny >= 128,
  };
}

export function convertNetherToOverworld(x: number, y: number, z: number): CoordinateResult {
  const safeX = Number.isFinite(x) ? x : 0;
  const safeY = Number.isFinite(y) ? y : 64;
  const safeZ = Number.isFinite(z) ? z : 0;

  const ox = Math.round(safeX * 8);
  const oz = Math.round(safeZ * 8);
  const oy = Math.max(-64, Math.min(319, Math.round(safeY)));
  const chunkX = Math.floor(ox / 16);
  const chunkZ = Math.floor(oz / 16);
  const regionX = Math.floor(chunkX / 32);
  const regionZ = Math.floor(chunkZ / 32);

  return {
    x: ox,
    y: oy,
    z: oz,
    chunkX,
    chunkZ,
    regionX,
    regionZ,
    regionFile: `r.${regionX}.${regionZ}.mca`,
    isNetherRoof: false,
  };
}

export function formatDurationSeconds(totalSeconds: number): string {
  const rounded = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;
  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

export function calculateTravelMetrics(
  x1: number,
  z1: number,
  x2: number,
  z2: number
): TravelEstimate {
  const dx = (Number.isFinite(x2) ? x2 : 0) - (Number.isFinite(x1) ? x1 : 0);
  const dz = (Number.isFinite(z2) ? z2 : 0) - (Number.isFinite(z1) ? z1 : 0);
  const distance2D = Math.round(Math.hypot(dx, dz));
  const netherDistance2D = Math.round(distance2D / 8);

  const speeds = [
    { method: 'Caminando (Overworld)', speed: 4.317, dist: distance2D },
    { method: 'Corriendo (Overworld)', speed: 5.612, dist: distance2D },
    { method: 'Elytra con Cohetes (Overworld)', speed: 30.0, dist: distance2D },
    { method: 'Bote en Hielo Azul (Túnel Nether)', speed: 72.7, dist: netherDistance2D },
  ];

  return {
    distance2D,
    netherDistance2D,
    metrics: speeds.map((item) => {
      const sec = item.dist / item.speed;
      return {
        method: item.method,
        speedBlocksPerSec: item.speed,
        seconds: Number(sec.toFixed(1)),
        formattedTime: formatDurationSeconds(sec),
      };
    }),
  };
}

export function calculateCraftingRequirements(
  recipeId: string,
  quantity: number
): MaterialCalculationResult {
  const recipe = MINECRAFT_RECIPES.find((r) => r.id === recipeId) ?? MINECRAFT_RECIPES[0];
  const safeQty = Math.max(1, Math.min(10000, Math.floor(Number.isFinite(quantity) ? quantity : 1)));

  // For beacon-pyramid, each pyramid has 164 mineral blocks
  const unitDisplayCount = recipe.id === 'beacon-pyramid' ? 164 * safeQty : safeQty;
  const stacks = Math.floor(unitDisplayCount / recipe.stackSize);
  const remainder = unitDisplayCount % recipe.stackSize;
  const shulkerBoxes = Number((unitDisplayCount / (27 * recipe.stackSize)).toFixed(2));

  const materials: RawMaterialLine[] = recipe.baseIngredients.map((ing) => {
    const amount = ing.perUnit * safeQty;
    return {
      id: ing.id,
      name: ing.name,
      amount,
      stacks: Math.floor(amount / 64),
      remainder: amount % 64,
    };
  });

  return {
    recipeName: recipe.name,
    quantity: safeQty,
    totalBlocksOrItems: unitDisplayCount,
    stacks,
    remainder,
    shulkerBoxes,
    materials,
  };
}

export function totalXpForLevel(level: number): number {
  const l = Math.max(0, Math.floor(Number.isFinite(level) ? level : 0));
  if (l <= 16) {
    return l * l + 6 * l;
  }
  if (l <= 31) {
    return Math.round(2.5 * l * l - 40.5 * l + 360);
  }
  return Math.round(4.5 * l * l - 162.5 * l + 2220);
}

export function calculateXpRequired(startLevel: number, targetLevel: number): XpCalculationResult {
  const safeStart = Math.max(0, Math.min(500, Math.floor(Number.isFinite(startLevel) ? startLevel : 0)));
  const safeTarget = Math.max(
    safeStart,
    Math.min(500, Math.floor(Number.isFinite(targetLevel) ? targetLevel : safeStart))
  );

  const totalXpAtStart = totalXpForLevel(safeStart);
  const totalXpAtTarget = totalXpForLevel(safeTarget);
  const xpDelta = Math.max(0, totalXpAtTarget - totalXpAtStart);
  const bottlesEstimate = Math.ceil(xpDelta / 7);

  return {
    startLevel: safeStart,
    targetLevel: safeTarget,
    totalXpAtStart,
    totalXpAtTarget,
    xpDelta,
    bottlesEstimate,
  };
}

export function calculateAnvilPenalty(priorUses: number, baseCost: number): AnvilPenaltyResult {
  const safeUses = Math.max(0, Math.min(10, Math.floor(Number.isFinite(priorUses) ? priorUses : 0)));
  const safeBase = Math.max(1, Math.min(60, Math.floor(Number.isFinite(baseCost) ? baseCost : 1)));
  const penaltyLevels = Math.pow(2, safeUses) - 1;
  const totalLevels = penaltyLevels + safeBase;
  return {
    priorUses: safeUses,
    penaltyLevels,
    baseCost: safeBase,
    totalLevels,
    tooExpensive: totalLevels >= 40,
  };
}

export interface ProjectSlotItem {
  id: string;
  label: string;
  iconKey: 'netherite' | 'diamond' | 'gold' | 'emerald' | 'obsidian' | 'iron' | 'redstone';
  required: number;
  defaultContributed: number;
}

export interface ClanProjectSpec {
  id: string;
  name: string;
  items: ProjectSlotItem[];
}

export interface ProjectProgressResult {
  projectName: string;
  totalRequired: number;
  totalContributed: number;
  completionPercent: number;
  rows: Array<
    ProjectSlotItem & {
      contributed: number;
      missing: number;
    }
  >;
}

export const CLAN_PROJECTS: ClanProjectSpec[] = [
  {
    id: 'faro-netherite-4',
    name: 'FARO DE NETHERITE COMPLETO (Nivel 4)',
    items: [
      { id: 'netherite-blocks', label: 'Bloques Netherite', iconKey: 'netherite', required: 164, defaultContributed: 128 },
      { id: 'diamonds', label: 'Diamantes', iconKey: 'diamond', required: 2560, defaultContributed: 1900 },
      { id: 'gold-ingots', label: 'Lingotes de Oro', iconKey: 'gold', required: 512, defaultContributed: 512 },
      { id: 'emeralds', label: 'Esmeraldas', iconKey: 'emerald', required: 512, defaultContributed: 420 },
    ],
  },
  {
    id: 'ciudadela-muralla',
    name: 'MURALLA DE OBSIDIANA Y REDSTONE',
    items: [
      { id: 'obsidian-blocks', label: 'Obsidiana', iconKey: 'obsidian', required: 1280, defaultContributed: 960 },
      { id: 'redstone-dust', label: 'Polvo Redstone', iconKey: 'redstone', required: 640, defaultContributed: 520 },
      { id: 'iron-ingots', label: 'Lingotes Hierro', iconKey: 'iron', required: 512, defaultContributed: 512 },
      { id: 'emeralds', label: 'Esmeraldas', iconKey: 'emerald', required: 256, defaultContributed: 180 },
    ],
  },
  {
    id: 'boveda-encantamientos',
    name: 'BÓVEDA CENTRAL DE YUNQUES Y XP',
    items: [
      { id: 'iron-ingots', label: 'Lingotes Hierro', iconKey: 'iron', required: 992, defaultContributed: 744 },
      { id: 'diamonds', label: 'Diamantes', iconKey: 'diamond', required: 128, defaultContributed: 96 },
      { id: 'obsidian-blocks', label: 'Obsidiana', iconKey: 'obsidian', required: 256, defaultContributed: 256 },
      { id: 'gold-ingots', label: 'Lingotes de Oro', iconKey: 'gold', required: 256, defaultContributed: 192 },
    ],
  },
];

export function calculateProjectProgressFromSpec(
  project: ClanProjectSpec,
  contributedMap?: Record<string, number>
): ProjectProgressResult {
  let totalRequired = 0;
  let totalContributedCapped = 0;

  const rows = project.items.map((item) => {
    const raw =
      contributedMap && typeof contributedMap[item.id] === 'number'
        ? contributedMap[item.id]
        : item.defaultContributed;
    const contributed = Math.max(0, Math.floor(Number.isFinite(raw) ? raw : 0));
    const missing = Math.max(0, item.required - contributed);
    totalRequired += item.required;
    totalContributedCapped += Math.min(item.required, contributed);
    return {
      ...item,
      contributed,
      missing,
    };
  });

  const completionPercent =
    totalRequired > 0
      ? Math.min(100, Math.round((totalContributedCapped / totalRequired) * 100))
      : 100;

  return {
    projectName: project.name,
    totalRequired,
    totalContributed: totalContributedCapped,
    completionPercent,
    rows,
  };
}

export function calculateProjectProgress(
  projectId: string,
  contributedMap?: Record<string, number>
): ProjectProgressResult {
  const project = CLAN_PROJECTS.find((p) => p.id === projectId) ?? CLAN_PROJECTS[0];
  return calculateProjectProgressFromSpec(project, contributedMap);
}

