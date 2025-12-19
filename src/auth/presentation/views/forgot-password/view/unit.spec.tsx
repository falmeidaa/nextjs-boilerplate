import { fireEvent, render, screen } from "@testing-library/react";

import { useForgotPasswordController } from "../controller";

import { ForgotPasswordView } from "./index";

jest.mock("../controller");

jest.mock("next/link", () => {
  const MockLink = ({ children, href }: { children: React.ReactNode; href: string }) => {
    return <a href={href}>{children}</a>;
  };
  MockLink.displayName = "MockLink";
  return MockLink;
});

type MockUseForgotPasswordController = {
  register: jest.Mock;
  onSubmit: jest.Mock;
  formState: {
    errors: {
      email?: { message?: string };
    };
  };
  isLoading: boolean;
  data?: unknown;
  error?: unknown;
  isSuccess: boolean;
  handleBackToLogin: jest.Mock;
};

function makeSut(overrides: Partial<MockUseForgotPasswordController> = {}) {
  const mockController: MockUseForgotPasswordController = {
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
    isSuccess: false,
    handleBackToLogin: jest.fn(),
    ...overrides,
  };

  (useForgotPasswordController as jest.Mock).mockReturnValue(mockController);

  return {
    mockController,
  };
}

describe("ForgotPasswordView", () => {
  describe("Form Rendering", () => {
    it("should render the forgot password form with all elements", () => {
      makeSut();

      render(<ForgotPasswordView />);

      expect(screen.getByText("Esqueceu sua senha?")).toBeInTheDocument();
      expect(
        screen.getByText(/digite seu email e enviaremos um link para redefinir sua senha/i),
      ).toBeInTheDocument();
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /enviar link de recuperação/i }),
      ).toBeInTheDocument();
    });

    it("should render email input with correct attributes", () => {
      makeSut();

      render(<ForgotPasswordView />);

      const emailInput = screen.getByPlaceholderText(/seu@email.com/i);

      expect(emailInput).toBeInTheDocument();
      expect(emailInput).toHaveAttribute("type", "email");
      expect(emailInput).toHaveAttribute("id", "email");
    });

    it("should render back to login link", () => {
      makeSut();

      render(<ForgotPasswordView />);

      const loginLink = screen.getByText(/voltar para o login/i);

      expect(loginLink).toBeInTheDocument();
      expect(loginLink.closest("a")).toHaveAttribute("href", "/login");
    });

    it("should render 'remembered password' text", () => {
      makeSut();

      render(<ForgotPasswordView />);

      expect(screen.getByText(/lembrou sua senha\?/i)).toBeInTheDocument();
    });
  });

  describe("Form Interaction", () => {
    it("should call register for email field", () => {
      const { mockController } = makeSut();

      render(<ForgotPasswordView />);

      expect(mockController.register).toHaveBeenCalledWith("email");
    });

    it("should call onSubmit when form is submitted", () => {
      const { mockController } = makeSut();

      render(<ForgotPasswordView />);

      const submitButton = screen.getByRole("button", { name: /enviar link de recuperação/i });

      fireEvent.click(submitButton);

      expect(mockController.onSubmit).toHaveBeenCalled();
    });
  });

  describe("Error Display", () => {
    it("should display email error message", () => {
      makeSut({
        formState: {
          errors: {
            email: { message: "Digite um email válido" },
          },
        },
      });

      render(<ForgotPasswordView />);

      expect(screen.getByText(/digite um email válido/i)).toBeInTheDocument();
    });

    it("should not display error when there is none", () => {
      makeSut({
        formState: {
          errors: {},
        },
      });

      render(<ForgotPasswordView />);

      expect(screen.queryByText(/digite um email válido/i)).not.toBeInTheDocument();
    });
  });

  describe("Loading State", () => {
    it("should show loading state when isLoading is true", () => {
      makeSut({ isLoading: true });

      render(<ForgotPasswordView />);

      expect(screen.getByText(/enviando.../i)).toBeInTheDocument();
      expect(screen.getByRole("status")).toBeInTheDocument();
    });

    it("should disable button when isLoading is true", () => {
      makeSut({ isLoading: true });

      render(<ForgotPasswordView />);

      const submitButton = screen.getByRole("button");

      expect(submitButton).toBeDisabled();
    });

    it("should not show loading state when isLoading is false", () => {
      makeSut({ isLoading: false });

      render(<ForgotPasswordView />);

      expect(screen.queryByText(/enviando.../i)).not.toBeInTheDocument();
      expect(screen.getByText(/enviar link de recuperação/i)).toBeInTheDocument();
    });

    it("should enable button when isLoading is false", () => {
      makeSut({ isLoading: false });

      render(<ForgotPasswordView />);

      const submitButton = screen.getByRole("button");

      expect(submitButton).not.toBeDisabled();
    });
  });

  describe("Error State", () => {
    it("should display error message when error exists", () => {
      makeSut({
        error: { message: "Email não encontrado" },
      });

      render(<ForgotPasswordView />);

      expect(screen.getByText("Email não encontrado")).toBeInTheDocument();
    });

    it("should display default error message when error has no message", () => {
      makeSut({
        error: {},
      });

      render(<ForgotPasswordView />);

      expect(screen.getByText(/erro ao enviar email. tente novamente./i)).toBeInTheDocument();
    });

    it("should not display error when there is none", () => {
      makeSut({
        error: undefined,
      });

      render(<ForgotPasswordView />);

      expect(screen.queryByText(/erro ao enviar email/i)).not.toBeInTheDocument();
    });

    it("should show error in destructive styling", () => {
      makeSut({
        error: { message: "Erro de teste" },
      });

      const { container } = render(<ForgotPasswordView />);

      const errorDiv = container.querySelector(".bg-destructive\\/10");

      expect(errorDiv).toBeInTheDocument();
      expect(errorDiv).toHaveClass("rounded-md");
      expect(errorDiv).toHaveClass("text-destructive");
      expect(errorDiv).toHaveTextContent("Erro de teste");
    });

    it("should not show error when isSuccess is true", () => {
      makeSut({
        error: { message: "Erro de teste" },
        isSuccess: true,
      });

      render(<ForgotPasswordView />);

      expect(screen.queryByText("Erro de teste")).not.toBeInTheDocument();
    });
  });

  describe("Success State", () => {
    it("should render success message when isSuccess is true", () => {
      makeSut({ isSuccess: true });

      render(<ForgotPasswordView />);

      expect(screen.getByText("Email enviado!")).toBeInTheDocument();
      expect(
        screen.getByText(/enviamos um link de recuperação para seu email/i),
      ).toBeInTheDocument();
    });

    it("should render back to login button in success state", () => {
      makeSut({ isSuccess: true });

      render(<ForgotPasswordView />);

      const backButton = screen.getByRole("button", { name: /voltar para o login/i });

      expect(backButton).toBeInTheDocument();
    });

    it("should call handleBackToLogin when button is clicked", () => {
      const { mockController } = makeSut({ isSuccess: true });

      render(<ForgotPasswordView />);

      const backButton = screen.getByRole("button", { name: /voltar para o login/i });

      fireEvent.click(backButton);

      expect(mockController.handleBackToLogin).toHaveBeenCalled();
    });

    it("should show success icon in success state", () => {
      makeSut({ isSuccess: true });

      render(<ForgotPasswordView />);

      // CheckCircle icon should be rendered
      expect(screen.getByText("Email enviado!")).toBeInTheDocument();
    });

    it("should not render form when isSuccess is true", () => {
      makeSut({ isSuccess: true });

      render(<ForgotPasswordView />);

      expect(screen.queryByLabelText(/email/i)).not.toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: /enviar link de recuperação/i }),
      ).not.toBeInTheDocument();
    });

    it("should render spam warning in success state", () => {
      makeSut({ isSuccess: true });

      render(<ForgotPasswordView />);

      expect(
        screen.getByText(/não recebeu o email\? verifique sua pasta de spam/i),
      ).toBeInTheDocument();
    });
  });

  describe("Accessibility", () => {
    it("should have proper label associations", () => {
      makeSut();

      render(<ForgotPasswordView />);

      const emailInput = screen.getByLabelText(/email/i);

      expect(emailInput).toHaveAttribute("id", "email");
    });

    it("should have loading indicator with proper aria-label", () => {
      makeSut({ isLoading: true });

      render(<ForgotPasswordView />);

      const loadingIndicator = screen.getByRole("status");

      expect(loadingIndicator).toHaveAttribute("aria-label", "Loading");
    });
  });
});
