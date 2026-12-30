# Pattern DSA Sheet

LeetCode questions for placement prep, grouped by pattern in learning order.

**Live:** https://ishitabatra4.github.io/dsa-pattern-sheet/

It is one static page: no build step, server or account. Ticks are saved in each visitor's browser, and the footer has buttons to back them up and restore them.

## Editing

Questions are in the `DATA` array in `index.html`. Each one is:

```js
["leetcode-slug", "Title", "E" | "M" | "H", leetcodeNumber, "M" /* must-do */ + "U" /* unique gem */]
```

For a GeeksforGeeks question, start the slug with `gfg-` and use `0` as the number. Never rename a slug: saved ticks are stored by slug.

A topic's `s` list names its sub-patterns in order: `["Name", "One-line hint", how many questions]`. The counts must add up to the topic's questions.

`CN` lists the companies and `CO` says which ones each question has. The comment above `CO` says where they come from.

Push to `main` and the site updates. To run it locally, open `index.html`.
