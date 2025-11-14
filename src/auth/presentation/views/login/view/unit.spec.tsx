import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { useLoginController } from "../controller";

import { LoginView } from "./index";

jest.mock("../controller");

jest.mock("next/link", () => {
  const MockLink = ({ children, href }: { children: React.ReactNode; href: string }) => {
    return <a href={href}>{children}</a>;
  };
  MockLink.displayName = "MockLink";
  return MockLink;
});

type MockUseLoginController = {
  register: jest.Mock;
  onSubmit: jest.Mock;
  formState: {
    errors: {
      email?: { message?: string };
      password?: { message?: string };
    };
  };
  isLoading: boolean;
  data?: unknown;
  error?: unknown;
};

function makeSut(overrides: Partial<MockUseLoginController> = {}) {
  const mockController: MockUseLoginController = {
    register: jest.fn((name: string) => ({
      name,
      onChange: jest.fn(),
      onBlur: jest.fn(),
      ref: jest.fn(),
    })),
    onSubmit: jest.fn((e) => e?.preventDefault?.()),
    formState: {
      errors: {},
    },
    isLoading: false,
    data: undefined,
    error: undefined,
    ...overrides,
  };

  (useLoginController as jest.Mock).mockReturnValue(mockController);

  return {
    mockController,
  };
}

describe("LoginView", () => {
  describe("Rendering", () => {
    it("should render the login form with all elements", () => {
      makeSut();

      render(<LoginView />);

      expect(screen.getByText("Login")).toBeInTheDocument();
      expect(
        screen.getByText(/digite seu email e senha para acessar sua conta/i),
      ).toBeInTheDocument();
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/senha/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /entrar/i })).toBeInTheDocument();
    });

    it("should render email input with correct attributes", () => {
      makeSut();

      render(<LoginView />);

      const emailInput = screen.getByPlaceholderText(/seu@email.com/i);

      expect(emailInput).toBeInTheDocument();
      expect(emailInput).toHaveAttribute("type", "email");
      expect(emailInput).toHaveAttribute("id", "email");
    });

    it("should render password input with correct attributes", () => {
      makeSut();

      render(<LoginView />);

      const passwordInput = screen.getByPlaceholderText(/••••••••/i);

      expect(passwordInput).toBeInTheDocument();
      expect(passwordInput).toHaveAttribute("type", "password");
      expect(passwordInput).toHaveAttribute("id", "password");
    });

    it("should render forgot password link", () => {
      makeSut();

      render(<LoginView />);

      const forgotPasswordLink = screen.getByRole("link", { name: /esqueceu sua senha\?/i });

      expect(forgotPasswordLink).toBeInTheDocument();
      expect(forgotPasswordLink).toHaveAttribute("href", "/esqueceu-senha");
    });

    it("should render register link", () => {
      makeSut();

      render(<LoginView />);

      const registerLink = screen.getByRole("link", { name: /cadastre-se/i });

      expect(registerLink).toBeInTheDocument();
      expect(registerLink).toHaveAttribute("href", "/cadastro");
    });
  });

  describe("Form Validation", () => {
    it("should display email error message when present", () => {
      makeSut({
        formState: {
          errors: {
            email: { message: "Digite um email válido" },
          },
        },
      });

      render(<LoginView />);

      expect(screen.getByText(/digite um email válido/i)).toBeInTheDocument();
    });

    it("should display password error message when present", () => {
      makeSut({
        formState: {
          errors: {
            password: { message: "Digite uma senha com no mínimo 6 caracteres" },
          },
        },
      });

      render(<LoginView />);

      expect(screen.getByText(/digite uma senha com no mínimo 6 caracteres/i)).toBeInTheDocument();
    });

    it("should display both error messages when both fields have errors", () => {
      makeSut({
        formState: {
          errors: {
            email: { message: "Digite um email válido" },
            password: { message: "Digite uma senha com no mínimo 6 caracteres" },
          },
        },
      });

      render(<LoginView />);

      expect(screen.getByText(/digite um email válido/i)).toBeInTheDocument();
      expect(screen.getByText(/digite uma senha com no mínimo 6 caracteres/i)).toBeInTheDocument();
    });
  });

  describe("Form Submission", () => {
    it("should call onSubmit when submit button is clicked", () => {
      const { mockController } = makeSut();

      render(<LoginView />);

      const submitButton = screen.getByRole("button", { name: /entrar/i });
      fireEvent.click(submitButton);

      expect(mockController.onSubmit).toHaveBeenCalledTimes(1);
    });

    it("should call register for email field", () => {
      const { mockController } = makeSut();

      render(<LoginView />);

      expect(mockController.register).toHaveBeenCalledWith("email");
    });

    it("should call register for password field", () => {
      const { mockController } = makeSut();

      render(<LoginView />);

      expect(mockController.register).toHaveBeenCalledWith("password");
    });
  });

  describe("Loading State", () => {
    it("should disable submit button when loading", () => {
      makeSut({ isLoading: true });

      render(<LoginView />);

      const submitButton = screen.getByRole("button", { name: /entrando\.\.\./i });

      expect(submitButton).toBeDisabled();
    });

    it("should display loading indicator when loading", () => {
      makeSut({ isLoading: true });

      render(<LoginView />);

      expect(screen.getByRole("status", { name: /loading/i })).toBeInTheDocument();
      expect(screen.getByText(/entrando\.\.\./i)).toBeInTheDocument();
    });

    it("should display normal button text when not loading", () => {
      makeSut({ isLoading: false });

      render(<LoginView />);

      const submitButton = screen.getByRole("button", { name: /entrar/i });

      expect(submitButton).not.toBeDisabled();
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("should not call onSubmit when button is disabled", () => {
      const { mockController } = makeSut({ isLoading: true });

      render(<LoginView />);

      const submitButton = screen.getByRole("button", { name: /entrando\.\.\./i });
      fireEvent.click(submitButton);

      expect(mockController.onSubmit).toHaveBeenCalledTimes(0);
    });
  });

  describe("Integration", () => {
    it("should integrate all form elements correctly", async () => {
      const { mockController } = makeSut();

      render(<LoginView />);

      const emailInput = screen.getByPlaceholderText(/seu@email.com/i);
      const passwordInput = screen.getByPlaceholderText(/••••••••/i);
      const submitButton = screen.getByRole("button", { name: /entrar/i });

      expect(emailInput).toBeInTheDocument();
      expect(passwordInput).toBeInTheDocument();
      expect(submitButton).toBeInTheDocument();
      expect(submitButton).not.toBeDisabled();

      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockController.onSubmit).toHaveBeenCalledTimes(1);
      });
    });

    it("should maintain form structure with errors and loading", () => {
      makeSut({
        isLoading: true,
        formState: {
          errors: {
            email: { message: "Digite um email válido" },
          },
        },
      });

      render(<LoginView />);

      expect(screen.getByText(/digite um email válido/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /entrando\.\.\./i })).toBeDisabled();
      expect(screen.getByRole("link", { name: /esqueceu sua senha\?/i })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /cadastre-se/i })).toBeInTheDocument();
    });
  });
});
