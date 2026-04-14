import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { Bookmark, BookmarkCheck, Star } from "lucide-react";
import { motion } from "motion/react";
import type { Book } from "../../types";
import { categoryToKind } from "../../types";

interface BookCardProps {
  book: Book;
  index?: number;
  isSaved?: boolean;
  onToggleSave?: (bookId: bigint) => void;
  averageRating?: number;
  variant?: "default" | "featured";
  ocidPrefix?: string;
}

export function BookCard({
  book,
  index = 0,
  isSaved = false,
  onToggleSave,
  averageRating,
  variant = "default",
  ocidPrefix = "book",
}: BookCardProps) {
  const category = categoryToKind(book.category);
  const coverUrl = book.coverImage?.getDirectURL();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className={cn(
        "group relative flex-shrink-0",
        variant === "default"
          ? "w-[140px] sm:w-[160px]"
          : "w-[200px] sm:w-[220px]",
      )}
      data-ocid={`${ocidPrefix}.item.${index + 1}`}
    >
      <Link to="/book/$id" params={{ id: book.id.toString() }}>
        {/* Cover */}
        <div
          className={cn(
            "relative overflow-hidden rounded-md shadow-elevation-md bg-muted",
            variant === "default" ? "aspect-[2/3]" : "aspect-[2/3]",
          )}
        >
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={book.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <BookCoverPlaceholder title={book.title} category={category} />
          )}

          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/20 transition-colors duration-300" />

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            <Badge
              variant="secondary"
              className="text-[10px] px-1.5 py-0 bg-accent/90 text-accent-foreground border-0 font-medium"
            >
              {category}
            </Badge>
          </div>

          {/* Rating badge */}
          {averageRating !== undefined && averageRating > 0 && (
            <div className="absolute bottom-2 left-2 flex items-center gap-0.5 bg-background/80 backdrop-blur-sm rounded px-1.5 py-0.5">
              <Star className="w-3 h-3 fill-accent text-accent" />
              <span className="text-[11px] font-semibold text-foreground tabular-nums">
                {averageRating.toFixed(1)}
              </span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="mt-2 px-0.5">
          <p className="text-sm font-semibold font-display text-foreground line-clamp-2 leading-snug group-hover:text-accent transition-colors duration-200">
            {book.title}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5 truncate">
            {book.authorId.toString().length > 12
              ? `${book.authorId.toString().slice(0, 6)}…${book.authorId.toString().slice(-4)}`
              : book.authorId.toString()}
          </p>
        </div>
      </Link>

      {/* Bookmark toggle */}
      {onToggleSave && (
        <button
          type="button"
          aria-label={isSaved ? "Remove from library" : "Save to library"}
          onClick={(e) => {
            e.preventDefault();
            onToggleSave(book.id);
          }}
          className="absolute top-2 right-2 p-1 rounded-full bg-background/70 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-background/90 focus-visible:opacity-100"
          data-ocid={`${ocidPrefix}.bookmark.${index + 1}`}
        >
          {isSaved ? (
            <BookmarkCheck className="w-4 h-4 text-accent" />
          ) : (
            <Bookmark className="w-4 h-4 text-foreground" />
          )}
        </button>
      )}
    </motion.div>
  );
}

function BookCoverPlaceholder({
  title,
  category,
}: {
  title: string;
  category: string;
}) {
  const CATEGORY_COLORS: Record<string, string> = {
    Fantasy: "from-violet-900 to-indigo-950",
    SciFi: "from-cyan-900 to-slate-950",
    Thriller: "from-red-900 to-zinc-950",
    Mystery: "from-amber-900 to-stone-950",
    Romance: "from-rose-900 to-pink-950",
    Horror: "from-zinc-900 to-black",
    Adventure: "from-emerald-900 to-teal-950",
    Drama: "from-blue-900 to-slate-950",
    Motivation: "from-orange-900 to-amber-950",
  };
  const gradient = CATEGORY_COLORS[category] ?? "from-zinc-800 to-zinc-950";

  return (
    <div
      className={cn(
        "w-full h-full flex items-end p-3 bg-gradient-to-b",
        gradient,
      )}
    >
      <p className="text-sm font-display font-bold text-white/90 line-clamp-3 leading-snug">
        {title}
      </p>
    </div>
  );
}
