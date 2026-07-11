import { useState } from 'react';

type Validator<T> = (value: string, values: T) => string | undefined;
type Validators<T> = Partial<Record<keyof T, Validator<T>>>;
type Errors<T> = Partial<Record<keyof T, string>>;

export function useFormValidation<T extends Record<string, string>>(
  initialValues: T,
  validators: Validators<T>,
) {
  const [values, setValues] = useState<T>(initialValues);
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});
  const [errors, setErrors] = useState<Errors<T>>({});

  const validateField = (field: keyof T, value: string, allValues: T) =>
    validators[field]?.(value, allValues);

  const handleChange =
    (field: keyof T) =>
    (e: React.ChangeEvent<HTMLInputElement>): void => {
      const value = e.target.value;
      const nextValues = { ...values, [field]: value };
      setValues(nextValues);
      // Revalidate live only once the field has been touched, so errors clear
      // as soon as the user fixes them instead of only re-checking on submit.
      if (touched[field]) {
        setErrors((prev) => ({ ...prev, [field]: validateField(field, value, nextValues) }));
      }
    };

  const handleBlur = (field: keyof T) => (): void => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validateField(field, values[field], values) }));
  };

  const validateAll = (): Errors<T> => {
    const allTouched: Partial<Record<keyof T, boolean>> = {};
    const nextErrors: Errors<T> = {};
    for (const field of Object.keys(values) as (keyof T)[]) {
      allTouched[field] = true;
      nextErrors[field] = validateField(field, values[field], values);
    }
    setTouched(allTouched);
    setErrors(nextErrors);
    return nextErrors;
  };

  // Recomputed from current values on every render (not gated by touched) so the
  // submit button can reflect validity before the user has blurred any field.
  const isValid = (Object.keys(values) as (keyof T)[]).every(
    (field) => !validateField(field, values[field], values),
  );

  return { values, errors, touched, handleChange, handleBlur, validateAll, isValid };
}

export function hasErrors(errors: Record<string, string | undefined>): boolean {
  return Object.values(errors).some(Boolean);
}
