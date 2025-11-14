import { render, screen } from "@testing-library/react";

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./card";

describe("Card Components", () => {
  describe("Card", () => {
    it("should render card with correct slot attribute", () => {
      render(<Card data-testid="card">Card Content</Card>);

      const card = screen.getByTestId("card");

      expect(card).toBeInTheDocument();
      expect(card).toHaveAttribute("data-slot", "card");
    });

    it("should apply custom className to card", () => {
      render(
        <Card className="custom-class" data-testid="card">
          Card Content
        </Card>,
      );

      const card = screen.getByTestId("card");

      expect(card).toHaveClass("custom-class");
    });

    it("should render children content", () => {
      render(<Card>Test Card Content</Card>);

      expect(screen.getByText("Test Card Content")).toBeInTheDocument();
    });
  });

  describe("CardHeader", () => {
    it("should render card header with correct slot attribute", () => {
      render(<CardHeader data-testid="card-header">Header Content</CardHeader>);

      const header = screen.getByTestId("card-header");

      expect(header).toBeInTheDocument();
      expect(header).toHaveAttribute("data-slot", "card-header");
    });

    it("should apply custom className to card header", () => {
      render(
        <CardHeader className="custom-header" data-testid="card-header">
          Header
        </CardHeader>,
      );

      const header = screen.getByTestId("card-header");

      expect(header).toHaveClass("custom-header");
    });
  });

  describe("CardTitle", () => {
    it("should render card title with correct slot attribute", () => {
      render(<CardTitle data-testid="card-title">Title</CardTitle>);

      const title = screen.getByTestId("card-title");

      expect(title).toBeInTheDocument();
      expect(title).toHaveAttribute("data-slot", "card-title");
    });

    it("should apply custom className to card title", () => {
      render(
        <CardTitle className="custom-title" data-testid="card-title">
          Title
        </CardTitle>,
      );

      const title = screen.getByTestId("card-title");

      expect(title).toHaveClass("custom-title");
    });
  });

  describe("CardDescription", () => {
    it("should render card description with correct slot attribute", () => {
      render(<CardDescription data-testid="card-description">Description</CardDescription>);

      const description = screen.getByTestId("card-description");

      expect(description).toBeInTheDocument();
      expect(description).toHaveAttribute("data-slot", "card-description");
    });

    it("should apply custom className to card description", () => {
      render(
        <CardDescription className="custom-desc" data-testid="card-description">
          Description
        </CardDescription>,
      );

      const description = screen.getByTestId("card-description");

      expect(description).toHaveClass("custom-desc");
    });
  });

  describe("CardAction", () => {
    it("should render card action with correct slot attribute", () => {
      render(<CardAction data-testid="card-action">Action</CardAction>);

      const action = screen.getByTestId("card-action");

      expect(action).toBeInTheDocument();
      expect(action).toHaveAttribute("data-slot", "card-action");
    });

    it("should apply custom className to card action", () => {
      render(
        <CardAction className="custom-action" data-testid="card-action">
          Action
        </CardAction>,
      );

      const action = screen.getByTestId("card-action");

      expect(action).toHaveClass("custom-action");
    });
  });

  describe("CardContent", () => {
    it("should render card content with correct slot attribute", () => {
      render(<CardContent data-testid="card-content">Content</CardContent>);

      const content = screen.getByTestId("card-content");

      expect(content).toBeInTheDocument();
      expect(content).toHaveAttribute("data-slot", "card-content");
    });

    it("should apply custom className to card content", () => {
      render(
        <CardContent className="custom-content" data-testid="card-content">
          Content
        </CardContent>,
      );

      const content = screen.getByTestId("card-content");

      expect(content).toHaveClass("custom-content");
    });
  });

  describe("CardFooter", () => {
    it("should render card footer with correct slot attribute", () => {
      render(<CardFooter data-testid="card-footer">Footer</CardFooter>);

      const footer = screen.getByTestId("card-footer");

      expect(footer).toBeInTheDocument();
      expect(footer).toHaveAttribute("data-slot", "card-footer");
    });

    it("should apply custom className to card footer", () => {
      render(
        <CardFooter className="custom-footer" data-testid="card-footer">
          Footer
        </CardFooter>,
      );

      const footer = screen.getByTestId("card-footer");

      expect(footer).toHaveClass("custom-footer");
    });
  });

  describe("Integration", () => {
    it("should render complete card with all components", () => {
      render(
        <Card>
          <CardHeader>
            <CardTitle>Test Title</CardTitle>
            <CardDescription>Test Description</CardDescription>
            <CardAction>Action Button</CardAction>
          </CardHeader>
          <CardContent>Test Content</CardContent>
          <CardFooter>Test Footer</CardFooter>
        </Card>,
      );

      expect(screen.getByText("Test Title")).toBeInTheDocument();
      expect(screen.getByText("Test Description")).toBeInTheDocument();
      expect(screen.getByText("Action Button")).toBeInTheDocument();
      expect(screen.getByText("Test Content")).toBeInTheDocument();
      expect(screen.getByText("Test Footer")).toBeInTheDocument();
    });

    it("should pass through additional props to all components", () => {
      render(
        <>
          <Card data-custom="card-prop" data-testid="card" />
          <CardHeader data-custom="header-prop" data-testid="header" />
          <CardTitle data-custom="title-prop" data-testid="title" />
          <CardDescription data-custom="desc-prop" data-testid="desc" />
          <CardAction data-custom="action-prop" data-testid="action" />
          <CardContent data-custom="content-prop" data-testid="content" />
          <CardFooter data-custom="footer-prop" data-testid="footer" />
        </>,
      );

      expect(screen.getByTestId("card")).toHaveAttribute("data-custom", "card-prop");
      expect(screen.getByTestId("header")).toHaveAttribute("data-custom", "header-prop");
      expect(screen.getByTestId("title")).toHaveAttribute("data-custom", "title-prop");
      expect(screen.getByTestId("desc")).toHaveAttribute("data-custom", "desc-prop");
      expect(screen.getByTestId("action")).toHaveAttribute("data-custom", "action-prop");
      expect(screen.getByTestId("content")).toHaveAttribute("data-custom", "content-prop");
      expect(screen.getByTestId("footer")).toHaveAttribute("data-custom", "footer-prop");
    });
  });
});
