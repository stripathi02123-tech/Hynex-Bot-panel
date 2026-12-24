package config

import "testing"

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
