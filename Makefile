.PHONY: setup build install test demo web-setup web-dev web-build web-test site-test

PREFIX ?= $(HOME)/.local

setup:
	npm ci --prefix analyzer --ignore-scripts --no-audit --no-fund
	go mod download

# Keep the helper beside the executable; do not distribute just the Go binary.
build:
	mkdir -p dist/analyzer
	go build -o dist/patchbot ./cmd/patchbot
	cp -R analyzer/src dist/analyzer/
	cp analyzer/package.json analyzer/package-lock.json dist/analyzer/
	npm ci --prefix dist/analyzer --ignore-scripts --no-audit --no-fund

install: build
	sh scripts/install.sh "$(PREFIX)"

test:
	go test ./...
	npm test --prefix analyzer

# Findings are expected: the demo exits 1, not 0. Do not hide code 2 failures.
demo:
	mkdir -p dist
	go build -o dist/demo ./cmd/demo
	./dist/demo; code=$$?; test $$code -eq 1

# Browser report viewer; reads saved JSON reports locally.
web-setup:
	npm ci --prefix web --ignore-scripts --no-audit --no-fund

web-dev:
	npm run dev --prefix web

web-build:
	npm run build --prefix web

web-test:
	npm test --prefix web

# Static landing page checks (links, images, contact form); no dependencies.
site-test:
	node --test scripts/check-site.test.mjs
