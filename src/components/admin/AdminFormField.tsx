import type { ReactNode } from "react";
import { Label } from "../ui/label";
import { cn } from "../ui/utils";

/** Shared input/select/combobox styling for admin forms */
export const adminFieldClass =
  "h-10 w-full min-w-0 bg-white/[0.04] border-white/10 text-white placeholder:text-gray-600 shadow-none focus:border-[rgba(212,160,23,0.4)]";

export const adminTextareaClass =
  "min-h-[88px] w-full min-w-0 bg-white/[0.04] border-white/10 text-white placeholder:text-gray-600 shadow-none resize-y focus:border-[rgba(212,160,23,0.4)]";

export const adminCardClass = "admin-card shadow-none";

export const adminBtnPrimaryClass = "admin-btn-primary shrink-0";

export const adminBtnOutlineClass = "admin-btn-outline shrink-0";

/** Visible toggle styling on dark admin backgrounds (plain CSS — see index.css .admin-switch) */
export const adminSwitchClass = "admin-switch shrink-0";

/** Root wrapper for every admin page — prevents flex/grid overflow collisions */
export function AdminPage({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("admin-page min-w-0 w-full", className)}>{children}</div>;
}

export function AdminSpinner({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center py-24", className)}>
      <div className="w-8 h-8 border-2 border-[#d4a017] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

interface AdminFormFieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  className?: string;
  children: ReactNode;
}

export function AdminFormField({
  label,
  htmlFor,
  required,
  hint,
  className,
  children,
}: AdminFormFieldProps) {
  return (
    <div className={cn("space-y-2 min-w-0", className)}>
      <Label htmlFor={htmlFor} className="text-gray-300 text-sm font-medium">
        {label}
        {required && <span className="text-[#d4a017] ml-0.5">*</span>}
      </Label>
      {hint && <p className="text-gray-500 text-xs leading-relaxed -mt-1">{hint}</p>}
      {children}
    </div>
  );
}

interface AdminPageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: AdminPageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6 pb-2",
        className
      )}
    >
      <div className="min-w-0 flex-1 space-y-1.5">
        {eyebrow && (
          <p className="text-[#d4a017] text-[11px] uppercase tracking-[0.2em] font-medium">{eyebrow}</p>
        )}
        <h1 className="admin-heading text-white text-2xl sm:text-3xl tracking-tight break-words">
          {title}
        </h1>
        {description && (
          <p className="text-gray-500 text-sm leading-relaxed max-w-2xl">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2 shrink-0 w-full sm:w-auto">{actions}</div>
      )}
    </header>
  );
}

export function AdminToolbar({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("admin-toolbar flex flex-col sm:flex-row flex-wrap gap-3", className)}>
      {children}
    </div>
  );
}

export function AdminSection({
  title,
  action,
  children,
  className,
  noDivider,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  noDivider?: boolean;
}) {
  return (
    <section className={cn(adminCardClass, "p-5 sm:p-6 min-w-0", className)}>
      <div className="flex items-start justify-between gap-4 mb-4">
        <h2 className="text-white text-sm font-medium tracking-wide min-w-0">{title}</h2>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {!noDivider && <div className="admin-gold-line mb-5" />}
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/** Horizontal scroll wrapper for tables on small screens */
export function AdminTableWrap({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("admin-table-wrap -mx-1 px-1 overflow-x-auto", className)}>
      {children}
    </div>
  );
}

/** Two-column split layout (messages, etc.) */
export function AdminSplitLayout({
  sidebar,
  main,
  className,
}: {
  sidebar: ReactNode;
  main: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("admin-split-layout", className)}>
      <div className="admin-split-sidebar min-w-0">{sidebar}</div>
      <div className="admin-split-main min-w-0">{main}</div>
    </div>
  );
}
