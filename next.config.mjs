/** @type {import('next').NextConfig} */
const nextConfig = {
  // Os arquivos enviados pelo chat agora são servidos a partir de
  // public/uploads, então não precisamos mais liberar domínios
  // externos para o componente <Image>.
};

export default nextConfig;
