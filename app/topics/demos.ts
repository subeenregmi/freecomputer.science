import type { Demo } from "@/demo/surface.ts";

const files = import.meta.glob<() => Demo>("./*/demo.ts", { import: "demo" });

export const loadDemo = (slug: string) => files[`./${slug}/demo.ts`]();
