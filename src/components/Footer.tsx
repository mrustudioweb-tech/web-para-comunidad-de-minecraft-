import { CLAN_INFO } from '../data/clanData';
import type { ActiveTab } from './Header';
import {
  PixelChestIcon,
  PixelCreeperSprite,
  PixelTorchFloor,
} from './MinecraftPixelArt';

interface FooterProps {
  ambiance: 'torch' | 'soul';
  serverIp: string;
  isAdmin: boolean;
  onSelectTab: (tab: ActiveTab) => void;
}

export function Footer({ ambiance, serverIp, isAdmin, onSelectTab }: FooterProps) {
  const isSoul = ambiance === 'soul';

  const links: Array<[ActiveTab, string]> = [
    ['inicio', 'Inicio'],
    ['torneos', 'Torneos'],
    ['reglas', 'Reglas'],
    ['calculadora', 'Calculadora'],
    ['foro', 'Foro'],
    ['miembros', 'Miembros'],
  ];

  if (isAdmin) {
    links.push(['admin', 'Gestión Diaria']);
  }

  return (
    <footer className="relative border-t-2 border-[#14171C] bg-[#181B20] pt-4 pb-6 text-slate-400">
      <div className="mx-auto max-w-[1380px] px-3 sm:px-5">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div className="relative flex items-end">
            <div
              aria-hidden="true"
              className="torch-aura pointer-events-none absolute -top-4 -left-3 h-14 w-14 rounded-full"
            />
            <PixelTorchFloor className="relative h-10 w-7" soul={isSoul} />
          </div>

          <div className="redstone-wire mb-2 h-1 flex-1" aria-hidden="true" />

          <div className="flex items-end gap-4">
            <PixelChestIcon className="h-7 w-7" />
            <PixelCreeperSprite className="h-10 w-7" />
            <div className="relative flex items-end">
              <div
                aria-hidden="true"
                className="torch-aura pointer-events-none absolute -top-4 -right-3 h-14 w-14 rounded-full"
              />
              <PixelTorchFloor className="relative h-10 w-7" soul={isSoul} />
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-white/10 pt-4 md:flex-row md:items-center">
          <div>
            <p className="font-display text-sm font-bold text-white">
              {CLAN_INFO.name}
            </p>
            <p className="mt-0.5 text-xs text-slate-400">
              Servidor oficial · IP:{' '}
              <span className="font-mono text-slate-300">{serverIp}</span> · No afiliado a Mojang Studios ni Microsoft.
            </p>
          </div>

          <nav aria-label="Navegación del pie de página" className="flex flex-wrap items-center gap-4 text-xs font-bold">
            {links.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className="text-slate-300 hover:text-amber-300"
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
