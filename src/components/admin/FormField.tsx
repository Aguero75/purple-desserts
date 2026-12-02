export function FormField({
  label,
  name,
  children,
}: {
  label: string;
  name: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1" htmlFor={name}>
      <span className="text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}
