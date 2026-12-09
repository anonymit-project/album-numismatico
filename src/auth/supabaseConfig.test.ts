import { describe, expect, it } from "vitest";
import { readSupabaseConfiguration } from "./supabaseConfig";

describe("Supabase configuration", () => {
  it("reports an explicit unconfigured state when both values are absent", () => {
    expect(readSupabaseConfiguration({})).toEqual({ status: "unconfigured" });
  });

  it("rejects partial configuration", () => {
    expect(
      readSupabaseConfiguration({ url: "https://example.supabase.co" }),
    ).toMatchObject({ status: "invalid" });
  });

  it("accepts HTTPS URLs and a public client key", () => {
    expect(
      readSupabaseConfiguration({
        url: "https://example.supabase.co/",
        publishableKey: "sb_publishable_example",
      }),
    ).toEqual({
      status: "configured",
      url: "https://example.supabase.co",
      publishableKey: "sb_publishable_example",
    });
  });

  it("allows local Supabase development over HTTP", () => {
    expect(
      readSupabaseConfiguration({
        url: "http://127.0.0.1:54321",
        publishableKey: "local-anon-key",
      }),
    ).toMatchObject({ status: "configured" });
  });

  it("rejects insecure remote URLs", () => {
    expect(
      readSupabaseConfiguration({
        url: "http://example.supabase.co",
        publishableKey: "sb_publishable_example",
      }),
    ).toMatchObject({ status: "invalid" });
  });

  it("rejects secret keys in the browser configuration", () => {
    expect(
      readSupabaseConfiguration({
        url: "https://example.supabase.co",
        publishableKey: "sb_secret_do_not_use",
      }),
    ).toMatchObject({ status: "invalid" });
  });

  it("rejects legacy service_role JWTs", () => {
    const payload = btoa(JSON.stringify({ role: "service_role" }))
      .replace(/=/g, "")
      .replace(/\+/g, "-")
      .replace(/\//g, "_");
    expect(
      readSupabaseConfiguration({
        url: "https://example.supabase.co",
        publishableKey: `header.${payload}.signature`,
      }),
    ).toMatchObject({ status: "invalid" });
  });
});
