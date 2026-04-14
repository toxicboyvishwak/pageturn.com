import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Storage "mo:caffeineai-object-storage/Storage";
import AccessControl "mo:caffeineai-authorization/access-control";
import UserTypes "../types/users";
import BookTypes "../types/books";
import Common "../types/common";
import UsersLib "../lib/users";

mixin (
  accessControlState : AccessControl.AccessControlState,
  userProfiles : Map.Map<Common.UserId, UserTypes.UserProfile>,
  books : List.List<BookTypes.Book>,
) {
  public query ({ caller }) func getCallerUserProfile() : async ?UserTypes.UserProfile {
    UsersLib.getProfile(userProfiles, caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(
    name : Text,
    bio : Text,
    avatar : ?Storage.ExternalBlob,
  ) : async () {
    ignore UsersLib.saveProfile(userProfiles, caller, name, bio, avatar);
  };

  public query func getUserProfile(userId : Common.UserId) : async ?UserTypes.UserProfile {
    UsersLib.getProfile(userProfiles, userId);
  };

  public query func getFeaturedAuthors(limit : Nat) : async [UserTypes.UserProfile] {
    UsersLib.getFeaturedAuthors(userProfiles, books, limit);
  };
};
