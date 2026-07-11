import { Check, X } from 'lucide-react';
import { PASSWORD_RULES } from '@/lib/utils/validation';
import { cn } from '@/lib/utils/cn';

interface PasswordRequirementsProps {
  password: string;
  className?: string;
}

export function PasswordRequirements({ password, className }: PasswordRequirementsProps) {
  return (
    <ul className={cn('mt-1.5 space-y-1', className)}>
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(password);
        return (
          <li
            key={rule.label}
            className={cn(
              'flex items-center gap-1.5 text-xs transition-colors',
              met ? 'text-green-600 dark:text-green-500' : 'text-muted-foreground',
            )}
          >
            {met ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
            {rule.label}
          </li>
        );
      })}
    </ul>
  );
}
