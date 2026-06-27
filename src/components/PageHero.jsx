export function PageHero({ kicker, title, description, icon: Icon, accent = 'primary', meta }) {
  const accentClass =
    accent === 'kkk' ? 'text-kkk' :
    accent === 'ae'  ? 'text-ae'  : 'text-primary'
  const glowClass =
    accent === 'kkk' ? 'text-glow-kkk' :
    accent === 'ae'  ? 'text-glow-ae'  : 'text-glow-primary'

  return (
    <section className="mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:mb-10 sm:flex-row sm:items-end sm:justify-between sm:pb-8">
      <div className="flex items-start gap-4">
        {Icon && (
          <div className={`clip-tactical-sm mt-1 border border-border bg-card p-3 ${accentClass}`}>
            <Icon className="size-7" strokeWidth={1.5} />
          </div>
        )}
        <div className="min-w-0">
          {kicker && (
            <p className={`mb-1 text-[10px] font-bold uppercase tracking-[0.3em] ${accentClass} ${glowClass}`}>{kicker}</p>
          )}
          <h1 className="oblique font-display text-4xl uppercase leading-[0.95] text-foreground sm:text-5xl">{title}</h1>
          {description && (
            <p className="mt-3 max-w-prose text-sm text-secondary">{description}</p>
          )}
        </div>
      </div>
      {meta && <div className="shrink-0">{meta}</div>}
    </section>
  )
}
