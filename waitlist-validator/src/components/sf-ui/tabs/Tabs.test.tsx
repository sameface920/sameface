import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import "vitest-axe/extend-expect";
import { describe, it, expect } from "vitest";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./Tabs";

describe("Tabs Primitive", () => {
  it("renders tabs and switches active panel on click", async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="scenes" badge={5}>Scenes</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">Overview Panel Content</TabsContent>
        <TabsContent value="scenes">Scenes Panel Content</TabsContent>
      </Tabs>
    );

    expect(screen.getByText("Overview Panel Content")).toBeInTheDocument();
    expect(screen.queryByText("Scenes Panel Content")).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /Scenes/ }));
    expect(screen.getByText("Scenes Panel Content")).toBeInTheDocument();
    expect(screen.queryByText("Overview Panel Content")).not.toBeInTheDocument();
  });

  it("navigates tabs using arrow keys (roving tabindex)", async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="tab1">
        <TabsList>
          <TabsTrigger value="tab1">Tab 1</TabsTrigger>
          <TabsTrigger value="tab2">Tab 2</TabsTrigger>
        </TabsList>
        <TabsContent value="tab1">Content 1</TabsContent>
        <TabsContent value="tab2">Content 2</TabsContent>
      </Tabs>
    );

    const tab1 = screen.getByRole("tab", { name: "Tab 1" });
    tab1.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByText("Content 2")).toBeInTheDocument();
  });

  it("passes axe accessibility checks", async () => {
    const { container } = render(
      <Tabs defaultValue="tab1">
        <TabsList>
          <TabsTrigger value="tab1">First</TabsTrigger>
          <TabsTrigger value="tab2">Second</TabsTrigger>
        </TabsList>
        <TabsContent value="tab1">Panel 1</TabsContent>
        <TabsContent value="tab2">Panel 2</TabsContent>
      </Tabs>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
