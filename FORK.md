# Querymancer, a fork of DBX

Querymancer is built on [DBX](https://github.com/t8y2/dbx) (forked at v0.6.84, commit 5ed990e84) under the Apache License 2.0.
`LICENSE` and `NOTICE` stay in place. Every changed file is listed by `git diff --name-only 5ed990e84`.
"DBX" and its logo belong to their owners; this app uses its own name, logo and icons.

## What is different

- **Look:** everything hangs off `html.theme-querymancer` in `apps/desktop/src/styles/querymancer.css`, plus the components in
  `apps/desktop/src/components/querymancer/`. DBX's own palettes still work and can be picked in Settings.
- **Name:** `brandMessages()` in `apps/desktop/src/i18n/index.ts` renames DBX to Querymancer while the texts load, so upstream's
  language files merge cleanly. New texts live in `apps/desktop/src/i18n/querymancer.ts`.
- **Identity:** the app id is `io.github.maremon7415.querymancer` and the program is `querymancer`, so it installs beside DBX and keeps its data apart.
- **Updates are off:** an update check never contacts DBX and always says "up to date", and the app hides its own
  update choices and DBX's release list (`apps/desktop/src/lib/app/appUpdatesEnabled.ts`). Turn it back on only with our own release feed and
  signing key, otherwise DBX's packages would replace this app.
- **No sponsors:** DBX offers its sponsors' AI services in Settings. That list is empty here (`AI_PROVIDER_PARTNER_PRESETS`).
- **No install reports:** DBX tells its server about every plugin install, with a random id for the computer. We removed that code.
- **No DBX documents, website or automation:** `docs/`, `examples/`, the store listings under `deploy/` and nearly all of `.github/` are gone.

## What still comes from DBX

- Database drivers (JDBC), plugins and the DBX MCP server are downloaded from DBX's servers. A few seconds after each start the app
  asks DBX's servers, GitHub and npm for newer versions of them (`runUpdateNotificationChecks` in `App.vue`).
- The Windows messages for a missing or old WebView2 (`src-tauri/src/startup_messages.rs`) still say DBX and point to DBX's download page.
- Parts of the program keep their DBX names in the code (`crates/dbx-*`, `packages/`, `agents/`, `plugins/`), and so do their technical notes.
- `flake.nix` (Nix) and the web version (`crates/dbx-web`, `deploy/Dockerfile`) are DBX's. We have not built or tried them.
- On Windows 7 the installer sends people to the DBX download, because there is no Querymancer build for it.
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
ln -f target/release/dbx target/release/querymancer
pnpm tauri bundle --bundles deb,rpm,appimage
cd src-tauri/linux/arch && BUILDDIR=/tmp/querymancer-pkg PKGDEST=../../../target/release/bundle/arch makepkg -f
```

Set `NO_STRIP=true` for the AppImage, because its tools cannot strip libraries from a new Arch Linux. Tauri's GTK step also fails there when
`/usr/lib/gdk-pixbuf-2.0` does not exist; then put the new program into an unpacked older AppImage and pack that again.

The .deb and .rpm need glibc 2.38 or newer. The AppImage also carries this computer's WebKit, so it only runs on systems as new as the
one that built it. An AppImage for older systems comes from the GitHub build below, which uses Ubuntu 22.04.

### Windows installer on Linux

Microsoft's `nmake` does not run here, so OpenSSL is compiled first, from the same source crate, with the target in `src-tauri/windows/cross`.
Needed: Rust 1.97.1 with `rust-std-x86_64-pc-windows-msvc`, cargo-xwin, makensis, clang, lld and llvm. cargo-xwin downloads Microsoft's
C runtime and Windows SDK, which means accepting the Visual Studio Build Tools licence. `RAYON_NUM_THREADS=2` makes its unpacking several times faster.

```bash
export XWIN_CACHE_DIR=~/.cache/cargo-xwin XWIN_ARCH=x86_64 && RAYON_NUM_THREADS=2 cargo xwin cache xwin
export XWIN=$XWIN_CACHE_DIR/xwin OPENSSL=$PWD/target/openssl-win
cp -r ~/.cargo/registry/src/*/openssl-src-300.*/openssl target/openssl-src
cp src-tauri/windows/cross/50-clang-msvc.conf target/openssl-src/Configurations/
(cd target/openssl-src && perl ./Configure clang-msvc-x64 --prefix=$OPENSSL no-shared no-module no-tests no-apps no-docs no-engine \
  no-capieng no-async no-uplink no-ssl3 no-weak-ssl-ciphers no-camellia no-idea no-seed && make -j6 build_libs &&
  mkdir -p $OPENSSL/lib && cp -r include $OPENSSL/ && cp libssl.a $OPENSSL/lib/libssl.lib && cp libcrypto.a $OPENSSL/lib/libcrypto.lib)
export CARGO_TARGET_DIR=$PWD/target/win CARGO_PROFILE_RELEASE_LTO=off CARGO_PROFILE_RELEASE_CODEGEN_UNITS=16 AWS_LC_SYS_PREBUILT_NASM=1
export STATIC_VCRUNTIME=true OPENSSL_NO_VENDOR=1 OPENSSL_STATIC=1 OPENSSL_LIBS=libssl:libcrypto X86_64_PC_WINDOWS_MSVC_OPENSSL_DIR=$OPENSSL
cargo xwin build --release -j 2 --target x86_64-pc-windows-msvc -p dbx --features custom-protocol
ln -f target/win/x86_64-pc-windows-msvc/release/{dbx,querymancer}.exe
pnpm tauri bundle --target x86_64-pc-windows-msvc --bundles nsis
```

`STATIC_VCRUNTIME` builds Microsoft's C runtime in; without it the app does not start on a Windows that lacks `VCRUNTIME140.dll`.
Tauri clears `NSISDIR`, so a makensis outside `/usr` needs a small wrapper script that sets it. The first bundle downloads Tauri's 34 KB
`nsis_tauri_utils.dll`. The installer tests in `scripts/windows-installer.test.mjs` only run on Windows.

### Mac and Windows on GitHub

These need their own system, so they are built on GitHub: open Actions there and run "Querymancer installers" by hand. It has never run yet.
A private repository uses the free monthly credit, so it builds only Linux, Windows and Apple Silicon; the workflow says how to add Intel Macs.
The packages are unsigned: macOS and Windows will warn on first start until we have signing certificates.

## Taking a new DBX version

```bash
git remote add upstream https://github.com/t8y2/dbx.git   # only the first time
git fetch upstream --tags
git merge --no-commit upstream/main
git rm -rqf --ignore-unmatch docs examples .github && git checkout HEAD -- .github README.md CONTRIBUTING.md SECURITY.md
```

The app needs two files from DBX's `docs/public/` while it compiles. Ours are in `src-tauri/installers/`; copy newer versions there with
`git show upstream/main:docs/public/install-mcp.sh`, and the same for `.ps1`.

The last line drops the documents and automation that DBX changed and keeps ours. Resolve what is left and commit. Then check that `src-tauri/tauri.conf.json` still has our id and empty updater endpoints.

`pnpm typecheck` needs `NODE_OPTIONS=--max-old-space-size=8192`. If it dies with "Maximum call stack size exceeded", that is the
compiler running out of stack, not a type error: run it again, or run `vue-tsc` with `node --stack-size=3900`.
