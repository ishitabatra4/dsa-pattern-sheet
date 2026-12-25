# Pattern DSA Sheet

LeetCode questions for placement prep, grouped by pattern in learning order.

**Live:** https://ishitabatra4.github.io/dsa-pattern-sheet/

It is one static page: no build step, server or account. Ticks are saved in each visitor's browser, and the footer has buttons to back them up and restore them.

## Editing

Questions are in the `DATA` array in `index.html`. Each one is:

```js
["leetcode-slug", "Title", "E" | "M" | "H", leetcodeNumber, "M" /* must-do */ + "U" /* unique gem */]
```

Push to `main` and the site updates. To run it locally, open `index.html`.
