import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';

describe('Button', () => {
  it('renders its children', () => {
    render(<Button>Sign up</Button>);

    expect(screen.getByRole('button', { name: 'Sign up' })).toBeInTheDocument();
  });

  it('is enabled by default and calls onClick when clicked', async () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Sign up</Button>);

    const button = screen.getByRole('button', { name: 'Sign up' });
    expect(button).toBeEnabled();

    await userEvent.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('is disabled when disabled is passed and does not call onClick', async () => {
    const handleClick = jest.fn();
    render(
      <Button disabled onClick={handleClick}>
        Sign up
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Sign up' });
    expect(button).toBeDisabled();

    await userEvent.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('is disabled while loading, even if disabled was not explicitly passed', () => {
    render(<Button loading>Sign up</Button>);

    expect(screen.getByRole('button', { name: 'Sign up' })).toBeDisabled();
  });

  it('renders a spinner only while loading', () => {
    const { rerender } = render(<Button>Sign up</Button>);
    expect(document.querySelector('svg.animate-spin')).not.toBeInTheDocument();

    rerender(<Button loading>Sign up</Button>);
    expect(document.querySelector('svg.animate-spin')).toBeInTheDocument();
  });
});
