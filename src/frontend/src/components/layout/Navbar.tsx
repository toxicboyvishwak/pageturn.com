import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  BookOpen,
  ChevronDown,
  Library,
  LogIn,
  LogOut,
  Moon,
  PenLine,
  Search,
  Sun,
  User,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../hooks/use-auth";
import { useCallerProfile } from "../../lib/backend-hooks";

export function Navbar() {
  const { theme, setTheme } = useTheme();
  const { isAuthenticated, isInitializing, isLoggingIn, login, logout } =
    useAuth();
  const { data: profile, isLoading: profileLoading } = useCallerProfile();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const routerState = useRouterState();

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate({ to: "/", search: { q: searchQuery.trim() } });
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  const isDark = theme === "dark";
  const isActive = (path: string) =>
    routerState.location.pathname.startsWith(path);

  return (
    <header
      className="sticky top-0 z-50 bg-card border-b border-border shadow-elevation-sm"
      data-ocid="navbar"
    >
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-4">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 flex-shrink-0 group"
          data-ocid="navbar.logo_link"
        >
          <div className="w-7 h-7 rounded-md bg-accent flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-accent-foreground" />
          </div>
          <span className="font-display font-bold text-lg text-foreground hidden sm:block group-hover:text-accent transition-colors duration-200">
            PageTurn
          </span>
        </Link>

        {/* Nav links — desktop */}
        <nav className="hidden md:flex items-center gap-1 ml-2">
          {[
            { label: "Explore", href: "/" },
            { label: "Library", href: "/library" },
            { label: "Write", href: "/write" },
          ].map(({ label, href }) => (
            <Link
              key={href}
              to={href as "/"}
              className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-md transition-colors duration-200",
                isActive(href) && href !== "/"
                  ? "text-accent bg-accent/10"
                  : href === "/" && routerState.location.pathname === "/"
                    ? "text-accent bg-accent/10"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted",
              )}
              data-ocid={`navbar.${label.toLowerCase()}_link`}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Search */}
        <div className="relative">
          <AnimatePresence>
            {searchOpen && (
              <motion.form
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 240, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleSearch}
                className="absolute right-8 top-1/2 -translate-y-1/2 overflow-hidden"
              >
                <Input
                  ref={searchRef}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search books, authors…"
                  className="h-8 text-sm pr-8 bg-background border-border focus-visible:ring-accent"
                  data-ocid="navbar.search_input"
                />
              </motion.form>
            )}
          </AnimatePresence>
          <button
            type="button"
            aria-label={searchOpen ? "Close search" : "Open search"}
            onClick={() => {
              if (searchOpen && searchQuery.trim()) {
                navigate({ to: "/", search: { q: searchQuery.trim() } });
              }
              setSearchOpen((v) => !v);
              setSearchQuery("");
            }}
            className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors duration-200 relative z-10"
            data-ocid="navbar.search_toggle"
          >
            {searchOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <Search className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Theme toggle */}
        <button
          type="button"
          aria-label="Toggle theme"
          onClick={() => setTheme(isDark ? "light" : "dark")}
          className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors duration-200"
          data-ocid="navbar.theme_toggle"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Auth / Profile */}
        {isInitializing ? (
          <Skeleton className="h-8 w-20 rounded-full" />
        ) : isAuthenticated ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-1.5 p-1 rounded-full hover:bg-muted transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-haspopup="true"
              aria-expanded={menuOpen}
              data-ocid="navbar.profile_button"
            >
              <Avatar className="h-7 w-7">
                <AvatarFallback className="text-xs bg-accent text-accent-foreground">
                  {profileLoading
                    ? "…"
                    : (profile?.name?.[0] ?? "U").toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <ChevronDown className="w-3 h-3 text-muted-foreground hidden sm:block" />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-44 bg-popover border border-border rounded-lg shadow-elevation-md overflow-hidden z-50"
                  data-ocid="navbar.profile_dropdown"
                >
                  {profile?.name && (
                    <div className="px-3 py-2 border-b border-border">
                      <p className="text-sm font-semibold truncate">
                        {profile.name}
                      </p>
                    </div>
                  )}
                  {[
                    { icon: User, label: "Profile", href: "/profile" },
                    { icon: Library, label: "Library", href: "/library" },
                    { icon: PenLine, label: "Write", href: "/write" },
                  ].map(({ icon: Icon, label, href }) => (
                    <Link
                      key={href}
                      to={href as "/"}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-sm hover:bg-muted transition-colors duration-150"
                      data-ocid={`navbar.dropdown_${label.toLowerCase()}_link`}
                    >
                      <Icon className="w-4 h-4 text-muted-foreground" />
                      {label}
                    </Link>
                  ))}
                  <div className="border-t border-border">
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setMenuOpen(false);
                      }}
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors duration-150 w-full"
                      data-ocid="navbar.logout_button"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <Button
            size="sm"
            disabled={isLoggingIn}
            onClick={login}
            className="h-8 px-4 text-sm font-medium"
            data-ocid="navbar.login_button"
          >
            <LogIn className="w-3.5 h-3.5 mr-1.5" />
            {isLoggingIn ? "Signing in…" : "Sign in"}
          </Button>
        )}
      </div>
    </header>
  );
}
