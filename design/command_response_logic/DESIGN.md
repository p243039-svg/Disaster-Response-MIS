---
name: Command & Response Logic
colors:
  surface: '#fcf8fa'
  surface-dim: '#dcd9db'
  surface-bright: '#fcf8fa'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3f5'
  surface-container: '#f0edef'
  surface-container-high: '#eae7e9'
  surface-container-highest: '#e4e2e4'
  on-surface: '#1b1b1d'
  on-surface-variant: '#45464d'
  inverse-surface: '#303032'
  inverse-on-surface: '#f3f0f2'
  outline: '#76777d'
  outline-variant: '#c6c6cd'
  surface-tint: '#565e74'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#131b2e'
  on-primary-container: '#7c839b'
  inverse-primary: '#bec6e0'
  secondary: '#0051d5'
  on-secondary: '#ffffff'
  secondary-container: '#316bf3'
  on-secondary-container: '#fefcff'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#271901'
  on-tertiary-container: '#98805d'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2fd'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3f465c'
  secondary-fixed: '#dbe1ff'
  secondary-fixed-dim: '#b4c5ff'
  on-secondary-fixed: '#00174b'
  on-secondary-fixed-variant: '#003ea8'
  tertiary-fixed: '#fcdeb5'
  tertiary-fixed-dim: '#dec29a'
  on-tertiary-fixed: '#271901'
  on-tertiary-fixed-variant: '#574425'
  background: '#fcf8fa'
  on-background: '#1b1b1d'
  surface-variant: '#e4e2e4'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  body-base:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  data-label:
    fontFamily: Public Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  status-badge:
    fontFamily: Public Sans
    fontSize: 11px
    fontWeight: '700'
    lineHeight: 12px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  grid-columns: '12'
  gutter: 16px
  margin: 24px
---

## Brand & Style

The design system is engineered for high-stakes environments where clarity saves lives. The brand personality is rooted in **authority, reliability, and precision**. It targets emergency dispatchers, field commanders, and government officials who require a stoic interface that minimizes cognitive load during crises.

The visual style follows a **Modern Corporate** aesthetic with a lean toward **Institutional Minimalism**. It prioritizes a "Data-First" philosophy, using a structured hierarchy to ensure that critical information—such as casualty counts, resource locations, and alert levels—is immediately scannable. The emotional response is intended to be calming and stabilizing, providing a sense of order amidst chaotic real-world events.

## Colors

The color palette is functionally driven to distinguish between administrative stability and urgent intervention. 

- **Primary (Deep Navy):** Used for global navigation, headers, and structural elements to establish institutional authority.
- **Action Blue:** Reserved strictly for primary interactions, such as "Assign Team" or "Submit Report," ensuring interactive elements are never confused with status indicators.
- **Alert Red & Safety Orange:** High-chroma accents used exclusively for critical system states, life-safety warnings, and pending emergencies.
- **Neutrals:** A range of Cool Grays (Slate) provides a sophisticated backdrop that reduces eye strain during long shifts while maintaining high contrast for text.

## Typography

This design system utilizes **Inter** for the primary interface to take advantage of its exceptional legibility in dense UI environments. **Public Sans** is introduced for labels and data-heavy components to provide a distinct, "official" character that aids in categorizing technical metadata.

Typography is optimized for a high information-density environment. Tracking is slightly tightened on large headings for impact, while labels use increased letter-spacing and uppercase styling to ensure they are distinguishable from body text at a glance.

## Layout & Spacing

The layout philosophy utilizes a **Rigid Fluid Grid**. While the grid adapts to screen width, it maintains strict 16px gutters to preserve information density without sacrificing organization. 

The spacing rhythm is based on a **4px baseline**, allowing for the "compact" layout required for MIS dashboards. In emergency views, vertical rhythm is tightened to fit more data rows "above the fold," while administrative settings use more generous padding (16px–24px) for better focus.

## Elevation & Depth

To maintain a serious and efficient tone, this design system avoids heavy shadows and decorative depth. It employs **Tonal Layers** and **Low-Contrast Outlines** to define hierarchy.

- **Level 0 (Base):** The main background using `#F8FAFC`.
- **Level 1 (Cards/Panels):** Pure white surfaces with a 1px border of `#E2E8F0`. 
- **Level 2 (Active/Floating):** Used for modals or active dropdowns, employing a subtle, ultra-diffused shadow (0px 4px 12px, 5% opacity) to signify a temporary state over the main interface.
- **Dividers:** Used extensively in tables to separate data points without adding visual weight.

## Shapes

The design system uses **Soft (0.25rem)** roundedness. This subtle curvature softens the "technical" feel enough to make the system approachable for high-stress users, while remaining professional and "boxed-in" to maximize the efficiency of a grid-based dashboard. 

- **Primary Buttons:** Standard 4px radius.
- **Status Badges:** Fully rounded (pill) to clearly differentiate "tags" from "buttons."
- **Data Inputs:** Standard 4px radius for a clean, aligned vertical stack.

## Components

### Buttons & Inputs
- **Primary Action:** Solid Action Blue with white text. High contrast, no gradient.
- **Secondary Action:** Ghost style (Navy border, Navy text) for administrative tasks.
- **Input Fields:** Inset borders with a 2px Blue focus ring. Error states use Alert Red text and borders.

### Status Badges
- **Pending:** Soft Amber background with dark text.
- **Assigned:** Soft Blue background with Action Blue text.
- **Resolved:** Soft Emerald background with Deep Green text.
- All badges use a bold, uppercase Public Sans font for maximum scannability.

### Data Tables
- **Header:** Light gray background (`#F1F5F9`) with uppercase labels.
- **Density:** Rows are 40px in height (compact) to allow for 15+ records per screen.
- **Hover State:** Subtle gray highlight to assist row tracking across wide screens.

### Dashboards & KPIs
- **Critical Metrics:** Large Display-LG typography paired with a vertical "Status Color" bar on the left edge of the card to indicate the severity of the metric.
- **Map Integration:** Dark-themed maps to contrast with the light UI, using high-visibility iconography for incident markers.