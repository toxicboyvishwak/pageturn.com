module {
  public type UserId = Principal;
  public type BookId = Nat;
  public type ChapterId = Nat;
  public type CommentId = Nat;
  public type RatingId = Nat;
  public type Timestamp = Int;

  public type Counter = { var count : Nat };

  public type BookStatus = {
    #Draft;
    #Published;
    #Archived;
  };

  public type Category = {
    #Romance;
    #Fantasy;
    #Thriller;
    #SciFi;
    #Horror;
    #Motivation;
    #Mystery;
    #Adventure;
    #Drama;
    #Other : Text;
  };

  public type AgeRating = {
    #AllAges;
    #Teen;
    #Mature;
  };
};
