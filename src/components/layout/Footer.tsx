import Link from "next/link";
import { Flame, Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer
      className="mt-16 border-t py-10 text-sm"
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: "var(--bg-card)",
      }}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFB703] text-[#141414]">
            <Flame className="h-5 w-5 fill-[#141414]" />
          </span>
          <div>
            <p className="font-display font-extrabold tracking-tight">
              EMBER YARD — Dark Luxury Grill Court
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              Шаурма на углях, смэш-бургеры, хот-доги, фри и электронная очередь
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[var(--text-muted)]">
          <Link href="/" className="hover:text-[#FFB703]">
            Меню
          </Link>
          <Link href="/ai-builder" className="hover:text-[#FFB703]">
            AI-Конструктор
          </Link>
          <Link href="/kiosk" className="hover:text-[#FFB703]">
            Киоск
          </Link>
          <Link href="/queue" className="hover:text-[#FFB703]">
            Табло очереди
          </Link>
          <Link href="/profile" className="hover:text-[#FFB703]">
            Профиль
          </Link>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FFB703]/15 px-2.5 py-1 text-[#FFB703]">
            <Sparkles className="h-3.5 w-3.5" />
            Gemini 3.1 Flash-Lite
          </span>
        </div>
      </div>
    </footer>
  );
}
