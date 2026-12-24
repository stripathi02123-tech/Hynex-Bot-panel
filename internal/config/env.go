package config

import (
	"os"
	"strings"
)

// Env reads Hynexcloud configuration. The old prefix is accepted for existing installations.
func Env(key, fallback string) string {
	if value := os.Getenv("HYNEXCLOUD_" + key); value != "" {
		return value
	}
	if value := os.Getenv("MECHON_" + key); value != "" {
		return value
	}
	return fallback
}

func envBool(key string) bool {
	return strings.EqualFold(Env(key, "false"), "true")
}
