import { useMemo, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  FolderKanban,
  Users,
  Eye,
  Star,
  Inbox,
  FileEdit,
  Plus,
  ArrowRight,
  MessageSquare,
  AlertCircle,
  RefreshCw,
  DollarSign,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { useAdminData } from "../../context/AdminDataContext";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import {
  AdminStatCard,
  DashboardSkeleton,
  AdminEmptyState,
} from "../../components/admin/AdminWidgets";
import {
  AdminPage,
  AdminSection,
  adminCardClass,
  adminBtnOutlineClass,
  adminBtnPrimaryClass,
} from "../../components/admin/AdminFormField";
import { fadeInUp } from "../../lib/motion";

const statusColors: Record<string, string> = {
  lead: "bg-blue-500/20 text-blue-300",
  active: "bg-emerald-500/20 text-emerald-300",
  completed: "bg-purple-500/20 text-purple-300",
  inactive: "bg-gray-500/20 text-gray-400",
  new: "bg-[rgba(212,160,23,0.2)] text-[#f6c34f]",
};

const pipelineColors: Record<string, string> = {
  Leads: "linear-gradient(90deg, #3b82f6, #60a5fa)",
  Active: "linear-gradient(90deg, #10b981, #34d399)",
  Completed: "linear-gradient(90deg, #8b5cf6, #a78bfa)",
};

function formatZAR(amount: number) {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    minimumFractionDigits: 0,
  }).format(amount);
}

const BOSS_EMAIL = "tjsgamerspro1@gmail.com";

export function AdminDashboardPage() {
  const { hasRole, user, profile } = useAuth();
  const {
    projects,
    clients,
    inquiries,
    financeRecords,
    loading,
    refreshing,
    error,
    newInquiryCount,
    refetch,
  } = useAdminData();

  const canViewStaffData = hasRole("super_admin", "admin", "editor", "finance", "viewer");
  const canManageContent = hasRole("super_admin", "admin", "editor");
  const canViewInquiries = hasRole("super_admin", "admin", "editor");
  const canViewFinance = hasRole("super_admin", "admin", "finance");

  const stats = useMemo(() => {
    const published = projects.filter((p) => p.published).length;
    const drafts = projects.filter((p) => !p.published).length;
    const featured = projects.filter((p) => p.featured).length;
    const leads = clients.filter((c) => c.status === "lead").length;
    const activeClients = clients.filter((c) => c.status === "active").length;
    const completed = clients.filter((c) => c.status === "completed").length;

    const totalInvoiced = financeRecords
      .filter((r) => r.type === "invoice")
      .reduce((s, r) => s + Number(r.amount), 0);
    const pendingFinance = financeRecords.filter((r) => r.status === "pending").length;

    return {
      published,
      drafts,
      featured,
      pipeline: [
        { label: "Leads", count: leads },
        { label: "Active", count: activeClients },
        { label: "Completed", count: completed },
      ],
      totalInvoiced,
      pendingFinance,
    };
  }, [projects, clients, financeRecords]);

  const pipelineTotal = useMemo(
    () => stats.pipeline.reduce((s, p) => s + p.count, 0) || 1,
    [stats.pipeline]
  );

  const quickActions = useMemo(
    () =>
      [
        { to: "/admin/projects/new", label: "Add project", icon: FolderKanban, roles: ["super_admin", "admin", "editor"] as const },
        { to: "/admin/clients/new", label: "Add client", icon: Users, roles: ["super_admin", "admin", "editor"] as const },
        { to: "/admin/inquiries", label: "Review inquiries", icon: Inbox, roles: ["super_admin", "admin", "editor"] as const },
        { to: "/admin/messages", label: "Internal notes", icon: MessageSquare, roles: ["super_admin", "admin", "editor"] as const },
        { to: "/admin/finance", label: "Finance", icon: DollarSign, roles: ["super_admin", "admin", "finance"] as const },
        { to: "/admin/settings", label: "Settings", icon: Sparkles, roles: ["super_admin", "admin", "editor", "finance", "viewer"] as const },
      ].filter((a) => a.roles.some((r) => hasRole(r))),
    [hasRole]
  );

  const welcomeName = useMemo(() => {
    if (user?.email?.toLowerCase() === BOSS_EMAIL) {
      return "boss";
    }
    return profile?.full_name ?? user?.email?.split("@")[0] ?? "Admin";
  }, [user?.email, profile?.full_name]);

  const today = useMemo(
    () =>
      new Date().toLocaleDateString("en-ZA", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    []
  );

  const handleRefresh = useCallback(() => refetch(), [refetch]);

  if (loading) return <DashboardSkeleton />;

  return (
    <AdminPage>
      {error && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="flex-1 min-w-0">{error}</span>
          <Button size="sm" variant="ghost" onClick={handleRefresh} className="text-red-300 hover:text-white h-8 shrink-0">
            Retry
          </Button>
        </div>
      )}

      <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="admin-hero">
        <div className="admin-hero-glow" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 space-y-1.5">
            <p className="text-[#d4a017] text-[11px] uppercase tracking-[0.2em] font-medium">Overview</p>
            <h1 className="admin-heading text-white">
              Welcome back <span className="admin-gold-text">{welcomeName}</span>
            </h1>
            <p className="text-gray-500 text-sm">{today}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={refreshing}
              className={`${adminBtnOutlineClass} h-9`}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            {canManageContent && (
              <>
                <Link to="/admin/projects/new">
                  <Button size="sm" className={`${adminBtnPrimaryClass} h-9`}>
                    <Plus className="w-4 h-4 mr-1.5" />
                    New Project
                  </Button>
                </Link>
                <Link to="/admin/clients/new">
                  <Button size="sm" variant="outline" className={`${adminBtnOutlineClass} h-9`}>
                    <Plus className="w-4 h-4 mr-1.5" />
                    New Client
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </motion.div>

      {canViewStaffData && (
        <div className="admin-stat-grid">
          <AdminStatCard label="Projects" value={projects.length} icon={FolderKanban} />
          <AdminStatCard
            label="In Portfolio"
            value={stats.published}
            sub={`${stats.drafts} internal`}
            icon={Eye}
            accent="text-emerald-400"
          />
          <AdminStatCard label="Featured" value={stats.featured} icon={Star} />
          <AdminStatCard label="Clients" value={clients.length} icon={Users} accent="text-blue-400" />
          {canViewInquiries && (
            <AdminStatCard
              label="Inquiries"
              value={newInquiryCount}
              sub={`${inquiries.length} total`}
              icon={Inbox}
            />
          )}
          <AdminStatCard label="Drafts" value={stats.drafts} icon={FileEdit} accent="text-gray-400" />
        </div>
      )}

      <div className="admin-content-grid">
        <div className="space-y-6 min-w-0">
          {canViewStaffData && (
            <AdminSection
              title="Client Pipeline"
              action={
                <Link to="/admin/clients" className="text-gray-500 hover:text-[#f6c34f] text-xs transition-colors whitespace-nowrap">
                  View all
                </Link>
              }
            >
              <div className="space-y-4">
                {stats.pipeline.map((stage) => (
                  <div key={stage.label} className="space-y-2">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="text-gray-400">{stage.label}</span>
                      <span className="text-white font-semibold tabular-nums">{stage.count}</span>
                    </div>
                    <div className="admin-pipeline-bar">
                      <div
                        className="admin-pipeline-fill"
                        style={{
                          width: `${(stage.count / pipelineTotal) * 100}%`,
                          background: pipelineColors[stage.label] ?? "#d4a017",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <Link
                to="/admin/clients"
                className="inline-flex items-center gap-1 text-[#d4a017] text-xs mt-4 hover:text-[#f6c34f] transition-colors"
              >
                Manage clients <ArrowRight className="w-3 h-3" />
              </Link>
            </AdminSection>
          )}

          {canViewFinance && (
            <AdminSection
              title="Finance Snapshot"
              action={
                <Link to="/admin/finance" className="text-gray-500 hover:text-[#f6c34f] text-xs whitespace-nowrap">
                  Open finance
                </Link>
              }
            >
              <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 mb-4">
                <div className="admin-card p-4 min-w-0">
                  <p className="text-gray-600 text-[10px] uppercase tracking-wider mb-1">Invoiced</p>
                  <p className="admin-heading text-white text-xl sm:text-2xl tabular-nums truncate">{formatZAR(stats.totalInvoiced)}</p>
                </div>
                <div className="admin-card p-4 min-w-0">
                  <p className="text-gray-600 text-[10px] uppercase tracking-wider mb-1">Pending</p>
                  <p className="admin-heading text-white text-xl sm:text-2xl tabular-nums">{stats.pendingFinance}</p>
                </div>
              </div>
              {financeRecords.length === 0 ? (
                <p className="text-gray-600 text-xs">No finance records yet.</p>
              ) : (
                <ul className="space-y-0 divide-y divide-[rgba(212,160,23,0.06)]">
                  {financeRecords.slice(0, 3).map((r) => (
                    <li key={r.id} className="flex items-center justify-between gap-3 text-xs py-2.5 min-w-0">
                      <span className="text-gray-400 truncate">{r.title}</span>
                      <span className="text-[#f6c34f] tabular-nums shrink-0 font-medium">{formatZAR(Number(r.amount))}</span>
                    </li>
                  ))}
                </ul>
              )}
            </AdminSection>
          )}
        </div>

        <div className="space-y-6 min-w-0">
          {canViewStaffData && (
            <AdminSection
              title="Recent Projects"
              action={
                <Link to="/admin/projects" className="text-gray-500 hover:text-[#f6c34f] text-xs whitespace-nowrap">
                  All
                </Link>
              }
            >
              {projects.length === 0 ? (
                <AdminEmptyState
                  title="No projects yet"
                  description="Create your first project and add it to the portfolio."
                  action={
                    canManageContent ? (
                      <Link to="/admin/projects/new">
                        <Button size="sm" className={`${adminBtnPrimaryClass} text-xs`}>
                          <Plus className="w-3 h-3 mr-1" /> Create project
                        </Button>
                      </Link>
                    ) : undefined
                  }
                />
              ) : (
                <ul className="space-y-0 divide-y divide-[rgba(212,160,23,0.06)]">
                  {projects.slice(0, 5).map((p) => (
                    <li key={p.id}>
                      <Link
                        to={`/admin/projects/${p.id}`}
                        className="flex items-center gap-3 py-3 min-w-0 hover:bg-[rgba(212,160,23,0.04)] -mx-2 px-2 rounded-lg transition-colors group"
                      >
                        {p.image_url ? (
                          <img src={p.image_url} alt="" className="w-10 h-10 rounded-lg object-cover shrink-0 border border-[rgba(212,160,23,0.1)]" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-[rgba(212,160,23,0.06)] border border-[rgba(212,160,23,0.1)] flex items-center justify-center shrink-0">
                            <FolderKanban className="w-4 h-4 text-[#d4a017]" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-white text-sm font-medium truncate group-hover:text-[#f6c34f] transition-colors">{p.title}</p>
                          <p className="text-gray-600 text-xs truncate">{p.category}</p>
                        </div>
                        <Badge
                          className={`border-0 text-[10px] shrink-0 ${
                            p.published ? "bg-emerald-500/20 text-emerald-300" : "bg-gray-500/20 text-gray-500"
                          }`}
                        >
                          {p.published ? "Live" : "Draft"}
                        </Badge>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </AdminSection>
          )}

          {canViewInquiries && (
            <AdminSection
              title="Latest Inquiries"
              action={
                <Link to="/admin/inquiries" className="text-gray-500 hover:text-[#f6c34f] text-xs whitespace-nowrap">
                  All {newInquiryCount > 0 && `(${newInquiryCount})`}
                </Link>
              }
            >
              {inquiries.length === 0 ? (
                <AdminEmptyState
                  title="No inquiries yet"
                  description="Contact form submissions will appear here."
                />
              ) : (
                <ul className="space-y-0 divide-y divide-[rgba(212,160,23,0.06)]">
                  {inquiries.slice(0, 5).map((inq) => (
                    <li key={inq.id}>
                      <Link
                        to="/admin/inquiries"
                        className="block py-3 min-w-0 hover:bg-[rgba(212,160,23,0.04)] -mx-2 px-2 rounded-lg transition-colors group"
                      >
                        <div className="flex items-center justify-between gap-2 min-w-0">
                          <p className="text-white text-sm font-medium truncate group-hover:text-[#f6c34f] transition-colors">{inq.name}</p>
                          <Badge className={`border-0 text-[10px] capitalize shrink-0 ${statusColors[inq.status]}`}>
                            {inq.status}
                          </Badge>
                        </div>
                        <p className="text-gray-600 text-xs truncate mt-0.5">
                          {inq.service ?? inq.email}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </AdminSection>
          )}
        </div>
      </div>

      <section className={`${adminCardClass} p-5 sm:p-6 min-w-0`}>
        <div className="flex items-center gap-2 mb-4">
          <MessageSquare className="w-4 h-4 text-[#d4a017] shrink-0" />
          <h2 className="text-white text-sm font-medium tracking-wide">Quick Actions</h2>
        </div>
        <div className="admin-gold-line mb-5" />
        <div className="admin-quick-grid">
          {quickActions.map((action) => (
            <Link key={action.to} to={action.to} className="admin-quick-action min-w-0">
              <action.icon className="w-4 h-4 text-[#d4a017] shrink-0" />
              <span className="truncate">{action.label}</span>
            </Link>
          ))}
          <a href="/" target="_blank" rel="noopener noreferrer" className="admin-quick-action min-w-0">
            <ExternalLink className="w-4 h-4 text-[#d4a017] shrink-0" />
            <span className="truncate">Preview site</span>
          </a>
        </div>
      </section>
    </AdminPage>
  );
}
