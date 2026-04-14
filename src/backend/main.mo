import Map "mo:core/Map";
import List "mo:core/List";
import Set "mo:core/Set";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";
import Common "types/common";
import UserTypes "types/users";
import BookTypes "types/books";
import SocialTypes "types/social";
import LibraryTypes "types/library";
import UsersMixin "mixins/users-api";
import BooksMixin "mixins/books-api";
import SocialMixin "mixins/social-api";
import LibraryMixin "mixins/library-api";

actor {
  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Object storage
  include MixinObjectStorage();

  // User state
  let userProfiles = Map.empty<Common.UserId, UserTypes.UserProfile>();

  // Book state
  let books = List.empty<BookTypes.Book>();
  let chapters = List.empty<BookTypes.Chapter>();
  let nextBookId : Common.Counter = { var count = 0 };
  let nextChapterId : Common.Counter = { var count = 0 };

  // Rating summaries (kept in sync by social mixin on each rateBook call)
  let ratingSummaries = List.empty<BookTypes.BookRatingSummary>();

  // Social state
  let ratings = List.empty<SocialTypes.Rating>();
  let comments = List.empty<SocialTypes.Comment>();
  let commentLikes = Map.empty<Common.CommentId, Set.Set<Common.UserId>>();
  let nextRatingId : Common.Counter = { var count = 0 };
  let nextCommentId : Common.Counter = { var count = 0 };

  // Library state — Text key for reading progress (composite userId#bookId)
  let savedBooks = Map.empty<Common.UserId, Set.Set<Common.BookId>>();
  let readingProgress = Map.empty<Text, LibraryTypes.ReadingProgress>();

  // Mixins
  include UsersMixin(accessControlState, userProfiles, books);
  include BooksMixin(accessControlState, books, chapters, nextBookId, nextChapterId, ratingSummaries);
  include SocialMixin(accessControlState, ratings, comments, commentLikes, nextRatingId, nextCommentId, ratingSummaries, books, chapters);
  include LibraryMixin(accessControlState, savedBooks, readingProgress, books);
};
