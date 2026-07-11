import { act, renderHook } from '@testing-library/react';
import { hasErrors, useFormValidation } from './useFormValidation';

interface FormValues {
  email: string;
  name: string;
  [key: string]: string;
}

const changeEvent = (value: string) =>
  ({ target: { value } }) as unknown as React.ChangeEvent<HTMLInputElement>;

function setup() {
  return renderHook(() =>
    useFormValidation<FormValues>(
      { email: '', name: '' },
      {
        email: (v) => (v.includes('@') ? undefined : 'Invalid email'),
        name: (v) => (v.length >= 3 ? undefined : 'Too short'),
      },
    ),
  );
}

describe('useFormValidation', () => {
  it('starts invalid with no errors shown and nothing touched', () => {
    const { result } = setup();

    expect(result.current.isValid).toBe(false);
    expect(result.current.errors).toEqual({});
    expect(result.current.touched).toEqual({});
  });

  it('does not show an error while typing before the field is touched', () => {
    const { result } = setup();

    act(() => {
      result.current.handleChange('email')(changeEvent('not-an-email'));
    });

    expect(result.current.values.email).toBe('not-an-email');
    expect(result.current.errors.email).toBeUndefined();
    expect(result.current.touched.email).toBeUndefined();
  });

  it('shows the error once the field is blurred', () => {
    const { result } = setup();

    act(() => {
      result.current.handleChange('email')(changeEvent('not-an-email'));
    });
    act(() => {
      result.current.handleBlur('email')();
    });

    expect(result.current.touched.email).toBe(true);
    expect(result.current.errors.email).toBe('Invalid email');
  });

  it('revalidates live once touched, clearing the error as soon as it is fixed', () => {
    const { result } = setup();

    act(() => {
      result.current.handleBlur('email')(); // touch while still empty/invalid
    });
    expect(result.current.errors.email).toBe('Invalid email');

    act(() => {
      result.current.handleChange('email')(changeEvent('jane@example.com'));
    });

    expect(result.current.errors.email).toBeUndefined();
  });

  it('validateAll touches every field and returns all current errors', () => {
    const { result } = setup();

    let errors: ReturnType<typeof result.current.validateAll> = {};
    act(() => {
      errors = result.current.validateAll();
    });

    expect(errors).toEqual({ email: 'Invalid email', name: 'Too short' });
    expect(result.current.touched).toEqual({ email: true, name: true });
    expect(hasErrors(errors)).toBe(true);
  });

  it('isValid becomes true once every field satisfies its validator', () => {
    const { result } = setup();

    act(() => {
      result.current.handleChange('email')(changeEvent('jane@example.com'));
    });
    act(() => {
      result.current.handleChange('name')(changeEvent('Jane'));
    });

    expect(result.current.isValid).toBe(true);
  });
});

describe('hasErrors', () => {
  it('is false when every value is undefined', () => {
    expect(hasErrors({ a: undefined, b: undefined })).toBe(false);
  });

  it('is true when any value is a truthy string', () => {
    expect(hasErrors({ a: undefined, b: 'required' })).toBe(true);
  });
});
