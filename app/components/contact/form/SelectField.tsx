import { ChevronDown } from "lucide-react";
import { fieldClass, labelClass } from "../fontStyles";

type SelectFieldProps = {
  id: string;
  label: string;
  options: string[];
  placeholder?: string;
  required?: boolean;
};

export default function SelectField({
  id,
  label,
  options,
  placeholder = "Choose an option",
  required = true,
}: SelectFieldProps) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>

      <div className="relative">
        <select
          id={id}
          name={id}
          required={required}
          defaultValue=""
          className={`${fieldClass} appearance-none pr-10`}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>

        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B7D894]" />
      </div>
    </div>
  );
}