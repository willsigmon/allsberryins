import { describe, expect, it } from "vitest";

import {
  evaluateTeamAttributionAuth,
  isTeamAttributionPath,
  stripSupportedLocalePrefix,
} from "@/lib/team-attribution-auth";

describe("team-attribution-auth", () => {
  it("strips en and es locale prefixes before matching team-attribution", () => {
    expect(stripSupportedLocalePrefix("/team-attribution")).toBe("/team-attribution");
    expect(stripSupportedLocalePrefix("/en/team-attribution")).toBe("/team-attribution");
    expect(stripSupportedLocalePrefix("/es/team-attribution")).toBe("/team-attribution");
    expect(stripSupportedLocalePrefix("/es/team-attribution/agents")).toBe(
      "/team-attribution/agents",
    );

    expect(isTeamAttributionPath("/team-attribution")).toBe(true);
    expect(isTeamAttributionPath("/en/team-attribution")).toBe(true);
    expect(isTeamAttributionPath("/es/team-attribution")).toBe(true);
    expect(isTeamAttributionPath("/es/team-attribution/report")).toBe(true);
    expect(isTeamAttributionPath("/team-attribution-guide")).toBe(false);
    expect(isTeamAttributionPath("/es/quote")).toBe(false);
  });

  it("fails closed in production when credentials are missing", () => {
    expect(
      evaluateTeamAttributionAuth({
        authorizationHeader: null,
        username: undefined,
        password: undefined,
        isProduction: true,
      }),
    ).toEqual({ status: "misconfigured" });
  });

  it("allows local development when credentials are unset", () => {
    expect(
      evaluateTeamAttributionAuth({
        authorizationHeader: null,
        username: undefined,
        password: undefined,
        isProduction: false,
      }),
    ).toEqual({ status: "allow", protected: false });
  });

  it("validates Basic Auth credentials in constant time", () => {
    const validHeader = `Basic ${btoa("erin:s3cret")}`;
    const wrongHeader = `Basic ${btoa("erin:wrong")}`;

    expect(
      evaluateTeamAttributionAuth({
        authorizationHeader: null,
        username: "erin",
        password: "s3cret",
        isProduction: true,
      }),
    ).toEqual({ status: "unauthorized" });

    expect(
      evaluateTeamAttributionAuth({
        authorizationHeader: wrongHeader,
        username: "erin",
        password: "s3cret",
        isProduction: true,
      }),
    ).toEqual({ status: "unauthorized" });

    expect(
      evaluateTeamAttributionAuth({
        authorizationHeader: validHeader,
        username: "erin",
        password: "s3cret",
        isProduction: true,
      }),
    ).toEqual({ status: "allow", protected: true });
  });
});
