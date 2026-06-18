export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-20 border-t border-[var(--line)] px-4 pb-14 pt-10 text-[var(--sea-ink-soft)]">
      <div className="page-wrap flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
        <p className="m-0 text-sm">
          &copy; {year} Kiosk Creator Toolkit. Built for Sui Overflow 2026.
        </p>
        <p className="island-kicker m-0">
          创作者配置 Sui Kiosk 转售、版税和转移规则
        </p>
      </div>
    </footer>
  )
}
