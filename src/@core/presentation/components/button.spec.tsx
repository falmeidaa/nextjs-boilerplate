import { render, screen } from "@testing-library/react";

import { Button, buttonVariants } from "./button";

describe("Button", () => {
  describe("Rendering", () => {
    it("should render button with default variant and size", () => {
      render(<Button>Click me</Button>);

      const button = screen.getByRole("button", { name: /click me/i });

      expect(button).toBeInTheDocument();
      expect(button).toHaveAttribute("data-slot", "button");
    });

    it("should render button with text content", () => {
      render(<Button>Test Button</Button>);

      expect(screen.getByText("Test Button")).toBeInTheDocument();
    });

    it("should be clickable by default", () => {
      render(<Button>Clickable</Button>);

      const button = screen.getByRole("button");

      expect(button).not.toBeDisabled();
    });
  });

  describe("Variants", () => {
    it("should render with default variant", () => {
      render(<Button variant="default">Default</Button>);

      const button = screen.getByRole("button");

      expect(button).toBeInTheDocument();
    });

    it("should render with destructive variant", () => {
      render(<Button variant="destructive">Destructive</Button>);

      const button = screen.getByRole("button");

      expect(button).toBeInTheDocument();
    });

    it("should render with outline variant", () => {
      render(<Button variant="outline">Outline</Button>);

      const button = screen.getByRole("button");

      expect(button).toBeInTheDocument();
    });

    it("should render with secondary variant", () => {
      render(<Button variant="secondary">Secondary</Button>);

      const button = screen.getByRole("button");

      expect(button).toBeInTheDocument();
    });

    it("should render with ghost variant", () => {
      render(<Button variant="ghost">Ghost</Button>);

      const button = screen.getByRole("button");

      expect(button).toBeInTheDocument();
    });

    it("should render with link variant", () => {
      render(<Button variant="link">Link</Button>);

      const button = screen.getByRole("button");

      expect(button).toBeInTheDocument();
    });
  });

  describe("Sizes", () => {
    it("should render with default size", () => {
      render(<Button size="default">Default Size</Button>);

      const button = screen.getByRole("button");

      expect(button).toBeInTheDocument();
    });

    it("should render with small size", () => {
      render(<Button size="sm">Small</Button>);

      const button = screen.getByRole("button");

      expect(button).toBeInTheDocument();
    });

    it("should render with large size", () => {
      render(<Button size="lg">Large</Button>);

      const button = screen.getByRole("button");

      expect(button).toBeInTheDocument();
    });

    it("should render with icon size", () => {
      render(<Button size="icon">Icon</Button>);

      const button = screen.getByRole("button");

      expect(button).toBeInTheDocument();
    });

    it("should render with icon-sm size", () => {
      render(<Button size="icon-sm">Icon SM</Button>);

      const button = screen.getByRole("button");

      expect(button).toBeInTheDocument();
    });

    it("should render with icon-lg size", () => {
      render(<Button size="icon-lg">Icon LG</Button>);

      const button = screen.getByRole("button");

      expect(button).toBeInTheDocument();
    });
  });

  describe("Custom Props", () => {
    it("should apply custom className", () => {
      render(<Button className="custom-class">Custom</Button>);

      const button = screen.getByRole("button");

      expect(button).toHaveClass("custom-class");
    });

    it("should handle disabled state", () => {
      render(<Button disabled>Disabled</Button>);

      const button = screen.getByRole("button");

      expect(button).toBeDisabled();
    });

    it("should handle type attribute", () => {
      render(<Button type="submit">Submit</Button>);

      const button = screen.getByRole("button");

      expect(button).toHaveAttribute("type", "submit");
    });

    it("should pass through additional props", () => {
      render(<Button data-testid="test-button">Test</Button>);

      const button = screen.getByTestId("test-button");

      expect(button).toBeInTheDocument();
    });
  });

  describe("AsChild Prop", () => {
    it("should render as Slot when asChild is true", () => {
      render(
        <Button asChild>
          <a href="/test">Link Button</a>
        </Button>,
      );

      const link = screen.getByRole("link");

      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute("href", "/test");
    });

    it("should render as button when asChild is false", () => {
      render(<Button asChild={false}>Button</Button>);

      const button = screen.getByRole("button");

      expect(button).toBeInTheDocument();
    });
  });

  describe("Combinations", () => {
    it("should combine variant and size correctly", () => {
      render(
        <Button variant="destructive" size="lg">
          Large Destructive
        </Button>,
      );

      const button = screen.getByRole("button");

      expect(button).toBeInTheDocument();
      expect(button).toHaveTextContent("Large Destructive");
    });

    it("should combine variant, size, and custom className", () => {
      render(
        <Button variant="outline" size="sm" className="custom">
          Small Outline
        </Button>,
      );

      const button = screen.getByRole("button");

      expect(button).toBeInTheDocument();
      expect(button).toHaveClass("custom");
    });

    it("should work with all combinations of variants and sizes", () => {
      const variants = ["default", "destructive", "outline", "secondary", "ghost", "link"] as const;
      const sizes = ["default", "sm", "lg", "icon", "icon-sm", "icon-lg"] as const;

      variants.forEach((variant) => {
        sizes.forEach((size) => {
          const { container } = render(
            <Button variant={variant} size={size}>
              {variant}-{size}
            </Button>,
          );
          expect(container.querySelector("button")).toBeInTheDocument();
        });
      });
    });
  });

  describe("buttonVariants", () => {
    it("should export buttonVariants function", () => {
      expect(buttonVariants).toBeDefined();
      expect(typeof buttonVariants).toBe("function");
    });

    it("should generate correct class for default variant", () => {
      const classes = buttonVariants({ variant: "default" });

      expect(classes).toContain("bg-primary");
    });

    it("should generate correct class for destructive variant", () => {
      const classes = buttonVariants({ variant: "destructive" });

      expect(classes).toContain("bg-destructive");
    });

    it("should generate correct class for outline variant", () => {
      const classes = buttonVariants({ variant: "outline" });

      expect(classes).toContain("border");
    });

    it("should generate correct class for secondary variant", () => {
      const classes = buttonVariants({ variant: "secondary" });

      expect(classes).toContain("bg-secondary");
    });

    it("should generate correct class for ghost variant", () => {
      const classes = buttonVariants({ variant: "ghost" });

      expect(classes).toContain("hover:bg-accent");
    });

    it("should generate correct class for link variant", () => {
      const classes = buttonVariants({ variant: "link" });

      expect(classes).toContain("underline-offset-4");
    });
  });
});
