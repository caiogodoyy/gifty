/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["@libsql/client", "bcryptjs"],
  // não deixa o Next gerar nem alterar AGENTS.md
  agentRules: false,
  experimental: { agentUpgrade: false },
};
export default nextConfig;
