import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page here is per-user (reads the session cookie), so pages render at request time.
  serverExternalPackages: ["@electric-sql/pglite"],
  // Lesson Markdown is read from disk at request time; ship it with the server bundle.
  outputFileTracingIncludes: { "/**": ["./content/lessons/**", "./content/quizzes/**"] },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
