import { ArrowLeft } from "lucide-react";
import { Brand } from "@/components/Site";

export function WorkshopAuth({ children }: { children: React.ReactNode }) {
  return <main id="contenu" className="deskAuth">
    <div className="deskAuthIdentity">
      <Brand />
      <div className="deskAuthPhoto" aria-hidden="true" />
    </div>
    <div className="deskAuthMain">
      <div className="deskAuthBox">
        {children}
        <a className="deskBack" href="/"><ArrowLeft size={17} aria-hidden="true" /> Revenir au site</a>
      </div>
    </div>
  </main>;
}
