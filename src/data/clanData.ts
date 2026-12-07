export type TournamentCategory = 'Todos' | 'PvP / UHC' | 'Construcción' | 'Técnico';

export interface TournamentMatch {
  round: string;
  teamA: string;
  scoreA: number | null;
  teamB: string;
  scoreB: number | null;
  winner?: string;
}

export interface Tournament {
  id: string;
  title: string;
  category: Exclude<TournamentCategory, 'Todos'>;
  status: 'Inscripciones abiertas' | 'En curso' | 'Próximamente';
  dateLabel: string;
  format: string;
  prize: string;
  maxTeams: number;
  registeredTeams: Array<{ teamName: string; captainIgn: string; discord: string }>;
  imagePath?: string;
  description: string;
  bracket: TournamentMatch[];
}

export type RuleCategory = 'Todas' | 'Convivencia' | 'PvP' | 'Técnico' | 'Integridad';

export interface RuleEntry {
  id: string;
  chapter: string;
  category: Exclude<RuleCategory, 'Todas'>;
  title: string;
  summary: string;
  sanction: string;
  details: string[];
}

export type ModVerdict = 'Permitido' | 'Limitado en Torneo' | 'Prohibido';

export interface ModPolicy {
  id: string;
  name: string;
  category: string;
  verdict: ModVerdict;
  note: string;
}

export interface ClanSquadRecord {
  rank: number;
  squadName: string;
  leaderIgn: string;
  division: string;
  trophies: number;
  winRate: string;
}

export const CLAN_INFO = {
  name: 'Bastión Obsidiana',
  serverIp: 'mc.bastionobsidiana.net',
  version: 'Java 1.21.4 y Bedrock Crossplay',
  activeMembers: 342,
  tournamentsHosted: 28,
  region: 'Madrid / Latam Norte',
  discordInvite: 'discord.gg/bastion-obsidiana',
};

export const INITIAL_TOURNAMENTS: Tournament[] = [
  {
    id: 'copa-obsidiana-uhc',
    title: 'Copa Obsidiana: Asedio UHC',
    category: 'PvP / UHC',
    status: 'Inscripciones abiertas',
    dateLabel: 'Sábado 19 Dic · 20:00 CET',
    format: 'Tríos · Sin regeneración natural',
    prize: '450 Lingotes de Netherite de Clan + Título Forjador',
    maxTeams: 16,
    imagePath: '/src/assets/images/tournament_pvp_arena_1796660834606.jpg',
    description:
      'Combate táctico en mapa de 1500x1500 bloques con borde progresivo. Se premia el control de biomas, pociones rápidas y rotación en el Nether antes del cierre central.',
    registeredTeams: [
      { teamName: 'Guardia Basalto', captainIgn: 'Valkor_ES', discord: 'valkor#1102' },
      { teamName: 'Centinelas del Nether', captainIgn: 'KiraNether', discord: 'kiranether' },
      { teamName: 'Orden de Cuarzo', captainIgn: 'DanteVoxel', discord: 'dante.mc' },
      { teamName: 'Lanza de Magma', captainIgn: 'SorenCraft', discord: 'soren_gg' },
    ],
    bracket: [
      { round: 'Cuartos A', teamA: 'Guardia Basalto', scoreA: 2, teamB: 'Hijos del End', scoreB: 0, winner: 'Guardia Basalto' },
      { round: 'Cuartos B', teamA: 'Centinelas del Nether', scoreA: 2, teamB: 'Pico de Hierro', scoreB: 1, winner: 'Centinelas del Nether' },
      { round: 'Semifinal', teamA: 'Guardia Basalto', scoreA: null, teamB: 'Centinelas del Nether', scoreB: null },
    ],
  },
  {
    id: 'ciudadela-del-end',
    title: 'Asalto a la Ciudadela del End',
    category: 'PvP / UHC',
    status: 'En curso',
    dateLabel: 'Domingo 20 Dic · 19:00 CET',
    format: 'Escuadras 4v4 · Captura de Faros',
    prize: '3 Élitros Irrompibles + Estandarte de Amatista',
    maxTeams: 12,
    imagePath: '/src/assets/images/tournament_end_citadel_1796660834980.jpg',
    description:
      'Batalla aérea y de puentes sobre islas flotantes de piedra del End. Cada escuadra defiende dos faros de amatista mientras disputa el cristal central.',
    registeredTeams: [
      { teamName: 'Vanguardia Amatista', captainIgn: 'NyxVoid', discord: 'nyxvoid' },
      { teamName: 'Escuadra Shulker', captainIgn: 'TaroBlocks', discord: 'taroblocks' },
      { teamName: 'Ala de Dragón', captainIgn: 'MiloEnd', discord: 'milo_end' },
    ],
    bracket: [
      { round: 'Semifinal 1', teamA: 'Vanguardia Amatista', scoreA: 3, teamB: 'Escuadra Shulker', scoreB: 2, winner: 'Vanguardia Amatista' },
      { round: 'Final Pendiente', teamA: 'Vanguardia Amatista', scoreA: null, teamB: 'Ala de Dragón', scoreB: null },
    ],
  },
  {
    id: 'forja-redstone',
    title: 'Desafío de Ingeniería Redstone',
    category: 'Técnico',
    status: 'Inscripciones abiertas',
    dateLabel: 'Viernes 25 Dic · 18:30 CET',
    format: 'Dúos · 90 minutos en Parcela Creativa',
    prize: '64 Bloques de Cobre Encerado + Rango Ingeniero Maestro',
    maxTeams: 16,
    imagePath: '/src/assets/images/tournament_redstone_forge_1796660837819.jpg',
    description:
      'Competición cronometrada de puertas de pistones 4x4 sin bloque visible, ordenadores de cofres compactos y circuitos de mínima latencia.',
    registeredTeams: [
      { teamName: 'Pulso de Cuarzo', captainIgn: 'RedstoneLeo', discord: 'redstoneleo' },
      { teamName: 'Tics Cero', captainIgn: 'AlbaComparator', discord: 'albacomp' },
    ],
    bracket: [
      { round: 'Ronda Clasificatoria', teamA: 'Pulso de Cuarzo', scoreA: 94, teamB: 'Tics Cero', scoreB: 91, winner: 'Pulso de Cuarzo' },
    ],
  },
  {
    id: 'arquitectos-de-pizarra',
    title: 'Certamen de Arquitectura Pizarra Profunda',
    category: 'Construcción',
    status: 'Próximamente',
    dateLabel: 'Domingo 27 Dic · 17:00 CET',
    format: 'Individual o Dúo · Temática Ciudadela Subterránea',
    prize: 'Parcela Destacada en Spawn + Pack de Cabezas Decorativas',
    maxTeams: 20,
    description:
      'Construcción temática en parcelas de 64x64 bloques evaluando iluminación ambiental con linternas, profundidad de fachadas y narrativa visual.',
    registeredTeams: [
      { teamName: 'Taller Deepslate', captainIgn: 'ArqElena', discord: 'arq.elena' },
    ],
    bracket: [
      { round: 'Fase de Jurado', teamA: 'Taller Deepslate', scoreA: null, teamB: 'Por definir', scoreB: null },
    ],
  },
];

export const CLAN_RULES: RuleEntry[] = [
  {
    id: 'rule-01',
    chapter: '01. Conducta y Convivencia',
    category: 'Convivencia',
    title: 'Respeto entre escuadras y canales limpios',
    summary: 'Prohibido el acoso, la suplantación de identidad y el spam en chat global o Discord del clan.',
    sanction: 'Advertencia formal y silencio de 24h en reincidencia',
    details: [
      'Toda disputa sobre partidas se resuelve mediante ticket con pruebas de vídeo o captura ante los árbitros.',
      'No se permite publicar coordenadas de bases privadas de otros miembros fuera de zonas de guerra declaradas.',
    ],
  },
  {
    id: 'rule-02',
    chapter: '02. Combate y PvP Competitivo',
    category: 'PvP',
    title: 'Combate justo y prohibición de Combat Logging',
    summary: 'Desconectarse deliberadamente durante un enfrentamiento PvP activo conlleva derrota automática y pérdida de inventario.',
    sanction: 'Descalificación de la ronda y penalización de 150 puntos de clan',
    details: [
      'El temporizador de combate permanece activo durante 20 segundos tras el último golpe recibido.',
      'En torneos UHC queda prohibido el uso de cristales del End salvo que las bases específicas del evento lo indiquen.',
    ],
  },
  {
    id: 'rule-03',
    chapter: '03. Redstone, Granjas y Rendimiento',
    category: 'Técnico',
    title: 'Límite de entidades y relojes de Redstone con interruptor',
    summary: 'Toda granja automática o mecanismo de pistones debe incluir un interruptor de apagado accesible.',
    sanction: 'Desactivación preventiva por moderación hasta optimizar el circuito',
    details: [
      'Máximo 24 aldeanos o animales agrupados por chunk para mantener los 20 TPS constantes del servidor.',
      'Se recomienda sustituir tolvas descubiertas por compostadores encima para reducir comprobaciones de inventario.',
    ],
  },
  {
    id: 'rule-04',
    chapter: '04. Integridad y Juego Limpio',
    category: 'Integridad',
    title: 'Tolerancia cero ante clientes modificados y X-Ray',
    summary: 'El uso de paquetes de texturas transparentes, autoclickers, macros de combate o clientes con ventaja injusta implica expulsión permanente.',
    sanction: 'Expulsión definitiva del clan y anulación de trofeos',
    details: [
      'Los finalistas de torneos pueden ser requeridos para compartir pantalla o aportar grabación del Replay Mod.',
      'Litematica está permitido para diseño y construcción, pero su función de impresión automática (EasyPlace/Printer) debe permanecer desactivada.',
    ],
  },
];

export const MOD_POLICIES: ModPolicy[] = [
  { id: 'sodium', name: 'Sodium / Lithium / Phosphor', category: 'Rendimiento', verdict: 'Permitido', note: 'Recomendado para estabilidad de FPS sin alterar mecánicas.' },
  { id: 'iris', name: 'Iris Shaders / OptiFine', category: 'Iluminación', verdict: 'Permitido', note: 'Shaders permitidos salvo modos que eliminen niebla de lava o agua.' },
  { id: 'minihud', name: 'MiniHUD (solo coordenadas y luz)', category: 'Información', verdict: 'Permitido', note: 'Uso libre en supervivencia y construcción técnica.' },
  { id: 'litematica', name: 'Litematica (sin Printer / EasyPlace)', category: 'Construcción', verdict: 'Limitado en Torneo', note: 'Permitido en mundo supervivencia; desactivar en torneos de construcción rápida.' },
  { id: 'xaero', name: "Xaero's Minimap (Fair-Play)", category: 'Navegación', verdict: 'Limitado en Torneo', note: 'Sin radar de entidades ni cuevas; deshabilitado en torneos UHC.' },
  { id: 'replay', name: 'Replay Mod', category: 'Grabación', verdict: 'Permitido', note: 'Fomentado para apelar jugadas y crear crónicas del clan.' },
  { id: 'freecam', name: 'Freecam / Tweakeroo FreeCam', category: 'Cámara libre', verdict: 'Prohibido', note: 'Considerado ventaja de reconocimiento de bases y cuevas.' },
  { id: 'xray', name: 'X-Ray Packs / Cave Finder', category: 'Visión ilegal', verdict: 'Prohibido', note: 'Expulsión inmediata y permanente del servidor.' },
  { id: 'autoclick', name: 'Macros / Auto-Clicker / TriggerBot', category: 'Combate', verdict: 'Prohibido', note: 'Detectado por telemetría anti-cheat en tiempo real.' },
];

export const TOP_SQUADS: ClanSquadRecord[] = [
  { rank: 1, squadName: 'Guardia Basalto', leaderIgn: 'Valkor_ES', division: 'Asedio PvP', trophies: 7, winRate: '78%' },
  { rank: 2, squadName: 'Pulso de Cuarzo', leaderIgn: 'RedstoneLeo', division: 'Ingeniería Redstone', trophies: 6, winRate: '82%' },
  { rank: 3, squadName: 'Vanguardia Amatista', leaderIgn: 'NyxVoid', division: 'Asalto End', trophies: 5, winRate: '74%' },
  { rank: 4, squadName: 'Taller Deepslate', leaderIgn: 'ArqElena', division: 'Arquitectura', trophies: 4, winRate: '71%' },
];

export interface ForumPost {
  id: string;
  authorIgn: string;
  role: string;
  title: string;
  category: 'Crónica' | 'Estrategia' | 'Ingeniería';
  timestamp: string;
  body: string;
  replies: number;
}

export interface ClanMember {
  ign: string;
  role: 'Comandante' | 'Oficial' | 'Ingeniero' | 'Constructor' | 'Vanguardia';
  squad: string;
  level: number;
  specialty: string;
  status: 'Conectado' | 'Desconectado';
}

export const INITIAL_FORUM_POSTS: ForumPost[] = [
  {
    id: 'post-1',
    authorIgn: 'Valkor_ES',
    role: 'Comandante',
    title: 'Rutas seguras hacia la fortaleza del Nether (Sector Norte)',
    category: 'Estrategia',
    timestamp: 'Hace 2 horas',
    body: 'Terminamos el túnel de hielo azul en Y=119 conectando el portal central hasta X:240 Z:-180. Llevad botas con Paso Helado o bote de roble.',
    replies: 14,
  },
  {
    id: 'post-2',
    authorIgn: 'RedstoneLeo',
    role: 'Ingeniero',
    title: 'Esquema optimizado de fundición industrial con 32 hornos',
    category: 'Ingeniería',
    timestamp: 'Ayer · 21:40',
    body: 'Reducimos la latencia en el almacén central sustituyendo tolvas descubiertas por compostadores superiores. El nodo mantiene 20.0 TPS estables.',
    replies: 9,
  },
  {
    id: 'post-3',
    authorIgn: 'NyxVoid',
    role: 'Oficial',
    title: 'Resumen de la semifinal: Asalto a la Ciudadela del End',
    category: 'Crónica',
    timestamp: 'Hace 2 días',
    body: 'Vanguardia Amatista aseguró el faro central tras una rotación limpia con perlas de Ender. La gran final se disputa este domingo.',
    replies: 21,
  },
];

export const CLAN_MEMBERS: ClanMember[] = [
  { ign: 'Steve_Pro', role: 'Comandante', squad: 'Guardia Basalto', level: 52, specialty: 'Asedio PvP y Liderazgo', status: 'Conectado' },
  { ign: 'Valkor_ES', role: 'Oficial', squad: 'Guardia Basalto', level: 48, specialty: 'Táctica UHC', status: 'Conectado' },
  { ign: 'RedstoneLeo', role: 'Ingeniero', squad: 'Pulso de Cuarzo', level: 61, specialty: 'Circuitos 0-Tick y Almacenes', status: 'Conectado' },
  { ign: 'NyxVoid', role: 'Oficial', squad: 'Vanguardia Amatista', level: 44, specialty: 'Combate Aéreo con Élitros', status: 'Conectado' },
  { ign: 'ArqElena', role: 'Constructor', squad: 'Taller Deepslate', level: 39, specialty: 'Ciudadelas y Terraformación', status: 'Desconectado' },
  { ign: 'KiraNether', role: 'Vanguardia', squad: 'Centinelas del Nether', level: 37, specialty: 'Poción rápida y Bastiones', status: 'Conectado' },
];
