import Map "mo:core/Map";
import List "mo:core/List";
import Set "mo:core/Set";
import AccessControl "mo:caffeineai-authorization/access-control";
import SocialTypes "../types/social";
import BookTypes "../types/books";
import Common "../types/common";
import SocialLib "../lib/social";

mixin (
  accessControlState : AccessControl.AccessControlState,
  ratings : List.List<SocialTypes.Rating>,
  comments : List.List<SocialTypes.Comment>,
  commentLikes : Map.Map<Common.CommentId, Set.Set<Common.UserId>>,
  nextRatingId : Common.Counter,
  nextCommentId : Common.Counter,
  ratingSummaries : List.List<BookTypes.BookRatingSummary>,
  books : List.List<BookTypes.Book>,
  chapters : List.List<BookTypes.Chapter>,
) {
  // Ratings
  public shared ({ caller }) func rateBook(bookId : Common.BookId, stars : Nat) : async SocialTypes.Rating {
    let rating = SocialLib.rateBook(ratings, nextRatingId.count, caller, bookId, stars);
    nextRatingId.count += 1;
    let summary = SocialLib.getBookRatingSummary(ratings, bookId);
    let existing = ratingSummaries.findIndex(func(s : BookTypes.BookRatingSummary) : Bool { s.bookId == bookId });
    switch (existing) {
      case (?idx) { ratingSummaries.put(idx, summary) };
      case null { ratingSummaries.add(summary) };
    };
    rating;
  };

  public query ({ caller }) func getMyRating(bookId : Common.BookId) : async ?SocialTypes.Rating {
    SocialLib.getBookRating(ratings, caller, bookId);
  };

  public query func getBookRatingSummary(bookId : Common.BookId) : async BookTypes.BookRatingSummary {
    SocialLib.getBookRatingSummary(ratings, bookId);
  };

  // Comments
  public shared ({ caller }) func addComment(input : SocialTypes.CommentInput) : async SocialTypes.Comment {
    let comment = SocialLib.addComment(comments, nextCommentId.count, caller, input);
    nextCommentId.count += 1;
    comment;
  };

  public query func getChapterComments(chapterId : Common.ChapterId) : async [SocialTypes.Comment] {
    SocialLib.getChapterComments(comments, chapterId);
  };

  public shared ({ caller }) func likeComment(commentId : Common.CommentId) : async Bool {
    SocialLib.likeComment(comments, commentId, caller, commentLikes);
  };

  public shared ({ caller }) func deleteComment(commentId : Common.CommentId) : async Bool {
    // Allow deletion by comment author OR book author
    let commentOpt = comments.find(func(c : SocialTypes.Comment) : Bool { c.id == commentId });
    switch (commentOpt) {
      case null false;
      case (?c) {
        // Check if caller is comment author
        if (c.authorId == caller) {
          SocialLib.deleteComment(comments, commentId, caller);
        } else {
          // Check if caller is the author of the book the comment's chapter belongs to
          let chapterOpt = chapters.find(func(ch : BookTypes.Chapter) : Bool { ch.id == c.chapterId });
          switch (chapterOpt) {
            case null false;
            case (?ch) {
              let bookOpt = books.find(func(b : BookTypes.Book) : Bool { b.id == ch.bookId and b.authorId == caller });
              switch (bookOpt) {
                case null false;
                case (?_) {
                  // Force-delete as book author (bypass authorId check)
                  let filtered = comments.filter(func(cm : SocialTypes.Comment) : Bool { cm.id != commentId });
                  comments.clear();
                  comments.append(filtered);
                  true;
                };
              };
            };
          };
        };
      };
    };
  };
};
