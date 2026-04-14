import Common "common";

module {
  public type SavedBook = {
    userId : Common.UserId;
    bookId : Common.BookId;
    savedAt : Common.Timestamp;
  };

  public type ReadingProgress = {
    userId : Common.UserId;
    bookId : Common.BookId;
    lastChapterId : Common.ChapterId;
    updatedAt : Common.Timestamp;
  };
};
