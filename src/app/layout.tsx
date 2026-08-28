import type { Metadata } from "next";
import { Geist, Geist_Mono, Press_Start_2P, Baloo_2, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import { DEFAULT_THEME, STORAGE_KEY } from "@/lib/theme-constants";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// 테마별 제목용 폰트 — 실제로 쓰는 테마의 폰트만 CSS에서 골라 쓰지만,
// 전환 시 깜빡임 없이 즉시 바뀌도록 전부 미리 로드해둔다.
const fontPixel = Press_Start_2P({ variable: "--font-pixel", weight: "400", subsets: ["latin"] });
const fontCute = Baloo_2({ variable: "--font-cute", subsets: ["latin"] });
const fontSoft = Plus_Jakarta_Sans({ variable: "--font-soft", subsets: ["latin"] });
const fontBold = Space_Grotesk({ variable: "--font-bold-display", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "동명대 알쓸캠잡",
  description: "동명대학교 학생 일정 허브 · 학사·행사/모집·공모전·취업·교내채용·국제교류 소식 모아보기",
};

// 저장된 테마를 첫 페인트 전에 <html>에 적용해서, 새로고침할 때 기본 테마로
// 잠깐 보였다가 바뀌는 깜빡임이 없게 한다(다크모드 토글에서 흔히 쓰는 패턴).
const noFlashThemeScript = `
(function () {
  try {
    var theme = window.localStorage.getItem(${JSON.stringify(STORAGE_KEY)});
    if (theme && theme !== ${JSON.stringify(DEFAULT_THEME)}) {
      document.documentElement.setAttribute("data-theme", theme);
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} ${fontPixel.variable} ${fontCute.variable} ${fontSoft.variable} ${fontBold.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: noFlashThemeScript }} />
      </head>
      <body className="hero-surface flex min-h-full flex-col">
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
