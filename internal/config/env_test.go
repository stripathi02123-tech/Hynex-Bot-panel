package config

import (
	"net/url"
	"testing"
)

func TestEnvPrefersHynexcloudAndFallsBackToLegacy(t *testing.T) {
	t.Setenv("HYNEXCLOUD_TEST_EXAMPLE", "")
	t.Setenv("MECHON_TEST_EXAMPLE", "")
	if got := Env("TEST_EXAMPLE", "default"); got != "default" {
		t.Fatalf("default = %q", got)
	}
	t.Setenv("MECHON_TEST_EXAMPLE", "legacy")
	if got := Env("TEST_EXAMPLE", "default"); got != "legacy" {
		t.Fatalf("legacy = %q", got)
	}
	t.Setenv("HYNEXCLOUD_TEST_EXAMPLE", "current")
	if got := Env("TEST_EXAMPLE", "default"); got != "current" {
		t.Fatalf("current = %q", got)
	}
}

func TestEmbeddedSessionsAreOptInOutsideLocalhost(t *testing.T) {
	for _, raw := range []string{"http://localhost:5173", "http://127.0.0.1:5173", "http://[::1]:5173"} {
		u, _ := url.Parse(raw)
		if !(Panel{PublicURL: u}).AllowsEmbeddedSessions() {
			t.Fatalf("localhost should allow embedded sessions: %s", raw)
		}
	}
	u, _ := url.Parse("https://panel.example.com")
	if (Panel{PublicURL: u}).AllowsEmbeddedSessions() || !(Panel{PublicURL: u, EmbeddedSessions: true}).AllowsEmbeddedSessions() {
		t.Fatal("remote embedded sessions must be explicitly enabled")
	}
	t.Setenv("HYNEXCLOUD_DATABASE_URL", "postgres://example")
	t.Setenv("HYNEXCLOUD_SECRET_KEY", "example")
	t.Setenv("HYNEXCLOUD_PUBLIC_URL", "https://panel.example.com")
	t.Setenv("HYNEXCLOUD_EMBEDDED_SESSIONS", "true")
	if cfg, err := LoadPanel(); err != nil || !cfg.AllowsEmbeddedSessions() {
		t.Fatalf("explicit opt-in: %+v %v", cfg, err)
	}
}

func TestPanelPublicURLMustBeAnOrigin(t *testing.T) {
	t.Setenv("HYNEXCLOUD_DATABASE_URL", "postgres://example")
	t.Setenv("HYNEXCLOUD_SECRET_KEY", "example")
	for _, raw := range []string{"https://panel.example.com", "http://localhost:5173/"} {
		t.Setenv("HYNEXCLOUD_PUBLIC_URL", raw)
		if cfg, err := LoadPanel(); err != nil || cfg.PublicURL.Path != "" {
			t.Fatalf("valid origin %q: %+v %v", raw, cfg, err)
		}
	}
	for _, raw := range []string{"https://panel.example.com/path", "https://user@panel.example.com", "https://panel.example.com?query=1", "https://panel.example.com/#fragment", "https://panel.example.com/#", "javascript:alert(1)"} {
		t.Setenv("HYNEXCLOUD_PUBLIC_URL", raw)
		if _, err := LoadPanel(); err == nil {
			t.Fatalf("invalid origin accepted: %q", raw)
		}
	}
}
