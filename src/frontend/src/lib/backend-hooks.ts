import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type {
  Book,
  BookId,
  BookInput,
  BookRatingSummary,
  BookStatus,
  Category,
  Chapter,
  ChapterId,
  ChapterInput,
  Comment,
  CommentId,
  CommentInput,
  Rating,
  ReadingProgress,
  UserProfile,
} from "../types";

// ─── Actor helper ───────────────────────────────────────────────────────────

function useBackend() {
  const { actor, isFetching } = useActor(createActor);
  return { actor, actorReady: !!actor && !isFetching };
}

// ─── Books ───────────────────────────────────────────────────────────────────

export function useTrendingBooks(limit = 12n) {
  const { actor, actorReady } = useBackend();
  return useQuery<Book[]>({
    queryKey: ["books", "trending", limit.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTrendingBooks(limit);
    },
    enabled: actorReady,
  });
}

export function useNewBooks(limit = 12n) {
  const { actor, actorReady } = useBackend();
  return useQuery<Book[]>({
    queryKey: ["books", "new", limit.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getNewBooks(limit);
    },
    enabled: actorReady,
  });
}

export function usePopularBooks(limit = 12n) {
  const { actor, actorReady } = useBackend();
  return useQuery<Book[]>({
    queryKey: ["books", "popular", limit.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPopularBooks(limit);
    },
    enabled: actorReady,
  });
}

export function useTopRatedBooks(limit = 12n) {
  const { actor, actorReady } = useBackend();
  return useQuery<Book[]>({
    queryKey: ["books", "top-rated", limit.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTopRatedBooks(limit);
    },
    enabled: actorReady,
  });
}

export function useBook(bookId: BookId | null) {
  const { actor, actorReady } = useBackend();
  return useQuery<Book | null>({
    queryKey: ["book", bookId?.toString()],
    queryFn: async () => {
      if (!actor || bookId === null) return null;
      return actor.getBook(bookId);
    },
    enabled: actorReady && bookId !== null,
  });
}

export function useBooksByCategory(category: Category | null) {
  const { actor, actorReady } = useBackend();
  return useQuery<Book[]>({
    queryKey: ["books", "category", category?.__kind__],
    queryFn: async () => {
      if (!actor || !category) return [];
      return actor.getBooksByCategory(category);
    },
    enabled: actorReady && category !== null,
  });
}

export function useBooksByAuthor(authorId: string | null) {
  const { actor, actorReady } = useBackend();
  return useQuery<Book[]>({
    queryKey: ["books", "author", authorId],
    queryFn: async () => {
      if (!actor || !authorId) return [];
      const { Principal } = await import("@icp-sdk/core/principal");
      return actor.getBooksByAuthor(Principal.fromText(authorId));
    },
    enabled: actorReady && !!authorId,
  });
}

export function useSearchBooks(keyword: string) {
  const { actor, actorReady } = useBackend();
  return useQuery<Book[]>({
    queryKey: ["books", "search", keyword],
    queryFn: async () => {
      if (!actor || !keyword.trim()) return [];
      return actor.searchBooks(keyword.trim());
    },
    enabled: actorReady && keyword.trim().length >= 2,
  });
}

export function useMyBooks() {
  const { actor, actorReady } = useBackend();
  return useQuery<Book[]>({
    queryKey: ["books", "mine"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyBooks();
    },
    enabled: actorReady,
  });
}

export function useCreateBook() {
  const { actor } = useBackend();
  const qc = useQueryClient();
  return useMutation<Book, Error, BookInput>({
    mutationFn: (input) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.createBook(input);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["books"] }),
  });
}

export function useUpdateBook() {
  const { actor } = useBackend();
  const qc = useQueryClient();
  return useMutation<Book | null, Error, { bookId: BookId; input: BookInput }>({
    mutationFn: ({ bookId, input }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateBook(bookId, input);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["books"] }),
  });
}

export function useUpdateBookStatus() {
  const { actor } = useBackend();
  const qc = useQueryClient();
  return useMutation<
    Book | null,
    Error,
    { bookId: BookId; status: BookStatus }
  >({
    mutationFn: ({ bookId, status }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateBookStatus(bookId, status);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["books"] }),
  });
}

export function useDeleteBook() {
  const { actor } = useBackend();
  const qc = useQueryClient();
  return useMutation<boolean, Error, BookId>({
    mutationFn: (bookId) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.deleteBook(bookId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["books"] }),
  });
}

// ─── Chapters ─────────────────────────────────────────────────────────────────

export function useChapters(bookId: BookId | null) {
  const { actor, actorReady } = useBackend();
  return useQuery<Chapter[]>({
    queryKey: ["chapters", bookId?.toString()],
    queryFn: async () => {
      if (!actor || bookId === null) return [];
      return actor.getChaptersByBook(bookId);
    },
    enabled: actorReady && bookId !== null,
  });
}

export function useChapter(chapterId: ChapterId | null) {
  const { actor, actorReady } = useBackend();
  return useQuery<Chapter | null>({
    queryKey: ["chapter", chapterId?.toString()],
    queryFn: async () => {
      if (!actor || chapterId === null) return null;
      return actor.getChapter(chapterId);
    },
    enabled: actorReady && chapterId !== null,
  });
}

export function useCreateChapter() {
  const { actor } = useBackend();
  const qc = useQueryClient();
  return useMutation<Chapter, Error, { bookId: BookId; input: ChapterInput }>({
    mutationFn: ({ bookId, input }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.createChapter(bookId, input);
    },
    onSuccess: (_data, { bookId }) =>
      qc.invalidateQueries({ queryKey: ["chapters", bookId.toString()] }),
  });
}

export function useUpdateChapter() {
  const { actor } = useBackend();
  const qc = useQueryClient();
  return useMutation<
    Chapter | null,
    Error,
    { chapterId: ChapterId; input: ChapterInput; bookId: BookId }
  >({
    mutationFn: ({ chapterId, input }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateChapter(chapterId, input);
    },
    onSuccess: (_data, { bookId }) =>
      qc.invalidateQueries({ queryKey: ["chapters", bookId.toString()] }),
  });
}

export function useDeleteChapter() {
  const { actor } = useBackend();
  const qc = useQueryClient();
  return useMutation<boolean, Error, { chapterId: ChapterId; bookId: BookId }>({
    mutationFn: ({ chapterId }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.deleteChapter(chapterId);
    },
    onSuccess: (_data, { bookId }) =>
      qc.invalidateQueries({ queryKey: ["chapters", bookId.toString()] }),
  });
}

// ─── Ratings ─────────────────────────────────────────────────────────────────

export function useBookRatingSummary(bookId: BookId | null) {
  const { actor, actorReady } = useBackend();
  return useQuery<BookRatingSummary>({
    queryKey: ["rating-summary", bookId?.toString()],
    queryFn: async () => {
      if (!actor || bookId === null)
        return { ratingCount: 0n, bookId: 0n, averageRating: 0 };
      return actor.getBookRatingSummary(bookId);
    },
    enabled: actorReady && bookId !== null,
  });
}

export function useMyRating(bookId: BookId | null) {
  const { actor, actorReady } = useBackend();
  return useQuery<Rating | null>({
    queryKey: ["my-rating", bookId?.toString()],
    queryFn: async () => {
      if (!actor || bookId === null) return null;
      return actor.getMyRating(bookId);
    },
    enabled: actorReady && bookId !== null,
  });
}

export function useRateBook() {
  const { actor } = useBackend();
  const qc = useQueryClient();
  return useMutation<Rating, Error, { bookId: BookId; stars: bigint }>({
    mutationFn: ({ bookId, stars }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.rateBook(bookId, stars);
    },
    onSuccess: (_data, { bookId }) => {
      qc.invalidateQueries({ queryKey: ["rating-summary", bookId.toString()] });
      qc.invalidateQueries({ queryKey: ["my-rating", bookId.toString()] });
    },
  });
}

// ─── Comments ─────────────────────────────────────────────────────────────────

export function useChapterComments(chapterId: ChapterId | null) {
  const { actor, actorReady } = useBackend();
  return useQuery<Comment[]>({
    queryKey: ["comments", chapterId?.toString()],
    queryFn: async () => {
      if (!actor || chapterId === null) return [];
      return actor.getChapterComments(chapterId);
    },
    enabled: actorReady && chapterId !== null,
  });
}

export function useAddComment() {
  const { actor } = useBackend();
  const qc = useQueryClient();
  return useMutation<Comment, Error, CommentInput>({
    mutationFn: (input) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addComment(input);
    },
    onSuccess: (_data, input) =>
      qc.invalidateQueries({
        queryKey: ["comments", input.chapterId.toString()],
      }),
  });
}

export function useLikeComment() {
  const { actor } = useBackend();
  const qc = useQueryClient();
  return useMutation<
    boolean,
    Error,
    { commentId: CommentId; chapterId: ChapterId }
  >({
    mutationFn: ({ commentId }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.likeComment(commentId);
    },
    onSuccess: (_data, { chapterId }) =>
      qc.invalidateQueries({ queryKey: ["comments", chapterId.toString()] }),
  });
}

export function useDeleteComment() {
  const { actor } = useBackend();
  const qc = useQueryClient();
  return useMutation<
    boolean,
    Error,
    { commentId: CommentId; chapterId: ChapterId }
  >({
    mutationFn: ({ commentId }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.deleteComment(commentId);
    },
    onSuccess: (_data, { chapterId }) =>
      qc.invalidateQueries({ queryKey: ["comments", chapterId.toString()] }),
  });
}

// ─── Library ──────────────────────────────────────────────────────────────────

export function useSavedBooks() {
  const { actor, actorReady } = useBackend();
  return useQuery<BookId[]>({
    queryKey: ["library", "saved"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getSavedBooks();
    },
    enabled: actorReady,
  });
}

export function useIsBookSaved(bookId: BookId | null) {
  const { actor, actorReady } = useBackend();
  return useQuery<boolean>({
    queryKey: ["library", "saved", bookId?.toString()],
    queryFn: async () => {
      if (!actor || bookId === null) return false;
      return actor.isBookSaved(bookId);
    },
    enabled: actorReady && bookId !== null,
  });
}

export function useSaveBook() {
  const { actor } = useBackend();
  const qc = useQueryClient();
  return useMutation<void, Error, BookId>({
    mutationFn: (bookId) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.saveBookToLibrary(bookId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["library"] }),
  });
}

export function useRemoveSavedBook() {
  const { actor } = useBackend();
  const qc = useQueryClient();
  return useMutation<void, Error, BookId>({
    mutationFn: (bookId) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.removeSavedBook(bookId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["library"] }),
  });
}

// ─── Reading Progress ─────────────────────────────────────────────────────────

export function useContinueReading() {
  const { actor, actorReady } = useBackend();
  return useQuery<ReadingProgress[]>({
    queryKey: ["reading-progress", "continue"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getContinueReading();
    },
    enabled: actorReady,
  });
}

export function useReadingProgress(bookId: BookId | null) {
  const { actor, actorReady } = useBackend();
  return useQuery<ReadingProgress | null>({
    queryKey: ["reading-progress", bookId?.toString()],
    queryFn: async () => {
      if (!actor || bookId === null) return null;
      return actor.getReadingProgress(bookId);
    },
    enabled: actorReady && bookId !== null,
  });
}

export function useUpdateReadingProgress() {
  const { actor } = useBackend();
  const qc = useQueryClient();
  return useMutation<void, Error, { bookId: BookId; chapterId: ChapterId }>({
    mutationFn: ({ bookId, chapterId }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateReadingProgress(bookId, chapterId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reading-progress"] }),
  });
}

// ─── User Profiles ────────────────────────────────────────────────────────────

export function useCallerProfile() {
  const { actor, actorReady } = useBackend();
  const query = useQuery<UserProfile | null>({
    queryKey: ["profile", "caller"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not ready");
      return actor.getCallerUserProfile();
    },
    enabled: actorReady,
    retry: false,
  });
  return {
    ...query,
    isLoading: !actorReady || query.isLoading,
    isFetched: actorReady && query.isFetched,
  };
}

export function useUserProfile(userId: string | null) {
  const { actor, actorReady } = useBackend();
  return useQuery<UserProfile | null>({
    queryKey: ["profile", userId],
    queryFn: async () => {
      if (!actor || !userId) return null;
      const { Principal } = await import("@icp-sdk/core/principal");
      return actor.getUserProfile(Principal.fromText(userId));
    },
    enabled: actorReady && !!userId,
  });
}

export function useFeaturedAuthors(limit = 6n) {
  const { actor, actorReady } = useBackend();
  return useQuery<UserProfile[]>({
    queryKey: ["authors", "featured", limit.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getFeaturedAuthors(limit);
    },
    enabled: actorReady,
  });
}

export function useSaveProfile() {
  const { actor } = useBackend();
  const qc = useQueryClient();
  return useMutation<void, Error, { name: string; bio: string }>({
    mutationFn: ({ name, bio }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.saveCallerUserProfile(name, bio, null);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });
}
