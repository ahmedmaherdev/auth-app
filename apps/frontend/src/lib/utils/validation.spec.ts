import {
  PASSWORD_RULES,
  validateEmail,
  validateName,
  validatePassword,
  validateRequired,
} from './validation';

describe('validateEmail', () => {
  it('rejects an empty value', () => {
    expect(validateEmail('')).toBe('Email is required');
    expect(validateEmail('   ')).toBe('Email is required');
  });

  it('rejects a malformed email', () => {
    expect(validateEmail('not-an-email')).toBe('Enter a valid email address');
    expect(validateEmail('missing@domain')).toBe('Enter a valid email address');
    expect(validateEmail('@no-local.com')).toBe('Enter a valid email address');
  });

  it('accepts a valid email', () => {
    expect(validateEmail('jane@example.com')).toBeUndefined();
  });
});

describe('validateName', () => {
  it('rejects names shorter than 3 characters', () => {
    expect(validateName('')).toBe('Name must be at least 3 characters');
    expect(validateName('ab')).toBe('Name must be at least 3 characters');
  });

  it('rejects names that are only whitespace padding around <3 chars', () => {
    expect(validateName('  a  ')).toBe('Name must be at least 3 characters');
  });

  it('accepts a name with at least 3 characters', () => {
    expect(validateName('Jane')).toBeUndefined();
  });
});

describe('validatePassword', () => {
  it('rejects a password missing any rule', () => {
    expect(validatePassword('short1!')).toBe('Password does not meet all requirements'); // <8 chars
    expect(validatePassword('12345678!')).toBe('Password does not meet all requirements'); // no letter
    expect(validatePassword('abcdefgh!')).toBe('Password does not meet all requirements'); // no number
    expect(validatePassword('abcdefg1')).toBe('Password does not meet all requirements'); // no special char
  });

  it('accepts a password satisfying every rule', () => {
    expect(validatePassword('Str0ng!Pass')).toBeUndefined();
  });
});

describe('PASSWORD_RULES', () => {
  it('each rule independently reports whether it is satisfied', () => {
    const [minLength, hasLetter, hasNumber, hasSpecial] = PASSWORD_RULES;

    expect(minLength.test('1234567')).toBe(false);
    expect(minLength.test('12345678')).toBe(true);

    expect(hasLetter.test('12345678')).toBe(false);
    expect(hasLetter.test('a1234567')).toBe(true);

    expect(hasNumber.test('abcdefgh')).toBe(false);
    expect(hasNumber.test('abcdefg1')).toBe(true);

    expect(hasSpecial.test('abcdefg1')).toBe(false);
    expect(hasSpecial.test('abcdefg!')).toBe(true);
  });
});

describe('validateRequired', () => {
  it('rejects empty/whitespace-only values with the given field label', () => {
    expect(validateRequired('', 'Password')).toBe('Password is required');
    expect(validateRequired('   ', 'Password')).toBe('Password is required');
  });

  it('accepts a non-empty value', () => {
    expect(validateRequired('anything', 'Password')).toBeUndefined();
  });
});
