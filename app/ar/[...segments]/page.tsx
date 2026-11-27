import {
  PilotPage,
  pilotMeta,
  pilotParams,
  type PilotProps,
} from "@/components/PilotPage";
export const revalidate = 60;
export function generateStaticParams() {
  return pilotParams("ar");
}
export function generateMetadata(props: PilotProps) {
  return pilotMeta("ar", props);
}
export default function Page(props: PilotProps) {
  return <PilotPage lang="ar" props={props} />;
}
