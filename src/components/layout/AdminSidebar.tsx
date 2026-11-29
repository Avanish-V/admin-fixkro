import { useState, createContext, useContext, useEffect, ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  FolderOpen,
  Package,
  Tags,
  ShoppingCart,
  CreditCard,
  Users,
  MapPin,
  Star,
  ChevronLeft,
  UserCircle,
  ChevronRight,
  Cog,
  Banknote,
  Palette,
  LocateFixed,
  LogOut,
  Settings,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  icon: React.ElementType;
  label: string;
  path: string;
  group?: string;
}

const navItems: NavItem[] = [
  { icon: LayoutDashboard, label: "Dashboard",           path: "/dashboard",           group: "Overview" },
  { icon: ShoppingCart,    label: "Orders",              path: "/orders",              group: "Operations" },
  { icon: CreditCard,      label: "Transactions",        path: "/transactions",        group: "Operations" },
  { icon: Banknote,        label: "Withdrawals",         path: "/withdrawals",         group: "Operations" },
  { icon: FolderOpen,      label: "Categories",          path: "/categories",          group: "Catalog" },
  { icon: Package,         label: "Products",            path: "/products",            group: "Catalog" },
  { icon: Tags,            label: "Offers",              path: "/offers",              group: "Catalog" },
  { icon: Palette,         label: "Personalization",     path: "/personalization",     group: "Catalog" },
  { icon: Users,           label: "Professionals",       path: "/professionals",       group: "People" },
  { icon: UserCircle,      label: "Customers",           path: "/users",               group: "People" },
  { icon: MapPin,          label: "Cities",              path: "/cities",              group: "Config" },
  { icon: LocateFixed,     label: "Service Availability",path: "/service-availability",group: "Config" },
  { icon: Cog,             label: "Parts",               path: "/parts",               group: "Config" },
  { icon: Star,            label: "Reviews",             path: "/reviews",             group: "Config" },
];

const GROUPS = ["Overview", "Operations", "Catalog", "People", "Config"];

interface SidebarContextType {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
  isMobile: boolean;
}

const SidebarContext = createContext<SidebarContextType>({
  collapsed: false,
  setCollapsed: () => {},
  mobileOpen: false,
  setMobileOpen: () => {},
  isMobile: false,
});

export const useSidebarCollapsed = () => useContext(SidebarContext);

export const SidebarProvider = ({ children }: { children: ReactNode }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) {
        setMobileOpen(false);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <SidebarContext.Provider
      value={{ collapsed, setCollapsed, mobileOpen, setMobileOpen, isMobile }}
    >
      {children}
    </SidebarContext.Provider>
  );
};

export const AdminSidebar = () => {
  const { collapsed, setCollapsed, mobileOpen, setMobileOpen, isMobile } = useSidebarCollapsed();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + "/");

  // Close mobile sidebar on route change
  useEffect(() => {
    if (isMobile) {
      setMobileOpen(false);
    }
  }, [location.pathname, isMobile, setMobileOpen]);

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      <AnimatePresence>
        {isMobile && mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar Aside */}
      <motion.aside
        initial={false}
        animate={
          isMobile
            ? { x: mobileOpen ? 0 : -288, width: 288 }
            : { x: 0, width: collapsed ? 72 : 256 }
        }
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className={cn(
          "fixed left-0 top-0 h-screen flex flex-col z-50 overflow-hidden shadow-2xl md:shadow-none",
          isMobile && !mobileOpen ? "pointer-events-none" : "pointer-events-auto"
        )}
        style={{
          background: "hsl(var(--sidebar-background))",
          borderRight: "1px solid hsl(var(--sidebar-border))",
        }}
      >
        {/* ── Logo & Header ── */}
        <div
          className="flex items-center justify-between px-4 h-16 border-b shrink-0"
          style={{ borderColor: "hsl(var(--sidebar-border))" }}
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0 shadow-lg">
              <span className="text-white font-black text-sm">F</span>
            </div>
            <AnimatePresence>
              {(!collapsed || isMobile) && (
                <motion.div
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.18 }}
                  className="overflow-hidden"
                >
                  <p className="text-white font-bold text-base tracking-wider leading-tight">FIXITO</p>
                  <p
                    className="text-[11px] font-medium tracking-wide"
                    style={{ color: "hsl(var(--sidebar-foreground))", opacity: 0.6 }}
                  >
                    Admin Panel
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Close button on mobile screens */}
          {isMobile && (
            <button
              onClick={() => setMobileOpen(false)}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-white hover:bg-white/10 transition-colors md:hidden"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* ── Nav ── */}
        <nav className="flex-1 overflow-y-auto custom-scrollbar py-3 px-2">
          {GROUPS.map((group) => {
            const items = navItems.filter((n) => n.group === group);
            return (
              <div key={group} className="mb-1">
                {/* Group label */}
                <AnimatePresence>
                  {(!collapsed || isMobile) && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="px-3 pt-3 pb-1 text-[10px] font-bold uppercase tracking-widest"
                      style={{ color: "hsl(var(--sidebar-foreground))", opacity: 0.4 }}
                    >
                      {group}
                    </motion.p>
                  )}
                </AnimatePresence>

                {items.map((item) => {
                  const active = isActive(item.path);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => {
                        if (isMobile) setMobileOpen(false);
                      }}
                      title={collapsed && !isMobile ? item.label : undefined}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-lg mb-0.5 transition-all duration-150 group relative",
                        active ? "sidebar-item-active" : "sidebar-item"
                      )}
                    >
                      {/* Active left accent */}
                      {active && (
                        <motion.div
                          layoutId="activeNav"
                          className="absolute left-0 top-1 bottom-1 w-0.5 rounded-r-full"
                          style={{ background: "hsl(var(--sidebar-primary))" }}
                          transition={{ type: "spring", stiffness: 500, damping: 35 }}
                        />
                      )}

                      <Icon
                        className={cn(
                          "w-4 h-4 shrink-0 transition-colors",
                          active
                            ? "text-[hsl(var(--sidebar-primary))]"
                            : "text-[hsl(var(--sidebar-foreground))] opacity-60 group-hover:opacity-100"
                        )}
                      />

                      <AnimatePresence mode="wait">
                        {(!collapsed || isMobile) && (
                          <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.14 }}
                            className={cn(
                              "text-sm truncate",
                              active
                                ? "font-semibold text-[hsl(var(--sidebar-primary))]"
                                : "font-medium text-[hsl(var(--sidebar-foreground))]"
                            )}
                          >
                            {item.label}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* ── Bottom ── */}
        <div
          className="px-2 pb-3 pt-2 border-t shrink-0 space-y-0.5"
          style={{ borderColor: "hsl(var(--sidebar-border))" }}
        >
          <Link
            to="/settings"
            onClick={() => {
              if (isMobile) setMobileOpen(false);
            }}
            title={collapsed && !isMobile ? "Settings" : undefined}
            className="sidebar-item flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150"
          >
            <Settings
              className="w-4 h-4 shrink-0 opacity-60"
              style={{ color: "hsl(var(--sidebar-foreground))" }}
            />
            <AnimatePresence>
              {(!collapsed || isMobile) && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-sm font-medium"
                  style={{ color: "hsl(var(--sidebar-foreground))" }}
                >
                  Settings
                </motion.span>
              )}
            </AnimatePresence>
          </Link>

          <button
            onClick={() => {
              if (isMobile) setMobileOpen(false);
              navigate("/login");
            }}
            title={collapsed && !isMobile ? "Logout" : undefined}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 hover:bg-red-500/10 group"
          >
            <LogOut className="w-4 h-4 shrink-0 text-red-400 group-hover:text-red-300" />
            <AnimatePresence>
              {(!collapsed || isMobile) && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-sm font-medium text-red-400 group-hover:text-red-300"
                >
                  Logout
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>

        {/* ── Collapse toggle (Desktop only) ── */}
        {!isMobile && (
          <motion.button
            onClick={() => setCollapsed(!collapsed)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="absolute -right-3 top-[72px] w-6 h-6 rounded-full border flex items-center justify-center transition-colors z-50"
            style={{
              background: "hsl(var(--sidebar-background))",
              borderColor: "hsl(var(--sidebar-border))",
              color: "hsl(var(--sidebar-foreground))",
            }}
          >
            {collapsed ? (
              <ChevronRight className="w-3.5 h-3.5" />
            ) : (
              <ChevronLeft className="w-3.5 h-3.5" />
            )}
          </motion.button>
        )}
      </motion.aside>
    </>
  );
};