"use client";

import type { EnvironmentInput } from "@/lib/validations/evidence";

function detectBrowser(ua: string): string {
  if (ua.includes("Edg/")) return "Microsoft Edge";
  if (ua.includes("Chrome/") && !ua.includes("Edg/")) return "Google Chrome";
  if (ua.includes("Firefox/")) return "Mozilla Firefox";
  if (ua.includes("Safari/") && !ua.includes("Chrome/")) return "Apple Safari";
  return "Unknown Browser";
}

function detectOS(ua: string): string {
  if (ua.includes("Windows")) return "Windows";
  if (ua.includes("Mac OS X")) return "macOS";
  if (ua.includes("Android")) return "Android";
  if (ua.includes("iPhone") || ua.includes("iPad")) return "iOS";
  if (ua.includes("Linux")) return "Linux";
  return "Unknown OS";
}

function detectDeviceType(ua: string): string {
  if (/Tablet|iPad/i.test(ua)) return "Tablet";
  if (/Mobi|Android|iPhone/i.test(ua)) return "Mobile";
  return "Desktop";
}

export function collectBrowserEnvironment(
  applicationVersion: string
): EnvironmentInput {
  if (typeof window === "undefined") {
    return {
      browser: "Unknown",
      operatingSystem: "Unknown",
      deviceType: "Desktop",
      screenResolution: "Unknown",
      pageUrl: "",
      applicationVersion,
    };
  }

  const ua = navigator.userAgent || "";
  const width = window.screen?.width ?? window.innerWidth;
  const height = window.screen?.height ?? window.innerHeight;

  return {
    browser: detectBrowser(ua),
    operatingSystem: detectOS(ua),
    deviceType: detectDeviceType(ua),
    screenResolution: `${width}x${height}`,
    pageUrl: window.location.href,
    applicationVersion,
  };
}
