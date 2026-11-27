import {
  PilotPage,
  pilotMeta,
  pilotParams,
  type PilotProps,
} from "@/components/PilotPage";
export const revalidate = 60;
export function generateStaticParams() {
  return pilotParams("en");
}
export function generateMetadata(props: PilotProps) {
  return pilotMeta("en", props);
}
export default function Page(props: PilotProps) {
  return <PilotPage lang="en" props={props} />;
}
