import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Clock,
  Globe,
  Star,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { BookCard } from "../../components/books/BookCard";
import { StarRating } from "../../components/books/StarRating";
import { useAuth } from "../../hooks/use-auth";
import {
  useBook,
  useBookRatingSummary,
  useBooksByAuthor,
  useChapters,
  useIsBookSaved,
  useMyRating,
  useRateBook,
  useReadingProgress,
  useRemoveSavedBook,
  useSaveBook,
} from "../../lib/backend-hooks";
import { categoryToKind, formatTimestamp } from "../../types";
import type { AgeRating } from "../../types";

export const Route = createFileRoute("/book/$id")({
  component: BookDetailPage,
});

const AGE_RATING_LABELS: Record<string, string> = {
  AllAges: "All Ages",
  Teen: "Teen (13+)",
  Mature: "Mature (18+)",
};

function BookDetailPage() {
  const { id } = Route.useParams();
  const bookId = BigInt(id);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const { data: book, isLoading } = useBook(bookId);
  const { data: chapters = [], isLoading: chaptersLoading } =
    useChapters(bookId);
  const { data: ratingSummary } = useBookRatingSummary(bookId);
  const { data: myRating } = useMyRating(isAuthenticated ? bookId : null);
  const { data: isSaved } = useIsBookSaved(isAuthenticated ? bookId : null);
  const { data: progress } = useReadingProgress(
    isAuthenticated ? bookId : null,
  );
  const saveBook = useSaveBook();
  const removeBook = useRemoveSavedBook();
  const rateBook = useRateBook();

  const { data: authorBooks = [] } = useBooksByAuthor(
    book?.authorId?.toString() ?? null,
  );

  const publishedChapters = chapters.filter((c) => c.publishedAt);
  const firstChapter = publishedChapters.sort((a, b) =>
    Number(a.order - b.order),
  )[0];
  const continueChapterId = progress?.lastChapterId ?? firstChapter?.id;

  const handleToggleSave = () => {
    if (!isAuthenticated) {
      navigate({ to: "/" });
      return;
    }
    if (isSaved) removeBook.mutate(bookId);
    else saveBook.mutate(bookId);
  };

  const handleRate = (stars: number) => {
    if (!isAuthenticated) return;
    rateBook.mutate({ bookId, stars: BigInt(stars) });
  };

  if (isLoading) return <BookDetailSkeleton />;
  if (!book)
    return (
      <div
        className="max-w-screen-xl mx-auto px-4 sm:px-6 py-24 text-center"
        data-ocid="book_detail.error_state"
      >
        <p className="text-muted-foreground text-lg">Book not found.</p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-2 text-accent hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
      </div>
    );

  const category = categoryToKind(book.category);
  const coverUrl = book.coverImage?.getDirectURL();
  const avgRating = ratingSummary?.averageRating ?? 0;
  const ratingCount = Number(ratingSummary?.ratingCount ?? 0n);
  const myStars = myRating ? Number(myRating.stars) : 0;
  const otherBooks = authorBooks.filter((b) => b.id !== book.id).slice(0, 6);

  return (
    <div data-ocid="book_detail.page">
      {/* Back */}
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 pt-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
          data-ocid="book_detail.back_link"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
      </div>

      {/* Hero */}
      <section className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row gap-8">
          {/* Cover */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="flex-shrink-0"
          >
            <div className="w-[160px] sm:w-[200px] aspect-[2/3] rounded-lg overflow-hidden shadow-elevation-md bg-muted">
              {coverUrl ? (
                <img
                  src={coverUrl}
                  alt={book.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <CoverPlaceholder title={book.title} category={category} />
              )}
            </div>
          </motion.div>

          {/* Info */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="flex-1 min-w-0 space-y-4"
          >
            <div className="flex flex-wrap gap-2 items-center">
              <Badge
                variant="secondary"
                className="bg-accent/20 text-accent border-accent/30 text-xs"
              >
                {category}
              </Badge>
              {book.ageRating && (
                <Badge
                  variant="outline"
                  className="text-xs text-muted-foreground"
                >
                  {AGE_RATING_LABELS[book.ageRating as unknown as AgeRating] ??
                    String(book.ageRating)}
                </Badge>
              )}
            </div>

            <h1 className="font-display font-bold text-3xl sm:text-4xl text-foreground leading-tight">
              {book.title}
            </h1>

            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <span>by</span>
              <Link
                to="/author/$id"
                params={{ id: book.authorId.toString() }}
                className="text-accent hover:text-accent/80 font-medium transition-colors duration-200"
                data-ocid="book_detail.author_link"
              >
                {book.authorId.toString().slice(0, 12)}…
              </Link>
            </div>

            {/* Stats row */}
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Star className="w-4 h-4 fill-accent text-accent" />
                <span className="font-medium text-foreground">
                  {avgRating.toFixed(1)}
                </span>
                <span>({ratingCount} ratings)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="w-4 h-4" />
                <span>{Number(book.readerCount).toLocaleString()} readers</span>
              </div>
              <div className="flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" />
                <span>{publishedChapters.length} chapters</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Globe className="w-4 h-4" />
                <span>{book.language}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                <span>Updated {formatTimestamp(book.updatedAt)}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3 pt-2">
              {continueChapterId && (
                <Link
                  to="/book/$id/read/$chapterId"
                  params={{
                    id: book.id.toString(),
                    chapterId: continueChapterId.toString(),
                  }}
                  data-ocid="book_detail.read_button"
                >
                  <Button className="gap-2">
                    <BookOpen className="w-4 h-4" />
                    {progress ? "Continue Reading" : "Start Reading"}
                  </Button>
                </Link>
              )}
              <Button
                variant="outline"
                onClick={handleToggleSave}
                disabled={saveBook.isPending || removeBook.isPending}
                className="gap-2"
                data-ocid="book_detail.save_button"
              >
                {isSaved ? (
                  <>
                    <BookmarkCheck className="w-4 h-4 text-accent" /> Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" /> Save
                  </>
                )}
              </Button>
            </div>

            {/* User rating */}
            {isAuthenticated && (
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                  Your Rating
                </p>
                <StarRating
                  value={myStars}
                  onChange={handleRate}
                  size="lg"
                  data-ocid="book_detail.star_rating"
                />
              </div>
            )}
          </motion.div>
        </div>
      </section>

      <Separator />

      {/* Description */}
      <section
        className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8 space-y-3"
        data-ocid="book_detail.description_section"
      >
        <h2 className="font-display font-semibold text-lg text-foreground">
          About this book
        </h2>
        <p className="text-muted-foreground leading-relaxed max-w-2xl">
          {book.description}
        </p>
      </section>

      <Separator />

      {/* Rating breakdown */}
      {ratingCount > 0 && (
        <section
          className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8 space-y-4"
          data-ocid="book_detail.ratings_section"
        >
          <h2 className="font-display font-semibold text-lg text-foreground">
            Ratings
          </h2>
          <div className="flex items-center gap-8">
            <div className="text-center">
              <p className="text-5xl font-display font-bold text-foreground">
                {avgRating.toFixed(1)}
              </p>
              <StarRating
                value={avgRating}
                readonly
                size="sm"
                className="justify-center mt-1"
              />
              <p className="text-xs text-muted-foreground mt-1">
                {ratingCount} ratings
              </p>
            </div>
          </div>
        </section>
      )}

      <Separator />

      {/* Chapter list */}
      <section
        className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8 space-y-4"
        data-ocid="book_detail.chapters_section"
      >
        <h2 className="font-display font-semibold text-lg text-foreground">
          Chapters ({publishedChapters.length})
        </h2>
        {chaptersLoading ? (
          <div className="space-y-2">
            {(["c1", "c2", "c3"] as const).map((k) => (
              <Skeleton key={k} className="h-14 w-full rounded-lg" />
            ))}
          </div>
        ) : publishedChapters.length === 0 ? (
          <div
            className="py-12 text-center text-muted-foreground"
            data-ocid="book_detail.chapters_empty_state"
          >
            <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No chapters published yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-border rounded-lg border border-border overflow-hidden">
            {publishedChapters
              .sort((a, b) => Number(a.order - b.order))
              .map((chapter, i) => (
                <motion.div
                  key={chapter.id.toString()}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.04, duration: 0.3 }}
                  data-ocid={`book_detail.chapter.${i + 1}`}
                >
                  <Link
                    to="/book/$id/read/$chapterId"
                    params={{
                      id: book.id.toString(),
                      chapterId: chapter.id.toString(),
                    }}
                    className="flex items-center gap-4 px-4 py-3 hover:bg-muted/50 transition-colors duration-150 group"
                  >
                    <span className="text-xs font-mono font-semibold text-muted-foreground w-8 tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground group-hover:text-accent transition-colors duration-200 truncate">
                        {chapter.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {chapter.publishedAt
                          ? formatTimestamp(chapter.publishedAt)
                          : ""}
                        {chapter.isEdited && (
                          <span className="ml-2 text-accent/70">(edited)</span>
                        )}
                      </p>
                    </div>
                    <BookOpen className="w-4 h-4 text-muted-foreground group-hover:text-accent transition-colors duration-200 flex-shrink-0" />
                  </Link>
                </motion.div>
              ))}
          </div>
        )}
      </section>

      {/* More by author */}
      {otherBooks.length > 0 && (
        <>
          <Separator />
          <section
            className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8 space-y-4 bg-muted/20"
            data-ocid="book_detail.more_by_author_section"
          >
            <h2 className="font-display font-semibold text-lg text-foreground">
              More by this author
            </h2>
            <div className="flex gap-4 overflow-x-auto pb-4 scroll-smooth-horizontal">
              {otherBooks.map((b, i) => (
                <BookCard
                  key={b.id.toString()}
                  book={b}
                  index={i}
                  ocidPrefix="book_detail.more"
                />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function BookDetailSkeleton() {
  return (
    <div
      className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8"
      data-ocid="book_detail.loading_state"
    >
      <Skeleton className="h-4 w-16 mb-8 rounded" />
      <div className="flex flex-col sm:flex-row gap-8">
        <Skeleton className="w-[160px] sm:w-[200px] aspect-[2/3] rounded-lg flex-shrink-0" />
        <div className="flex-1 space-y-4">
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-10 w-3/4 rounded" />
          <Skeleton className="h-4 w-40 rounded" />
          <Skeleton className="h-4 w-56 rounded" />
          <div className="flex gap-3 pt-2">
            <Skeleton className="h-9 w-36 rounded-md" />
            <Skeleton className="h-9 w-24 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}

function CoverPlaceholder({
  title,
  category,
}: { title: string; category: string }) {
  const COLORS: Record<string, string> = {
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
  const gradient = COLORS[category] ?? "from-zinc-800 to-zinc-950";
  return (
    <div
      className={`w-full h-full flex items-end p-4 bg-gradient-to-b ${gradient}`}
    >
      <p className="text-sm font-display font-bold text-white/90 line-clamp-4 leading-snug">
        {title}
      </p>
    </div>
  );
}
