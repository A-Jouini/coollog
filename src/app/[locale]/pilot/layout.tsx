import type { ReactNode } from "react";
import { Space } from "@/components/space/space";
export default function Layout({ children }: { children: ReactNode }) {
  return <Space mode="pilot">{children}</Space>;
}
