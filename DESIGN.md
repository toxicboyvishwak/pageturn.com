# Design Brief

## Purpose
Modern ebook platform blending Netflix's visual hierarchy with minimal reading app restraint. Users discover, read, and publish books in a distraction-free, gallery-focused interface.

## Tone & Aesthetic
Refined minimalism with editorial confidence. Bold book covers dominate; minimal chrome; dark mode by default with light mode option. No decorative clutter—form follows function.

## Color Palette
| Name | Light | Dark | Usage |
|------|-------|------|-------|
| Background | 0.97 0 0 | 0.12 0 0 | Page backgrounds |
| Foreground | 0.12 0 0 | 0.97 0 0 | Primary text |
| Card | 1.0 0 0 | 0.15 0 0 | Book cards, containers |
| Primary | 0.15 0 0 | 0.95 0 0 | Navigation, CTAs |
| Accent (Amber) | 0.68 0.18 63 | 0.78 0.18 63 | Highlights, active states, badges |
| Muted | 0.88 0 0 | 0.2 0 0 | Secondary text, borders |

## Typography
| Role | Font | Usage |
|------|------|-------|
| Display | Space Grotesk | Headlines, category titles, hero text |
| Body | DM Sans | Reading text, UI labels, descriptions |
| Mono | JetBrains Mono | Metadata, chapter numbers, timestamps |

## Shape & Depth
- Border radius: 0.5rem (8px) for cards, moderated minimalism
- Shadows: `shadow-card` (1px subtle), `shadow-elevation-sm` (2px), `shadow-elevation-md` (4px)
- Elevation through shadow hierarchy, not over-reliance on background color

## Structural Zones
| Zone | Background | Border | Shadow | Detail |
|------|------------|--------|--------|--------|
| Header/Nav | `bg-primary text-primary-foreground` | None | None | Solid, persistent |
| Featured Hero | `bg-card` | None | `shadow-elevation-md` | Largest book cover, featured author |
| Book Carousels | `bg-background` | `border-t border-border` | None | Trending, New, Popular horizontal scrolls |
| Category Grid | `bg-background` | None | None | 2-col mobile, 3-col tablet, 4-col desktop |
| Book Card | `bg-card` | None | `shadow-card` | Cover image, title, rating, quick actions |
| Reader/Reading Mode | `bg-background text-foreground` | None | Minimal | Large typography, no distractions |
| Footer | `bg-muted/20 border-t border-border` | Top border | None | Links, copyright |

## Component Patterns
- **Book Cards**: Cover image (4:6 aspect ratio), title, author, 5-star rating display, like/save buttons
- **Horizontal Carousels**: Scroll-snap aligned, smooth scroll, no pagination (native mobile scroll)
- **Reading Interface**: Full-width text with adjustable font size, line-height, margins; dark mode optimized
- **Modal/Overlay**: Dark overlay, centered card, `shadow-elevation-md`, scale-in animation
- **Category Badges**: Inline amber accent for selected/active categories

## Motion & Animation
- **Transition default**: `transition-smooth` (0.3s ease-out)
- **Entrance**: `fade-in`, `scale-in` for modals, cards on load
- **Interaction**: Smooth hover states on buttons/cards, opacity + scale on active
- **Scroll**: Native horizontal scroll snap on carousels

## Spacing & Rhythm
- **Padding**: Cards 1.5rem, sections 2rem, top-level 3rem
- **Gap**: Horizontal carousels 1rem, grid items 1.5rem
- **Density**: Generous white space; minimum 2rem margins for readability zones

## Constraints & Anti-Patterns
- No gradients, no neon, no bounce animations
- No decorative illustrations on book cards (covers are sufficient visual)
- Avoid icon-only buttons; pair with text labels
- No floating/hover overlays on book covers (reduces clarity)
- Human-created content only; no AI writing features

## Signature Detail
Bold, full-height book covers in carousel carousels—the primary visual narrative. Cards breathe with minimal chrome. Warm amber accent guides discovery (featured, trending, saved). Dark mode is the primary reading experience; light mode for daytime browsing.
