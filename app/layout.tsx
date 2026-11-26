import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "跑馬燈管理｜湧健康",
  description: "湧健康口腔生態平衡網站公告管理。",
  icons: {
    icon: "/assets/logo-nav.webp",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}
