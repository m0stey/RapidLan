const cn = (...args) => args.filter(Boolean).join(' ')

export function Panel({ children, className, accent }) {
  const accentBorder =
    accent === 'kkk'     ? 'before:bg-kkk before:shadow-glow-kkk' :
    accent === 'ae'      ? 'before:bg-ae before:shadow-glow-ae' :
    accent === 'primary' ? 'before:bg-primary before:shadow-glow-sm' : ''

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-lg border border-border bg-card shadow-panel transition-all duration-300 ease-smooth',
        accent && `before:absolute before:left-0 before:top-0 before:h-full before:w-[3px] before:content-[''] ${accentBorder}`,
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

export function StatNumber({ value, unit, label, accent, size = 'lg' }) {
  const sizeMap  = { sm: 'text-xl', md: 'text-3xl', lg: 'text-5xl', xl: 'text-7xl' }
  const colorMap = {
    kkk:     'text-kkk text-glow-kkk',
    ae:      'text-ae text-glow-ae',
    primary: 'text-primary text-glow',
    muted:   'text-muted-foreground',
  }
  return (
    <div className="flex flex-col items-start leading-none">
      {label && (
        <span className="mb-1 text-[9px] font-bold uppercase tracking-[0.25em] text-muted-foreground">{label}</span>
      )}
      <div className="flex items-baseline gap-1.5">
        <span className={cn('font-mono font-bold tabular-nums', sizeMap[size], accent ? colorMap[accent] : 'text-foreground')}>
          {value}
        </span>
        {unit && (
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground">{unit}</span>
        )}
      </div>
    </div>
  )
}
