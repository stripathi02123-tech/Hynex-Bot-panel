// Package config reads the panel's settings from the environment. There is no config file.
package config

import (
	"errors"
	"fmt"
	"net"
	"net/url"
	"strings"
)

type Panel struct {
	Listen           string   // HYNEXCLOUD_LISTEN, default ":8080"
	DatabaseURL      string   // HYNEXCLOUD_DATABASE_URL, required
	PublicURL        *url.URL // HYNEXCLOUD_PUBLIC_URL, required: where browsers reach the panel
	TrustProxy       bool     // HYNEXCLOUD_TRUST_PROXY: take the client IP from X-Forwarded-For
	SecretKey        string   // HYNEXCLOUD_SECRET_KEY, required: encrypts bot secrets at rest
	DataDir          string   // HYNEXCLOUD_DATA_DIR, default "./data": uploaded artifacts live here
	EmbeddedSessions bool     // HYNEXCLOUD_EMBEDDED_SESSIONS: allow session fallback for trusted previews
}

func LoadPanel() (Panel, error) {
	c := Panel{
		Listen:           Env("LISTEN", ":8080"),
		DatabaseURL:      Env("DATABASE_URL", ""),
		TrustProxy:       envBool("TRUST_PROXY"),
		SecretKey:        Env("SECRET_KEY", ""),
		DataDir:          Env("DATA_DIR", "./data"),
		EmbeddedSessions: envBool("EMBEDDED_SESSIONS"),
	}
	var errs []error
	if c.DatabaseURL == "" {
		errs = append(errs, errors.New("HYNEXCLOUD_DATABASE_URL is required"))
	}
	if c.SecretKey == "" {
		errs = append(errs, errors.New("HYNEXCLOUD_SECRET_KEY is required (generate one with `hynexcloud keygen`)"))
	}
	raw := strings.TrimSpace(Env("PUBLIC_URL", ""))
	if raw == "" {
		errs = append(errs, errors.New("HYNEXCLOUD_PUBLIC_URL is required (e.g. https://panel.example.com)"))
	} else if u, err := url.Parse(raw); err != nil || (u.Scheme != "http" && u.Scheme != "https") || u.Host == "" || u.User != nil || (u.Path != "" && u.Path != "/") || u.RawQuery != "" || u.ForceQuery || u.Fragment != "" || strings.Contains(raw, "#") {
		errs = append(errs, fmt.Errorf("HYNEXCLOUD_PUBLIC_URL %q must be an http(s) origin without credentials, a path, query or fragment", raw))
	} else {
		u.Path = ""
		c.PublicURL = u
	}
	return c, errors.Join(errs...)
}

// Origin is the scheme://host[:port] browsers send in the Origin header.
func (c Panel) Origin() string { return c.PublicURL.Scheme + "://" + c.PublicURL.Host }

// SecureCookies is on whenever the panel is served over HTTPS.
func (c Panel) SecureCookies() bool { return c.PublicURL.Scheme == "https" }

// AllowsEmbeddedSessions enables the explicit browser fallback only for local development or trusted previews.
func (c Panel) AllowsEmbeddedSessions() bool {
	if c.EmbeddedSessions {
		return true
	}
	if c.PublicURL == nil {
		return false
	}
	host := c.PublicURL.Hostname()
	ip := net.ParseIP(host)
	return strings.EqualFold(host, "localhost") || (ip != nil && ip.IsLoopback())
}
