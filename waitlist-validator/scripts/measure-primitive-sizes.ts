import fs from "fs";
import path from "path";
import zlib from "zlib";

interface ComponentSizeInfo {
  name: string;
  tsxBytes: number;
  cssBytes: number;
  totalGzipBytes: number;
  budgetKb: number;
  passed: boolean;
}

const PRIMITIVES = [
  { name: "Button", dir: "button", tsx: "Button.tsx", css: "Button.module.css", budgetKb: 15 },
  { name: "Input", dir: "input", tsx: "Input.tsx", css: "Input.module.css", budgetKb: 15 },
  { name: "Select", dir: "select", tsx: "Select.tsx", css: "Select.module.css", budgetKb: 35 },
  { name: "Dialog", dir: "dialog", tsx: "Dialog.tsx", css: "Dialog.module.css", budgetKb: 30 },
  { name: "Toast", dir: "toast", tsx: "Toast.tsx", css: "Toast.module.css", budgetKb: 30 },
  { name: "Tabs", dir: "tabs", tsx: "Tabs.tsx", css: "Tabs.module.css", budgetKb: 25 },
  { name: "Skeleton", dir: "skeleton", tsx: "Skeleton.tsx", css: "Skeleton.module.css", budgetKb: 10 },
];

export function measureSizes(): ComponentSizeInfo[] {
  const baseDir = path.join(process.cwd(), "src", "components", "sf-ui");
  const results: ComponentSizeInfo[] = [];

  for (const prim of PRIMITIVES) {
    const tsxPath = path.join(baseDir, prim.dir, prim.tsx);
    const cssPath = path.join(baseDir, prim.dir, prim.css);

    const tsxContent = fs.existsSync(tsxPath) ? fs.readFileSync(tsxPath) : Buffer.from("");
    const cssContent = fs.existsSync(cssPath) ? fs.readFileSync(cssPath) : Buffer.from("");

    const combined = Buffer.concat([tsxContent, cssContent]);
    const gzipped = zlib.gzipSync(combined);

    const gzipKb = gzipped.length / 1024;
    const passed = gzipKb <= prim.budgetKb;

    results.push({
      name: prim.name,
      tsxBytes: tsxContent.length,
      cssBytes: cssContent.length,
      totalGzipBytes: gzipped.length,
      budgetKb: prim.budgetKb,
      passed,
    });
  }

  return results;
}

if (require.main === module) {
  console.log("📊 Measuring Sameface UI Primitive Sizes & Budgets...\n");
  const results = measureSizes();

  console.table(
    results.map((r) => ({
      Component: r.name,
      "Source (Bytes)": r.tsxBytes,
      "CSS (Bytes)": r.cssBytes,
      "Gzipped (Bytes)": r.totalGzipBytes,
      "Budget (KB)": `${r.budgetKb} KB`,
      Status: r.passed ? "✅ PASS" : "❌ FAIL",
    }))
  );

  const allPassed = results.every((r) => r.passed);
  if (!allPassed) {
    console.error("❌ Component size budget exceeded!");
    process.exit(1);
  } else {
    console.log("✅ All primitives are within their strict performance budgets.");
  }
}
