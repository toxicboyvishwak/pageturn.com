import Storage "mo:caffeineai-object-storage/Storage";
import Common "common";

module {
  public type Book = {
    id : Common.BookId;
    title : Text;
    description : Text;
    coverImage : ?Storage.ExternalBlob;
    category : Common.Category;
    language : Text;
    ageRating : ?Common.AgeRating;
    authorId : Common.UserId;
    status : Common.BookStatus;
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
    readerCount : Nat;
  };

  public type BookInput = {
    title : Text;
    description : Text;
    coverImage : ?Storage.ExternalBlob;
    category : Common.Category;
    language : Text;
    ageRating : ?Common.AgeRating;
  };

  public type Chapter = {
    id : Common.ChapterId;
    bookId : Common.BookId;
    title : Text;
    content : Text;
    order : Nat;
    publishedAt : ?Common.Timestamp;
    isEdited : Bool;
    createdAt : Common.Timestamp;
  };

  public type ChapterInput = {
    title : Text;
    content : Text;
    order : Nat;
  };

  public type BookRatingSummary = {
    bookId : Common.BookId;
    averageRating : Float;
    ratingCount : Nat;
  };
};
