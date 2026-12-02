interface TextFieldProps {
  id: string;
  label: string;
  type?: 'text' | 'email' | 'password';
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
}

// Labelled input used by the sign-in and sign-up forms.
export default function TextField({ id, label, type = 'text', value, onChange, autoComplete }: TextFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-base font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg border border-line bg-canvas px-4 py-3 text-base text-ink outline-none transition placeholder:text-muted focus:border-brand"
      />
    </div>
  );
}
