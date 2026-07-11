import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { authService } from '@/lib/services/authService';
import authReducer from '@/lib/redux/slices/authSlice';
import SignUpPage from './page';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

jest.mock('next/link', () => {
  const MockLink = ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} {...props}>
      {children}
    </a>
  );
  MockLink.displayName = 'MockLink';
  return MockLink;
});

jest.mock('@/lib/services/authService', () => ({
  authService: {
    signUp: jest.fn(),
    signIn: jest.fn(),
    logout: jest.fn(),
    getCurrentUser: jest.fn(),
  },
}));

const mockedAuthService = authService as jest.Mocked<typeof authService>;

function renderSignUpPage() {
  const store = configureStore({ reducer: { auth: authReducer } });
  render(
    <Provider store={store}>
      <SignUpPage />
    </Provider>,
  );
}

describe('SignUpPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('starts with the submit button disabled', () => {
    renderSignUpPage();

    expect(screen.getByRole('button', { name: 'Sign up' })).toBeDisabled();
  });

  it('shows a validation error only after the field is blurred', async () => {
    renderSignUpPage();
    const user = userEvent.setup();

    const emailInput = screen.getByLabelText('Email');
    await user.type(emailInput, 'not-an-email');
    expect(screen.queryByText('Enter a valid email address')).not.toBeInTheDocument();

    await user.tab();
    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
  });

  it('shows the live password requirements checklist while the password field is focused', async () => {
    renderSignUpPage();
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Password'), 'onlyletters');

    expect(screen.getByText('At least 8 characters')).toBeInTheDocument();
    expect(screen.getByText('One number')).toBeInTheDocument();
    expect(screen.getByText('One special character')).toBeInTheDocument();
  });

  it('enables the submit button once every field is valid', async () => {
    renderSignUpPage();
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Name'), 'Jane Doe');
    await user.type(screen.getByLabelText('Email'), 'jane@example.com');
    await user.type(screen.getByLabelText('Password'), 'Str0ng!Pass');

    expect(screen.getByRole('button', { name: 'Sign up' })).toBeEnabled();
  });

  it('submits and redirects to the welcome page on success', async () => {
    mockedAuthService.signUp.mockResolvedValue({
      success: true,
      timestamp: '',
      data: { user: { id: '1', email: 'jane@example.com', name: 'Jane Doe' } },
    });
    renderSignUpPage();
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Name'), 'Jane Doe');
    await user.type(screen.getByLabelText('Email'), 'jane@example.com');
    await user.type(screen.getByLabelText('Password'), 'Str0ng!Pass');
    await user.click(screen.getByRole('button', { name: 'Sign up' }));

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/'));
    expect(mockedAuthService.signUp).toHaveBeenCalledWith({
      email: 'jane@example.com',
      name: 'Jane Doe',
      password: 'Str0ng!Pass',
    });
  });

  it('shows the server error message and does not redirect on failure', async () => {
    mockedAuthService.signUp.mockRejectedValue({
      response: { data: { message: 'An account with this email already exists' } },
    });
    renderSignUpPage();
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Name'), 'Jane Doe');
    await user.type(screen.getByLabelText('Email'), 'jane@example.com');
    await user.type(screen.getByLabelText('Password'), 'Str0ng!Pass');
    await user.click(screen.getByRole('button', { name: 'Sign up' }));

    expect(
      await screen.findByText('An account with this email already exists'),
    ).toBeInTheDocument();
    expect(mockPush).not.toHaveBeenCalled();
  });
});
