---
name: ZestFlow
colors:
  surface: '#fff8f4'
  surface-dim: '#e0d9d3'
  surface-bright: '#fff8f4'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#faf2ed'
  surface-container: '#f4ece7'
  surface-container-high: '#efe7e1'
  surface-container-highest: '#e9e1dc'
  on-surface: '#1e1b18'
  on-surface-variant: '#59413a'
  inverse-surface: '#33302c'
  inverse-on-surface: '#f7efea'
  outline: '#8d7168'
  outline-variant: '#e1bfb5'
  surface-tint: '#aa3600'
  primary: '#9b3100'
  on-primary: '#ffffff'
  primary-container: '#c1440e'
  on-primary-container: '#ffeee9'
  inverse-primary: '#ffb59c'
  secondary: '#436746'
  on-secondary: '#ffffff'
  secondary-container: '#c4edc3'
  on-secondary-container: '#496d4b'
  tertiary: '#575651'
  on-tertiary: '#ffffff'
  tertiary-container: '#706e69'
  on-tertiary-container: '#f5f1eb'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdbcf'
  primary-fixed-dim: '#ffb59c'
  on-primary-fixed: '#390c00'
  on-primary-fixed-variant: '#822800'
  secondary-fixed: '#c4edc3'
  secondary-fixed-dim: '#a9d1a8'
  on-secondary-fixed: '#002108'
  on-secondary-fixed-variant: '#2b4e30'
  tertiary-fixed: '#e6e2dc'
  tertiary-fixed-dim: '#c9c6c0'
  on-tertiary-fixed: '#1c1c18'
  on-tertiary-fixed-variant: '#484743'
  background: '#fff8f4'
  on-background: '#1e1b18'
  surface-variant: '#e9e1dc'
typography:
  display-lg:
    fontFamily: newsreader
    fontSize: 48px
    fontWeight: '600'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: newsreader
    fontSize: 36px
    fontWeight: '600'
    lineHeight: 42px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: newsreader
    fontSize: 32px
    fontWeight: '500'
    lineHeight: 40px
  headline-sm:
    fontFamily: newsreader
    fontSize: 24px
    fontWeight: '500'
    lineHeight: 32px
  title-lg:
    fontFamily: hankenGrotesk
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: hankenGrotesk
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: hankenGrotesk
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: hankenGrotesk
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: hankenGrotesk
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  container-max: 1280px
  gutter: 24px
  margin-desktop: 64px
  margin-mobile: 20px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
  stack-xl: 64px
---

## Brand & Style
This design system embodies a "Contemporary Heritage" aesthetic, blending the rich, artisanal warmth of traditional Indian hospitality with high-end editorial precision. The visual identity targets a discerning audience that values culinary authenticity and premium service.

The design style is **Editorial Minimalism** with a focus on **Photography-Forward** layouts. It utilizes high-contrast typography and a restrained color palette to let high-resolution food imagery act as the primary visual driver. The interface feels spacious and curated, moving away from the cluttered density of typical delivery apps toward a boutique digital magazine experience. Expect generous whitespace, intentional asymmetrical balance, and a sophisticated use of depth.

## Colors
The palette is grounded in the organic tones of the Indian landscape and spices.

*   **Primary (Terracotta/Saffron):** Used for primary actions, price points, and highlights. It evokes appetite and warmth.
*   **Secondary (Veg Green):** Specifically reserved for vegetarian indicators, success states, and eco-friendly messaging.
*   **Neutral (Ink):** Used for high-contrast typography and iconography to ensure legibility and a professional weight.
*   **Surface (Cream):** The primary background color, providing a softer, more premium feel than pure white, reducing eye strain and feeling more "paper-like."
*   **Accents:** Use a 10% opacity of the Primary color for subtle backgrounds on interactive elements like hover states or selected chips.

## Typography
The typography strategy relies on a sophisticated "High-Low" pairing. 

**Newsreader** (the serif) is used for storytelling elements: restaurant names, section headers, and editorial titles. It should always appear with tighter letter-spacing in larger sizes to maintain its premium, authoritative look.

**Hanken Grotesk** (the sans-serif) handles all functional UI, body text, and data. It provides a sharp, modern contrast to the serif. For labels and captions, use Medium or SemiBold weights to ensure clarity against the cream background.

Maintain a strict vertical rhythm by adhering to the defined line heights, ensuring that even dense menu descriptions remain legible.

## Layout & Spacing
The layout follows a **Fixed-Fluid Hybrid** model. On desktop, content is contained within a 1280px central track to maintain the editorial feel and prevent line lengths from becoming unreadable. 

*   **Desktop:** 12-column grid with 24px gutters. Outer margins are generous (64px) to emphasize exclusivity.
*   **Mobile:** 4-column grid with 16px gutters and 20px side margins.
*   **Rhythm:** Use a 4px baseline grid. Spacing between sections (stack-xl) should be significant to create the "Photography-Forward" effect, allowing each restaurant or dish card to breathe.
*   **Alignment:** Headings should occasionally "hang" into the margins on desktop for a magazine-style aesthetic.

## Elevation & Depth
This design system avoids heavy drop shadows in favor of **Tonal Layering** and **Ambient Softness**. 

Depth is primarily communicated through color shifts (e.g., a slightly darker cream for container backgrounds). When shadows are necessary for interactivity (like floating action buttons or active cards), use a "Large & Low" approach: a 20px to 40px blur with only 4-6% opacity of the Neutral Ink color. 

*   **Level 0 (Base):** Background Cream (#FBF7F1).
*   **Level 1 (Cards):** Pure White (#FFFFFF) with a subtle 1px border in 5% Ink.
*   **Level 2 (Overlays/Drawers):** Pure White with a 15% backdrop blur on the layer beneath to create a sense of focused immersion.

## Shapes
The shape language is defined by "Organic Rectangles." While the system uses a standard `rounded-md` (8px) for small elements like checkboxes or input fields, primary containers like Restaurant Cards and Image Hero units must use `rounded-xl` (24px) or `rounded-2xl` (32px) to feel soft, modern, and approachable.

*   **Buttons & Chips:** Use a full pill-radius to contrast against the structural nature of the grid.
*   **Input Fields:** Use 12px radii to balance between the sharpness of the text and the roundness of the cards.

## Components
*   **Primary Buttons:** Terracotta background, White text, pill-shaped. On hover, darken the background slightly. No shadows.
*   **Restaurant Cards:** 24px corner radius, top-heavy image placement. Content area uses Hanken Grotesk for distance/rating and Newsreader for the name.
*   **Filter Chips:** Stroke-only (1px Ink at 20% opacity) when inactive. When active, fill with Ink and use White text. Pill-shaped.
*   **Location Pill:** A floating element with a 50% opacity Primary Saffron "pulse" dot to indicate live GPS detection.
*   **Sticky Category Nav:** A horizontal scroll bar that blurs the background as the user moves down the menu.
*   **Admin Data Tables:** Minimalist. No vertical lines. Use 1px Ink (10% opacity) horizontal dividers. Use Newsreader for table headers to maintain brand consistency even in utility views.
*   **Slide-out Drawers:** Use for Cart and Item Customization. These should occupy 400px on desktop and 95% height on mobile, featuring a prominent "grabber" handle at the top.