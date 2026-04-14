import type { backendInterface, Book, Chapter, Comment, UserProfile, BookRatingSummary, Rating, ReadingProgress, BookId } from "../backend";
import { AgeRating, BookStatus, UserRole } from "../backend";
import type { Principal } from "@icp-sdk/core/principal";

const mockPrincipal = { toString: () => "aaaaa-aa", toText: () => "aaaaa-aa" } as unknown as Principal;

const makeBook = (id: number, title: string, author: string, category: any, description: string): Book => ({
  id: BigInt(id),
  title,
  authorId: mockPrincipal,
  category,
  description,
  status: BookStatus.Published,
  ageRating: AgeRating.AllAges,
  language: "English",
  readerCount: BigInt(Math.floor(Math.random() * 5000) + 100),
  createdAt: BigInt(Date.now() - 1000000),
  updatedAt: BigInt(Date.now()),
});

const trendingBooks: Book[] = [
  makeBook(1, "Echoes of Time", "Elara Vance", { __kind__: "Fantasy", Fantasy: null }, "A mesmerizing journey through fractured timelines where one woman holds the key to saving reality itself."),
  makeBook(2, "The Midnight Library", "Matt Haig", { __kind__: "Fantasy", Fantasy: null }, "Between life and death there is a library, and within that library, the shelves go on forever."),
  makeBook(3, "Cloud Cuckoo Land", "Anthony Doerr", { __kind__: "SciFi", SciFi: null }, "Five lives across centuries converge around a single ancient manuscript."),
  makeBook(4, "Shadow & Bone", "Leigh Bardugo", { __kind__: "Fantasy", Fantasy: null }, "A young soldier discovers a power that could unify her war-torn country."),
  makeBook(5, "Project Hail Mary", "Andy Weir", { __kind__: "SciFi", SciFi: null }, "A lone astronaut must save Earth from disaster while millions of miles from home."),
  makeBook(6, "The Invisible Life", "Shelley Parker-Chan", { __kind__: "Romance", Romance: null }, "An epic historical romance spanning decades of hidden love and sacrifice."),
];

const newBooks: Book[] = [
  makeBook(7, "Dune", "Frank Herbert", { __kind__: "SciFi", SciFi: null }, "The epic science fiction novel that changed the genre forever."),
  makeBook(8, "Sea of Tranquility", "Emily St. John Mandel", { __kind__: "SciFi", SciFi: null }, "A time-traveling mystery across centuries and space colonies."),
  makeBook(9, "Lessons in Chemistry", "Bonnie Garmus", { __kind__: "Drama", Drama: null }, "A female chemist becomes a cooking show host in the 1960s and accidentally inspires a revolution."),
  makeBook(10, "City of Stardust", "Georgia Summers", { __kind__: "Fantasy", Fantasy: null }, "A dark fairy tale about a family cursed to serve a mysterious entity."),
  makeBook(11, "Atomic Habits", "James Clear", { __kind__: "Motivation", Motivation: null }, "Tiny changes, remarkable results. A proven guide to building good habits."),
];

const topRatedBooks: Book[] = [
  makeBook(12, "The Name of the Wind", "Patrick Rothfuss", { __kind__: "Fantasy", Fantasy: null }, "The legendary story of Kvothe, a magically gifted young man who grows to be the most notorious wizard his world has ever seen."),
  makeBook(13, "Red Rising", "Pierce Brown", { __kind__: "SciFi", SciFi: null }, "Born a lowly Red, Darrow infiltrates the ruling Gold caste to destroy them from within."),
  makeBook(14, "The Way of Kings", "Brandon Sanderson", { __kind__: "Fantasy", Fantasy: null }, "An epic fantasy set on a storm-wracked world where ancient knights once wielded soul-forged swords."),
];

const featuredAuthors: UserProfile[] = [
  { id: mockPrincipal, name: "Elara Vance", bio: "Bestselling fantasy author with 12 novels published. Known for intricate world-building and complex characters.", createdAt: BigInt(Date.now() - 10000000) },
  { id: mockPrincipal, name: "Marcus Webb", bio: "Award-winning science fiction writer. Two-time Hugo Award nominee.", createdAt: BigInt(Date.now() - 8000000) },
  { id: mockPrincipal, name: "Sophia Chen", bio: "Literary fiction and romance author. Her debut novel sold over 1M copies worldwide.", createdAt: BigInt(Date.now() - 6000000) },
];

const sampleChapters: Chapter[] = [
  { id: BigInt(1), title: "The Beginning", content: "The world had always been strange to Lyra. She'd grown up knowing that the sky could turn colors no language had names for, and that the forest at the edge of town whispered secrets to those who listened long enough.\n\nIt was on a Tuesday when everything changed.", order: BigInt(1), createdAt: BigInt(Date.now() - 1000000), bookId: BigInt(1), isEdited: false },
  { id: BigInt(2), title: "The Discovery", content: "The manuscript lay open on her desk, ancient script illuminated by the soft glow of her reading lamp. Lyra traced her fingers across the faded ink, feeling the weight of centuries in each carefully drawn symbol.\n\n'This is impossible,' she whispered to the empty room.", order: BigInt(2), createdAt: BigInt(Date.now() - 800000), bookId: BigInt(1), isEdited: false },
  { id: BigInt(3), title: "Into the Dark", content: "She descended the stairs with her heart hammering. The cellar smelled of old stone and something else — something that made the back of her neck prickle with recognition she couldn't explain.", order: BigInt(3), createdAt: BigInt(Date.now() - 600000), bookId: BigInt(1), isEdited: false },
];

const sampleComments: Comment[] = [
  { id: BigInt(1), content: "This chapter absolutely hooked me! The world-building is incredible.", authorId: mockPrincipal, chapterId: BigInt(1), createdAt: BigInt(Date.now() - 500000), likeCount: BigInt(24) },
  { id: BigInt(2), content: "I love how the author handles the mystery. Can't wait for the next chapter!", authorId: mockPrincipal, chapterId: BigInt(1), createdAt: BigInt(Date.now() - 400000), likeCount: BigInt(12) },
  { id: BigInt(3), content: "The prose style reminds me of Patrick Rothfuss. Beautiful writing.", authorId: mockPrincipal, chapterId: BigInt(2), createdAt: BigInt(Date.now() - 300000), likeCount: BigInt(8) },
];

export const mockBackend: backendInterface = {
  addComment: async (input) => ({
    id: BigInt(99),
    content: input.content,
    authorId: mockPrincipal,
    chapterId: input.chapterId,
    createdAt: BigInt(Date.now()),
    likeCount: BigInt(0),
  }),

  assignCallerUserRole: async () => undefined,

  createBook: async (input) => ({
    id: BigInt(99),
    title: input.title,
    authorId: mockPrincipal,
    category: input.category,
    description: input.description,
    status: BookStatus.Draft,
    ageRating: input.ageRating,
    language: input.language,
    readerCount: BigInt(0),
    createdAt: BigInt(Date.now()),
    updatedAt: BigInt(Date.now()),
  }),

  createChapter: async (bookId, input) => ({
    id: BigInt(99),
    title: input.title,
    content: input.content,
    order: input.order,
    bookId,
    createdAt: BigInt(Date.now()),
    isEdited: false,
  }),

  deleteBook: async () => true,
  deleteChapter: async () => true,
  deleteComment: async () => true,

  getBook: async (bookId) => trendingBooks.find(b => b.id === bookId) ?? trendingBooks[0],

  getBookRatingSummary: async (bookId): Promise<BookRatingSummary> => ({
    bookId,
    averageRating: 4.7,
    ratingCount: BigInt(342),
  }),

  getBooksByAuthor: async () => trendingBooks.slice(0, 3),
  getBooksByCategory: async () => trendingBooks,

  getCallerUserProfile: async (): Promise<UserProfile | null> => ({
    id: mockPrincipal,
    name: "Alex Reader",
    bio: "Avid reader and aspiring writer. Fantasy and Sci-Fi enthusiast.",
    createdAt: BigInt(Date.now() - 5000000),
  }),

  getCallerUserRole: async () => UserRole.user,

  getChapter: async () => sampleChapters[0],
  getChapterComments: async () => sampleComments,
  getChaptersByBook: async () => sampleChapters,

  getContinueReading: async (): Promise<ReadingProgress[]> => [
    { userId: mockPrincipal, bookId: BigInt(1), lastChapterId: BigInt(2), updatedAt: BigInt(Date.now() - 100000) },
    { userId: mockPrincipal, bookId: BigInt(7), lastChapterId: BigInt(1), updatedAt: BigInt(Date.now() - 200000) },
  ],

  getFeaturedAuthors: async () => featuredAuthors,
  getMyBooks: async () => trendingBooks.slice(0, 2),
  getMyRating: async () => null,
  getNewBooks: async () => newBooks,

  getPopularBooks: async () => [...trendingBooks].sort(() => 0.5 - Math.random()).slice(0, 5),

  getReadingProgress: async (): Promise<ReadingProgress | null> => ({
    userId: mockPrincipal,
    bookId: BigInt(1),
    lastChapterId: BigInt(2),
    updatedAt: BigInt(Date.now() - 100000),
  }),

  getSavedBooks: async (): Promise<BookId[]> => [BigInt(2), BigInt(5)],

  getTopRatedBooks: async () => topRatedBooks,
  getTrendingBooks: async () => trendingBooks,

  getUserProfile: async () => featuredAuthors[0],

  isBookSaved: async () => false,
  isCallerAdmin: async () => false,
  likeComment: async () => true,

  rateBook: async (bookId, stars): Promise<Rating> => ({
    id: BigInt(99),
    userId: mockPrincipal,
    bookId,
    stars,
    createdAt: BigInt(Date.now()),
  }),

  removeSavedBook: async () => undefined,
  saveBookToLibrary: async () => undefined,

  saveCallerUserProfile: async () => undefined,

  searchBooks: async () => trendingBooks.slice(0, 3),

  updateBook: async () => trendingBooks[0],
  updateBookStatus: async () => trendingBooks[0],
  updateChapter: async () => sampleChapters[0],
  updateReadingProgress: async () => undefined,

  _immutableObjectStorageBlobsAreLive: async () => [],
  _immutableObjectStorageBlobsToDelete: async () => [],
  _immutableObjectStorageConfirmBlobDeletion: async () => undefined,
  _immutableObjectStorageCreateCertificate: async () => ({ method: "", blob_hash: "" }),
  _immutableObjectStorageRefillCashier: async () => ({}),
  _immutableObjectStorageUpdateGatewayPrincipals: async () => undefined,
  _initializeAccessControl: async () => undefined,
};
