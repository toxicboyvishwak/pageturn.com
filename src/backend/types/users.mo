import Storage "mo:caffeineai-object-storage/Storage";
import Common "common";

module {
  public type UserProfile = {
    id : Common.UserId;
    name : Text;
    bio : Text;
    avatar : ?Storage.ExternalBlob;
    createdAt : Common.Timestamp;
  };
};
