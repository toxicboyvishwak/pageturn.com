import Common "common";

module {
  public type Rating = {
    id : Common.RatingId;
    bookId : Common.BookId;
    userId : Common.UserId;
    stars : Nat; // 1-5
    createdAt : Common.Timestamp;
  };

  public type Comment = {
    id : Common.CommentId;
    chapterId : Common.ChapterId;
    authorId : Common.UserId;
    content : Text;
    parentId : ?Common.CommentId; // null = top-level, Some = reply
    likeCount : Nat;
    createdAt : Common.Timestamp;
  };

  public type CommentInput = {
    chapterId : Common.ChapterId;
    content : Text;
    parentId : ?Common.CommentId;
  };
};
