import Map "mo:core/Map";
import List "mo:core/List";
import Set "mo:core/Set";
import Time "mo:core/Time";
import LibraryTypes "../types/library";
import Common "../types/common";

module {
  func progressKey(userId : Common.UserId, bookId : Common.BookId) : Text {
    userId.toText() # "#" # bookId.toText();
  };

  public func saveBook(
    savedBooks : Map.Map<Common.UserId, Set.Set<Common.BookId>>,
    userId : Common.UserId,
    bookId : Common.BookId,
  ) : () {
    let userBooks = switch (savedBooks.get(userId)) {
      case (?s) s;
      case null {
        let s = Set.empty<Common.BookId>();
        savedBooks.add(userId, s);
        s;
      };
    };
    userBooks.add(bookId);
  };

  public func unsaveBook(
    savedBooks : Map.Map<Common.UserId, Set.Set<Common.BookId>>,
    userId : Common.UserId,
    bookId : Common.BookId,
  ) : () {
    switch (savedBooks.get(userId)) {
      case null {};
      case (?s) { s.remove(bookId) };
    };
  };

  public func getSavedBooks(
    savedBooks : Map.Map<Common.UserId, Set.Set<Common.BookId>>,
    userId : Common.UserId,
  ) : [Common.BookId] {
    switch (savedBooks.get(userId)) {
      case null [];
      case (?s) s.toArray();
    };
  };

  public func isBookSaved(
    savedBooks : Map.Map<Common.UserId, Set.Set<Common.BookId>>,
    userId : Common.UserId,
    bookId : Common.BookId,
  ) : Bool {
    switch (savedBooks.get(userId)) {
      case null false;
      case (?s) s.contains(bookId);
    };
  };

  public func updateReadingProgress(
    progress : Map.Map<Text, LibraryTypes.ReadingProgress>,
    userId : Common.UserId,
    bookId : Common.BookId,
    chapterId : Common.ChapterId,
  ) : () {
    let key = progressKey(userId, bookId);
    let entry : LibraryTypes.ReadingProgress = {
      userId = userId;
      bookId = bookId;
      lastChapterId = chapterId;
      updatedAt = Time.now();
    };
    progress.add(key, entry);
  };

  public func getReadingProgress(
    progress : Map.Map<Text, LibraryTypes.ReadingProgress>,
    userId : Common.UserId,
    bookId : Common.BookId,
  ) : ?LibraryTypes.ReadingProgress {
    progress.get(progressKey(userId, bookId));
  };

  public func getBooksInProgress(
    progress : Map.Map<Text, LibraryTypes.ReadingProgress>,
    userId : Common.UserId,
  ) : [LibraryTypes.ReadingProgress] {
    let result = List.empty<LibraryTypes.ReadingProgress>();
    for ((_, v) in progress.entries()) {
      if (v.userId == userId) { result.add(v) };
    };
    result.toArray();
  };
};
