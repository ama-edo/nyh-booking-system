# AI Development Rules

## General

- Use TypeScript, not JavaScript.
- Use TSX for React components.
- Do not introduce JavaScript files.
- Follow the existing project structure.
- Do not create unnecessary dependencies.

## React

- Use functional components.
- Use hooks.
- Avoid unnecessary global state.
- Keep components focused and reusable.

## TypeScript

- Avoid `any`.
- Define proper interfaces/types.
- Reuse existing types whenever possible.
- Do not duplicate type definitions.

## Styling

- Use Tailwind CSS.
- Follow existing design tokens.
- Do not introduce inline styles unless necessary.

## Booking

- Never implement booking availability logic directly
  inside UI components.
- Booking logic should live inside services/utils.
- Always use the definitions in BOOKING_LOGIC.md.

## Before modifying code

AI should:

1. Inspect the existing implementation.
2. Identify related files.
3. Reuse existing components.
4. Avoid breaking existing functionality.
5. Explain significant architectural changes.