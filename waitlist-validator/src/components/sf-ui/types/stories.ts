import React from "react";

export interface StoryObj<T = any> {
  name?: string;
  render?: (args?: T) => React.ReactNode;
  args?: Partial<T>;
  parameters?: {
    docs?: {
      description?: {
        story?: string;
      };
    };
    a11y?: {
      test?: "error" | "todo" | "off";
    };
    [key: string]: any;
  };
  play?: (context: { canvasElement: HTMLElement }) => Promise<void> | void;
}

export interface Meta<T = any> {
  title: string;
  component?: React.ComponentType<T>;
  tags?: string[];
  parameters?: {
    docs?: {
      description?: {
        component?: string;
      };
    };
    [key: string]: any;
  };
}
