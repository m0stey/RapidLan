const cn = (...args) => args.filter(Boolean).join(' ')

const ACCENT = {
  kkk:     { bar: 'before:bg-kkk',     glow: 'before:shadow-glow-kkk' },
  ae:      { bar: 'before:bg-ae',      glow: 'before:shadow-glow-ae' },
  primary: { bar: 'before:bg-primary', glow: 'before:shadow-glow-primary' },
}

export function Panel({ children, className, accent, clip = true, glow = false }) {
  const a = accent ? ACCENT[accent] : null
  return (
    <div
      className={cn(
        'relative overflow-hidden border border-border bg-card transition-colors duration-200',
        clip && 'clip-tactical',
        glow && (accent === 'kkk' ? 'shadow-glow-kkk' : accent === 'ae' ? 'shadow-glow-ae' : 'shadow-glow-primary'),
        a && `before:absolute before:left-0 before:top-0 before:h-full before:w-[2px] before:content-[''] ${a.bar} ${a.glow}`,
        className,
      )}
    >
      {children}
    </div>
  )
}

export function PanelHeader({ children, action }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3">
      <h3 className="font-display text-lg uppercase tracking-wide text-foreground">{children}</h3>
      {action}
    </div>
  )
}

export function PanelBody({ children, className }) {
  return <div className={cn('p-5', className)}>{children}</div>
}

export function StatNumber({ value, unit, label, accent, size = 'lg', glow = true }) {
  const sizeMap  = { sm: 'text-xl', md: 'text-3xl', lg: 'text-5xl', xl: 'text-7xl' }
  const colorMap = { kkk: 'text-kkk', ae: 'text-ae', primary: 'text-primary', muted: 'text-muted-foreground' }
  const glowMap  = { kkk: 'text-glow-kkk', ae: 'text-glow-ae', primary: 'text-glow-primary' }
  return (
    <div className="flex flex-col items-start leading-none">
      {label && (
        <span className="mb-1 text-[9px] font-bold uppercase tracking-[0.25em] text-muted-foreground">{label}</span>
      )}
      <div className="flex items-baseline gap-1.5">
        <span
          className={cn(
            'font-mono font-bold tabular-nums',
            sizeMap[size],
            accent ? colorMap[accent] : 'text-foreground',
            glow && accent && glowMap[accent],
          )}
        >
          {value}
        </span>
        {unit && (
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground">{unit}</span>
        )}
      </div>
    </div>
  )
}
