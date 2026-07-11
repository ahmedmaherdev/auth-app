import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from './Input';

describe('Input', () => {
  it('renders the label and associates it with the input', () => {
    render(<Input label="Email" />);

    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('does not render a label element when none is given', () => {
    const { container } = render(<Input placeholder="no label" />);

    expect(container.querySelector('label')).not.toBeInTheDocument();
  });

  it('shows the error message and applies error styling when error is set', () => {
    render(<Input label="Email" error="Enter a valid email address" />);

    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveClass('border-red-500');
  });

  it('does not show an error message when none is given', () => {
    render(<Input label="Email" />);

    expect(screen.queryByText(/./, { selector: 'p.text-destructive' })).not.toBeInTheDocument();
  });

  it('forwards user input via onChange', async () => {
    const handleChange = jest.fn();
    render(<Input label="Email" onChange={handleChange} />);

    await userEvent.type(screen.getByLabelText('Email'), 'a');

    expect(handleChange).toHaveBeenCalled();
  });
});
