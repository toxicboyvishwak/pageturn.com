import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Storage "mo:caffeineai-object-storage/Storage";
import Types "../types/users";
import BookTypes "../types/books";
import Common "../types/common";

module {
  public func getProfile(
    profiles : Map.Map<Common.UserId, Types.UserProfile>,
    userId : Common.UserId,
  ) : ?Types.UserProfile {
    profiles.get(userId);
  };

  public func saveProfile(
    profiles : Map.Map<Common.UserId, Types.UserProfile>,
    userId : Common.UserId,
    name : Text,
    bio : Text,
    avatar : ?Storage.ExternalBlob,
  ) : Types.UserProfile {
    let existing = profiles.get(userId);
    let profile : Types.UserProfile = switch (existing) {
      case (?p) { { p with name = name; bio = bio; avatar = avatar } };
      case null {
        {
          id = userId;
          name = name;
          bio = bio;
          avatar = avatar;
          createdAt = Time.now();
        };
      };
    };
    profiles.add(userId, profile);
    profile;
  };

  public func getFeaturedAuthors(
    profiles : Map.Map<Common.UserId, Types.UserProfile>,
    books : List.List<BookTypes.Book>,
    limit : Nat,
  ) : [Types.UserProfile] {
    let countMap = Map.empty<Common.UserId, Nat>();
    books.forEach(func(b : BookTypes.Book) {
      let current = switch (countMap.get(b.authorId)) {
        case (?c) c;
        case null 0;
      };
      countMap.add(b.authorId, current + 1);
    });
    let authorProfiles = List.empty<Types.UserProfile>();
    for ((authorId, _count) in countMap.entries()) {
      switch (profiles.get(authorId)) {
        case (?p) { authorProfiles.add(p) };
        case null {};
      };
    };
    let sorted = authorProfiles.sort(func(a : Types.UserProfile, b : Types.UserProfile) : { #less; #equal; #greater } {
      let ca = switch (countMap.get(a.id)) { case (?c) c; case null 0 };
      let cb = switch (countMap.get(b.id)) { case (?c) c; case null 0 };
      if (cb > ca) #less
      else if (ca > cb) #greater
      else #equal;
    });
    let result = List.empty<Types.UserProfile>();
    var i = 0;
    sorted.forEach(func(p : Types.UserProfile) {
      if (i < limit) {
        result.add(p);
        i += 1;
      };
    });
    result.toArray();
  };
};
