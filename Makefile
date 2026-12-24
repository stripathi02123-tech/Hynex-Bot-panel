# Common tasks. `make build` produces bin/hynexcloud with the web UI embedded.

DATABASE_URL ?= postgres:///hynexcloud_dev
TEST_DATABASE_URL ?= postgres:///hynexcloud_test
# Fixed key for local development only. Real installs generate their own with `hynexcloud keygen`.
DEV_SECRET_KEY ?= ZGV2LW9ubHktbWVjaG9uLXNlY3JldC1rZXktMzJieXQ=
DEV_ENV = HYNEXCLOUD_DATABASE_URL="$(DATABASE_URL)" HYNEXCLOUD_SECRET_KEY="$(DEV_SECRET_KEY)" HYNEXCLOUD_DATA_DIR=./data

.PHONY: build web panel run dev-panel dev-web seed test generate

build: web panel

web:
	cd web && pnpm install --frozen-lockfile && pnpm build

panel:
	CGO_ENABLED=0 go build -trimpath -o bin/hynexcloud ./cmd/hynexcloud

# The built panel with its embedded UI on http://localhost:8080 (run `make web` first).
run:
	$(DEV_ENV) HYNEXCLOUD_PUBLIC_URL=http://localhost:8080 go run ./cmd/hynexcloud serve

# Two terminals for development: the API on :8080 and Vite on :5173 (which proxies /api).
dev-panel:
	$(DEV_ENV) HYNEXCLOUD_PUBLIC_URL=http://localhost:5173 go run ./cmd/hynexcloud serve

dev-web:
	cd web && pnpm dev

# Local dev admin. Development only: never use these on a real install.
DEV_ADMIN_EMAIL ?= admin@hynexcloud.test
DEV_ADMIN_PASSWORD ?= dev-password-123

seed:
	@echo "$(DEV_ADMIN_PASSWORD)" | $(DEV_ENV) HYNEXCLOUD_PUBLIC_URL=http://localhost:5173 \
		go run ./cmd/hynexcloud init --email $(DEV_ADMIN_EMAIL) --name "Dev Admin" --password-stdin \
		|| echo "(an admin already exists in $(DATABASE_URL); sign in with $(DEV_ADMIN_EMAIL) / $(DEV_ADMIN_PASSWORD))"

# Integration tests wipe and reuse TEST_DATABASE_URL.
test:
	HYNEXCLOUD_TEST_DATABASE_URL="$(TEST_DATABASE_URL)" go test ./...
	cd web && pnpm test && pnpm exec tsc -b

generate:
	sqlc generate
