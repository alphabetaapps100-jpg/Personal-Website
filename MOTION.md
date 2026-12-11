# Motion and interaction layer

This is an optional dependency-free enhancement for the existing portfolio homepage. The original HTML was not changed because there may be unpublished local edits.

After pulling the latest commit, add these two lines before the closing `</head>` tag in index.html:

```html
<link rel="stylesheet" href="motion.css">
<script src="motion.js" defer></script>
```

Save, preview locally, then commit and sync. The layer uses the existing portfolio selectors, keeps the original text and links, and respects reduced-motion preferences. It includes a staggered opening, section reveals, animated career metrics, scroll progress, active navigation, grant bars, manuscript filters, software search and a back-to-top button.

No external libraries, tracking, credentials or application repository access are required. Remove the two references to disable the enhancements.