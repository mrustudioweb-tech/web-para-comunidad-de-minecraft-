import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { LogIn, MessageSquare, Plus, Trash2 } from 'lucide-react';
import type { ForumPost } from '../data/clanData';
import type { LiveForumPost } from '../services/clanFirestore';
import { PixelAvatarTile } from './MinecraftPixelArt';

interface ForumSectionProps {
  playerIgn: string;
  posts: LiveForumPost[];
  user: User | null;
  isAdmin: boolean;
  onSignIn: () => Promise<void>;
  onCreatePost: (payload: {
    authorIgn: string;
    title: string;
    category: ForumPost['category'];
    body: string;
  }) => Promise<void>;
  onDeletePost: (id: string) => Promise<void>;
}

export function ForumSection({
  playerIgn,
  posts,
  user,
  isAdmin,
  onSignIn,
  onCreatePost,
  onDeletePost,
}: ForumSectionProps) {
  const [categoryFilter, setCategoryFilter] = useState<'Todas' | ForumPost['category']>('Todas');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ForumPost['category']>('Estrategia');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filteredPosts = posts.filter(
    (p) => categoryFilter === 'Todas' || p.category === categoryFilter
  );

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('Conecta tu cuenta de Google para publicar en el tablón.');
      return;
    }
    if (title.trim().length < 4 || body.trim().length < 8) {
      setError('Escribe un título (mín. 4 caracteres) y un mensaje detallado (mín. 8 caracteres).');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await onCreatePost({
        authorIgn: playerIgn,
        title: title.trim(),
        category,
        body: body.trim(),
      });
      setTitle('');
      setBody('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo publicar el hilo.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-[1380px] px-3 py-6 sm:px-5">
      <div className="mc-panel p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold text-amber-400">Tablón de la comunidad</p>
            <h2 className="mt-1 font-display text-3xl font-bold text-white">
              Foro y Crónicas del Clan
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['Todas', 'Estrategia', 'Ingeniería', 'Crónica'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-bold ${
                  categoryFilter === cat ? 'mc-btn-stone-active' : 'mc-btn-stone'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Publish Form */}
          <form
            onSubmit={(e) => void handlePublish(e)}
            className="deepslate-surface space-y-3 p-5 lg:col-span-4"
          >
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-white">
              <Plus className="h-4 w-4 text-amber-400" />
              Publicar aviso o estrategia
            </h3>

            {!user && (
              <div className="flex items-center justify-between gap-2 border border-amber-500/40 bg-amber-950/40 p-2.5 text-[11px] text-amber-200">
                <span>Inicia sesión para guardar tu publicación en Firestore.</span>
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  className="mc-btn-emerald inline-flex items-center gap-1 px-2.5 py-1 font-bold shrink-0"
                >
                  <LogIn className="h-3 w-3" />
                  Conectar
                </button>
              </div>
            )}

            <div>
              <label htmlFor="forum-title" className="block text-xs text-slate-300">
                Título del hilo
              </label>
              <input
                id="forum-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Coordenadas de granja de oro"
                className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="forum-cat" className="block text-xs text-slate-300">
                Categoría
              </label>
              <select
                id="forum-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ForumPost['category'])}
                className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
              >
                <option value="Estrategia">Estrategia</option>
                <option value="Ingeniería">Ingeniería</option>
                <option value="Crónica">Crónica</option>
              </select>
            </div>

            <div>
              <label htmlFor="forum-body" className="block text-xs text-slate-300">
                Mensaje
              </label>
              <textarea
                id="forum-body"
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Comparte coordenadas, planos o crónicas con el clan..."
                className="mt-1 w-full border-2 border-[#14171C] bg-[#13161B] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="border border-red-500/40 bg-red-950/40 px-3 py-2 text-xs text-red-200">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mc-btn-gold w-full py-2.5 text-xs font-extrabold disabled:opacity-60"
            >
              {submitting ? 'PUBLICANDO...' : 'PUBLICAR EN EL TABLÓN'}
            </button>
          </form>

          {/* Threads List */}
          <div className="space-y-3 lg:col-span-8">
            {filteredPosts.map((post, idx) => {
              const canDelete = isAdmin || (user && post.authorUid === user.uid);
              return (
                <article key={post.id} className="deepslate-surface p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                      <PixelAvatarTile variant={idx} className="h-5 w-5 border border-black" />
                      <span className="font-mono font-bold text-white">{post.authorIgn}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.role}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-300">{post.category}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span>{post.timestamp}</span>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => void onDeletePost(post.id)}
                          aria-label={`Eliminar hilo ${post.title}`}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <h3 className="mt-2 font-display text-lg font-bold text-white">
                    {post.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-300">{post.body}</p>
                  <p className="mt-3 flex items-center gap-1.5 font-mono text-xs text-slate-400 tabular-nums">
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>{post.replies} respuestas</span>
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
