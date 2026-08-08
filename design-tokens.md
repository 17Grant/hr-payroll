# HR & Payroll — Design Tokens

Ground: this is a records-and-compliance app — employee files, leave approvals,
payslips. The visual language should feel like well-kept official paperwork,
not a SaaS dashboard. Distinct from FleetOps (telemetry/instrument-panel feel)
deliberately — different subject, different world.

## Color
| Token | Hex | Use |
|---|---|---|
| `bg-base` | `#EEF1ED` | Page background — cool sage-grey paper, NOT warm cream |
| `bg-surface` | `#FFFFFF` | Cards, panels, document sheets |
| `ink-primary` | `#1B2621` | Main text — deep ink-green, like fountain pen |
| `ink-muted` | `#5C6B60` | Labels, secondary text |
| `border-hairline` | `#D7DDD3` | Table rules, card borders — thin, quiet |
| `stamp-approved` | `#1F6F54` | Approved/completed/paid status only |
| `stamp-rejected` | `#A23B2E` | Rejected/overdue status only |
| `stamp-pending` | `#5C6B60` | Pending/draft/scheduled — neutral, not alarming |
| `currency-gold` | `#8A6D1F` | Money figures specifically — used nowhere else |

Do not use currency-gold decoratively — it marks a number as money, full stop.

## Typography
- **Headings & numbers:** `Source Serif 4` — documents and payslips read as
  serif, not sans. This is the signature typographic choice.
- **Body text:** `Inter` — clean, gets out of the way for longer text.
- **Tabular/data (amounts, dates, IDs):** `Space Mono` — typewriter character,
  fits old-fashioned HR paperwork, distinct from FleetOps' IBM Plex Mono.

## Layout
- Ledger-style tables: hairline row dividers, generous vertical rhythm, no
  zebra striping, no drop shadows — let the data sit quietly like a statement.
- Cards are literal "sheets" — white surface, thin border, minimal radius
  (2-4px, not the rounded-corner SaaS default).

## Signature element: the stamp badge
Every status (leave: pending/approved/rejected; ticket: open/resolved;
payroll: draft/finalized/paid) renders as a small stamp: a double-ring
border (2px outer, 1px inner with 2px gap), uppercase small-caps text,
slightly rotated -2deg, in the status's color. Evokes a rubber ink stamp
on an approved document — grounded in the actual subject matter, not a
generic colored pill.

## Restraint checklist
- Serif is used for headings/numbers ONLY — body text stays in Inter, never
  set entire paragraphs in serif
- Stamps are the one illustrative/playful element; everything else (tables,
  forms, nav) stays quiet and document-like
- No motion except the stamp's subtle rotate-in on first render (~150ms,
  respects prefers-reduced-motion) — everything else is static, like paper
