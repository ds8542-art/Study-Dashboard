---
name: frontend-design
description: Improve the visual design, responsiveness, and usability of existing websites while preserving their functionality. Use for interface polish, layout improvements, or visual redesign requests.
---

# Frontend Design

Improve the existing interface with a coherent visual direction that fits its purpose, audience, and project constraints.

## Examine the interface

Read relevant project instructions, specifications, and frontend source. Identify the existing styling approach, components, dependencies, and core user interactions. Inspect the rendered interface with available browser tools when possible; if unavailable, base decisions on the source and report the preview limitation.

Look for the changes that most improve clarity and ease of use: weak hierarchy, crowded layouts, inconsistent spacing, unreadable text, unclear controls, missing interaction states, or poor behavior on small screens.

## Set a visual direction

Briefly state the intended design direction and highest-impact improvements before editing. Match the site's purpose and preserve established branding and useful design conventions. Choose a deliberate approach to typography, color, spacing, and layout rather than applying unrelated decorative effects.

Proceed within the user's authorized scope; proposing a direction does not require a separate approval step unless a material choice needs clarification.

## Implement the improvements

- Establish clear hierarchy through layout, type size, weight, line height, and spacing. Keep text readable and line lengths comfortable.
- Use a consistent palette and spacing system, reusing existing tokens and components where practical. Make primary actions and status information easy to recognize.
- Provide clear hover, focus, active, disabled, and error states where applicable. Include useful empty states when the existing flow needs them.
- Adapt layouts to narrow and wide screens based on content needs. Avoid horizontal overflow, cramped controls, and layouts that depend on one viewport size.
- Use semantic HTML, accessible names and form labels, keyboard-operable controls, visible focus, and sufficient contrast. Do not communicate status through color alone. Respect reduced-motion preferences when adding animation.
- Preserve existing routes, content meaning, data handling, and interactions. Keep changes focused on the requested design and usability work.
- Work with the existing stack. Prefer native HTML/CSS and installed tools over adding frameworks, libraries, fonts, or other dependencies. Add a dependency only when its concrete benefit justifies the cost and it fits the user's scope.

## Verify and report

Use available previews to inspect representative mobile and desktop sizes, text wrapping, overflow, and interaction states. Check keyboard navigation and the core user flows affected by the changes. Run existing checks appropriate to the edits; add tests only when they verify meaningful behavior.

Summarize what changed, how it improves the interface, and what was verified. Clearly distinguish checks performed from any remaining limitations.
