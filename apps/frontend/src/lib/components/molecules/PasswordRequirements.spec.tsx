import { render, screen } from '@testing-library/react';
import { PASSWORD_RULES } from '@/lib/utils/validation';
import { PasswordRequirements } from './PasswordRequirements';

describe('PasswordRequirements', () => {
  it('renders every rule label', () => {
    render(<PasswordRequirements password="" />);

    for (const rule of PASSWORD_RULES) {
      expect(screen.getByText(rule.label)).toBeInTheDocument();
    }
  });

  it('marks all rules unmet for an empty password', () => {
    render(<PasswordRequirements password="" />);

    for (const rule of PASSWORD_RULES) {
      expect(screen.getByText(rule.label)).toHaveClass('text-muted-foreground');
    }
  });

  it('marks all rules met for a password satisfying every rule', () => {
    render(<PasswordRequirements password="Str0ng!Pass" />);

    for (const rule of PASSWORD_RULES) {
      expect(screen.getByText(rule.label)).toHaveClass('text-green-600');
    }
  });

  it('marks only the satisfied rules as met for a partially valid password', () => {
    render(<PasswordRequirements password="onlyletters" />);

    expect(screen.getByText('At least 8 characters')).toHaveClass('text-green-600');
    expect(screen.getByText('One letter')).toHaveClass('text-green-600');
    expect(screen.getByText('One number')).toHaveClass('text-muted-foreground');
    expect(screen.getByText('One special character')).toHaveClass('text-muted-foreground');
  });
});
