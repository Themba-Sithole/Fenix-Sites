import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useClients } from "../../hooks/useClients";
import type { ClientStatus } from "../../lib/types/database";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Input } from "../../components/ui/input";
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

const statusColors: Record<ClientStatus, string> = {
  lead: "bg-blue-500/20 text-blue-300",
  active: "bg-emerald-500/20 text-emerald-300",
  completed: "bg-purple-500/20 text-purple-300",
  inactive: "bg-gray-500/20 text-gray-400",
};

export function AdminClientsPage() {
  const { clients, loading, deleteClient } = useClients();
  const navigate = useNavigate();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = clients.filter((c) => {
    const q = search.toLowerCase();
    return (
      !q ||
      c.name.toLowerCase().includes(q) ||
      (c.email?.toLowerCase().includes(q) ?? false) ||
      (c.company?.toLowerCase().includes(q) ?? false)
    );
  });

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteClient(deleteId);
    } finally {
      setDeleting(false);
      setDeleteId(null);
    }
  };

  if (loading) return <AdminSpinner />;

  return (
    <AdminPage>
      <AdminPageHeader
        title="Clients"
        description="Track leads and active client relationships"
        actions={
          <Link to="/admin/clients/new">
            <Button className={adminBtnPrimaryClass}>
              <Plus className="w-4 h-4 mr-2" />
              Add Client
            </Button>
          </Link>
        }
      />

      <AdminToolbar>
        <Input
          placeholder="Search clients…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${adminFieldClass} admin-toolbar-search`}
        />
      </AdminToolbar>

      {filtered.length === 0 ? (
        <Card className={`${adminCardClass} p-10 sm:p-12 text-center`}>
          <p className="text-gray-400 mb-4">No clients yet. Add your first client or lead.</p>
          <Link to="/admin/clients/new">
            <Button className={adminBtnPrimaryClass}>Add Client</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-3 min-w-0">
          {filtered.map((client) => (
            <Card key={client.id} className={`${adminCardClass} admin-list-row`}>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <p className="text-white font-medium truncate">{client.name}</p>
                  <Badge className={`border-0 text-xs capitalize shrink-0 ${statusColors[client.status]}`}>
                    {client.status}
                  </Badge>
                </div>
                <p className="text-gray-500 text-sm truncate">
                  {[client.company, client.email, client.phone].filter(Boolean).join(" · ") || "—"}
                </p>
              </div>
              <div className="admin-list-row-actions">
                <Button
                  size="sm"
                  variant="outline"
                  className={adminBtnOutlineClass}
                  onClick={() => navigate(`/admin/clients/${client.id}`)}
                >
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                  onClick={() => setDeleteId(client.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="bg-gray-900 border-white/10 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete client?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              This cannot be undone. Linked projects will keep their data but lose the client link.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10 text-gray-300 bg-transparent">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleting ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminPage>
  );
}
