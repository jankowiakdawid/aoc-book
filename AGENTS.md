# Advent of Code Book — Agent Guidelines

## Project Overview

This repository is an **Astro 7** static site structured like a technical book covering all **Advent of Code** puzzles from 2015 onward. Every chapter explains the problem model, algorithmic theory, complexity bounds, program steps, block diagrams, and optimal implementations.

- **Years (Chapters):** `src/content/years/<year>.md`
- **Puzzles (Sections):** `src/content/puzzles/<year>/day-XX.mdx` (two-digit day, e.g., `day-01.mdx`)
- **Schemas:** `src/content.config.ts`
- **Book Helpers & Calendar Metadata:** `src/lib/book.ts`

## Tooling & Commands

- Always use **Bun** (`bun install`, `bun add`, `bun run dev`, `bun run build`). Do not use plain `npm` or `node`.
- When running the dev server in an agent session, use background mode:
  ```powershell
  bunx astro dev --background
  ```
  Manage it with `bunx astro dev status`, `bunx astro dev logs`, and `bunx astro dev stop`.
- Always verify content and code changes with `bun run build` before finishing.
- In `astro.config.mjs`, pass remark/rehype plugins via `markdown.processor: unified({ ... })` from `@astrojs/markdown-remark` (do not use deprecated top-level `markdown.remarkPlugins` / `markdown.rehypePlugins`).

## Writing Style — Hybrid: Classic Style + Start with Why + ASD-STE100

Use a two-part writing style tailored to each section of the book:

### 1. Narrative & Explanations (Landing page, Year intros, Problem Model, Theoretical Explanation, Side Notes)
Follow **Steven Pinker's Classic Style (*The Sense of Style*)** and **Simon Sinek's *Start with Why***:
- **Start with *Why*:** Motivate every concept or algorithmic shift before naming the formal theory (e.g., explain *why* Part 2 breaks Part 1's shortcut before introducing prefix sums).
- **Classic Style:** Write as if looking at the problem alongside an intelligent reader. Use concrete, visual language and smooth transitions instead of dry manual-like fragments.
- **No metadiscourse:** Avoid self-referential filler such as *"This section explains..."*, *"This book does not exist to..."*, or *"In this chapter we will..."*. Talk directly about the problem and the ideas.
- **Plain-English Side Notes:** Whenever theory introduces academic or mathematical terms (e.g., monoids, prefix sums, stopping times, graph invariants), follow it with a `<SideNote title="In Plain English — ...">` callout explaining the idea with a crisp, everyday analogy.

### 2. Procedural & Reference Sections (Program Steps, Complexity Tables)
Follow **ASD-STE100 Simplified Technical English (STE)**:
- **Short steps:** Maximum 20 words per procedural step; one instruction per sentence.
- **Imperative mood & active voice:** Start steps with clear action verbs (`Set`, `Add`, `Check`, `Return`).
- **No contractions:** Write `do not`, `cannot`, `it is` (except inside verbatim puzzle quotes).
- **Zero ambiguity:** Keep complexity table notes brief, concrete, and direct.

## Puzzle Chapter Blueprint (`day-XX.mdx`)

Use `src/content/puzzles/2015/day-01.mdx` as the reference template for every puzzle chapter:

1. **Frontmatter:**
   - `year`, `day`, `title`, `subtitle`, `algorithms` (string array), `dataStructures` (string array), `complexity: { time, space }`, `difficulty` (`Easy` | `Medium` | `Hard`), `publishedAt` (`YYYY-MM-DD`, used by RSS/Atom feeds), and optional `draft`.
2. **Puzzle Quotes (Exact Verbatim Excerpts):**
   - Start the chapter with an exact word-for-word blockquote excerpt from the official Advent of Code puzzle describing the core rules.
   - Start both `## Part 1` and `## Part 2` with a short, exact word-for-word blockquote excerpt stating that part's goal.
   - Never re-word puzzle quotes. When omitting text inside a quote, use `[...]`.
   - Always attribute as `— *Advent of Code YYYY, Day D*`.
3. **Problem Model & Data Structures:**
   - First explain what the input is and what it contains, with a small concrete example.
   - Only after the plain input description, introduce the formal mathematical model (with KaTeX `$...$` / `$$...$$`) and a `<SideNote>` intuition box.
   - Always consider and explicitly explain the **data structure choice** (either in the Problem Model when shared, or inside Part 1 / Part 2 when they differ): explain *why* that representation fits the problem—or why a heavier structure (such as a stack, array, or matrix) can be avoided.
4. **Separate Part 1 and Part 2:**
   - Always split content into `## Part 1: ...` and `## Part 2: ...` so each part can cover its own algorithms, theory, complexity, steps, diagram, and code.
5. **Structure Inside Each Part:**
   - **Part Quote:** Short exact verbatim blockquote excerpt from the puzzle for that part (use `[...]` for omissions; do not re-word).
   - **Theoretical Explanation:** Name the algorithms, data structures, and concepts, include their origin/authors when notable, link to **Wikipedia**, and add `<SideNote>` callouts for hard concepts.
   - **Complexity Analysis:** Table with Time (Best/Worst when relevant) and Space bounds.
   - **Program Steps (visible):** Numbered step-by-step algorithm in imperative STE.
   - **Block Diagram (visible):** Theme-aware inline SVG wrapped in `<Diagram caption="...">` using the `.diag-*` classes from `src/styles/global.css`.
   - **Implementation (hidden):** Collapsed by default inside `<SolutionTabs title="Show Part X Implementation">`.

## Code Implementation Rules

- **Split Part 1 and Part 2:** Never combine both parts into a single function. Provide `part1` in Part 1 and `part2` in Part 2.
- **Extract Helpers:** Extract shared parsing or step logic into clean helper function(s) (e.g., `stepDelta` / `step_delta`) included in each language snippet so every tab is self-contained.
- **10 Languages in Alphabetical Order:** Every `<SolutionTabs>` block must provide slots in strict alphabetical order:
  1. `c` (C)
  2. `clojure` (Clojure — our chosen Lisp)
  3. `go` (Go)
  4. `haskell` (Haskell)
  5. `java` (Java)
  6. `js` (JavaScript)
  7. `lua` (Lua)
  8. `python` (Python)
  9. `ruby` (Ruby)
  10. `rust` (Rust)

## Reusable Components & Styling

- `src/components/SolutionTabs.astro` — Collapsible disclosure, synced alphabetical 10-language tabs (`localStorage` key `aoc-book-lang`), and Copy button.
- `src/components/Diagram.astro` — Book figure frame for theme-aware SVG block diagrams.
- `src/components/SideNote.astro` — Warm gold-accented plain-English callout box.
- `src/styles/global.css` — Custom editorial CSS with light and dark theme variables (`[data-theme="dark"]`). Avoid adding heavy CSS frameworks.
