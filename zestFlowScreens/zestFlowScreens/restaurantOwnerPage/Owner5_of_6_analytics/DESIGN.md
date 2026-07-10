---
name: Epicurean Merchant
colors:
  surface: '#fff8f3'
  surface-dim: '#e0d9d2'
  surface-bright: '#fff8f3'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#faf2ec'
  surface-container: '#f4ece6'
  surface-container-high: '#efe7e0'
  surface-container-highest: '#e9e1db'
  on-surface: '#1e1b17'
  on-surface-variant: '#57423c'
  inverse-surface: '#33302c'
  inverse-on-surface: '#f7efe9'
  outline: '#8b716b'
  outline-variant: '#dec0b8'
  surface-tint: '#a53c1c'
  primary: '#691800'
  on-primary: '#ffffff'
  primary-container: '#8c2a0b'
  on-primary-container: '#ffa78e'
  inverse-primary: '#ffb5a0'
  secondary: '#5f5e5e'
  on-secondary: '#ffffff'
  secondary-container: '#e4e2e1'
  on-secondary-container: '#656464'
  tertiary: '#383532'
  on-tertiary: '#ffffff'
  tertiary-container: '#4f4c49'
  on-tertiary-container: '#c1bcb8'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdbd1'
  primary-fixed-dim: '#ffb5a0'
  on-primary-fixed: '#3b0900'
  on-primary-fixed-variant: '#842506'
  secondary-fixed: '#e4e2e1'
  secondary-fixed-dim: '#c8c6c5'
  on-secondary-fixed: '#1b1c1c'
  on-secondary-fixed-variant: '#474747'
  tertiary-fixed: '#e7e1dd'
  tertiary-fixed-dim: '#cbc6c1'
  on-tertiary-fixed: '#1d1b19'
  on-tertiary-fixed-variant: '#494643'
  background: '#fff8f3'
  on-background: '#1e1b17'
  surface-variant: '#e9e1db'
typography:
  display-lg:
    fontFamily: Source Serif 4
    fontSize: 48px
    fontWeight: '600'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Source Serif 4
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
  headline-lg-mobile:
    fontFamily: Source Serif 4
    fontSize: 28px
    fontWeight: '600'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Source Serif 4
    fontSize: 24px
    fontWeight: '500'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Manrope
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  label-md:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Manrope
    fontSize: 12px
    fontWeight: '700'
    lineHeight: '1.2'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  margin-sm: 16px
  margin-md: 32px
  margin-lg: 48px
  gutter: 24px
  max-width: 1440px
---

## Brand & Style

The design system is crafted for high-end culinary professionals and merchants who prioritize craftsmanship and presentation. The brand personality is **sophisticated, authoritative, and warm**, bridging the gap between traditional hospitality and modern digital efficiency. It evokes an emotional response of "refined expertise"—suggesting that the tools are as carefully prepared as the dishes they manage.

The visual style is a **Modern Editorial** blend. It utilizes heavy whitespace and high-contrast serif typography reminiscent of luxury food journals, paired with the structural clarity of corporate SaaS. Subtle tonal layering and soft edges ensure the interface remains approachable, while the deep, warm palette provides a premium "heritage" feel.

## Colors

The palette is anchored in organic, culinary-inspired tones.
- **Primary:** A deep, burnt ochre/red used for critical actions, branding, and active states. It represents passion and heat.
- **Secondary:** A rich charcoal for high-contrast text and grounding elements, providing a professional edge.
- **Tertiary/Background:** A warm linen-white that reduces eye strain and feels more premium than a clinical digital white.
- **Data Visualization:** A complementary set of "muted earth" tones—sage green, muted gold, slate blue, and dusty rose—designed to be legible against the warm background while maintaining the editorial aesthetic.

Functional colors (Success, Warning, Error) should be slightly desaturated to match the overall sophisticated tone.

## Typography

The typography system relies on a high-contrast pairing:
1. **Source Serif 4** for headings: This brings a literary, authoritative character to the interface. Use it for titles, section headers, and price points to emphasize quality.
2. **Manrope** for body and UI: A modern, balanced sans-serif that ensures high legibility for data-heavy merchant tasks.

Scale titles down for mobile views to prevent excessive wrapping. Use tight tracking on large serif headings to maintain a cohesive "masthead" look.

## Layout & Spacing

The layout follows a **Fixed Grid** philosophy for desktop to maintain the editorial composition, transitioning to a fluid model for tablet and mobile. 

- **Desktop:** 12-column grid with a maximum content width of 1440px. Large 48px margins create an airy, gallery-like feel.
- **Sidebar:** A persistent left navigation (280px) on desktop, using a slightly darker shade of the neutral background to define the workspace.
- **Spacing Rhythm:** Use increments of 8px. Components like cards should favor generous internal padding (24px to 32px) to reinforce the premium aesthetic.

## Elevation & Depth

This design system uses **Tonal Layers** and **Soft Ambient Shadows** to define hierarchy, rather than heavy borders.

- **Level 0 (Surface):** The warm tertiary background (`#F9F3EE`).
- **Level 1 (Cards/Panels):** Pure white surfaces with a very subtle, highly diffused shadow (e.g., `0px 4px 20px rgba(44, 44, 44, 0.05)`).
- **Level 2 (Active States/Modals):** Increased shadow spread and a thin 1px border in a slightly darker neutral tone to suggest focus.
- **Overlays:** Use a subtle backdrop blur (8px) behind modals to maintain the sense of light and space while directing attention.

## Shapes

The shape language is **Rounded (Level 2)**, creating a soft, organic feel that complements the culinary theme.
- **Buttons & Inputs:** 0.5rem (8px) radius for a modern, approachable look.
- **Large Cards/Containers:** 1rem (16px) radius to frame photography and content clusters.
- **Image Treatment:** Always use rounded corners on imagery to prevent a "sharp" or "industrial" feel.

## Components

- **Buttons:** Primary buttons use the deep red background with white text. Secondary buttons are outlined in charcoal or use a soft neutral fill. 
- **Input Fields:** Use a subtle neutral fill (`#F2EBE4`) instead of a white background to blend into the interface. On focus, the border transitions to charcoal.
- **Cards:** Food items or data summaries should be housed in Level 1 containers with generous padding and high-quality imagery.
- **Chips/Badges:** Use small, pill-shaped tags with `label-sm` typography. Status indicators (e.g., "Active") should use a small colored dot alongside text rather than high-saturation backgrounds.
- **Navigation:** The active state in the sidebar is indicated by a soft color block or a primary-colored accent bar, ensuring the merchant's current location is never in doubt.
- **Data Viz:** Charts should use thin strokes and avoid heavy fills, allowing the data-specific accent palette to remain sophisticated.