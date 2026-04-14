import Map "mo:core/Map";
import Set "mo:core/Set";
import List "mo:core/List";
import AccessControl "mo:caffeineai-authorization/access-control";
import LibraryTypes "../types/library";
import BookTypes "../types/books";
import Common "../types/common";
import LibraryLib "../lib/library";
import BooksLib "../lib/books";

mixin (
  accessControlState : AccessControl.AccessControlState,
  savedBooks : Map.Map<Common.UserId, Set.Set<Common.BookId>>,
  readingProgress : Map.Map<Text, LibraryTypes.ReadingProgress>,
  books : List.List<BookTypes.Book>,
) {
  public shared ({ caller }) func saveBookToLibrary(bookId : Common.BookId) : async () {
    LibraryLib.saveBook(savedBooks, caller, bookId);
  };

  public shared ({ caller }) func removeSavedBook(bookId : Common.BookId) : async () {
    LibraryLib.unsaveBook(savedBooks, caller, bookId);
  };

  public query ({ caller }) func getSavedBooks() : async [Common.BookId] {
    LibraryLib.getSavedBooks(savedBooks, caller);
  };

  public query ({ caller }) func isBookSaved(bookId : Common.BookId) : async Bool {
    LibraryLib.isBookSaved(savedBooks, caller, bookId);
  };

  public shared ({ caller }) func updateReadingProgress(
    bookId : Common.BookId,
    chapterId : Common.ChapterId,
  ) : async () {
    // Increment readerCount only on first read
    let existing = LibraryLib.getReadingProgress(readingProgress, caller, bookId);
    switch (existing) {
      case null { BooksLib.incrementReaderCount(books, bookId) };
      case (?_) {};
    };
    LibraryLib.updateReadingProgress(readingProgress, caller, bookId, chapterId);
  };

  public query ({ caller }) func getReadingProgress(bookId : Common.BookId) : async ?LibraryTypes.ReadingProgress {
    LibraryLib.getReadingProgress(readingProgress, caller, bookId);
  };

  public query ({ caller }) func getContinueReading() : async [LibraryTypes.ReadingProgress] {
    LibraryLib.getBooksInProgress(readingProgress, caller);
  };
};
