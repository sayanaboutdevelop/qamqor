---
name: Compassionate Care
colors:
  surface: '#f8f9fa'
  surface-dim: '#d9dadb'
  surface-bright: '#f8f9fa'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f4f5'
  surface-container: '#edeeef'
  surface-container-high: '#e7e8e9'
  surface-container-highest: '#e1e3e4'
  on-surface: '#191c1d'
  on-surface-variant: '#424750'
  inverse-surface: '#2e3132'
  inverse-on-surface: '#f0f1f2'
  outline: '#737781'
  outline-variant: '#c3c6d1'
  surface-tint: '#335f99'
  primary: '#003466'
  on-primary: '#ffffff'
  primary-container: '#1a4b84'
  on-primary-container: '#93bcfc'
  inverse-primary: '#a6c8ff'
  secondary: '#006971'
  on-secondary: '#ffffff'
  secondary-container: '#97edf7'
  on-secondary-container: '#006d76'
  tertiary: '#2b3637'
  on-tertiary: '#ffffff'
  tertiary-container: '#424d4d'
  on-tertiary-container: '#b1bdbd'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d5e3ff'
  primary-fixed-dim: '#a6c8ff'
  on-primary-fixed: '#001c3b'
  on-primary-fixed-variant: '#144780'
  secondary-fixed: '#9af0fa'
  secondary-fixed-dim: '#7ed4dd'
  on-secondary-fixed: '#002023'
  on-secondary-fixed-variant: '#004f55'
  tertiary-fixed: '#d9e5e5'
  tertiary-fixed-dim: '#bdc9c9'
  on-tertiary-fixed: '#131d1e'
  on-tertiary-fixed-variant: '#3e4949'
  background: '#f8f9fa'
  on-background: '#191c1d'
  surface-variant: '#e1e3e4'
typography:
  headline-lg:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 36px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 28px
    fontWeight: '700'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 20px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  label-lg:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 18px
    fontWeight: '600'
    lineHeight: '1.4'
    letterSpacing: 0.02em
  headline-lg-mobile:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 30px
    fontWeight: '700'
    lineHeight: '1.2'
  body-lg-mobile:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 20px
    fontWeight: '400'
    lineHeight: '1.5'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  space-xs: 0.5rem
  space-sm: 1rem
  space-md: 1.5rem
  space-lg: 2rem
  space-xl: 3rem
  margin-mobile: 1.25rem
  margin-desktop: 5rem
  gutter: 1.5rem
---

## Brand & Style

The design system is anchored in the principles of empathy, clarity, and reliability. It is specifically tailored for a dual-audience: elderly users who require high legibility and reduced cognitive load, and caregivers who need efficient, professional tools.

The visual style is a blend of **Minimalism** and **Tactile Design**. By utilizing ample whitespace, the system eliminates "visual noise" that can confuse users with declining cognitive or visual faculties. However, unlike flat minimalism, this system incorporates soft, tactile cues—subtle shadows and "squishy" button states—to provide clear affordance, ensuring users understand exactly what is interactive. The tone is professional yet warm, fostering a sense of security and ease.

## Colors

This design system utilizes a high-contrast palette to ensure WCAG 2.1 AAA compliance for text legibility. 

- **Primary Blue:** A deep, trustworthy navy used for primary actions and brand presence.
- **Secondary Teal:** A calming, therapeutic green-blue used for health-related indicators and supportive elements.
- **Backgrounds:** Soft whites and very light grey-teals reduce screen glare, which can be taxing for elderly eyes.
- **Typography Color:** Dark Navy/Charcoal is used instead of pure black to maintain high contrast while appearing softer and more professional.
- **Semantic Colors:** Red and Green are used sparingly but with high saturation to ensure critical health alerts are unmistakable.

## Typography

The typography system relies exclusively on **Atkinson Hyperlegible Next**, a typeface specifically developed to increase character recognition and improve legibility for readers with low vision. 

The scale is intentionally oversized. The base body size is set to **20px** to ensure that information is accessible without requiring the user to zoom. For Russian and Kazakh languages, the system maintains consistent vertical metrics to handle Cyrillic descenders and accents without clipping. Line heights are generous (1.5x–1.6x) to prevent lines of text from blurring together for users with astigmatism or macular degeneration.

## Layout & Spacing

The layout philosophy follows a **Fluid Grid** with exaggerated safe areas. To prevent cognitive overload, the design system enforces a "one primary task per screen" rule whenever possible.

- **Mobile:** A 4-column grid with 20px side margins. Elements are stacked vertically to prioritize a single focal point.
- **Tablet/Desktop:** A 12-column grid with wide gutters (24px). Content is centered in a max-width container (1040px) to prevent long line lengths that are difficult to track.
- **Rhythm:** A consistent 8px/16px/24px spacing scale is used to create clear groupings of information, helping the user visually "chunk" the data.

## Elevation & Depth

Visual hierarchy in the design system is established through **Ambient Shadows** and **Tonal Layers**. 

Interactive elements like cards and buttons use soft, diffused shadows (Blur: 12px-24px, Opacity: 8% Navy) to appear lifted from the background, signaling they can be pressed. Surface containers use subtle tonal shifts—such as a soft teal background for a medical card—to differentiate content sections without the need for harsh dividing lines. This creates a "layered" feel that guides the eye toward the most important information.

## Shapes

The shape language is defined by friendly, **Rounded** corners. Sharp edges are avoided to maintain a "caring" and "safe" aesthetic. 

Large-scale components like primary action cards and modals use `rounded-xl` (1.5rem) to feel approachable. Standard buttons and input fields use `rounded-lg` (1rem). These rounded shapes also serve a functional purpose: they help define touch targets more clearly than sharp rectangles, suggesting a comfortable area for finger placement.

## Components

### Buttons
Buttons are the primary interaction point. They must have a minimum height of **56px** to accommodate users with reduced motor precision. Text within buttons is bold and at least 18px. Primary buttons use the Trustworthy Blue with high-contrast white text.

### Cards
Cards are used to group patient data or daily tasks. They feature a 1px soft border or a subtle shadow to distinguish them from the background. Headings within cards should always be at least 2 steps larger than the body text.

### Inputs & Selectors
Input fields are tall (60px) with thick borders (2px) when focused. Labels are always visible (not floating) to ensure the user never loses context. For Kazakh/Russian input, ensure the character count accommodates the typically longer word lengths of these languages.

### Icons
Icons must be "thick-stroke" (2px minimum) and accompanied by a text label. Never use an icon alone, as its meaning may be ambiguous to elderly users.

### Checklists & Radio Buttons
These elements are enlarged to a 28x28px hit area. When selected, they should provide high-contrast visual feedback (e.g., a thick teal fill) and a haptic response if on mobile.