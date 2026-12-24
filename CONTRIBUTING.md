# Contributing to Querymancer

Thank you for helping. Small, focused changes are the easiest to review.

## Where does it belong?

Querymancer is a fork of [DBX](https://github.com/t8y2/dbx) and takes its new versions from there.

- **The look, the home screen, the packages, or anything only in Querymancer:** here.
- **A database driver or an engine feature that is also broken in DBX:** a fix in DBX helps both projects. Tell us as well, so we can pick it up.

[FORK.md](FORK.md) says which files are ours. Changing few of DBX's files keeps the next DBX version easy to merge.

## Report a bug

Use the bug form. Say which database and version you use, what you did, what happened, and what you expected.
**Settings → About** has a button that copies the version and system details. Leave out passwords, addresses and private data.

For a security problem, follow [SECURITY.md](SECURITY.md) instead.

## Change something

1. For anything larger than a small fix, open an issue first so we agree on the idea.
2. Fork the repository and make a branch from `main`.
3. Start the app with `make`. The [README](README.md#build-it-yourself) lists what you need.
4. Run the checks that match your change:

   ```bash
   pnpm typecheck
   pnpm lint
   pnpm test
   make cargo-check-fast
   ```

5. Open a pull request that says what changed and how you checked it. Add a screenshot if the screen looks different.

For anything visible, check both the light and the dark theme.

## Where things are

| Path | What it is |
| --- | --- |
| `apps/desktop/src/` | The interface (Vue and TypeScript) |
| `apps/desktop/src/components/querymancer/`, `styles/querymancer.css` | Our screens and look |
| `src-tauri/` | The desktop program (Rust, Tauri) |
| `crates/` | Database engines and shared logic (Rust) |
| `agents/` | Drivers that run as separate programs |

By contributing you agree that your work is published under the [Apache License 2.0](LICENSE).
