import { Navbar } from "@/components/marketing/Navbar";
import { Pie } from "@/components/marketing/Pie";
import { WhatsAppCTA } from "@/components/marketing/WhatsAppCTA";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      {children}
      <Pie />
      <WhatsAppCTA />
    </>
  );
}