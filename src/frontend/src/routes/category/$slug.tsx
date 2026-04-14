import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, BookOpen } from "lucide-react";
import { motion } from "motion/react";
import { BookCard } from "../../components/books/BookCard";
import {
  useBooksByCategory,
  useRemoveSavedBook,
  useSaveBook,
  useSavedBooks,
} from "../../lib/backend-hooks";
import { CATEGORIES, kindToCategory } from "../../types";
import type { CategoryKind } from "../../types";

export const Route = createFileRoute("/category/$slug")({
  component: CategoryPage,
});

const CATEGORY_EMOJIS: Record<string, string> = {
  Fantasy: "🧙",
  SciFi: "🚀",
  Thriller: "🔪",
  Mystery: "🔍",
  Romance: "💕",
  Horror: "👻",
  Adventure: "⚔️",
  Drama: "🎭",
  Motivation: "🔥",
  Other: "📚",
};

function CategoryPage() {
  const { slug } = Route.useParams();

  // Normalize slug to CategoryKind
  const categoryKind = CATEGORIES.find(
    (c) => c.toLowerCase() === slug.toLowerCase(),
  ) as CategoryKind | undefined;

  const category = categoryKind ? kindToCategory(categoryKind) : null;
  const { data: books = [], isLoading } = useBooksByCategory(category);
  const { data: savedIds } = useSavedBooks();
  const saveBook = useSaveBook();
  const removeBook = useRemoveSavedBook();

  const savedSet = new Set((savedIds ?? []).map((id) => id.toString()));
  const handleToggleSave = (bookId: bigint) => {
    if (savedSet.has(bookId.toString())) removeBook.mutate(bookId);
    else saveBook.mutate(bookId);
  };

  const displayName =
    categoryKind ?? slug.charAt(0).toUpperCase() + slug.slice(1);
  const emoji = CATEGORY_EMOJIS[displayName] ?? "📚";

  return (
    <div data-ocid="category.page">
      {/* Header */}
      <section className="bg-card border-b border-border">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-10">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6 block"
            data-ocid="category.back_link"
          >
            <ArrowLeft className="w-4 h-4" />
            All Genres
          </Link>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex items-center gap-4"
          >
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent/30 to-accent/10 border border-accent/20 flex items-center justify-center text-2xl">
              {emoji}
            </div>
            <div>
              <h1 className="font-display font-bold text-3xl text-foreground">
                {displayName}
              </h1>
              {!isLoading && (
                <p className="text-muted-foreground text-sm mt-0.5">
                  {books.length} {books.length === 1 ? "book" : "books"}
                </p>
              )}
            </div>
          </motion.div>

          {/* Category chips */}
          <div className="flex flex-wrap gap-2 mt-6">
            {CATEGORIES.map((c) => (
              <Link
                key={c}
                to="/category/$slug"
                params={{ slug: c.toLowerCase() }}
              >
                <Badge
                  variant={c === categoryKind ? "default" : "outline"}
                  className={
                    c === categoryKind
                      ? "bg-accent text-accent-foreground border-0"
                      : "hover:border-accent/50 transition-colors cursor-pointer"
                  }
                  data-ocid={`category.filter.${c.toLowerCase()}`}
                >
                  {CATEGORY_EMOJIS[c]} {c}
                </Badge>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Books grid */}
      <section
        className="max-w-screen-xl mx-auto px-4 sm:px-6 py-10"
        data-ocid="category.books_section"
      >
        {isLoading ? (
          <div
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"
            data-ocid="category.loading_state"
          >
            {(
              [
                "cg1",
                "cg2",
                "cg3",
                "cg4",
                "cg5",
                "cg6",
                "cg7",
                "cg8",
                "cg9",
                "cg10",
                "cg11",
                "cg12",
              ] as const
            ).map((k) => (
              <div key={k}>
                <Skeleton className="aspect-[2/3] w-full rounded-md" />
                <Skeleton className="h-4 w-3/4 mt-2 rounded" />
                <Skeleton className="h-3 w-1/2 mt-1 rounded" />
              </div>
            ))}
          </div>
        ) : books.length === 0 ? (
          <div
            className="py-24 text-center border border-dashed border-border rounded-2xl bg-muted/20 space-y-4"
            data-ocid="category.empty_state"
          >
            <BookOpen className="w-12 h-12 mx-auto text-muted-foreground/30" />
            <div>
              <p className="font-semibold text-foreground">
                No books in {displayName} yet
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Be the first to publish in this genre!
              </p>
            </div>
            <Button asChild variant="outline">
              <Link to="/write" data-ocid="category.write_link">
                Start Writing
              </Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {books.map((book, i) => (
              <motion.div
                key={book.id.toString()}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 12) * 0.04, duration: 0.3 }}
                data-ocid={`category.book.${i + 1}`}
              >
                <BookCard
                  book={book}
                  index={i}
                  isSaved={savedSet.has(book.id.toString())}
                  onToggleSave={handleToggleSave}
                  ocidPrefix="category"
                />
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
