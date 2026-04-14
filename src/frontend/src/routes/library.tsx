import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { BookOpen, Clock, Library } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { BookCard } from "../components/books/BookCard";
import { useAuth } from "../hooks/use-auth";
import {
  useBook,
  useContinueReading,
  useRemoveSavedBook,
  useSaveBook,
  useSavedBooks,
} from "../lib/backend-hooks";

export const Route = createFileRoute("/library")({
  component: LibraryPage,
});

function LibraryPage() {
  const { isAuthenticated, isInitializing, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isInitializing && !isAuthenticated) navigate({ to: "/" });
  }, [isAuthenticated, isInitializing, navigate]);

  const { data: savedIds = [], isLoading: savedLoading } = useSavedBooks();
  const { data: continueReading = [], isLoading: progressLoading } =
    useContinueReading();
  const saveBook = useSaveBook();
  const removeBook = useRemoveSavedBook();

  if (isInitializing) return <Skeleton className="m-8 h-8 w-48" />;

  if (!isAuthenticated) {
    return (
      <div
        className="max-w-screen-xl mx-auto px-4 sm:px-6 py-24 text-center"
        data-ocid="library.auth_required"
      >
        <Library className="w-12 h-12 mx-auto mb-4 text-accent/60" />
        <h1 className="font-display font-bold text-2xl mb-2">Your Library</h1>
        <p className="text-muted-foreground mb-6">
          Sign in to view your saved books and reading progress.
        </p>
        <Button onClick={login} data-ocid="library.login_button">
          Sign In
        </Button>
      </div>
    );
  }

  return (
    <div
      className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8 space-y-10 pb-16"
      data-ocid="library.page"
    >
      <div>
        <h1 className="font-display font-bold text-2xl text-foreground">
          My Library
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Your saved books and reading progress
        </p>
      </div>

      {/* Continue Reading */}
      {(continueReading.length > 0 || progressLoading) && (
        <section
          className="space-y-4"
          data-ocid="library.continue_reading_section"
        >
          <h2 className="font-display font-semibold text-lg text-foreground flex items-center gap-2">
            <Clock className="w-5 h-5 text-accent/70" />
            Continue Reading
          </h2>
          {progressLoading ? (
            <div className="flex gap-4 overflow-x-auto pb-2">
              {(["cr1", "cr2", "cr3"] as const).map((k) => (
                <div key={k} className="flex-shrink-0 w-[140px]">
                  <Skeleton className="aspect-[2/3] rounded-md" />
                  <Skeleton className="h-4 w-3/4 mt-2 rounded" />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-2 scroll-smooth-horizontal">
              {continueReading.map((progress, i) => (
                <ContinueReadingCard
                  key={progress.bookId.toString()}
                  bookId={progress.bookId}
                  chapterId={progress.lastChapterId}
                  index={i}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Saved Books */}
      <section className="space-y-4" data-ocid="library.saved_books_section">
        <h2 className="font-display font-semibold text-lg text-foreground flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-accent/70" />
          Saved Books
          <span className="text-muted-foreground font-normal text-sm">
            ({savedIds.length})
          </span>
        </h2>

        {savedLoading ? (
          <div
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"
            data-ocid="library.saved_loading_state"
          >
            {(["s1", "s2", "s3", "s4", "s5", "s6"] as const).map((k) => (
              <div key={k}>
                <Skeleton className="aspect-[2/3] rounded-md" />
                <Skeleton className="h-4 w-3/4 mt-2 rounded" />
              </div>
            ))}
          </div>
        ) : savedIds.length === 0 ? (
          <div
            className="py-20 text-center border border-dashed border-border rounded-2xl bg-muted/20 space-y-4"
            data-ocid="library.saved_empty_state"
          >
            <BookOpen className="w-12 h-12 mx-auto text-muted-foreground/40" />
            <div>
              <p className="font-semibold text-foreground">
                No saved books yet
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Browse and bookmark books to find them here.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link to="/" data-ocid="library.explore_link">
                Explore Books
              </Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {savedIds.map((bookId, i) => (
              <SavedBookCard
                key={bookId.toString()}
                bookId={bookId}
                index={i}
                onRemove={() => removeBook.mutate(bookId)}
                onSave={() => saveBook.mutate(bookId)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function ContinueReadingCard({
  bookId,
  chapterId,
  index,
}: { bookId: bigint; chapterId: bigint; index: number }) {
  const { data: book } = useBook(bookId);
  const coverUrl = book?.coverImage?.getDirectURL();

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="flex-shrink-0 w-[120px] scroll-snap-item"
      data-ocid={`library.continue.item.${index + 1}`}
    >
      <Link
        to="/book/$id/read/$chapterId"
        params={{ id: bookId.toString(), chapterId: chapterId.toString() }}
      >
        <div className="aspect-[2/3] rounded-md overflow-hidden bg-muted shadow-elevation-sm group">
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={book?.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-b from-accent/20 to-accent/5 flex items-end p-2">
              <p className="text-xs font-semibold text-foreground/70 line-clamp-2">
                {book?.title ?? "Loading…"}
              </p>
            </div>
          )}
        </div>
        <p className="mt-2 text-xs font-medium text-foreground line-clamp-2 leading-snug group-hover:text-accent transition-colors">
          {book?.title ?? "Loading…"}
        </p>
      </Link>
    </motion.div>
  );
}

function SavedBookCard({
  bookId,
  index,
  onRemove,
}: {
  bookId: bigint;
  index: number;
  onRemove: () => void;
  onSave: () => void;
}) {
  const { data: book } = useBook(bookId);
  if (!book) return <Skeleton className="aspect-[2/3] rounded-md" />;
  return (
    <BookCard
      book={book}
      index={index}
      isSaved
      onToggleSave={onRemove}
      ocidPrefix="library.saved"
    />
  );
}
