import { create } from "zustand";
import { persist } from "zustand/middleware";

export type FontSize = "sm" | "md" | "lg" | "xl";
export type ReaderTheme = "light" | "dark" | "sepia";

interface ReaderState {
  fontSize: FontSize;
  readerTheme: ReaderTheme;
  noDistraction: boolean;
  setFontSize: (size: FontSize) => void;
  setReaderTheme: (theme: ReaderTheme) => void;
  toggleNoDistraction: () => void;
}

export const useReaderStore = create<ReaderState>()(
  persist(
    (set) => ({
      fontSize: "md",
      readerTheme: "dark",
      noDistraction: false,
      setFontSize: (fontSize) => set({ fontSize }),
      setReaderTheme: (readerTheme) => set({ readerTheme }),
      toggleNoDistraction: () =>
        set((state) => ({ noDistraction: !state.noDistraction })),
    }),
    { name: "pageturn-reader-prefs" },
  ),
);

export const FONT_SIZE_MAP: Record<FontSize, string> = {
  sm: "text-sm leading-7",
  md: "text-base leading-8",
  lg: "text-lg leading-9",
  xl: "text-xl leading-10",
};
