import "./globals.css";

export const metadata = {
  title: "o cantinho — chat",
  description: "Um chat simples para conversar, mandar figurinhas e arquivos."
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
