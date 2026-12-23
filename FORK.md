# Sinduk, a fork of DBX

Sinduk is built on [DBX](https://github.com/t8y2/dbx) (forked at v0.6.84, commit 5ed990e84) under the Apache License 2.0.
`LICENSE` and `NOTICE` stay in place. Every changed file is listed by `git diff --name-only 5ed990e84`.
"DBX" and its logo belong to their owners; this app uses its own name, logo and icons.

## What is different

- **Look:** everything hangs off `html.theme-sinduk` in `apps/desktop/src/styles/sinduk.css`, plus the components in
  `apps/desktop/src/components/sinduk/`. DBX's own palettes still work and can be picked in Settings.
- **Name:** `brandMessages()` in `apps/desktop/src/i18n/index.ts` renames DBX to Sinduk while the texts load, so upstream's
  language files merge cleanly. New texts live in `apps/desktop/src/i18n/sinduk.ts`.
- **Identity:** the app id is `io.github.sinduk.desktop` and the program is `sinduk`, so it installs beside DBX and keeps its data apart.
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

### Release build and Linux packages

On a 16 GB computer, cap the memory so the build cannot starve other programs, and leave link time optimization off:

```bash
export CARGO_PROFILE_RELEASE_LTO=off CARGO_PROFILE_RELEASE_CODEGEN_UNITS=16
pnpm build
mkdir -p target/release && cc -O2 -c src-tauri/linux/old-glibc-math.c -o target/release/old-glibc-math.o
systemd-run --user --scope -p MemoryMax=5G -p MemorySwapMax=5G cargo rustc --release -j 2 -p dbx --bin dbx --features custom-protocol -- \
  -C link-arg=$PWD/target/release/old-glibc-math.o -C link-arg=-Wl,--wrap=sinh,--wrap=cosh
```

The last line keeps the program working on Ubuntu 24.04 and Debian 13 when it is built on a newer system; `old-glibc-math.c` says why.

Then the packages, without downloading anything new after the first time:

```bash
ln -f target/release/dbx target/release/sinduk
pnpm tauri bundle --bundles deb,rpm,appimage
cd src-tauri/linux/arch && BUILDDIR=/tmp/sinduk-pkg PKGDEST=../../../target/release/bundle/arch makepkg -f
```

The .deb and .rpm need glibc 2.38 or newer. The AppImage also carries this computer's WebKit, so it only runs on systems as new as the
one that built it. An AppImage for older systems comes from the GitHub build below, which uses Ubuntu 22.04.

### Mac and Windows

These need their own system, so they are built on GitHub: open Actions there and run "Sinduk installers" by hand. It has never run yet.
A private repository uses the free monthly credit, so it builds only Linux, Windows and Apple Silicon; the workflow says how to add Intel Macs.
The packages are unsigned: macOS and Windows will warn on first start until we have signing certificates.

## Taking a new DBX version

```bash
git fetch upstream --tags
git merge upstream/main
```

Then check that `src-tauri/tauri.conf.json` still has our id and empty updater endpoints.

`pnpm typecheck` needs `NODE_OPTIONS=--max-old-space-size=8192`. If it dies with "Maximum call stack size exceeded", that is the
compiler running out of stack, not a type error: run it again, or run `vue-tsc` with `node --stack-size=3900`.
