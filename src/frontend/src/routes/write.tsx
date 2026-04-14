import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Archive,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Edit2,
  Globe,
  PenLine,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { toast } from "sonner";
import { AgeRating } from "../backend";
import { useAuth } from "../hooks/use-auth";
import {
  useChapters,
  useCreateBook,
  useCreateChapter,
  useDeleteBook,
  useDeleteChapter,
  useMyBooks,
  useUpdateBook,
  useUpdateBookStatus,
  useUpdateChapter,
} from "../lib/backend-hooks";
import { CATEGORIES, categoryToKind, kindToCategory } from "../types";
import type { Book, BookStatus, Chapter, ChapterInput } from "../types";

export const Route = createFileRoute("/write")({
  component: WriteDashboard,
});

const LANGUAGES = [
  "English",
  "Spanish",
  "French",
  "German",
  "Portuguese",
  "Japanese",
  "Chinese",
  "Arabic",
  "Hindi",
  "Korean",
  "Other",
];

function WriteDashboard() {
  const { isAuthenticated, isInitializing, login } = useAuth();
  const navigate = useNavigate();
  const { data: myBooks = [], isLoading } = useMyBooks();
  const [expandedBookId, setExpandedBookId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    if (!isInitializing && !isAuthenticated) {
      navigate({ to: "/" });
    }
  }, [isAuthenticated, isInitializing, navigate]);

  if (isInitializing) return <Skeleton className="m-8 h-8 w-48" />;

  if (!isAuthenticated) {
    return (
      <div
        className="max-w-screen-xl mx-auto px-4 sm:px-6 py-24 text-center"
        data-ocid="write.auth_required"
      >
        <PenLine className="w-12 h-12 mx-auto mb-4 text-accent/60" />
        <h1 className="font-display font-bold text-2xl mb-2">
          Sign in to Write
        </h1>
        <p className="text-muted-foreground mb-6">
          You need to be logged in to publish books.
        </p>
        <Button onClick={login} data-ocid="write.login_button">
          Sign In
        </Button>
      </div>
    );
  }

  return (
    <div
      className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8 space-y-6"
      data-ocid="write.page"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-foreground">
            Writing Dashboard
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage your books and chapters
          </p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-ocid="write.create_book_button">
              <Plus className="w-4 h-4" />
              New Book
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Create New Book</DialogTitle>
            </DialogHeader>
            <CreateBookForm onSuccess={() => setCreateOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Books list */}
      {isLoading ? (
        <div className="space-y-3">
          {(["b1", "b2", "b3"] as const).map((k) => (
            <Skeleton key={k} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : myBooks.length === 0 ? (
        <div
          className="py-24 text-center space-y-4 border border-dashed border-border rounded-2xl bg-muted/20"
          data-ocid="write.empty_state"
        >
          <BookOpen className="w-12 h-12 mx-auto text-muted-foreground/40" />
          <div>
            <p className="font-semibold text-foreground">No books yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Create your first book and start writing chapters.
            </p>
          </div>
          <Button
            onClick={() => setCreateOpen(true)}
            variant="outline"
            data-ocid="write.empty_create_button"
          >
            <Plus className="w-4 h-4 mr-2" /> Create First Book
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {myBooks.map((book, i) => (
            <motion.div
              key={book.id.toString()}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <BookRow
                book={book}
                isExpanded={expandedBookId === book.id.toString()}
                onToggle={() =>
                  setExpandedBookId(
                    expandedBookId === book.id.toString()
                      ? null
                      : book.id.toString(),
                  )
                }
              />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function BookRow({
  book,
  isExpanded,
  onToggle,
}: { book: Book; isExpanded: boolean; onToggle: () => void }) {
  const coverUrl = book.coverImage?.getDirectURL();
  const category = categoryToKind(book.category);
  const updateStatus = useUpdateBookStatus();
  const deleteBook = useDeleteBook();
  const [editOpen, setEditOpen] = useState(false);

  const handleStatusCycle = () => {
    const next: Record<string, BookStatus> = {
      Draft: "Published" as BookStatus,
      Published: "Archived" as BookStatus,
      Archived: "Draft" as BookStatus,
    };
    const status = book.status as unknown as string;
    const nextStatus = next[status];
    if (nextStatus) {
      updateStatus.mutate(
        { bookId: book.id, status: nextStatus as BookStatus },
        {
          onSuccess: () =>
            toast.success(`Book status updated to ${String(nextStatus)}`),
        },
      );
    }
  };

  const handleDelete = () => {
    if (!confirm(`Delete "${book.title}"? This cannot be undone.`)) return;
    deleteBook.mutate(book.id, {
      onSuccess: () => toast.success("Book deleted"),
    });
  };

  const statusLabel = String(book.status);
  const statusColor =
    statusLabel === "Published"
      ? "bg-primary/20 text-primary border-primary/30"
      : statusLabel === "Draft"
        ? "bg-accent/15 text-accent border-accent/30"
        : "bg-muted text-muted-foreground border-border opacity-60";

  return (
    <div
      className="rounded-xl border border-border bg-card overflow-hidden"
      data-ocid={`write.book.${book.id}`}
    >
      <div className="flex items-center gap-4 p-4">
        <button
          type="button"
          className="w-12 h-16 rounded-md overflow-hidden bg-muted flex-shrink-0 shadow-elevation-sm focus-visible:outline-none"
          onClick={onToggle}
          aria-label={`Toggle ${book.title}`}
        >
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={book.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-b from-accent/30 to-accent/10 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-accent/60" />
            </div>
          )}
        </button>
        <button
          type="button"
          className="flex-1 min-w-0 text-left hover:opacity-80 transition-opacity"
          onClick={onToggle}
        >
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-foreground truncate">
              {book.title}
            </p>
            <Badge
              variant="outline"
              className={cn("text-[10px] px-1.5", statusColor)}
            >
              {statusLabel}
            </Badge>
            <Badge
              variant="secondary"
              className="text-[10px] px-1.5 bg-accent/15 text-accent border-0"
            >
              {category}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
            {book.description}
          </p>
        </button>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogTrigger asChild>
              <button
                type="button"
                className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                aria-label="Edit book"
                data-ocid={`write.book_edit.${book.id}`}
              >
                <Edit2 className="w-4 h-4" />
              </button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Edit Book</DialogTitle>
              </DialogHeader>
              <CreateBookForm
                book={book}
                onSuccess={() => setEditOpen(false)}
              />
            </DialogContent>
          </Dialog>
          <button
            type="button"
            onClick={handleStatusCycle}
            className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-accent"
            aria-label="Change status"
            title={`Change status (current: ${statusLabel})`}
            disabled={updateStatus.isPending}
            data-ocid={`write.book_status.${book.id}`}
          >
            {statusLabel === "Archived" ? (
              <Archive className="w-4 h-4" />
            ) : (
              <Globe className="w-4 h-4" />
            )}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="p-1.5 rounded-md hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
            aria-label="Delete book"
            data-ocid={`write.book_delete.${book.id}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
          {isExpanded ? (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-border bg-muted/20 px-4 py-4">
          <ChapterManager bookId={book.id} />
        </div>
      )}
    </div>
  );
}

function ChapterManager({ bookId }: { bookId: bigint }) {
  const { data: chapters = [], isLoading } = useChapters(bookId);
  const [addingChapter, setAddingChapter] = useState(false);
  const [editingChapter, setEditingChapter] = useState<Chapter | null>(null);

  const published = chapters
    .filter((c) => c.publishedAt)
    .sort((a, b) => Number(a.order - b.order));
  const drafts = chapters
    .filter((c) => !c.publishedAt)
    .sort((a, b) => Number(a.order - b.order));
  const all = [...published, ...drafts];

  return (
    <div className="space-y-3" data-ocid={`write.chapters.${bookId}`}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground">
          Chapters ({chapters.length})
        </p>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setAddingChapter(true);
            setEditingChapter(null);
          }}
          className="h-7 text-xs gap-1"
          data-ocid={`write.add_chapter_button.${bookId}`}
        >
          <Plus className="w-3 h-3" /> Add Chapter
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-10 w-full rounded" />
      ) : (
        <div className="space-y-1.5">
          {all.map((ch, i) => (
            <div
              key={ch.id.toString()}
              className="flex items-center gap-3 px-3 py-2 rounded-lg bg-card border border-border hover:border-accent/30 transition-colors"
              data-ocid={`write.chapter.${i + 1}`}
            >
              <span className="text-xs font-mono text-muted-foreground w-5">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="flex-1 min-w-0">
                <span className="text-sm font-medium text-foreground truncate block">
                  {ch.title}
                </span>
                <div className="flex items-center gap-2 mt-0.5">
                  {ch.publishedAt ? (
                    <span className="text-[10px] text-primary/80">
                      Published
                    </span>
                  ) : (
                    <span className="text-[10px] text-accent/70">Draft</span>
                  )}
                  {ch.isEdited && (
                    <span className="text-[10px] text-accent/70">edited</span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingChapter(ch);
                  setAddingChapter(false);
                }}
                className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Edit chapter"
                data-ocid={`write.chapter_edit.${i + 1}`}
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <DeleteChapterButton
                chapterId={ch.id}
                bookId={bookId}
                index={i}
              />
            </div>
          ))}
        </div>
      )}

      {(addingChapter || editingChapter) && (
        <ChapterEditor
          bookId={bookId}
          chapter={editingChapter ?? undefined}
          nextOrder={BigInt(chapters.length + 1)}
          onClose={() => {
            setAddingChapter(false);
            setEditingChapter(null);
          }}
        />
      )}
    </div>
  );
}

function DeleteChapterButton({
  chapterId,
  bookId,
  index,
}: { chapterId: bigint; bookId: bigint; index: number }) {
  const deleteChapter = useDeleteChapter();
  return (
    <button
      type="button"
      onClick={() => {
        if (!confirm("Delete this chapter?")) return;
        deleteChapter.mutate(
          { chapterId, bookId },
          { onSuccess: () => toast.success("Chapter deleted") },
        );
      }}
      className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
      aria-label="Delete chapter"
      data-ocid={`write.chapter_delete.${index + 1}`}
    >
      <Trash2 className="w-3.5 h-3.5" />
    </button>
  );
}

function ChapterEditor({
  bookId,
  chapter,
  nextOrder,
  onClose,
}: {
  bookId: bigint;
  chapter?: Chapter;
  nextOrder: bigint;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(chapter?.title ?? "");
  const [content, setContent] = useState(chapter?.content ?? "");
  const [publish, setPublish] = useState(!!chapter?.publishedAt);
  const createChapter = useCreateChapter();
  const updateChapter = useUpdateChapter();
  const updateBookStatus = useUpdateBookStatus();

  const handleSave = () => {
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    const input: ChapterInput = {
      title: title.trim(),
      content,
      order: chapter?.order ?? nextOrder,
    };
    if (chapter) {
      updateChapter.mutate(
        {
          chapterId: chapter.id,
          input: { ...input, order: chapter.order },
          bookId,
        },
        {
          onSuccess: () => {
            toast.success("Chapter updated");
            onClose();
          },
        },
      );
    } else {
      createChapter.mutate(
        { bookId, input: { ...input, order: nextOrder } },
        {
          onSuccess: () => {
            if (publish) {
              // Publish the book if it was still a Draft
              updateBookStatus.mutate(
                { bookId, status: "Published" as BookStatus },
                {
                  onSuccess: () => {
                    toast.success("Chapter published");
                    onClose();
                  },
                  onError: () => {
                    // Even if status update fails, chapter was saved
                    toast.success("Chapter saved (book status unchanged)");
                    onClose();
                  },
                },
              );
            } else {
              toast.success("Draft saved");
              onClose();
            }
          },
        },
      );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      className="rounded-xl border border-accent/30 bg-card p-4 space-y-4"
      data-ocid="write.chapter_editor"
    >
      <div className="flex items-center justify-between">
        <p className="font-semibold text-sm text-foreground">
          {chapter ? "Edit Chapter" : "New Chapter"}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Cancel
        </button>
      </div>
      <div className="space-y-2">
        <Label htmlFor="chapter-title" className="text-xs">
          Chapter Title
        </Label>
        <Input
          id="chapter-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter chapter title…"
          className="h-9 text-sm"
          data-ocid="write.chapter_title_input"
        />
      </div>
      <div className="space-y-2">
        <Label className="text-xs">Content</Label>
        <div className="rounded-md border border-input overflow-hidden [&_.ql-toolbar]:bg-muted [&_.ql-toolbar]:border-border [&_.ql-container]:border-border [&_.ql-editor]:min-h-[200px] [&_.ql-editor]:text-foreground [&_.ql-editor]:bg-background">
          <ReactQuill
            value={content}
            onChange={setContent}
            placeholder="Write your chapter…"
            data-ocid="write.chapter_editor_content"
          />
        </div>
      </div>
      <div className="flex items-center justify-between pt-1">
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={publish}
            onChange={(e) => setPublish(e.target.checked)}
            className="rounded border-input"
            data-ocid="write.chapter_publish_toggle"
          />
          <span className="text-muted-foreground">Publish immediately</span>
        </label>
        <Button
          size="sm"
          onClick={handleSave}
          disabled={
            createChapter.isPending ||
            updateChapter.isPending ||
            updateBookStatus.isPending
          }
          data-ocid="write.chapter_save_button"
        >
          {createChapter.isPending ||
          updateChapter.isPending ||
          updateBookStatus.isPending
            ? "Saving…"
            : publish
              ? "Publish"
              : "Save Draft"}
        </Button>
      </div>
    </motion.div>
  );
}

function CreateBookForm({
  book,
  onSuccess,
}: { book?: Book; onSuccess: () => void }) {
  const [title, setTitle] = useState(book?.title ?? "");
  const [description, setDescription] = useState(book?.description ?? "");
  const [category, setCategory] = useState(
    book ? categoryToKind(book.category) : CATEGORIES[0],
  );
  const [language, setLanguage] = useState(book?.language ?? "English");
  const [ageRating, setAgeRating] = useState<string>(
    book?.ageRating ? String(book.ageRating) : "AllAges",
  );
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(
    book?.coverImage?.getDirectURL() ?? null,
  );
  const fileRef = useRef<HTMLInputElement>(null);
  const createBook = useCreateBook();
  const updateBook = useUpdateBook();

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (!description.trim()) {
      toast.error("Description is required");
      return;
    }

    let coverImage = book?.coverImage;
    if (coverFile) {
      const { ExternalBlob } = await import("../backend");
      const buf = new Uint8Array(await coverFile.arrayBuffer());
      coverImage = ExternalBlob.fromBytes(buf);
    }

    const input = {
      title: title.trim(),
      description: description.trim(),
      category: kindToCategory(category),
      language,
      ageRating:
        ageRating === "AllAges"
          ? AgeRating.AllAges
          : ageRating === "Teen"
            ? AgeRating.Teen
            : AgeRating.Mature,
      coverImage,
    };

    if (book) {
      updateBook.mutate(
        { bookId: book.id, input },
        {
          onSuccess: () => {
            toast.success("Book updated!");
            onSuccess();
          },
          onError: (e) => toast.error(e.message),
        },
      );
    } else {
      createBook.mutate(input, {
        onSuccess: () => {
          toast.success("Book created!");
          onSuccess();
        },
        onError: (e) => toast.error(e.message),
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4"
      data-ocid="write.create_book_form"
    >
      {/* Cover */}
      <div className="flex items-start gap-4">
        <button
          type="button"
          className="w-20 h-28 rounded-md bg-muted border-2 border-dashed border-border flex items-center justify-center cursor-pointer hover:border-accent/50 transition-colors overflow-hidden flex-shrink-0"
          onClick={() => fileRef.current?.click()}
          aria-label="Upload cover image"
          data-ocid="write.cover_upload_button"
        >
          {coverPreview ? (
            <img
              src={coverPreview}
              alt="Cover preview"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-center p-2">
              <Upload className="w-5 h-5 text-muted-foreground/60 mx-auto mb-1" />
              <p className="text-[10px] text-muted-foreground/60">Cover</p>
            </div>
          )}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="hidden"
        />
        <div className="flex-1 space-y-3">
          <div>
            <Label htmlFor="book-title" className="text-xs mb-1 block">
              Title *
            </Label>
            <Input
              id="book-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Book title"
              className="h-9 text-sm"
              data-ocid="write.book_title_input"
            />
          </div>
          <div>
            <Label htmlFor="book-lang" className="text-xs mb-1 block">
              Language
            </Label>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger
                id="book-lang"
                className="h-9 text-sm"
                data-ocid="write.language_select"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGES.map((l) => (
                  <SelectItem key={l} value={l}>
                    {l}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div>
        <Label htmlFor="book-desc" className="text-xs mb-1 block">
          Description *
        </Label>
        <Textarea
          id="book-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="A compelling description of your book…"
          rows={3}
          className="text-sm resize-none"
          data-ocid="write.book_description_textarea"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs mb-1 block">Category</Label>
          <Select
            value={category}
            onValueChange={(v) => setCategory(v as typeof category)}
          >
            <SelectTrigger
              className="h-9 text-sm"
              data-ocid="write.category_select"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs mb-1 block">Age Rating</Label>
          <Select value={ageRating} onValueChange={setAgeRating}>
            <SelectTrigger
              className="h-9 text-sm"
              data-ocid="write.age_rating_select"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="AllAges">All Ages</SelectItem>
              <SelectItem value="Teen">Teen (13+)</SelectItem>
              <SelectItem value="Mature">Mature (18+)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-1">
        <Button
          type="submit"
          disabled={createBook.isPending || updateBook.isPending}
          data-ocid="write.create_book_submit_button"
        >
          {createBook.isPending || updateBook.isPending
            ? "Saving…"
            : book
              ? "Save Changes"
              : "Create Book"}
        </Button>
      </div>
    </form>
  );
}
