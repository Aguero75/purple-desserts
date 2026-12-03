export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-lavender-eyebrow/30 pb-4">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-md text-ink-purple">
          {title}
        </h1>
        {subtitle && <p className="font-body text-body-sm text-ink-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
