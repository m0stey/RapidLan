export function PageHero({ kicker, title, description, icon: Icon, accent = 'primary', meta }) {
  const accentClass =
    accent === 'kkk' ? 'text-kkk' :
    accent === 'ae'  ? 'text-ae'  : 'text-primary'

  const iconGlow =
    accent === 'kkk' ? 'shadow-glow-kkk' :
    accent === 'ae'  ? 'shadow-glow-ae'  : 'shadow-glow-sm'

  return (
    <section className="mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:mb-10 sm:flex-row sm:items-end sm:justify-between sm:pb-8">
      <div className="flex items-start gap-4">
        {Icon && (
          <div className={`mt-1 rounded-lg border border-border bg-card p-3 transition-shadow duration-300 ease-smooth ${accentClass} ${iconGlow}`}>
            <Icon className="size-7" strokeWidth={1.5} />
          </div>
        )}
        <div className="min-w-0">
          {kicker && (
            <p className={`mb-1 text-[10px] font-bold uppercase tracking-[0.3em] ${accentClass}`}>{kicker}</p>
          )}
          <h1 className="font-display text-4xl uppercase leading-[0.95] text-foreground sm:text-5xl">{title}</h1>
          {description && (
            <p className="mt-2 max-w-prose text-sm text-muted-foreground">{description}</p>
          )}
        </div>
      </div>
      {meta && <div className="shrink-0">{meta}</div>}
    </section>
  )
}
