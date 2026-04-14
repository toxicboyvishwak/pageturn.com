import List "mo:core/List";
import AccessControl "mo:caffeineai-authorization/access-control";
import BookTypes "../types/books";
import Common "../types/common";
import BooksLib "../lib/books";

mixin (
  accessControlState : AccessControl.AccessControlState,
  books : List.List<BookTypes.Book>,
  chapters : List.List<BookTypes.Chapter>,
  nextBookId : Common.Counter,
  nextChapterId : Common.Counter,
  ratingSummaries : List.List<BookTypes.BookRatingSummary>,
) {
  // Book CRUD
  public shared ({ caller }) func createBook(input : BookTypes.BookInput) : async BookTypes.Book {
    let book = BooksLib.createBook(books, nextBookId.count, caller, input);
    nextBookId.count += 1;
    book;
  };

  public query func getBook(bookId : Common.BookId) : async ?BookTypes.Book {
    BooksLib.getBook(books, bookId);
  };

  public shared ({ caller }) func updateBook(
    bookId : Common.BookId,
    input : BookTypes.BookInput,
  ) : async ?BookTypes.Book {
    BooksLib.updateBook(books, bookId, caller, input);
  };

  public shared ({ caller }) func updateBookStatus(
    bookId : Common.BookId,
    status : Common.BookStatus,
  ) : async ?BookTypes.Book {
    BooksLib.updateBookStatus(books, bookId, caller, status);
  };

  public shared ({ caller }) func deleteBook(bookId : Common.BookId) : async Bool {
    BooksLib.deleteBook(books, bookId, caller);
  };

  public query func getBooksByAuthor(authorId : Common.UserId) : async [BookTypes.Book] {
    BooksLib.getBooksByAuthor(books, authorId);
  };

  public query ({ caller }) func getMyBooks() : async [BookTypes.Book] {
    BooksLib.getBooksByAuthor(books, caller);
  };

  public query func getBooksByCategory(category : Common.Category) : async [BookTypes.Book] {
    BooksLib.getBooksByCategory(books, category);
  };

  // Discovery
  public query func getTrendingBooks(limit : Nat) : async [BookTypes.Book] {
    BooksLib.getTrendingBooks(books, ratingSummaries, limit);
  };

  public query func getNewBooks(limit : Nat) : async [BookTypes.Book] {
    BooksLib.getNewBooks(books, limit);
  };

  public query func getPopularBooks(limit : Nat) : async [BookTypes.Book] {
    BooksLib.getPopularBooks(books, limit);
  };

  public query func getTopRatedBooks(limit : Nat) : async [BookTypes.Book] {
    BooksLib.getTopRatedBooks(books, ratingSummaries, limit);
  };

  public query func searchBooks(keyword : Text) : async [BookTypes.Book] {
    BooksLib.searchBooks(books, keyword);
  };

  // Chapter CRUD
  public shared ({ caller }) func createChapter(
    bookId : Common.BookId,
    input : BookTypes.ChapterInput,
  ) : async BookTypes.Chapter {
    let chapter = BooksLib.createChapter(chapters, nextChapterId.count, bookId, caller, books, input);
    nextChapterId.count += 1;
    chapter;
  };

  public query func getChaptersByBook(bookId : Common.BookId) : async [BookTypes.Chapter] {
    BooksLib.getChaptersByBook(chapters, bookId);
  };

  public query func getChapter(chapterId : Common.ChapterId) : async ?BookTypes.Chapter {
    BooksLib.getChapter(chapters, chapterId);
  };

  public shared ({ caller }) func updateChapter(
    chapterId : Common.ChapterId,
    input : BookTypes.ChapterInput,
  ) : async ?BookTypes.Chapter {
    BooksLib.updateChapter(chapters, books, chapterId, caller, input);
  };

  public shared ({ caller }) func deleteChapter(chapterId : Common.ChapterId) : async Bool {
    BooksLib.deleteChapter(chapters, books, chapterId, caller);
  };
};
