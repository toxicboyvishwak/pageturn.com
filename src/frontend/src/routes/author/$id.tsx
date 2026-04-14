import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, createFileRoute } from "@tanstack/react-router";
import { BookOpen, Calendar, Users } from "lucide-react";
import { motion } from "motion/react";
import { BookCard } from "../../components/books/BookCard";
import { useBooksByAuthor, useUserProfile } from "../../lib/backend-hooks";
import { formatTimestamp } from "../../types";

export const Route = createFileRoute("/author/$id")({
  component: AuthorPage,
});

function AuthorPage() {
  const { id } = Route.useParams();
  const { data: profile, isLoading: profileLoading } = useUserProfile(id);
  const { data: books = [], isLoading: booksLoading } = useBooksByAuthor(id);
  const publishedBooks = books.filter(
    (b) => (b.status as unknown as string) === "Published",
  );
  const totalReaders = publishedBooks.reduce(
    (sum, b) => sum + Number(b.readerCount),
    0,
  );

  if (profileLoading) return <AuthorSkeleton />;

  if (!profile) {
    return (
      <div
        className="max-w-screen-xl mx-auto px-4 sm:px-6 py-24 text-center"
        data-ocid="author.error_state"
      >
        <p className="text-muted-foreground">Author not found.</p>
        <Link
          to="/"
          className="mt-4 inline-flex text-accent hover:underline text-sm"
        >
          ← Back to Home
        </Link>
      </div>
    );
  }

  const avatarUrl = profile.avatar?.getDirectURL();

  return (
    <div data-ocid="author.page">
      {/* Hero */}
      <section className="bg-card border-b border-border">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col sm:flex-row items-center sm:items-start gap-6"
          >
            <Avatar className="w-24 h-24 border-4 border-accent/30 flex-shrink-0">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={profile.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <AvatarFallback className="text-2xl font-display font-bold bg-accent/20 text-accent">
                  {profile.name[0]?.toUpperCase() ?? "A"}
                </AvatarFallback>
              )}
            </Avatar>

            <div className="flex-1 min-w-0 text-center sm:text-left space-y-3">
              <div>
                <h1 className="font-display font-bold text-3xl text-foreground">
                  {profile.name}
                </h1>
                <p className="text-muted-foreground mt-1 max-w-xl leading-relaxed">
                  {profile.bio || "This author hasn't written a bio yet."}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 justify-center sm:justify-start text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-accent/70" />
                  <span>
                    <strong className="text-foreground">
                      {publishedBooks.length}
                    </strong>{" "}
                    books
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-accent/70" />
                  <span>
                    <strong className="text-foreground">
                      {totalReaders.toLocaleString()}
                    </strong>{" "}
                    readers
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-accent/70" />
                  <span>Member since {formatTimestamp(profile.createdAt)}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Books */}
      <section
        className="max-w-screen-xl mx-auto px-4 sm:px-6 py-10 space-y-6"
        data-ocid="author.books_section"
      >
        <h2 className="font-display font-bold text-xl text-foreground">
          Published Books
          <span className="text-muted-foreground font-normal text-base ml-2">
            ({publishedBooks.length})
          </span>
        </h2>

        {booksLoading ? (
          <div
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"
            data-ocid="author.books_loading_state"
          >
            {(["ab1", "ab2", "ab3", "ab4", "ab5", "ab6"] as const).map((k) => (
              <div key={k}>
                <Skeleton className="aspect-[2/3] w-full rounded-md" />
                <Skeleton className="h-4 w-3/4 mt-2 rounded" />
                <Skeleton className="h-3 w-1/2 mt-1 rounded" />
              </div>
            ))}
          </div>
        ) : publishedBooks.length === 0 ? (
          <div
            className="py-16 text-center text-muted-foreground border border-dashed border-border rounded-xl"
            data-ocid="author.books_empty_state"
          >
            <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No published books yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {publishedBooks.map((book, i) => (
              <motion.div
                key={book.id.toString()}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06, duration: 0.3 }}
                data-ocid={`author.book.${i + 1}`}
              >
                <BookCard book={book} index={i} ocidPrefix="author" />
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function AuthorSkeleton() {
  return (
    <div data-ocid="author.loading_state">
      <div className="bg-card border-b border-border">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-12 flex gap-6">
          <Skeleton className="w-24 h-24 rounded-full flex-shrink-0" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-8 w-48 rounded" />
            <Skeleton className="h-4 w-full max-w-md rounded" />
            <Skeleton className="h-4 w-48 rounded" />
          </div>
        </div>
      </div>
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-10">
        <Skeleton className="h-6 w-36 rounded mb-6" />
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
          {(["as1", "as2", "as3", "as4", "as5", "as6"] as const).map((k) => (
            <Skeleton key={k} className="aspect-[2/3] rounded-md" />
          ))}
        </div>
      </div>
    </div>
  );
}
