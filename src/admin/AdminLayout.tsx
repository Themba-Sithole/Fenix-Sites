import { useState, useEffect, useRef } from "react";
import { NavLink, Outlet, useNavigate, useLocation, Link } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  LogOut,
  ExternalLink,
  Inbox,
  BarChart3,
  DollarSign,
  MessageSquare,
  Mail,
  Shield,
  Settings,
  Menu,
  RefreshCw,
  Bell,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { AdminDataProvider, useAdminData } from "../context/AdminDataContext";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Sheet, SheetContent, SheetTrigger } from "../components/ui/sheet";
import type { UserRole } from "../lib/types/database";

interface NavItem {
  to: string;
  label: string;
  icon: React.ElementType;
  end?: boolean;
  badge?: boolean;
  roles?: UserRole[];
}

const navItems: NavItem[] = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/projects", label: "Projects", icon: FolderKanban, roles: ["super_admin", "admin", "editor"] },
  { to: "/admin/clients", label: "Clients", icon: Users, roles: ["super_admin", "admin", "editor"] },
  { to: "/admin/inquiries", label: "Inquiries", icon: Inbox, badge: true, roles: ["super_admin", "admin", "editor"] },
  { to: "/admin/email", label: "Email", icon: Mail, roles: ["super_admin", "admin", "editor"] },
  { to: "/admin/messages", label: "Notes", icon: MessageSquare, roles: ["super_admin", "admin", "editor"] },
  { to: "/admin/finance", label: "Finance", icon: DollarSign, roles: ["super_admin", "admin", "finance"] },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3, roles: ["super_admin", "admin", "editor", "finance", "viewer"] },
  { to: "/admin/users", label: "Team", icon: Shield, roles: ["super_admin"] },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  editor: "Editor",
  finance: "Finance",
  viewer: "Viewer",
};

const pageTitles: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/projects": "Projects",
  "/admin/clients": "Clients",
  "/admin/inquiries": "Inquiries",
  "/admin/email": "Client email",
  "/admin/messages": "Notes",
  "/admin/finance": "Finance",
  "/admin/analytics": "Analytics",
  "/admin/users": "Team",
  "/admin/settings": "Settings",
};

function SidebarBrand({ compact }: { compact?: boolean }) {
  return (
    <div className="admin-sidebar-brand">
      <img src="/fenix-logo.png" alt="Fenix Sites" className="admin-logo" />
      {!compact && (
        <p className="admin-sidebar-brand-text text-[#d4a017] text-[8px] uppercase tracking-[0.22em] font-medium mt-2">
          Command Center
        </p>
      )}
    </div>
  );
}

function SidebarNav({
  onNavigate,
  compact,
  showInquiryBadges,
}: {
  onNavigate?: () => void;
  compact?: boolean;
  showInquiryBadges: boolean;
}) {
  const { hasRole } = useAuth();
  const { newInquiryCount } = useAdminData();

  const visibleNav = navItems.filter(
    (item) => !item.roles || item.roles.some((r) => hasRole(r))
  );

  return (
    <nav className="flex-1 min-h-0 px-2.5 py-2 overflow-y-auto overflow-x-hidden">
      {!compact && (
        <p className="admin-sidebar-menu-label px-2.5 pb-2 pt-1 text-[10px] uppercase tracking-[0.18em] text-gray-600 font-medium">
          Menu
        </p>
      )}
      <div className="space-y-0.5">
        {visibleNav.map(({ to, label, icon: Icon, end, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            title={compact ? label : undefined}
            className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}
          >
            <span className="flex items-center gap-2.5 min-w-0 flex-1">
              <Icon className="admin-nav-icon" />
              <span className="admin-nav-label truncate">{label}</span>
            </span>
            {badge && showInquiryBadges && newInquiryCount > 0 && (
              <Badge className="admin-nav-badge admin-badge-gold border-0 text-[10px] h-5 min-w-5 px-1.5 shrink-0 ml-1">
                {newInquiryCount}
              </Badge>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

function SidebarFooter({ onSignOut, compact }: { onSignOut: () => void; compact?: boolean }) {
  const { user, profile } = useAuth();

  return (
    <div className="shrink-0 p-2.5 border-t border-[rgba(212,160,23,0.1)] space-y-0.5 min-w-0">
      <div className="admin-sidebar-profile px-2.5 py-2.5 rounded-xl bg-[rgba(212,160,23,0.04)] border border-[rgba(212,160,23,0.08)] min-w-0">
        <p className="text-white text-xs font-medium truncate">
          {profile?.full_name ?? user?.email?.split("@")[0]}
        </p>
        <p className="text-gray-500 text-[10px] truncate mt-0.5">{user?.email}</p>
        {profile?.role && (
          <Badge className="mt-1.5 admin-badge-gold text-[9px]">{ROLE_LABELS[profile.role]}</Badge>
        )}
      </div>
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        title="View Website"
        className="admin-sidebar-footer-link flex items-center gap-2 text-xs text-gray-500 hover:text-[#f6c34f] px-2.5 py-2 rounded-xl hover:bg-[rgba(212,160,23,0.04)] transition-colors"
      >
        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
        <span className="admin-sidebar-footer-text">View Website</span>
      </a>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        title="Sign Out"
        className="admin-sidebar-signout w-full justify-start text-gray-500 hover:text-[#f6c34f] hover:bg-[rgba(212,160,23,0.04)] rounded-xl h-9"
        onClick={onSignOut}
      >
        <LogOut className="w-3.5 h-3.5 mr-2 shrink-0" />
        <span className="admin-sidebar-footer-text">Sign Out</span>
      </Button>
    </div>
  );
}

function AdminShell() {
  const { signOut, hasRole, profile } = useAuth();
  const { refreshing, refetch, newInquiryCount } = useAdminData();
  const canViewInquiries = hasRole("super_admin", "admin", "editor");
  const compactSidebar = profile?.settings?.compact_sidebar ?? false;
  const showInquiryBadges = profile?.settings?.email_notifications !== false;
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const skipRouteRefetch = useRef(true);

  const handleSignOut = async () => {
    await signOut();
    navigate("/admin/login");
  };

  const pageTitle =
    pageTitles[location.pathname] ??
    (location.pathname.includes("/projects/")
      ? "Edit Project"
      : location.pathname.includes("/clients/")
        ? "Edit Client"
        : "Admin");

  useEffect(() => {
    if (skipRouteRefetch.current) {
      skipRouteRefetch.current = false;
      return;
    }
    void refetch();
  }, [location.pathname, refetch]);

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar${compactSidebar ? " admin-sidebar--compact" : ""}`}>
        <div className="admin-sidebar-glow" />
        <SidebarBrand compact={compactSidebar} />
        <SidebarNav compact={compactSidebar} showInquiryBadges={showInquiryBadges} />
        <SidebarFooter onSignOut={() => void handleSignOut()} compact={compactSidebar} />
      </aside>

      <div className="admin-main-column">
        <header className="admin-header">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="md:hidden text-gray-400 hover:text-[#f6c34f] h-9 w-9 p-0 shrink-0"
              >
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className={`admin-sidebar p-0 flex flex-col w-[min(18rem,85vw)]${compactSidebar ? " admin-sidebar--compact" : ""}`}>
              <SidebarBrand compact={compactSidebar} />
              <SidebarNav onNavigate={() => setMobileOpen(false)} compact={compactSidebar} showInquiryBadges={showInquiryBadges} />
              <SidebarFooter onSignOut={() => void handleSignOut()} compact={compactSidebar} />
            </SheetContent>
          </Sheet>

          <p className="admin-heading text-[#d4a017] text-base sm:text-lg flex-1 truncate min-w-0 hidden sm:block">
            {pageTitle}
          </p>
          <div className="flex-1 sm:hidden min-w-0" />

          <div className="flex items-center gap-0.5 shrink-0">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => refetch()}
              disabled={refreshing}
              className="text-gray-500 hover:text-[#f6c34f] h-9 w-9 p-0"
              title="Refresh data"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            </Button>
            {canViewInquiries && (
              <Link to="/admin/inquiries" className="relative">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-gray-500 hover:text-[#f6c34f] h-9 w-9 p-0"
                  title="Inquiries"
                >
                  <Bell className="w-4 h-4" />
                </Button>
                {showInquiryBadges && newInquiryCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#d4a017] rounded-full text-[9px] text-black flex items-center justify-center font-bold">
                    {newInquiryCount > 9 ? "9+" : newInquiryCount}
                  </span>
                )}
              </Link>
            )}
            <Link to="/admin/settings">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-gray-500 hover:text-[#f6c34f] h-9 w-9 p-0"
                title="Settings"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </header>

        <main className="admin-main">
          <div className="admin-content-wrap">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export function AdminLayout() {
  return (
    <AdminDataProvider>
      <AdminShell />
    </AdminDataProvider>
  );
}
