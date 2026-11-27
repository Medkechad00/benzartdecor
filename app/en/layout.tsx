import { PilotLayout } from "@/components/PilotLayout";
export { metadata } from "@/components/Document";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <PilotLayout lang="en">{children}</PilotLayout>;
}
