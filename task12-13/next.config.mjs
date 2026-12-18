/** @type {import('next').NextConfig} */
const nextConfig = {
  // better-sqlite3 — нативный модуль, его нельзя «склеивать» в бандл
  serverExternalPackages: ['better-sqlite3'],
};

export default nextConfig;
