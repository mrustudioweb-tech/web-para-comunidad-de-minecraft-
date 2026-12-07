import { useState } from 'react';
import type { User } from 'firebase/auth';
import { LogIn, LogOut, Menu, Shield, X } from 'lucide-react';
import {
  PixelCrossedToolsCrest,
  PixelPickaxeIcon,
  PixelScrollIcon,
  PixelSteveFace,
  PixelSwordIcon,
  PixelTrophyIcon,
} from './MinecraftPixelArt';

export type ActiveTab =
  | 'inicio'
  | 'torneos'
  | 'reglas'
  | 'calculadora'
  | 'foro'
  | 'miembros'
  | 'admin';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  playerIgn: string;
  onUpdateIgn: (ign: string) => void;
  user: User | null;
  isAdmin: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

const NAV_ITEMS: Array<{ id: ActiveTab; label: string }> = [
  { id: 'inicio', label: 'INICIO' },
  { id: 'torneos', label: 'TORNEOS' },
  { id: 'reglas', label: 'REGLAS' },
  { id: 'calculadora', label: 'CALCULADORA' },
  { id: 'foro', label: 'FORO' },
  { id: 'miembros', label: 'MIEMBROS' },
];

function NavTabIcon({ id }: { id: ActiveTab }) {
  if (id === 'torneos') return <PixelTrophyIcon className="h-3.5 w-3.5 shrink-0" />;
  if (id === 'reglas') return <PixelScrollIcon className="h-3.5 w-3.5 shrink-0" />;
  if (id === 'calculadora') return <PixelPickaxeIcon className="h-3.5 w-3.5 shrink-0" />;
  if (id === 'foro') return <PixelSwordIcon className="h-3.5 w-3.5 shrink-0" />;
  if (id === 'admin') return <Shield className="h-3.5 w-3.5 shrink-0 text-amber-300" />;
  return null;
}

export function Header({
  activeTab,
  onSelectTab,
  playerIgn,
  onUpdateIgn,
  user,
  isAdmin,
  onSignIn,
  onSignOut,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [editingIgn, setEditingIgn] = useState(false);
  const [ignDraft, setIgnDraft] = useState(playerIgn);

  const handleSaveIgn = () => {
    const clean = ignDraft.trim();
    if (/^[a-zA-Z0-9_]{3,16}$/.test(clean)) {
      onUpdateIgn(clean);
    } else {
      setIgnDraft(playerIgn);
    }
    setEditingIgn(false);
  };

  const visibleNavItems = isAdmin
    ? [...NAV_ITEMS, { id: 'admin' as ActiveTab, label: 'GESTIÓN' }]
    : NAV_ITEMS;

  return (
    <header className="mc-oak-plank sticky top-0 z-40">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-3 py-2 sm:px-5">
        {/* Brand Crest */}
        <button
          type="button"
          onClick={() => onSelectTab('inicio')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          <PixelCrossedToolsCrest className="h-9 w-9 shrink-0 drop-shadow-[0_2px_2px_rgba(0,0,0,0.85)]" />
          <div className="leading-none">
            <span className="block font-display text-lg font-extrabold tracking-tight text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.85)] sm:text-xl">
              BASTIÓN OBSIDIANA
            </span>
            <span className="mt-0.5 block font-mono text-[10px] font-semibold tracking-wider text-amber-200/90">
              NEXUS · COMUNIDAD
            </span>
          </div>
        </button>

        {/* Stone Beveled Nav Buttons */}
        <nav
          aria-label="Navegación principal"
          className="hidden lg:flex items-center gap-1"
        >
          {visibleNavItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 font-display text-xs font-bold tracking-wide transition-transform active:translate-y-px whitespace-nowrap shrink-0 ${
                  isActive ? 'mc-btn-stone-active' : 'mc-btn-stone'
                }`}
              >
                <NavTabIcon id={item.id} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Player Profile HUD & Auth */}
        <div className="flex items-center gap-2 shrink-0">
          {editingIgn ? (
            <div className="flex items-center gap-1.5 rounded-sm border border-black/60 bg-[#23272D] px-2 py-1">
              <input
                type="text"
                value={ignDraft}
                onChange={(e) => setIgnDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveIgn();
                  if (e.key === 'Escape') setEditingIgn(false);
                }}
                aria-label="Editar usuario IGN"
                className="w-24 bg-transparent font-mono text-xs text-white focus:outline-none"
                autoFocus
              />
              <button
                type="button"
                onClick={handleSaveIgn}
                className="mc-btn-emerald px-2 py-0.5 text-[11px] font-bold"
              >
                OK
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setIgnDraft(playerIgn);
                setEditingIgn(true);
              }}
              aria-label={`Perfil de jugador ${playerIgn}, clic para editar`}
              className="hidden sm:flex items-center gap-2 border-2 border-[#231910] bg-[#2a2016]/90 px-2 py-1 text-left hover:bg-[#36291c]"
            >
              <PixelSteveFace className="h-7 w-7 shrink-0 border border-black/70" />
              <div className="min-w-[88px]">
                <div className="flex items-center justify-between gap-2 text-xs leading-none">
                  <span className="font-mono font-semibold text-white">{playerIgn}</span>
                  <span className="font-mono text-[10px] font-bold text-amber-300 tabular-nums">
                    LVL 52
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full border border-black bg-[#171b20]">
                  <div className="h-full w-4/5 bg-gradient-to-r from-lime-500 to-emerald-400" />
                </div>
              </div>
            </button>
          )}

          {user ? (
            <button
              type="button"
              onClick={() => void onSignOut()}
              title={`Conectado como ${user.email ?? 'Jugador'}`}
              className="mc-btn-stone hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-bold whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Salir</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void onSignIn()}
              className="mc-btn-emerald hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-extrabold whitespace-nowrap shrink-0"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Conectar</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            className="mc-btn-stone inline-flex h-10 w-10 items-center justify-center lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-black/40 bg-[#23272D] px-4 py-3 lg:hidden">
          <nav aria-label="Navegación móvil" className="grid grid-cols-2 gap-2">
            {visibleNavItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    setMobileOpen(false);
                  }}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2.5 font-display text-xs font-bold ${
                    isActive ? 'mc-btn-stone-active' : 'mc-btn-stone'
                  }`}
                >
                  <NavTabIcon id={item.id} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
            {user ? (
              <button
                type="button"
                onClick={() => {
                  void onSignOut();
                  setMobileOpen(false);
                }}
                className="mc-btn-stone flex flex-1 items-center justify-center gap-2 py-2 text-xs font-bold"
              >
                <LogOut className="h-3.5 w-3.5" />
                Cerrar sesión ({user.email})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  void onSignIn();
                  setMobileOpen(false);
                }}
                className="mc-btn-emerald flex flex-1 items-center justify-center gap-2 py-2 text-xs font-extrabold"
              >
                <LogIn className="h-3.5 w-3.5" />
                Conectar con Google
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
