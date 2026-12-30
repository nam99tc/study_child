#!/usr/bin/env bash
# Packs dist/ into the Windows installer and the portable exe.
# Usage: desktop/build.sh            (dist/ -> release/)
#        DIST_DIR=... OUT_DIR=... desktop/build.sh
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
dist="${DIST_DIR:-$here/../dist}"
out="${OUT_DIR:-$here/../release}"

fail() { echo "ERROR: $*" >&2; exit 1; }
for tool in go makensis node sha256sum; do
  command -v "$tool" >/dev/null || fail "$tool is not installed"
done
[ -s "$dist/index.html" ] || fail "$dist/index.html not found, run: npm run build"

version="$(node -p 'require(process.argv[1]).version' "$here/../package.json")"
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || fail "package.json version must look like 1.2.3, got: $version"

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
cp -r "$here"/{go.mod,shell,mkres,icon,installer.nsi} "$here"/*.go "$work/"
mkdir "$work/site"
cp -rp "$dist/." "$work/site/"
cd "$work"

# The same dist/ gives the same bytes: the stamp comes from the web build, not from the clock.
stamp="$(stat -c %Y site/index.html)"
build="$( (cd site && find . -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum; cat "$here"/*.go "$here"/shell/*) | sha256sum | cut -c1-16)"
export SOURCE_DATE_EPOCH="$stamp" GOTOOLCHAIN=local GOFLAGS=-buildvcs=false CGO_ENABLED=0 GOWORK=off

go vet ./...
go test ./...
go run ./mkres icon/icon.ico "$version" resources_windows_amd64.syso
GOOS=windows GOARCH=amd64 go build -trimpath \
  -ldflags "-s -w -buildid= -H windowsgui -X main.version=$version -X main.build=$build -X main.stamp=$stamp" \
  -o DoiCunTiengAnh.exe .
touch -d "@$stamp" DoiCunTiengAnh.exe

makensis -V2 -WX -INPUTCHARSET UTF8 -DVERSION="$version" -DEXE=DoiCunTiengAnh.exe -DOUT=packed.exe installer.nsi

mkdir -p "$out"
cp packed.exe "$out/DoiCunTiengAnh-Setup.exe"
cp DoiCunTiengAnh.exe "$out/DoiCunTiengAnh-Portable.exe"
# Old Notepad needs the BOM and CRLF.
{ printf '\xEF\xBB\xBF'; sed 's/$/\r/' "$here/HUONG-DAN.txt"; } >"$out/HUONG-DAN.txt"

echo "Done: version $version, build $build"
ls -l "$out"
