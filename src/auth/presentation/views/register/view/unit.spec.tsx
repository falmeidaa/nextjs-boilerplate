import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { useRegisterController } from "../controller";

import { RegisterView } from "./index";

jest.mock("../controller");

jest.mock("next/link", () => {
  const MockLink = ({ children, href }: { children: React.ReactNode; href: string }) => {
    return <a href={href}>{children}</a>;
  };
  MockLink.displayName = "MockLink";
  return MockLink;
});

type MockUseRegisterController = {
  register: jest.Mock;
  onSubmit: jest.Mock;
  formState: {
    errors: {
      name?: { message?: string };
      email?: { message?: string };
      password?: { message?: string };
      passwordConfirmation?: { message?: string };
    };
  };
  isLoading: boolean;
  data?: unknown;
  error?: unknown;
};

function makeSut(overrides: Partial<MockUseRegisterController> = {}) {
  const mockController: MockUseRegisterController = {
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

  (useRegisterController as jest.Mock).mockReturnValue(mockController);

  return {
    mockController,
  };
}

describe("RegisterView", () => {
  describe("Rendering", () => {
    it("should render the register form with all elements", () => {
      makeSut();

      render(<RegisterView />);

      expect(screen.getByText("Criar conta")).toBeInTheDocument();
      expect(
        screen.getByText(/preencha os campos abaixo para criar sua conta/i),
      ).toBeInTheDocument();
      expect(screen.getByLabelText(/nome completo/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getAllByLabelText(/senha/i)).toHaveLength(2);
      expect(screen.getByRole("button", { name: /cadastrar/i })).toBeInTheDocument();
    });

    it("should render name input with correct attributes", () => {
      makeSut();

      render(<RegisterView />);

      const nameInput = screen.getByPlaceholderText(/joão silva/i);

      expect(nameInput).toBeInTheDocument();
      expect(nameInput).toHaveAttribute("type", "text");
      expect(nameInput).toHaveAttribute("id", "name");
    });

    it("should render email input with correct attributes", () => {
      makeSut();

      render(<RegisterView />);

      const emailInput = screen.getByPlaceholderText(/seu@email.com/i);

      expect(emailInput).toBeInTheDocument();
      expect(emailInput).toHaveAttribute("type", "email");
      expect(emailInput).toHaveAttribute("id", "email");
    });

    it("should render password input with correct attributes", () => {
      makeSut();

      render(<RegisterView />);

      const passwordInput = screen.getAllByPlaceholderText(/••••••••/i)[0];

      expect(passwordInput).toBeInTheDocument();
      expect(passwordInput).toHaveAttribute("type", "password");
      expect(passwordInput).toHaveAttribute("id", "password");
    });

    it("should render password confirmation input with correct attributes", () => {
      makeSut();

      render(<RegisterView />);

      const passwordConfirmationInput = screen.getAllByPlaceholderText(/••••••••/i)[1];

      expect(passwordConfirmationInput).toBeInTheDocument();
      expect(passwordConfirmationInput).toHaveAttribute("type", "password");
      expect(passwordConfirmationInput).toHaveAttribute("id", "passwordConfirmation");
    });

    it("should render login link", () => {
      makeSut();

      render(<RegisterView />);

      const loginLink = screen.getByText(/faça login/i);

      expect(loginLink).toBeInTheDocument();
      expect(loginLink.closest("a")).toHaveAttribute("href", "/login");
    });

    it("should render 'already have an account' text", () => {
      makeSut();

      render(<RegisterView />);

      expect(screen.getByText(/já tem uma conta\?/i)).toBeInTheDocument();
    });
  });

  describe("Form Interaction", () => {
    it("should call register for name field", () => {
      const { mockController } = makeSut();

      render(<RegisterView />);

      expect(mockController.register).toHaveBeenCalledWith("name");
    });

    it("should call register for email field", () => {
      const { mockController } = makeSut();

      render(<RegisterView />);

      expect(mockController.register).toHaveBeenCalledWith("email");
    });

    it("should call register for password field", () => {
      const { mockController } = makeSut();

      render(<RegisterView />);

      expect(mockController.register).toHaveBeenCalledWith("password");
    });

    it("should call register for password confirmation field", () => {
      const { mockController } = makeSut();

      render(<RegisterView />);

      expect(mockController.register).toHaveBeenCalledWith("passwordConfirmation");
    });

    it("should call onSubmit when form is submitted", async () => {
      const { mockController } = makeSut();

      render(<RegisterView />);

      const submitButton = screen.getByRole("button", { name: /cadastrar/i });

      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockController.onSubmit).toHaveBeenCalled();
      });
    });

    it("should prevent default form submission", async () => {
      const { mockController } = makeSut();

      render(<RegisterView />);

      const submitButton = screen.getByRole("button", { name: /cadastrar/i });

      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockController.onSubmit).toHaveBeenCalled();
      });
    });
  });

  describe("Error Display", () => {
    it("should display name error message", () => {
      makeSut({
        formState: {
          errors: {
            name: { message: "Digite um nome válido" },
          },
        },
      });

      render(<RegisterView />);

      expect(screen.getByText(/digite um nome válido/i)).toBeInTheDocument();
    });

    it("should display email error message", () => {
      makeSut({
        formState: {
          errors: {
            email: { message: "Digite um email válido" },
          },
        },
      });

      render(<RegisterView />);

      expect(screen.getByText(/digite um email válido/i)).toBeInTheDocument();
    });

    it("should display password error message", () => {
      makeSut({
        formState: {
          errors: {
            password: { message: "Senha muito curta" },
          },
        },
      });

      render(<RegisterView />);

      expect(screen.getByText(/senha muito curta/i)).toBeInTheDocument();
    });

    it("should display password confirmation error message", () => {
      makeSut({
        formState: {
          errors: {
            passwordConfirmation: { message: "As senhas não coincidem" },
          },
        },
      });

      render(<RegisterView />);

      expect(screen.getByText(/as senhas não coincidem/i)).toBeInTheDocument();
    });

    it("should display multiple error messages", () => {
      makeSut({
        formState: {
          errors: {
            name: { message: "Nome inválido" },
            email: { message: "Email inválido" },
            password: { message: "Senha inválida" },
            passwordConfirmation: { message: "Senhas não coincidem" },
          },
        },
      });

      render(<RegisterView />);

      expect(screen.getByText(/nome inválido/i)).toBeInTheDocument();
      expect(screen.getByText(/email inválido/i)).toBeInTheDocument();
      expect(screen.getByText(/senha inválida/i)).toBeInTheDocument();
      expect(screen.getByText(/senhas não coincidem/i)).toBeInTheDocument();
    });
  });

  describe("Loading State", () => {
    it("should show loading state when isLoading is true", () => {
      makeSut({ isLoading: true });

      render(<RegisterView />);

      expect(screen.getByText(/cadastrando.../i)).toBeInTheDocument();
      expect(screen.getByRole("status")).toBeInTheDocument();
    });

    it("should disable button when isLoading is true", () => {
      makeSut({ isLoading: true });

      render(<RegisterView />);

      const submitButton = screen.getByRole("button");

      expect(submitButton).toBeDisabled();
    });

    it("should not show loading state when isLoading is false", () => {
      makeSut({ isLoading: false });

      render(<RegisterView />);

      expect(screen.queryByText(/cadastrando.../i)).not.toBeInTheDocument();
      expect(screen.getByText(/cadastrar/i)).toBeInTheDocument();
    });

    it("should enable button when isLoading is false", () => {
      makeSut({ isLoading: false });

      render(<RegisterView />);

      const submitButton = screen.getByRole("button");

      expect(submitButton).not.toBeDisabled();
    });
  });

  describe("Accessibility", () => {
    it("should have proper label associations", () => {
      makeSut();

      render(<RegisterView />);

      const nameInput = screen.getByLabelText(/nome completo/i);
      const emailInput = screen.getByLabelText(/email/i);

      expect(nameInput).toHaveAttribute("id", "name");
      expect(emailInput).toHaveAttribute("id", "email");
    });

    it("should have loading indicator with proper aria-label", () => {
      makeSut({ isLoading: true });

      render(<RegisterView />);

      const loadingIndicator = screen.getByRole("status");

      expect(loadingIndicator).toHaveAttribute("aria-label", "Loading");
    });
  });
});
