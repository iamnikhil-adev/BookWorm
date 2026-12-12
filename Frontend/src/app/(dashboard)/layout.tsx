import { AppNavbar } from "@/components/AppNavbar";
import { PageTransition } from "@/components/PageTransition";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <AppNavbar />
      {/* tabIndex makes this a valid focus target for the "Skip to main content" link */}
      <div id="main-content" tabIndex={-1} className="pb-20 outline-none lg:pb-0 lg:pl-[92px]">
        <PageTransition>{children}</PageTransition>
      </div>
    </div>
  );
}
