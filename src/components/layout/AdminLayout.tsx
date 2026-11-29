import { motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { AdminSidebar, SidebarProvider, useSidebarCollapsed } from "./AdminSidebar";
import { Menu } from "lucide-react";

interface AdminLayoutProps {
  children: React.ReactNode;
}

const ROUTE_TITLES: Record<string, string> = {
  "/dashboard":            "Dashboard",
  "/orders":               "Orders",
  "/transactions":         "Transactions",
  "/withdrawals":          "Withdrawals",
  "/categories":           "Categories",
  "/products":             "Products",
  "/offers":               "Offers",
  "/personalization":      "Personalization",
  "/professionals":        "Professionals",
  "/users":                "Customers",
  "/cities":               "Cities",
  "/service-availability": "Service Availability",
  "/parts":                "Parts",
  "/reviews":              "Reviews",
};

const getTitle = (pathname: string) => {
  const exact = ROUTE_TITLES[pathname];
  if (exact) return exact;
  const match = Object.entries(ROUTE_TITLES).find(([k]) => pathname.startsWith(k + "/"));
  return match ? match[1] : "Admin";
};

const AdminLayoutContent = ({ children }: AdminLayoutProps) => {
  const { collapsed, isMobile, setMobileOpen } = useSidebarCollapsed();
  const location = useLocation();
  const title = getTitle(location.pathname);

  return (
    <div className="min-h-screen bg-background flex w-full overflow-x-hidden">
      <AdminSidebar />

      <motion.main
        initial={false}
        animate={{ marginLeft: isMobile ? 0 : collapsed ? 72 : 256 }}
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className="flex-1 min-h-screen flex flex-col w-full min-w-0"
      >
        {/* Top header */}
        <header
          className="sticky top-0 z-30 h-14 md:h-16 bg-card/95 backdrop-blur-sm border-b border-border flex items-center px-4 md:px-8 gap-3"
          style={{ boxShadow: "0 1px 0 hsl(var(--border))" }}
        >
          {/* Mobile hamburger menu toggle */}
          <button
            onClick={() => setMobileOpen(true)}
            className="md:hidden p-2 -ml-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex-1 min-w-0">
            <h1 className="text-sm md:text-base font-semibold text-foreground truncate leading-none">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
              <span className="text-xs font-bold text-primary">A</span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="flex-1 p-3.5 sm:p-5 md:p-8 flex flex-col w-full min-w-0"
        >
          {children}
        </motion.div>
      </motion.main>
    </div>
  );
};

export const AdminLayout = ({ children }: AdminLayoutProps) => (
  <SidebarProvider>
    <AdminLayoutContent>{children}</AdminLayoutContent>
  </SidebarProvider>
);