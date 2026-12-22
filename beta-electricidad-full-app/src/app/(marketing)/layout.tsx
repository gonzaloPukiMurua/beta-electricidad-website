import { Navbar } from "@/components/marketing/Navbar";
import { Pie } from "@/components/marketing/Pie";
import { WhatsAppCTA } from "@/components/marketing/WhatsAppCTA";
import { ProveedorSesion } from "@/components/cuenta/Sesion";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProveedorSesion>
      <Navbar />
      {children}
      <Pie />
      <WhatsAppCTA />
    </ProveedorSesion>
  );
}