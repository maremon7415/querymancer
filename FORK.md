# Sinduk, a fork of DBX

Sinduk is built on [DBX](https://github.com/t8y2/dbx) (forked at v0.6.84, commit 5ed990e84) under the Apache License 2.0.
`LICENSE` and `NOTICE` stay in place. Every changed file is listed by `git diff --name-only 5ed990e84`.
"DBX" and its logo belong to their owners; this app uses its own name, logo and icons.

## What is different

- **Look:** everything hangs off `html.theme-sinduk` in `apps/desktop/src/styles/sinduk.css`, plus the components in
  `apps/desktop/src/components/sinduk/`. DBX's own palettes still work and can be picked in Settings.
- **Name:** `brandMessages()` in `apps/desktop/src/i18n/index.ts` renames DBX to Sinduk while the texts load, so upstream's
  language files merge cleanly. New texts live in `apps/desktop/src/i18n/sinduk.ts`.
- **Identity:** the app id is `io.github.sinduk.desktop`, so data is kept apart from an installed DBX.
- **Updates are off:** an update check never contacts DBX and always says "up to date", and the app hides its own
  update choices and DBX's release list (`apps/desktop/src/lib/app/appUpdatesEnabled.ts`). Turn it back on only with our own release feed and
  signing key, otherwise DBX's packages would replace this app.

## What still comes from DBX

- Database drivers (JDBC), plugins and the DBX MCP server are downloaded from DBX's servers.
- On Windows 7 the installer sends people to the DBX download, because there is no Sinduk build for it.
- The keyring service name, the `dbx://` link scheme and the `DBX_*` environment names are unchanged, because those
  downloads depend on them.

## Building it

```bash
pnpm build
cargo build -p dbx --features custom-protocol --config 'profile.dev.package.dbx.debug-assertions=false'
```

The app is then `target/debug/dbx`. Without the `--config` part it warns "Failed to load saved connections" at startup, because
a debug backend and a production frontend store open tabs under different names. `pnpm tauri dev` and release builds are fine.
A release build needs more memory: with 8 jobs it passed 13 GB in total, so on a 16 GB machine use fewer jobs (`-j 2`, not tried yet).

## Taking a new DBX version

```bash
git fetch upstream --tags
git merge upstream/main
```

Then check that `src-tauri/tauri.conf.json` still has our id and empty updater endpoints.

`pnpm typecheck` needs `NODE_OPTIONS=--max-old-space-size=8192`. If it dies with "Maximum call stack size exceeded", that is the
compiler running out of stack, not a type error: run it again, or run `vue-tsc` with `node --stack-size=3900`.
