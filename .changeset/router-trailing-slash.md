---
"@chialab/synapse": minor
---

Add the `trailingSlash` option to `Router` (and the `trailingSlash` property to `App`): when set, the URLs end with a slash (`/users/` instead of `/users`), for static hosts that serve `users/index.html` only at `users/`. Pathnames with a file extension and hash based bases are left as they are, and the routes still match the paths without the slash.
