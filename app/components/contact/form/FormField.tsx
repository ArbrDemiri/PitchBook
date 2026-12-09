import { fieldClass, labelClass } from "../fontStyles";

type FormFieldProps = {
  id: string;
  label: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  multiline?: boolean;
  rows?: number;
};

export default function FormField({
  id,
  label,
  type = "text",
  placeholder,
  autoComplete,
  required = true,
  multiline = false,
  rows = 6,
}: FormFieldProps) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
        {!required && (
          <span className="ml-1 font-normal text-gray-400">(optional)</span>
        )}
      </label>

      {multiline ? (
        <textarea
          id={id}
          name={id}
          required={required}
          rows={rows}
          placeholder={placeholder}
          className={`${fieldClass} resize-y`}
        />
      ) : (
        <input
          id={id}
          name={id}
          type={type}
          required={required}
          autoComplete={autoComplete}
          placeholder={placeholder}
          className={fieldClass}
        />
      )}
    </div>
  );
}