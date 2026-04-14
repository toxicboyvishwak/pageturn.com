import Map "mo:core/Map";
import List "mo:core/List";
import Set "mo:core/Set";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import SocialTypes "../types/social";
import BookTypes "../types/books";
import Common "../types/common";

module {
  // Ratings
  public func rateBook(
    ratings : List.List<SocialTypes.Rating>,
    nextId : Nat,
    userId : Common.UserId,
    bookId : Common.BookId,
    stars : Nat,
  ) : SocialTypes.Rating {
    if (stars < 1 or stars > 5) {
      Runtime.trap("Stars must be between 1 and 5");
    };
    // Upsert: remove existing rating for this user+book
    let filtered = ratings.filter(func(r : SocialTypes.Rating) : Bool {
      not (r.userId == userId and r.bookId == bookId)
    });
    ratings.clear();
    ratings.append(filtered);
    let rating : SocialTypes.Rating = {
      id = nextId;
      bookId = bookId;
      userId = userId;
      stars = stars;
      createdAt = Time.now();
    };
    ratings.add(rating);
    rating;
  };

  public func getBookRating(
    ratings : List.List<SocialTypes.Rating>,
    userId : Common.UserId,
    bookId : Common.BookId,
  ) : ?SocialTypes.Rating {
    ratings.find(func(r : SocialTypes.Rating) : Bool {
      r.userId == userId and r.bookId == bookId
    });
  };

  public func getBookRatingSummary(
    ratings : List.List<SocialTypes.Rating>,
    bookId : Common.BookId,
  ) : BookTypes.BookRatingSummary {
    let bookRatings = ratings.filter(func(r : SocialTypes.Rating) : Bool { r.bookId == bookId });
    let total = bookRatings.size();
    let sumStars = bookRatings.foldLeft(0, func(acc : Nat, r : SocialTypes.Rating) : Nat { acc + r.stars });
    let avg : Float = if (total == 0) 0.0 else sumStars.toInt().toFloat() / total.toInt().toFloat();
    {
      bookId = bookId;
      averageRating = avg;
      ratingCount = total;
    };
  };

  public func getAllRatingSummaries(
    ratings : List.List<SocialTypes.Rating>,
  ) : [BookTypes.BookRatingSummary] {
    let seen = Set.empty<Common.BookId>();
    let summaries = List.empty<BookTypes.BookRatingSummary>();
    ratings.forEach(func(r : SocialTypes.Rating) {
      if (not seen.contains(r.bookId)) {
        seen.add(r.bookId);
        summaries.add(getBookRatingSummary(ratings, r.bookId));
      };
    });
    summaries.toArray();
  };

  // Comments
  public func addComment(
    comments : List.List<SocialTypes.Comment>,
    nextId : Nat,
    authorId : Common.UserId,
    input : SocialTypes.CommentInput,
  ) : SocialTypes.Comment {
    let comment : SocialTypes.Comment = {
      id = nextId;
      chapterId = input.chapterId;
      authorId = authorId;
      content = input.content;
      parentId = input.parentId;
      likeCount = 0;
      createdAt = Time.now();
    };
    comments.add(comment);
    comment;
  };

  public func getChapterComments(
    comments : List.List<SocialTypes.Comment>,
    chapterId : Common.ChapterId,
  ) : [SocialTypes.Comment] {
    comments.filter(func(c : SocialTypes.Comment) : Bool { c.chapterId == chapterId }).toArray();
  };

  public func likeComment(
    comments : List.List<SocialTypes.Comment>,
    commentId : Common.CommentId,
    userId : Common.UserId,
    commentLikes : Map.Map<Common.CommentId, Set.Set<Common.UserId>>,
  ) : Bool {
    let commentOpt = comments.find(func(c : SocialTypes.Comment) : Bool { c.id == commentId });
    switch (commentOpt) {
      case null false;
      case (?_) {
        let likers = switch (commentLikes.get(commentId)) {
          case (?s) s;
          case null {
            let s = Set.empty<Common.UserId>();
            commentLikes.add(commentId, s);
            s;
          };
        };
        let alreadyLiked = likers.contains(userId);
        if (alreadyLiked) {
          likers.remove(userId);
          comments.mapInPlace(func(c : SocialTypes.Comment) : SocialTypes.Comment {
            if (c.id == commentId and c.likeCount > 0) { { c with likeCount = c.likeCount - 1 } } else c;
          });
        } else {
          likers.add(userId);
          comments.mapInPlace(func(c : SocialTypes.Comment) : SocialTypes.Comment {
            if (c.id == commentId) { { c with likeCount = c.likeCount + 1 } } else c;
          });
        };
        not alreadyLiked;
      };
    };
  };

  public func deleteComment(
    comments : List.List<SocialTypes.Comment>,
    commentId : Common.CommentId,
    callerId : Common.UserId,
  ) : Bool {
    let commentOpt = comments.find(func(c : SocialTypes.Comment) : Bool { c.id == commentId });
    switch (commentOpt) {
      case null false;
      case (?c) {
        if (c.authorId == callerId) {
          let filtered = comments.filter(func(cm : SocialTypes.Comment) : Bool { cm.id != commentId });
          comments.clear();
          comments.append(filtered);
          true;
        } else false;
      };
    };
  };
};
