import heroCitadelImg from '../assets/images/hero_obsidian_citadel_1796660834734.jpg';
import pvpArenaImg from '../assets/images/tournament_pvp_arena_1796660834606.jpg';
import endCitadelImg from '../assets/images/tournament_end_citadel_1796660834980.jpg';
import redstoneForgeImg from '../assets/images/tournament_redstone_forge_1796660837819.jpg';

export const HERO_CITADEL_IMAGE = heroCitadelImg;

const IMAGE_ASSET_MAP: Record<string, string> = {
  '/src/assets/images/hero_obsidian_citadel_1796660834734.jpg': heroCitadelImg,
  '/src/assets/images/tournament_pvp_arena_1796660834606.jpg': pvpArenaImg,
  '/src/assets/images/tournament_end_citadel_1796660834980.jpg': endCitadelImg,
  '/src/assets/images/tournament_redstone_forge_1796660837819.jpg': redstoneForgeImg,
  'hero-citadel': heroCitadelImg,
  'arena-pvp': pvpArenaImg,
  'end-citadel': endCitadelImg,
  'redstone-forge': redstoneForgeImg,
};

export function resolveTournamentImage(imagePath?: string): string | undefined {
  if (!imagePath) return undefined;
  const trimmed = imagePath.trim();
  if (!trimmed) return undefined;
  if (IMAGE_ASSET_MAP[trimmed]) {
    return IMAGE_ASSET_MAP[trimmed];
  }
  return trimmed;
}
