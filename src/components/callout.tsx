import type { ReactNode } from 'react'

/* A note set apart from the prose: a flat card whose header bar holds an amber
   icon and the label (the title, or "注意" / "警告"), and the text below it.
   Takes the same props as the old fumadocs Callout (`title`, `type`), so a page's
   `<Callout>` and `<Callout title="…">` keep working; a part of a title between
   backticks renders as inline code. */

function LightbulbIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
      <path d="M9 18h6" />
      <path d="M10 22h4" />
    </svg>
  )
}

function WarningIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  )
}

export function Callout({
  title,
  type = 'info',
  children,
}: {
  title?: ReactNode
  type?: string
  children?: ReactNode
}) {
  const warns = type === 'warn' || type === 'warning' || type === 'error'
  const label = title ?? (warns ? '警告' : '注意')
  const parts =
    typeof label === 'string'
      ? label.split('`').map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))
      : label

  return (
    <aside className="nub-callout not-prose" data-type={warns ? 'warning' : 'info'}>
      <div className="nub-callout-head">
        {warns ? <WarningIcon /> : <LightbulbIcon />}
        <span>{parts}</span>
      </div>
      <div className="nub-callout-body">{children}</div>
    </aside>
  )
}
