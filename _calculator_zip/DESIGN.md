# Design System Strategy: The Academic Architect

## 1. Overview & Creative North Star
The visual identity of this design system is anchored by the **"Academic Architect"**—a Creative North Star that prioritizes structural integrity, clarity, and technological sophistication. Unlike traditional testing software that feels clinical and rigid, this system adopts an editorial approach. It treats the examination process as a premium digital experience, utilizing high-contrast typography, intentional asymmetry, and deep tonal layering to reduce student anxiety while reinforcing the authority of the UNT (ENT) platform.

By moving away from standard "boxed" layouts, we create a sanctuary for focus. We replace heavy borders with subtle background shifts and breathing room, ensuring the interface feels "technologically advanced" rather than merely functional.

## 2. Colors
The palette is a sophisticated interplay of professional blues and high-fidelity neutrals, designed to maintain focus over long durations.

*   **Primary Roles:** Use `primary` (#00346c) for high-emphasis actions and `primary_container` (#004b95) for active states or focal points like the current question indicator.
*   **The "No-Line" Rule:** To achieve a premium, seamless aesthetic, **do not use 1px solid borders to define sections.** Contrast and boundaries must be achieved through background color shifts. For example, a navigation sidebar should use `surface_container` (#eceef1) against a `surface` (#f7f9fc) main stage.
*   **Surface Hierarchy & Nesting:** Depth is created through stacking. 
    *   **Base:** `surface` (#f7f9fc).
    *   **Main Question Card:** `surface_container_lowest` (#ffffff).
    *   **Embedded Code Editor/Terminal:** `inverse_surface` (#2d3133) or `surface_container_highest` (#e0e3e6).
*   **The "Glass & Gradient" Rule:** Floating UI elements (like a timer or calculator) should utilize Glassmorphism. Use a semi-transparent `surface_container_lowest` with a 20px-40px backdrop blur. For main CTA buttons, apply a subtle linear gradient from `primary` (#00346c) to `primary_container` (#004b95) at 135 degrees to add visual "soul."

## 3. Typography
This system utilizes a dual-font strategy to balance academic tradition with modern legibility.

*   **Display & Headlines:** **Work Sans** is used for all `display` and `headline` scales. Its geometric precision conveys a "technologically advanced" feel. Use `headline-lg` (2rem) for subject titles to establish an editorial hierarchy.
*   **Body & Titles:** **Inter** is the workhorse for question text and inputs. Its high x-height ensures readability for complex mathematical formulas and long-form text.
*   **Contextual Sizing:** Use `body-lg` (1rem) for question stems to ensure they are the primary focus. Use `label-sm` (0.6875rem) in `on_surface_variant` (#434652) for metadata like "Question 12 of 40" to keep it present but non-distracting.

## 4. Elevation & Depth
Elevation is expressed through **Tonal Layering** rather than traditional drop shadows.

*   **The Layering Principle:** Instead of a shadow, lift a card (e.g., a multiple-choice option) by placing it on `surface_container_low` (#f2f4f7) while the card itself is `surface_container_lowest` (#ffffff).
*   **Ambient Shadows:** If a floating element (like a modal) requires a shadow, use a large blur radius (30px+) with low opacity (6%) using the `on_surface` color tinted with `primary`. This mimics soft, natural light.
*   **The "Ghost Border" Fallback:** For interactive elements like input fields, use a "Ghost Border"—the `outline_variant` (#c3c6d4) at 20% opacity. This provides enough contrast for accessibility without breaking the "No-Line" rule.
*   **The Code Interface:** For Computer Science questions, the terminal should appear "recessed." Use `surface_dim` (#d8dadd) for the terminal header and `inverse_surface` (#2d3133) for the body to create a physical sense of an inset environment.

## 5. Components

### Buttons
*   **Primary:** Filled with the `primary` gradient. Roundedness: `md` (0.375rem).
*   **Secondary:** `secondary_container` (#cfe6f2) background with `on_secondary_container` (#526772) text. No border.
*   **Tertiary/Ghost:** No background. Use `title-sm` typography. Only visible on hover via a subtle `surface_variant` (#e0e3e6) fill.

### Chips (Subject & Question Navigation)
*   **Navigation Grid:** Use a grid of chips for question numbers. 
    *   *Unanswered:* `surface_container_high` (#e6e8eb).
    *   *Current:* `primary` (#00346c) with `on_primary` (#ffffff) text.
    *   *Flagged:* `tertiary_fixed` (#a3f69c) for a subtle "review" status.
*   **Rounding:** Use `sm` (0.125rem) for a more "academic/technical" square-ish feel.

### Input Fields & Code Editor
*   **Text Inputs:** Use `surface_container_lowest` (#ffffff) with a 2px bottom-only highlight in `primary` when focused.
*   **The Terminal:** Use a monospaced font. The cursor should be `primary_fixed` (#d6e3ff) to maintain brand cohesion even in code environments.

### Cards (Questions & Options)
*   **Strict Rule:** No dividers. Separate the question from the options using `spacing.8` (1.75rem) of vertical white space.
*   **Option Selection:** When an option is selected, change the background to `primary_fixed` (#d6e3ff) and the "Ghost Border" to 100% opacity `primary`.

## 6. Do's and Don'ts

### Do:
*   **Do** use asymmetrical margins (e.g., more padding on the left than the right) for "Subject" headers to create an editorial, modern feel.
*   **Do** use `surface_container_highest` for the active question area to visually "ground" the student's focus.
*   **Do** lean into the `spacing` scale for all padding. A question card should have at least `spacing.6` (1.3rem) of internal padding.

### Don't:
*   **Don't** use pure black (#000000) for text. Always use `on_surface` (#191c1e) for better readability and a softer, high-end feel.
*   **Don't** use standard 1px borders between navigation items. Use vertical spacing or a change in background tone.
*   **Don't** use high-saturation reds for errors. Use the `error` (#ba1a1a) and `error_container` (#ffdad6) tokens which are tuned for a professional, trustworthy environment.