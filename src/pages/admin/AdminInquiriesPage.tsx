import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Phone, Trash2, UserPlus, Check, Archive, Send } from "lucide-react";
import { useInquiries } from "../../hooks/useInquiries";
import { useClients } from "../../hooks/useClients";
import type { Inquiry, InquiryStatus } from "../../lib/types/database";
import { Card } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Input } from "../../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../components/ui/alert-dialog";
import {
  AdminPage,
  AdminPageHeader,
  AdminSpinner,
  AdminToolbar,
  adminCardClass,
  adminFieldClass,
  adminBtnPrimaryClass,
  adminBtnOutlineClass,
} from "../../components/admin/AdminFormField";

const statusColors: Record<InquiryStatus, string> = {
  new: "bg-[rgba(212,160,23,0.2)] text-[#f6c34f]",
  read: "bg-blue-500/20 text-blue-300",
  replied: "bg-emerald-500/20 text-emerald-300",
  archived: "bg-gray-500/20 text-gray-400",
};

export function AdminInquiriesPage() {
  const { inquiries, loading, error, refetch, updateInquiry, deleteInquiry } = useInquiries();
  const { createClient } = useClients();
  const [filter, setFilter] = useState<InquiryStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Inquiry | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = inquiries.filter((inq) => {
    const matchStatus = filter === "all" || inq.status === filter;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      inq.name.toLowerCase().includes(q) ||
      inq.email.toLowerCase().includes(q) ||
      (inq.service?.toLowerCase().includes(q) ?? false);
    return matchStatus && matchSearch;
  });

  const handleConvertToClient = async (inq: Inquiry) => {
    await createClient({
      name: inq.name,
      email: inq.email,
      phone: inq.phone,
      company: null,
      status: "lead",
      notes: `From inquiry: ${inq.message}\nService: ${inq.service ?? "—"}\nBudget: ${inq.budget ?? "—"}`,
    });
    await updateInquiry(inq.id, "replied");
    setSelected(null);
  };

  if (loading) return <AdminSpinner />;

  return (
    <AdminPage>
      <AdminPageHeader
        title="Inquiries"
        description="Contact form submissions from your website"
      />

      {error && (
        <div role="alert" className={`${adminCardClass} p-4 mb-4`}>
          <p className="text-sm text-gray-300 mb-3">{error}</p>
          <p className="text-sm text-gray-400 mb-3">Messages received through Formspree during an outage are available in your Formspree inbox and notification emails.</p>
          <Button onClick={() => void refetch()} className={adminBtnOutlineClass}>Retry</Button>
        </div>
      )}

      <AdminToolbar>
        <Input
          placeholder="Search by name, email, service…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${adminFieldClass} admin-toolbar-search`}
        />
        <Select value={filter} onValueChange={(v) => setFilter(v as InquiryStatus | "all")}>
          <SelectTrigger className={`${adminFieldClass} w-full sm:w-40`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["all", "new", "read", "replied", "archived"].map((s) => (
              <SelectItem key={s} value={s} className="capitalize">
                {s === "all" ? "All status" : s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </AdminToolbar>

      {filtered.length === 0 ? (
        <Card className={`${adminCardClass} p-12 text-center`}>
          <p className="text-gray-500">No inquiries match your filters.</p>
        </Card>
      ) : (
        <div className="admin-inquiries-grid">
          {filtered.map((inq) => (
            <Card
              key={inq.id}
              className={`${adminCardClass} p-5 cursor-pointer transition-colors hover:border-[rgba(212,160,23,0.25)] ${
                selected?.id === inq.id ? "border-[rgba(212,160,23,0.45)]" : ""
              }`}
              onClick={() => {
                setSelected(inq);
                if (inq.status === "new") updateInquiry(inq.id, "read");
              }}
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="min-w-0">
                  <p className="text-white font-medium truncate">{inq.name}</p>
                  <p className="text-gray-500 text-sm truncate">{inq.email}</p>
                </div>
                <Badge className={`border-0 text-xs capitalize shrink-0 ${statusColors[inq.status]}`}>
                  {inq.status}
                </Badge>
              </div>
              <p className="text-gray-400 text-sm line-clamp-2 mb-3">{inq.message}</p>
              <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                {inq.service && <span className="px-2 py-0.5 bg-white/5 rounded">{inq.service}</span>}
                {inq.budget && <span className="px-2 py-0.5 bg-white/5 rounded">{inq.budget}</span>}
                <span>{new Date(inq.created_at).toLocaleDateString()}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <Card className={`w-full max-w-lg ${adminCardClass} p-6 max-h-[85vh] overflow-y-auto`}>
            <div className="flex items-start justify-between mb-4 gap-3">
              <div className="min-w-0">
                <h2 className="text-white text-lg font-semibold truncate">{selected.name}</h2>
                <p className="text-gray-500 text-sm">{new Date(selected.created_at).toLocaleString()}</p>
              </div>
              <Button variant="ghost" size="sm" className="text-gray-400 shrink-0" onClick={() => setSelected(null)}>
                ✕
              </Button>
            </div>

            <div className="space-y-3 mb-6 text-sm">
              <div className="flex items-center gap-2 text-gray-300 min-w-0">
                <Mail className="w-4 h-4 text-[#d4a017] shrink-0" />
                <a href={`mailto:${selected.email}`} className="hover:text-white truncate">{selected.email}</a>
              </div>
              {selected.phone && (
                <div className="flex items-center gap-2 text-gray-300">
                  <Phone className="w-4 h-4 text-[#d4a017] shrink-0" />
                  {selected.phone}
                </div>
              )}
              {selected.service && <p><span className="text-gray-500">Service:</span> {selected.service}</p>}
              {selected.budget && <p><span className="text-gray-500">Budget:</span> {selected.budget}</p>}
              <p className="text-gray-300 leading-relaxed pt-2 border-t border-white/10">{selected.message}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button size="sm" className={adminBtnPrimaryClass} onClick={() => handleConvertToClient(selected)}>
                <UserPlus className="w-4 h-4 mr-1" />
                Convert to Client
              </Button>
              <Button size="sm" variant="outline" className={adminBtnOutlineClass} onClick={() => updateInquiry(selected.id, "replied")}>
                <Check className="w-4 h-4 mr-1" />
                Mark Replied
              </Button>
              <Button size="sm" variant="outline" className={adminBtnOutlineClass} onClick={() => updateInquiry(selected.id, "archived")}>
                <Archive className="w-4 h-4 mr-1" />
                Archive
              </Button>
              <Button size="sm" variant="outline" className={adminBtnOutlineClass} asChild>
                <Link
                  to={`/admin/email?to=${encodeURIComponent(selected.email)}&name=${encodeURIComponent(selected.name)}&inquiry=${encodeURIComponent(selected.id)}&subject=${encodeURIComponent(`Re: your enquiry with Fenix Sites`)}`}
                >
                  <Send className="w-4 h-4 mr-1" />
                  Reply via Email
                </Link>
              </Button>
              <Button size="sm" variant="outline" className="border-red-500/30 text-red-400" onClick={() => setDeleteId(selected.id)}>
                <Trash2 className="w-4 h-4 mr-1" />
                Delete
              </Button>
            </div>
          </Card>
        </div>
      )}

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="bg-gray-900 border-white/10 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete inquiry?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10 text-gray-300 bg-transparent">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={async () => {
                if (deleteId) {
                  await deleteInquiry(deleteId);
                  setSelected(null);
                  setDeleteId(null);
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminPage>
  );
}
