export type TournamentStatus =
  | 'Inscripciones abiertas'
  | 'En curso'
  | 'Próximamente'
  | 'Finalizado';

export interface DailyChallenge {
  title: string;
  reward: string;
  date: string;
  source: 'admin' | 'automatico';
}

export const DAILY_CHALLENGES_ROTATION: Array<{ title: string; reward: string }> = [
  {
    title: 'Expedición al Bastión: Recolecta 12 Escombros Ancestrales sin morir en el Nether',
    reward: '350 XP de Clan + 4 Lingotes de Oro',
  },
  {
    title: 'Ingeniería Compacta: Construye un reloj de Redstone con apagado automático en parcela',
    reward: '300 XP de Clan + 32 Polvo de Redstone',
  },
  {
    title: 'Duelo de Vanguardia: Completa 3 combates UHC de práctica en la Arena de Obsidiana',
    reward: '400 XP de Clan + Título Centinela del Día',
  },
  {
    title: 'Ruta del Hielo Azul: Amplía 250 bloques de túnel seguro en el techo del Nether',
    reward: '320 XP de Clan + 16 Bloques de Hielo Azul',
  },
  {
    title: 'Asalto al End: Derrota 15 Shulkers y aporta 8 caparazones al almacén común',
    reward: '450 XP de Clan + 2 Cajas Shulker',
  },
  {
    title: 'Arquitectura Pizarra: Decora un puesto avanzado con faroles de almas y deepslate',
    reward: '280 XP de Clan + 64 Pizarra Profunda',
  },
  {
    title: 'Forja de Encantamientos: Prepara 3 libros de Reparación o Irrompibilidad III para el clan',
    reward: '380 XP de Clan + 16 Frascos de XP',
  },
];

export function getTodayIsoDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function offsetIsoDate(baseIso: string, deltaDays: number): string {
  const parsed = Date.parse(`${baseIso}T12:00:00Z`);
  if (Number.isNaN(parsed)) return getTodayIsoDate();
  const shifted = new Date(parsed + deltaDays * 86_400_000);
  return shifted.toISOString().slice(0, 10);
}

export function diffIsoDays(fromIso: string, toIso: string): number {
  const a = Date.parse(`${fromIso}T00:00:00Z`);
  const b = Date.parse(`${toIso}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  return Math.round((b - a) / 86_400_000);
}

export function computeEffectiveTournamentStatus(
  status: TournamentStatus,
  startDateIso: string | undefined,
  todayIso: string
): TournamentStatus {
  if (status === 'Finalizado') return 'Finalizado';
  if (!startDateIso || !/^\d{4}-\d{2}-\d{2}$/.test(startDateIso)) {
    return status;
  }

  const delta = diffIsoDays(todayIso, startDateIso);
  if (delta === 0) return 'En curso';
  if (delta < 0) return 'Finalizado';
  if (delta <= 7 && status === 'Próximamente') return 'Inscripciones abiertas';
  return status;
}

export function getDailyChallengeForDate(
  dateIso: string,
  customOverride?: { title?: string; reward?: string; date?: string }
): DailyChallenge {
  if (
    customOverride &&
    customOverride.date === dateIso &&
    customOverride.title &&
    customOverride.title.trim().length >= 4 &&
    customOverride.reward &&
    customOverride.reward.trim().length >= 2
  ) {
    return {
      title: customOverride.title.trim().slice(0, 120),
      reward: customOverride.reward.trim().slice(0, 120),
      date: dateIso,
      source: 'admin',
    };
  }

  const ms = Date.parse(`${dateIso}T00:00:00Z`);
  const dayNumber = Number.isNaN(ms) ? 0 : Math.floor(ms / 86_400_000);
  const idx = Math.abs(dayNumber) % DAILY_CHALLENGES_ROTATION.length;
  const picked = DAILY_CHALLENGES_ROTATION[idx];
  return {
    title: picked.title,
    reward: picked.reward,
    date: dateIso,
    source: 'automatico',
  };
}

export function isValidIgn(ign: string): boolean {
  return /^[a-zA-Z0-9_]{3,16}$/.test(ign.trim());
}

export function sanitizeIgn(raw: string, fallback = 'Jugador_MC'): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_]/g, '').slice(0, 16);
  return cleaned.length >= 3 ? cleaned : fallback;
}

export function sanitizeIdSlug(raw: string): string {
  const slug = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return slug || `item-${Date.now()}`;
}

export function clampText(raw: string, maxLen: number): string {
  return raw.trim().slice(0, maxLen);
}
