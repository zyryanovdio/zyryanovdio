#!/bin/sh
set -eu
cd "$(dirname "$0")"
(
  cd go-example
  go vet ./...
  go test -race -count=20 ./...
  GOOS=js GOARCH=wasm go build -trimpath -buildvcs=false -ldflags="-s -w" -o ../docs/inbox.wasm ./cmd/wasm
  cp "$(go env GOROOT)/lib/wasm/wasm_exec.js" ../docs/
  cp "$(go env GOROOT)/LICENSE" ../docs/Go-LICENSE.txt
)
node --test example/*.test.ts
