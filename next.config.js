/** @type {import('next').NextConfig} */
const nextConfig = {
  // Site 100% estático: "npm run build" gera a pasta "out", pronta para publicar
  // no GitHub Pages (ou em qualquer hospedagem de arquivos estáticos).
  output: 'export',
  // O otimizador de imagens do Next precisa de um servidor; no export estático
  // as imagens são entregues como estão.
  images: { unoptimized: true },
  // O Next 16 cria/atualiza um AGENTS.md na raiz (instruções para assistentes de IA)
  // a cada "next dev". Desativado para não adicionar ao repositório um arquivo
  // que ninguém pediu. Para reativar, apague as duas linhas abaixo.
  agentRules: false,
  experimental: { agentUpgrade: false },
}

module.exports = nextConfig
