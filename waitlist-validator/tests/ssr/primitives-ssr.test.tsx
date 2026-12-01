import React from "react";
import ReactDOMServer from "react-dom/server";
import { describe, it, expect, vi } from "vitest";
import { Button, IconButton, ButtonGroup } from "../../src/components/sf-ui/button";
import { Input } from "../../src/components/sf-ui/input";
import { Select } from "../../src/components/sf-ui/select";
import { Dialog, DialogTrigger, DialogContent, DialogTitle } from "../../src/components/sf-ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../../src/components/sf-ui/tabs";
import { Skeleton, SkeletonCard, SkeletonText } from "../../src/components/sf-ui/skeleton";
import { FormField, FormLabel, FormDescription } from "../../src/components/sf-ui/form";
import { SfPortalProvider } from "../../src/components/sf-ui/portal/SfPortalContext";

describe("SSR Primitives Rendering (ReactDOMServer)", () => {
  it("renders server components without error", () => {
    const html = ReactDOMServer.renderToString(
      <div>
        <Button variant="primary" size="lg">Server Button</Button>
        <Button loading>Loading Button</Button>
        <IconButton aria-label="Action" icon={<span>*</span>} />
        <ButtonGroup label="Group">
          <Button>1</Button>
        </ButtonGroup>
        <Skeleton width={100} height={20} />
        <SkeletonCard />
        <SkeletonText lines={3} />
      </div>
    );

    expect(html).toContain("Server Button");
    expect(html).toContain("data-variant=\"primary\"");
    expect(html).toContain("aria-busy=\"true\"");
  });

  it("renders interactive components in SSR environment without useLayoutEffect warnings", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const html = ReactDOMServer.renderToString(
      <SfPortalProvider>
        <FormField>
          <FormLabel>Label</FormLabel>
          <Input placeholder="Input test" />
          <FormDescription>Description test</FormDescription>
        </FormField>

        <Select
          placeholder="Select test"
          options={[{ value: "1", label: "Option 1" }]}
        />

        <Tabs defaultValue="t1">
          <TabsList>
            <TabsTrigger value="t1">Tab 1</TabsTrigger>
          </TabsList>
          <TabsContent value="t1">Content 1</TabsContent>
        </Tabs>
      </SfPortalProvider>
    );

    expect(html).toContain("Input test");
    expect(html).toContain("Select test");
    expect(html).toContain("Content 1");

    // Assert no useLayoutEffect SSR warnings
    const layoutEffectWarnings = [...errorSpy.mock.calls, ...warnSpy.mock.calls].filter(
      (call) => typeof call[0] === "string" && call[0].includes("useLayoutEffect")
    );
    expect(layoutEffectWarnings).toHaveLength(0);

    errorSpy.mockRestore();
    warnSpy.mockRestore();
  });
});
