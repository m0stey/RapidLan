import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

const cn = (...args) => args.filter(Boolean).join(' ')

export function PageShell({ crumbs, actions, children }) {
  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card/40 px-4 py-2.5 -mx-4 -mt-6 mb-6 sm:-mx-6 sm:-mt-8 sm:mb-8 sm:px-6">
        <nav className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em]">
          {crumbs.map((c, i) => {
            const isLast = i === crumbs.length - 1
            return (
              <span key={i} className="flex items-center gap-1.5">
                {c.to && !isLast ? (
                  <Link to={c.to} className="text-muted-foreground transition-colors hover:text-foreground">{c.label}</Link>
                ) : (
                  <span className={isLast ? 'text-foreground' : 'text-muted-foreground'}>{c.label}</span>
                )}
                {!isLast && <ChevronRight className="size-3 text-muted-foreground/50" />}
              </span>
            )
          })}
        </nav>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      {children}
    </div>
  )
}

export function QuickAction({ children, variant = 'default', className, ...rest }) {
  return (
    <button
      type="button"
      {...rest}
      className={cn(
        'clip-tactical-sm inline-flex items-center gap-1.5 border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] transition-all duration-200',
        variant === 'primary'
          ? 'border-primary bg-primary text-primary-foreground hover:shadow-glow-primary'
          : 'border-border bg-surface-2 text-foreground hover:border-primary hover:text-primary',
        className,
      )}
    >
      {children}
    </button>
  )
}
