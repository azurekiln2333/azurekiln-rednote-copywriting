---
name: Syntactic Precision
colors:
  surface: '#f9f9ff'
  surface-dim: '#d3daea'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f3ff'
  surface-container: '#e7eefe'
  surface-container-high: '#e2e8f8'
  surface-container-highest: '#dce2f3'
  on-surface: '#151c27'
  on-surface-variant: '#434654'
  inverse-surface: '#2a313d'
  inverse-on-surface: '#ebf1ff'
  outline: '#737686'
  outline-variant: '#c3c5d7'
  surface-tint: '#1353d8'
  primary: '#003fb1'
  on-primary: '#ffffff'
  primary-container: '#1a56db'
  on-primary-container: '#d4dcff'
  inverse-primary: '#b5c4ff'
  secondary: '#566068'
  on-secondary: '#ffffff'
  secondary-container: '#dae4ee'
  on-secondary-container: '#5c666e'
  tertiary: '#852b00'
  on-tertiary: '#ffffff'
  tertiary-container: '#ad3b00'
  on-tertiary-container: '#ffd4c5'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dbe1ff'
  primary-fixed-dim: '#b5c4ff'
  on-primary-fixed: '#00174d'
  on-primary-fixed-variant: '#003dab'
  secondary-fixed: '#dae4ee'
  secondary-fixed-dim: '#bec8d1'
  on-secondary-fixed: '#131d24'
  on-secondary-fixed-variant: '#3e4850'
  tertiary-fixed: '#ffdbcf'
  tertiary-fixed-dim: '#ffb59a'
  on-tertiary-fixed: '#380d00'
  on-tertiary-fixed-variant: '#802a00'
  background: '#f9f9ff'
  on-background: '#151c27'
  surface-variant: '#dce2f3'
typography:
  display:
    fontFamily: Geist
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Geist
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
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
  margin-desktop: 48px
  margin-mobile: 16px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
---

## Brand & Style

The design system focuses on a **Minimalist** aesthetic tailored for a high-performance copywriting AI. The personality is defined by reliability and intelligence, aiming to reduce cognitive load for writers and editors. 

The visual language utilizes heavy whitespace and a restricted color palette to keep the focus entirely on the generated text. By employing a card-based layout with subtle depth, the UI creates a structured environment that feels like a sophisticated workshop rather than a cluttered tool. The goal is to evoke a sense of focused productivity and technological sophistication through clean lines and systematic alignment.

## Colors

The palette is anchored by a deep professional blue, used strategically for primary actions and brand presence. 

- **Primary (#1A56DB):** Used for call-to-actions, active states, and highlighting key AI-generated insights.
- **Secondary (#EBF5FF):** Acts as a soft surface color for subtle grouping, hover states, and background accents to separate content blocks without adding visual weight.
- **Neutral (#6B7280):** Reserved for secondary text, icons, and borders to maintain a soft contrast ratio that prevents eye strain during long writing sessions.
- **Surface (#FFFFFF):** The primary workspace color, ensuring maximum legibility for the AI-generated copy.

## Typography

This design system uses a dual-font approach. **Geist** is used for headlines and labels to provide a precise, technical feel that reflects the AI's accuracy. **Inter** is used for all body copy and input text to ensure maximum readability and a neutral tone during the editing process.

For long-form copy generation, the `body-lg` style should be the default to provide a comfortable reading experience. Labels and metadata should use `label-sm` with a slightly increased letter spacing to distinguish them from the primary narrative text.

## Layout & Spacing

The layout follows a **Fixed Grid** philosophy for the main workspace to maintain a focused text column width (max 800px for copy), while the dashboard uses a 12-column fluid grid.

- **Desktop:** 12-column grid with 24px gutters. The main editor should be centered with wide 48px margins.
- **Tablet:** 8-column grid with 20px gutters. Sidebars should collapse into drawers.
- **Mobile:** 4-column grid with 16px gutters. Padding is reduced to maximize the text input area.

Spacing follows a strict 4px base unit. Vertical rhythm is maintained by using `stack-md` (16px) between related elements and `stack-lg` (32px) between distinct content sections.

## Elevation & Depth

Hierarchy is established through **Tonal Layers** and **Ambient Shadows**. 

- **Level 0 (Background):** Pure white or the light blue secondary color (#EBF5FF) for page backgrounds.
- **Level 1 (Cards):** White surfaces with a very soft, diffused shadow (0px 4px 20px rgba(26, 86, 219, 0.05)). This subtle blue-tinted shadow connects the element back to the primary brand color.
- **Level 2 (Modals/Popovers):** Higher elevation with a more pronounced shadow (0px 12px 32px rgba(0, 0, 0, 0.08)) and a 1px border using the secondary color (#EBF5FF).

Avoid heavy black shadows; instead, use low-opacity primary-tinted shadows to maintain the clean, "intelligent" look.

## Shapes

The shape language is consistently **Rounded**, utilizing a 12px (0.75rem) base radius for buttons and small cards, and 16px (1rem) for larger container elements. 

- **Primary Radius:** 12px for buttons, input fields, and chips.
- **Container Radius (rounded-lg):** 16px for content cards and modal containers.
- **Outer Radius (rounded-xl):** 24px for large dashboard sections or decorative background elements.

This rounding softens the professional blue, making the AI feel more approachable and user-friendly.

## Components

### Buttons
- **Primary:** Solid #1A56DB with white text. 12px border-radius.
- **Ghost:** Transparent background with #1A56DB text. High-contrast hover state using #EBF5FF background.
- **AI Action:** A special variant using a subtle gradient of #1A56DB to a slightly lighter blue to signify "generation" tasks.

### Cards
Cards are the primary container. They must feature a 1px border in #EBF5FF and the Level 1 ambient shadow. Internal padding should be a minimum of 24px.

### Input Fields
Inputs should use a 1px border (#EBF5FF) that transitions to #1A56DB on focus. Background remains white. Labels are positioned above the field using `label-md`.

### Chips & Tags
Used for "Tone of Voice" or "Keywords." These should use the #EBF5FF background with #1A56DB text, utilizing a pill-shape (full rounding) to contrast against the more geometric cards.

### Text Editor
The core component. A clean white surface with a "Floating Toolbar" that appears on text selection. The toolbar uses a dark neutral background (#1F2937) to pop against the white workspace.