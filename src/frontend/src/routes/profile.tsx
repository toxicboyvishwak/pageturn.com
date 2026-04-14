import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Moon, Save, Sun, Upload, User } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../hooks/use-auth";
import { useCallerProfile, useSaveProfile } from "../lib/backend-hooks";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const { isAuthenticated, isInitializing, login } = useAuth();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    if (!isInitializing && !isAuthenticated) navigate({ to: "/" });
  }, [isAuthenticated, isInitializing, navigate]);

  const { data: profile, isLoading } = useCallerProfile();
  const saveProfile = useSaveProfile();

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile) {
      setName(profile.name ?? "");
      setBio(profile.bio ?? "");
      if (profile.avatar) setAvatarPreview(profile.avatar.getDirectURL());
    }
  }, [profile]);

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Display name is required");
      return;
    }
    saveProfile.mutate(
      { name: name.trim(), bio: bio.trim() },
      {
        onSuccess: () => toast.success("Profile saved successfully!"),
        onError: (err) => toast.error(err.message),
      },
    );
  };

  if (isInitializing || !isAuthenticated) {
    return (
      <div
        className="max-w-screen-xl mx-auto px-4 sm:px-6 py-24 text-center"
        data-ocid="profile.auth_required"
      >
        <User className="w-12 h-12 mx-auto mb-4 text-accent/60" />
        <h1 className="font-display font-bold text-2xl mb-2">
          Profile Settings
        </h1>
        <p className="text-muted-foreground mb-6">
          Sign in to manage your profile.
        </p>
        <Button onClick={login} data-ocid="profile.login_button">
          Sign In
        </Button>
      </div>
    );
  }

  return (
    <div
      className="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-8"
      data-ocid="profile.page"
    >
      <div>
        <h1 className="font-display font-bold text-2xl text-foreground">
          Profile Settings
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your public profile and preferences
        </p>
      </div>

      {isLoading ? (
        <ProfileSkeleton />
      ) : (
        <form
          onSubmit={handleSave}
          className="space-y-6"
          data-ocid="profile.form"
        >
          {/* Avatar */}
          <div className="flex items-center gap-6">
            <div className="relative flex-shrink-0">
              <Avatar className="w-20 h-20 border-2 border-accent/30">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <AvatarFallback className="text-2xl font-display font-bold bg-accent/20 text-accent">
                    {name[0]?.toUpperCase() ?? "U"}
                  </AvatarFallback>
                )}
              </Avatar>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">
                Profile Picture
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileRef.current?.click()}
                className="gap-2"
                data-ocid="profile.avatar_upload_button"
              >
                <Upload className="w-3.5 h-3.5" />
                {avatarFile ? "Change Image" : "Upload Image"}
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarFile}
                className="hidden"
              />
              <p className="text-xs text-muted-foreground">
                PNG, JPG up to 5MB
              </p>
            </div>
          </div>

          <Separator />

          {/* Display Name */}
          <div className="space-y-2">
            <Label htmlFor="display-name" className="text-sm font-medium">
              Display Name *
            </Label>
            <Input
              id="display-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your public name"
              className="max-w-md"
              data-ocid="profile.name_input"
            />
            <p className="text-xs text-muted-foreground">
              This is the name readers will see on your books and comments.
            </p>
          </div>

          {/* Bio */}
          <div className="space-y-2">
            <Label htmlFor="bio" className="text-sm font-medium">
              Bio
            </Label>
            <Textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell readers a little about yourself…"
              rows={4}
              className="resize-none max-w-md"
              data-ocid="profile.bio_textarea"
            />
            <p className="text-xs text-muted-foreground">
              {bio.length}/500 characters
            </p>
          </div>

          <div className="flex justify-start pt-2">
            <Button
              type="submit"
              disabled={saveProfile.isPending}
              className="gap-2"
              data-ocid="profile.save_button"
            >
              <Save className="w-4 h-4" />
              {saveProfile.isPending ? "Saving…" : "Save Changes"}
            </Button>
          </div>
        </form>
      )}

      <Separator />

      {/* Preferences */}
      <section className="space-y-4" data-ocid="profile.preferences_section">
        <h2 className="font-display font-semibold text-lg text-foreground">
          Preferences
        </h2>

        <div className="flex items-center justify-between py-3 rounded-lg bg-muted/30 px-4">
          <div className="flex items-center gap-3">
            {theme === "dark" ? (
              <Moon className="w-4 h-4 text-accent/70" />
            ) : (
              <Sun className="w-4 h-4 text-accent/70" />
            )}
            <div>
              <p className="text-sm font-medium text-foreground">Dark Mode</p>
              <p className="text-xs text-muted-foreground">
                Use dark theme across the app
              </p>
            </div>
          </div>
          <Switch
            checked={theme === "dark"}
            onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
            data-ocid="profile.dark_mode_switch"
          />
        </div>
      </section>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="space-y-6" data-ocid="profile.loading_state">
      <div className="flex items-center gap-6">
        <Skeleton className="w-20 h-20 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-5 w-32 rounded" />
          <Skeleton className="h-8 w-28 rounded" />
        </div>
      </div>
      <Skeleton className="h-px w-full" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-28 rounded" />
        <Skeleton className="h-9 w-64 rounded" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-12 rounded" />
        <Skeleton className="h-24 w-full max-w-md rounded" />
      </div>
    </div>
  );
}
