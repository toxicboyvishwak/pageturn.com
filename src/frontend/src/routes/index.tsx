import { Skeleton } from "@/components/ui/skeleton";
import { Link, createFileRoute } from "@tanstack/react-router";
import { BookOpen, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { BookCard } from "../components/books/BookCard";
import { HorizontalCarousel } from "../components/books/HorizontalCarousel";
import {
  useFeaturedAuthors,
  useNewBooks,
  usePopularBooks,
  useRemoveSavedBook,
  useSaveBook,
  useSavedBooks,
  useTopRatedBooks,
  useTrendingBooks,
} from "../lib/backend-hooks";
import type { CategoryKind } from "../types";

export const Route = createFileRoute("/")({
  component: HomePage,
  validateSearch: (search: Record<string, unknown>): { q?: string } => ({
    q: typeof search.q === "string" ? search.q : undefined,
  }),
});

const CATEGORY_ITEMS: {
  kind: CategoryKind;
  emoji: string;
  gradient: string;
}[] = [
  {
    kind: "Fantasy",
    emoji: "🧙",
    gradient: "from-violet-600/80 to-indigo-900",
  },
  { kind: "SciFi", emoji: "🚀", gradient: "from-cyan-600/80 to-blue-900" },
  { kind: "Thriller", emoji: "🔪", gradient: "from-red-600/80 to-zinc-900" },
  { kind: "Mystery", emoji: "🔍", gradient: "from-amber-600/80 to-stone-900" },
  { kind: "Romance", emoji: "💕", gradient: "from-rose-500/80 to-pink-900" },
  { kind: "Horror", emoji: "👻", gradient: "from-zinc-600/80 to-black" },
  {
    kind: "Adventure",
    emoji: "⚔️",
    gradient: "from-emerald-600/80 to-teal-900",
  },
  { kind: "Drama", emoji: "🎭", gradient: "from-blue-600/80 to-slate-900" },
  {
    kind: "Motivation",
    emoji: "🔥",
    gradient: "from-orange-500/80 to-amber-900",
  },
];

function HomePage() {
  const { data: trending, isLoading: trendingLoading } = useTrendingBooks(12n);
  const { data: newBooks, isLoading: newLoading } = useNewBooks(12n);
  const { data: popular, isLoading: popularLoading } = usePopularBooks(12n);
  const { data: topRated, isLoading: topRatedLoading } = useTopRatedBooks(8n);
  const { data: featuredAuthors, isLoading: authorsLoading } =
    useFeaturedAuthors(6n);
  const { data: savedIds } = useSavedBooks();
  const saveBook = useSaveBook();
  const removeBook = useRemoveSavedBook();

  const savedSet = new Set((savedIds ?? []).map((id) => id.toString()));

  const handleToggleSave = (bookId: bigint) => {
    if (savedSet.has(bookId.toString())) {
      removeBook.mutate(bookId);
    } else {
      saveBook.mutate(bookId);
    }
  };

  return (
    <div className="pb-16 space-y-12" data-ocid="home.page">
      {/* Hero Banner */}
      <section className="relative bg-card border-b border-border overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 flex flex-col items-center text-center gap-4">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-2"
          >
            <div className="w-10 h-10 rounded-xl bg-accent/20 border border-accent/30 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-accent" />
            </div>
            <span className="text-accent font-medium text-sm uppercase tracking-widest">
              Welcome to PageTurn
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-foreground max-w-2xl leading-tight"
          >
            Read, Write & Publish
            <span className="text-accent"> Your Story</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-muted-foreground text-lg max-w-lg"
          >
            Discover thousands of stories written by passionate authors. Share
            your own — chapter by chapter.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-wrap gap-3 justify-center"
          >
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-accent text-accent-foreground rounded-full font-semibold text-sm hover:bg-accent/90 transition-colors duration-200 shadow-elevation-sm"
              data-ocid="home.explore_button"
            >
              <Sparkles className="w-4 h-4" />
              Start Reading
            </Link>
            <Link
              to="/write"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-secondary text-secondary-foreground rounded-full font-semibold text-sm hover:bg-secondary/80 transition-colors duration-200"
              data-ocid="home.write_button"
            >
              Start Writing
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Trending Now */}
      <HorizontalCarousel
        title="🔥 Trending Now"
        isLoading={trendingLoading}
        ocidPrefix="trending"
        seeAllHref="/category/fantasy"
      >
        {(trending ?? []).map((book, i) => (
          <BookCard
            key={book.id.toString()}
            book={book}
            index={i}
            isSaved={savedSet.has(book.id.toString())}
            onToggleSave={handleToggleSave}
            ocidPrefix="trending"
          />
        ))}
      </HorizontalCarousel>

      {/* New Releases */}
      <HorizontalCarousel
        title="✨ New Releases"
        isLoading={newLoading}
        ocidPrefix="new_releases"
      >
        {(newBooks ?? []).map((book, i) => (
          <BookCard
            key={book.id.toString()}
            book={book}
            index={i}
            isSaved={savedSet.has(book.id.toString())}
            onToggleSave={handleToggleSave}
            ocidPrefix="new_releases"
          />
        ))}
      </HorizontalCarousel>

      {/* Popular */}
      <HorizontalCarousel
        title="📚 Popular"
        isLoading={popularLoading}
        ocidPrefix="popular"
      >
        {(popular ?? []).map((book, i) => (
          <BookCard
            key={book.id.toString()}
            book={book}
            index={i}
            isSaved={savedSet.has(book.id.toString())}
            onToggleSave={handleToggleSave}
            ocidPrefix="popular"
          />
        ))}
      </HorizontalCarousel>

      {/* Categories */}
      <section
        className="space-y-4 bg-muted/30 py-8"
        data-ocid="categories.section"
      >
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
          <h2 className="text-xl font-display font-bold text-foreground tracking-tight mb-6">
            Browse by Genre
          </h2>
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-3">
            {CATEGORY_ITEMS.map((cat, i) => (
              <motion.div
                key={cat.kind}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04, duration: 0.3 }}
              >
                <Link
                  to="/category/$slug"
                  params={{ slug: cat.kind.toLowerCase() }}
                  className="flex flex-col items-center gap-2 group"
                  data-ocid={`categories.item.${i + 1}`}
                >
                  <div
                    className={`w-full aspect-square rounded-xl bg-gradient-to-b ${cat.gradient} flex items-center justify-center text-2xl shadow-elevation-sm group-hover:scale-105 transition-transform duration-200`}
                  >
                    {cat.emoji}
                  </div>
                  <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors duration-200 text-center">
                    {cat.kind}
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Rated */}
      <HorizontalCarousel
        title="⭐ Top Rated"
        isLoading={topRatedLoading}
        ocidPrefix="top_rated"
      >
        {(topRated ?? []).map((book, i) => (
          <BookCard
            key={book.id.toString()}
            book={book}
            index={i}
            isSaved={savedSet.has(book.id.toString())}
            onToggleSave={handleToggleSave}
            ocidPrefix="top_rated"
          />
        ))}
      </HorizontalCarousel>

      {/* Featured Authors */}
      <section
        className="max-w-screen-xl mx-auto px-4 sm:px-6 space-y-6"
        data-ocid="featured_authors.section"
      >
        <h2 className="text-xl font-display font-bold text-foreground tracking-tight">
          Featured Authors
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {authorsLoading
            ? (["au-1", "au-2", "au-3", "au-4", "au-5", "au-6"] as const).map(
                (k) => (
                  <div key={k} className="flex flex-col items-center gap-2">
                    <Skeleton className="w-16 h-16 rounded-full" />
                    <Skeleton className="h-4 w-20 rounded" />
                    <Skeleton className="h-3 w-16 rounded" />
                  </div>
                ),
              )
            : (featuredAuthors ?? []).map((author, i) => (
                <motion.div
                  key={author.id.toString()}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.3 }}
                  data-ocid={`featured_authors.item.${i + 1}`}
                >
                  <Link
                    to="/author/$id"
                    params={{ id: author.id.toString() }}
                    className="flex flex-col items-center gap-2 group text-center"
                  >
                    <div className="w-16 h-16 rounded-full bg-accent/20 border-2 border-accent/30 flex items-center justify-center text-xl font-display font-bold text-accent group-hover:border-accent transition-colors duration-200">
                      {author.name[0]?.toUpperCase() ?? "A"}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground group-hover:text-accent transition-colors duration-200 line-clamp-1">
                        {author.name}
                      </p>
                      {author.bio && (
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {author.bio}
                        </p>
                      )}
                    </div>
                  </Link>
                </motion.div>
              ))}
        </div>
      </section>
    </div>
  );
}
