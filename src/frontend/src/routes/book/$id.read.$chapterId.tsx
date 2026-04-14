import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  MessageCircle,
  Minus,
  Moon,
  Plus,
  Sun,
  Sunset,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/use-auth";
import {
  useAddComment,
  useBook,
  useChapter,
  useChapterComments,
  useChapters,
  useLikeComment,
  useUpdateReadingProgress,
} from "../../lib/backend-hooks";
import { FONT_SIZE_MAP, useReaderStore } from "../../store/reader-store";
import { formatTimestamp } from "../../types";
import type { Comment } from "../../types";

export const Route = createFileRoute("/book/$id/read/$chapterId")({
  component: ReadingPage,
});

const THEME_ORDER = ["light", "sepia", "dark"] as const;
type ReaderThemeValue = (typeof THEME_ORDER)[number];

function ReadingPage() {
  const { id, chapterId } = Route.useParams();
  const bookId = BigInt(id);
  const chId = BigInt(chapterId);

  const { isAuthenticated } = useAuth();
  const { fontSize, readerTheme, setFontSize, setReaderTheme } =
    useReaderStore();
  const updateProgress = useUpdateReadingProgress();

  const { data: book } = useBook(bookId);
  const { data: chapter, isLoading } = useChapter(chId);
  const { data: chapters = [] } = useChapters(bookId);

  const publishedChapters = chapters
    .filter((c) => c.publishedAt)
    .sort((a, b) => Number(a.order - b.order));

  const currentIndex = publishedChapters.findIndex((c) => c.id === chId);
  const prevChapter =
    currentIndex > 0 ? publishedChapters[currentIndex - 1] : null;
  const nextChapter =
    currentIndex < publishedChapters.length - 1
      ? publishedChapters[currentIndex + 1]
      : null;

  // Auto-save progress on mount
  const mutate = updateProgress.mutate;
  useEffect(() => {
    if (isAuthenticated && chapter) {
      mutate({ bookId, chapterId: chId });
    }
  }, [chId, isAuthenticated, chapter, bookId, mutate]);

  const cycleTheme = () => {
    const current = (readerTheme as ReaderThemeValue) ?? "light";
    const idx = THEME_ORDER.indexOf(current);
    const next = THEME_ORDER[(idx + 1) % THEME_ORDER.length];
    setReaderTheme(next);
  };

  const themeIcon =
    readerTheme === "dark" ? (
      <Moon className="w-4 h-4" style={{ opacity: 0.7 }} />
    ) : readerTheme === "sepia" ? (
      <Sunset className="w-4 h-4" style={{ opacity: 0.7 }} />
    ) : (
      <Sun className="w-4 h-4" style={{ opacity: 0.7 }} />
    );

  const decreaseFont = () => {
    const order: Array<"sm" | "md" | "lg" | "xl"> = ["sm", "md", "lg", "xl"];
    const idx = order.indexOf(fontSize);
    if (idx > 0) setFontSize(order[idx - 1]);
  };

  const increaseFont = () => {
    const order: Array<"sm" | "md" | "lg" | "xl"> = ["sm", "md", "lg", "xl"];
    const idx = order.indexOf(fontSize);
    if (idx < order.length - 1) setFontSize(order[idx + 1]);
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      data-reader-theme={readerTheme ?? "light"}
      data-ocid="reader.page"
      style={{
        backgroundColor: "var(--reader-bg)",
        color: "var(--reader-fg)",
      }}
    >
      {/* Top bar */}
      <div
        className="sticky top-0 z-40 flex items-center justify-between px-4 py-3 border-b"
        style={{
          backgroundColor: "var(--reader-bg)",
          borderColor: "var(--reader-border)",
        }}
      >
        <Link
          to="/book/$id"
          params={{ id }}
          className="flex items-center gap-1.5 text-sm transition-opacity hover:opacity-100"
          style={{ opacity: 0.7 }}
          data-ocid="reader.back_to_book_link"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">{book?.title ?? "Book"}</span>
        </Link>
        <p
          className="text-xs font-medium truncate max-w-[200px]"
          style={{ opacity: 0.6 }}
        >
          {chapter?.title ?? "Loading…"}
        </p>
        <div className="flex items-center gap-1">
          {currentIndex > 0 && (
            <span className="text-xs" style={{ opacity: 0.5 }}>
              {currentIndex + 1}/{publishedChapters.length}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 max-w-2xl mx-auto w-full px-6 py-10 pb-32">
        {isLoading ? (
          <div className="space-y-4" data-ocid="reader.loading_state">
            <Skeleton className="h-8 w-3/4 rounded mb-6" />
            {(["r1", "r2", "r3", "r4", "r5", "r6"] as const).map((k) => (
              <Skeleton key={k} className="h-4 w-full rounded" />
            ))}
          </div>
        ) : chapter ? (
          <motion.div
            key={chapterId}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="font-display font-bold text-2xl sm:text-3xl mb-2">
              {chapter.title}
            </h1>
            {chapter.publishedAt && (
              <p className="text-xs mb-8" style={{ opacity: 0.5 }}>
                {formatTimestamp(chapter.publishedAt)}
              </p>
            )}
            <ChapterContent
              content={chapter.content}
              className={cn("prose max-w-none", FONT_SIZE_MAP[fontSize])}
            />
          </motion.div>
        ) : (
          <div
            className="py-24 text-center"
            style={{ opacity: 0.6 }}
            data-ocid="reader.error_state"
          >
            <p>Chapter not found.</p>
          </div>
        )}

        {/* Chapter nav inline */}
        {chapter && (
          <div
            className="flex items-center justify-between mt-16 pt-8 border-t"
            style={{ borderColor: "var(--reader-border)" }}
          >
            {prevChapter ? (
              <Link
                to="/book/$id/read/$chapterId"
                params={{ id, chapterId: prevChapter.id.toString() }}
                className="flex items-center gap-2 text-sm transition-opacity hover:opacity-100"
                style={{ opacity: 0.7 }}
                data-ocid="reader.prev_chapter_link"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="max-w-[160px] truncate">
                  {prevChapter.title}
                </span>
              </Link>
            ) : (
              <div />
            )}
            {nextChapter ? (
              <Link
                to="/book/$id/read/$chapterId"
                params={{ id, chapterId: nextChapter.id.toString() }}
                className="flex items-center gap-2 text-sm transition-opacity hover:opacity-100"
                style={{ opacity: 0.7 }}
                data-ocid="reader.next_chapter_link"
              >
                <span className="max-w-[160px] truncate">
                  {nextChapter.title}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <div />
            )}
          </div>
        )}

        {/* Comments */}
        {chapter && (
          <div className="mt-12" data-ocid="reader.comments_section">
            <Separator
              className="mb-8"
              style={{ opacity: 0.2, backgroundColor: "var(--reader-border)" }}
            />
            <CommentsSection
              chapterId={chId}
              isAuthenticated={isAuthenticated}
            />
          </div>
        )}
      </div>

      {/* Floating bottom controls */}
      <div
        className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-1 px-3 py-2 rounded-full shadow-elevation-md border z-50"
        style={{
          backgroundColor: "var(--reader-control-bg)",
          borderColor: "var(--reader-control-border)",
          color: "var(--reader-fg)",
        }}
        data-ocid="reader.controls"
      >
        <button
          type="button"
          onClick={decreaseFont}
          aria-label="Decrease font size"
          className="p-2 rounded-full transition-colors hover:opacity-80"
          data-ocid="reader.font_decrease_button"
        >
          <span className="text-xs font-bold" style={{ opacity: 0.7 }}>
            A
          </span>
          <Minus
            className="w-2.5 h-2.5 inline -mt-0.5"
            style={{ opacity: 0.7 }}
          />
        </button>
        <button
          type="button"
          onClick={increaseFont}
          aria-label="Increase font size"
          className="p-2 rounded-full transition-colors hover:opacity-80"
          data-ocid="reader.font_increase_button"
        >
          <span className="text-sm font-bold" style={{ opacity: 0.7 }}>
            A
          </span>
          <Plus
            className="w-2.5 h-2.5 inline -mt-0.5"
            style={{ opacity: 0.7 }}
          />
        </button>

        <div
          className="w-px h-5 mx-1"
          style={{ backgroundColor: "var(--reader-border)" }}
        />

        <button
          type="button"
          onClick={cycleTheme}
          aria-label={`Switch theme (current: ${readerTheme ?? "light"})`}
          className="p-2 rounded-full transition-colors hover:opacity-80"
          data-ocid="reader.theme_toggle"
        >
          {themeIcon}
        </button>

        <div
          className="w-px h-5 mx-1"
          style={{ backgroundColor: "var(--reader-border)" }}
        />

        {prevChapter && (
          <Link
            to="/book/$id/read/$chapterId"
            params={{ id, chapterId: prevChapter.id.toString() }}
            className="p-2 rounded-full transition-colors hover:opacity-80"
            aria-label="Previous chapter"
            data-ocid="reader.pagination_prev"
          >
            <ArrowLeft className="w-4 h-4" style={{ opacity: 0.7 }} />
          </Link>
        )}
        {nextChapter && (
          <Link
            to="/book/$id/read/$chapterId"
            params={{ id, chapterId: nextChapter.id.toString() }}
            className="p-2 rounded-full transition-colors hover:opacity-80"
            aria-label="Next chapter"
            data-ocid="reader.pagination_next"
          >
            <ArrowRight className="w-4 h-4" style={{ opacity: 0.7 }} />
          </Link>
        )}
      </div>
    </div>
  );
}

function ChapterContent({
  content,
  className,
}: { content: string; className?: string }) {
  const ref = (el: HTMLDivElement | null) => {
    if (el) el.innerHTML = content;
  };
  return <div ref={ref} className={className} data-ocid="reader.content" />;
}

function CommentsSection({
  chapterId,
  isAuthenticated,
}: { chapterId: bigint; isAuthenticated: boolean }) {
  const { data: comments = [], isLoading } = useChapterComments(chapterId);
  const addComment = useAddComment();
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<Comment | null>(null);

  const topLevel = comments.filter((c) => !c.parentId);
  const replies = (parentId: bigint) =>
    comments.filter((c) => c.parentId === parentId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addComment.mutate(
      {
        content: text.trim(),
        chapterId,
        parentId: replyTo?.id,
      },
      {
        onSuccess: () => {
          setText("");
          setReplyTo(null);
        },
      },
    );
  };

  return (
    <div className="space-y-6" style={{ color: "var(--reader-fg)" }}>
      <h3
        className="font-display font-semibold text-base flex items-center gap-2"
        style={{ opacity: 0.8 }}
      >
        <MessageCircle className="w-4 h-4" />
        Comments ({comments.length})
      </h3>

      {/* Add comment */}
      {isAuthenticated ? (
        <form
          onSubmit={handleSubmit}
          className="space-y-2"
          data-ocid="reader.comment_form"
        >
          {replyTo && (
            <p className="text-xs" style={{ opacity: 0.6 }}>
              Replying to comment…{" "}
              <button
                type="button"
                onClick={() => setReplyTo(null)}
                className="underline"
              >
                cancel
              </button>
            </p>
          )}
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a comment…"
            className="text-sm resize-none"
            style={{
              backgroundColor: "transparent",
              borderColor: "var(--reader-border)",
              color: "var(--reader-fg)",
            }}
            rows={3}
            data-ocid="reader.comment_textarea"
          />
          <div className="flex justify-end">
            <Button
              type="submit"
              size="sm"
              disabled={!text.trim() || addComment.isPending}
              data-ocid="reader.comment_submit_button"
            >
              {addComment.isPending ? "Posting…" : "Post Comment"}
            </Button>
          </div>
        </form>
      ) : (
        <p className="text-sm" style={{ opacity: 0.6 }}>
          <Link to="/" className="underline">
            Sign in
          </Link>{" "}
          to comment.
        </p>
      )}

      {/* Comments list */}
      {isLoading ? (
        <div
          className="space-y-4"
          style={{ opacity: 0.5 }}
          data-ocid="reader.comments_loading_state"
        >
          {(["cm1", "cm2", "cm3"] as const).map((k) => (
            <Skeleton key={k} className="h-16 w-full rounded-lg" />
          ))}
        </div>
      ) : topLevel.length === 0 ? (
        <p
          className="text-sm py-8 text-center"
          style={{ opacity: 0.5 }}
          data-ocid="reader.comments_empty_state"
        >
          No comments yet. Be the first!
        </p>
      ) : (
        <div className="space-y-4">
          {topLevel.map((comment, i) => (
            <CommentItem
              key={comment.id.toString()}
              comment={comment}
              replies={replies(comment.id)}
              onReply={isAuthenticated ? setReplyTo : undefined}
              index={i}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function CommentItem({
  comment,
  replies,
  onReply,
  index,
}: {
  comment: Comment;
  replies: Comment[];
  onReply?: (c: Comment) => void;
  index: number;
}) {
  const likeComment = useLikeComment();

  const handleLike = () => {
    likeComment.mutate({ commentId: comment.id, chapterId: comment.chapterId });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="space-y-3"
      data-ocid={`reader.comment.${index + 1}`}
    >
      <div className="flex gap-3">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold"
          style={{
            backgroundColor: "var(--reader-border)",
            opacity: 0.8,
          }}
        >
          {comment.authorId.toString().slice(0, 1).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold" style={{ opacity: 0.7 }}>
              {comment.authorId.toString().slice(0, 8)}…
            </span>
            <span className="text-xs" style={{ opacity: 0.4 }}>
              {formatTimestamp(comment.createdAt)}
            </span>
          </div>
          <p className="text-sm" style={{ opacity: 0.8 }}>
            {comment.content}
          </p>
          <div className="flex items-center gap-3 pt-0.5">
            <button
              type="button"
              onClick={handleLike}
              className="flex items-center gap-1 text-xs transition-opacity hover:opacity-80"
              style={{ opacity: 0.5 }}
              data-ocid={`reader.comment_like.${index + 1}`}
            >
              <Heart className="w-3 h-3" />
              <span>{Number(comment.likeCount)}</span>
            </button>
            {onReply && (
              <button
                type="button"
                onClick={() => onReply(comment)}
                className="text-xs transition-opacity hover:opacity-80"
                style={{ opacity: 0.5 }}
                data-ocid={`reader.comment_reply.${index + 1}`}
              >
                Reply
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Replies */}
      {replies.length > 0 && (
        <div
          className="ml-10 space-y-3 border-l-2 pl-3"
          style={{ borderColor: "var(--reader-border)" }}
        >
          {replies.map((reply, ri) => (
            <div key={reply.id.toString()} className="flex gap-3">
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold"
                style={{
                  backgroundColor: "var(--reader-border)",
                  opacity: 0.7,
                }}
              >
                {reply.authorId.toString().slice(0, 1).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className="text-xs font-semibold"
                    style={{ opacity: 0.6 }}
                  >
                    {reply.authorId.toString().slice(0, 8)}…
                  </span>
                  <span className="text-xs" style={{ opacity: 0.4 }}>
                    {formatTimestamp(reply.createdAt)}
                  </span>
                </div>
                <p className="text-sm" style={{ opacity: 0.7 }}>
                  {reply.content}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    likeComment.mutate({
                      commentId: reply.id,
                      chapterId: reply.chapterId,
                    })
                  }
                  className="flex items-center gap-1 text-xs transition-opacity hover:opacity-70"
                  style={{ opacity: 0.4 }}
                  data-ocid={`reader.reply_like.${ri + 1}`}
                >
                  <Heart className="w-3 h-3" />
                  <span>{Number(reply.likeCount)}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
