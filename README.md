# hebrew-rtl

A Claude Code mod that fixes the direction of mixed Hebrew and English text.

- Every line that contains Hebrew reads right to left, even when it opens with an English word or a number.
- English terms inside a Hebrew sentence stay in one piece and in their place (Unicode isolates), so punctuation and parentheses stop jumping.
- Lists, headings, quotes and table cells are handled; code blocks, inline code and links are left untouched.
- Claude is also told to write mixed Hebrew and English cleanly: Hebrew first, English terms in parentheses.

Type `/rtl` to turn it off or on again.

## Install

```
/plugin install hebrew-rtl --marketplace nbeller100-collab/hebrew-rtl
```

Answer `y` to add the marketplace, then pick a scope (user scope makes it work in every project).
