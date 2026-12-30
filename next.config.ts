import type { NextConfig } from "next";

import { getSecurityHeaders } from "./src/lib/security-headers";

const securityHeaders = getSecurityHeaders({
  // Vazias contam como ausentes, como em `src/lib/env.ts`.
  apiUrl: process.env.NEXT_PUBLIC_API_URL?.trim() || undefined,
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || undefined,
  isDevelopment: process.env.NODE_ENV === "development",
});

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: () => [{ source: "/:path*", headers: securityHeaders }],
};

export default nextConfig;
