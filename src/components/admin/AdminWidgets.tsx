import { memo } from "react";
import { Skeleton } from "../ui/skeleton";
import { adminCardClass } from "./AdminFormField";

interface AdminStatCardProps {
  label: string;
  value: number | string;
  sub?: string;
  icon: React.ElementType;
  accent?: string;
}

export const AdminStatCard = memo(function AdminStatCard({
  label,
  value,
  sub,
  icon: Icon,
  accent = "text-[#d4a017]",
}: AdminStatCardProps) {
  return (
    <div className={`admin-stat-card ${adminCardClass} p-4 sm:p-5 min-h-[100px] flex flex-col justify-between min-w-0`}>
      <div className="flex items-start justify-between gap-2 min-w-0">
        <p className="text-gray-500 text-[10px] uppercase tracking-[0.14em] leading-snug font-medium truncate">
          {label}
        </p>
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[rgba(212,160,23,0.08)] border border-[rgba(212,160,23,0.15)] flex items-center justify-center shrink-0">
          <Icon className={`w-4 h-4 ${accent}`} />
        </div>
      </div>
      <div className="mt-3 min-w-0">
        <p className="admin-heading text-white tabular-nums leading-none">{value}</p>
        {sub && <p className="text-gray-600 text-xs mt-1.5 truncate">{sub}</p>}
      </div>
    </div>
  );
});

export function DashboardSkeleton() {
  return (
    <div className="admin-page">
      <Skeleton className="h-28 w-full rounded-xl bg-white/5" />
      <div className="admin-stat-grid">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-[100px] rounded-xl bg-white/5" />
        ))}
      </div>
      <div className="admin-content-grid">
        {Array.from({ length: 2 }).map((_, i) => (
          <Skeleton key={i} className="h-64 rounded-xl bg-white/5" />
        ))}
      </div>
    </div>
  );
}

export function AdminEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
      <p className="text-gray-400 text-sm font-medium mb-1">{title}</p>
      <p className="text-gray-600 text-xs max-w-[240px] leading-relaxed">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
