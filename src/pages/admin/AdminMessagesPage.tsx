import { useState } from "react";
import { Link } from "react-router-dom";
import { MessageSquare, Send, Plus, Mail, X } from "lucide-react";
import { useMessages } from "../../hooks/useMessages";
import {
  AdminPage,
  AdminPageHeader,
  AdminSpinner,
  AdminSplitLayout,
  adminCardClass,
  adminBtnPrimaryClass,
  adminFieldClass,
  adminTextareaClass,
} from "../../components/admin/AdminFormField";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Badge } from "../../components/ui/badge";
import { Textarea } from "../../components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../components/ui/dialog";
import { ScrollArea } from "../../components/ui/scroll-area";

export function AdminMessagesPage() {
  const {
    conversations,
    messages,
    activeId,
    setActiveId,
    loading,
    createConversation,
    sendMessage,
    closeConversation,
  } = useMessages();

  const [newMsg, setNewMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newConvo, setNewConvo] = useState({
    participant_name: "",
    subject: "",
  });

  const active = conversations.find((c) => c.id === activeId);

  const handleSend = async () => {
    if (!activeId || !newMsg.trim()) return;
    setSending(true);
    try {
      await sendMessage(activeId, newMsg.trim());
      setNewMsg("");
    } finally {
      setSending(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createConversation({
      participant_name: newConvo.participant_name,
      subject: newConvo.subject || undefined,
    });
    setNewConvo({ participant_name: "", subject: "" });
    setDialogOpen(false);
  };

  if (loading) return <AdminSpinner />;

  return (
    <AdminPage>
      <AdminPageHeader
        title="Notes"
        description={
          <>
            Internal notes on client communication. Customer emails arrive in{" "}
            <Link to="/admin/inquiries" className="text-[#d4a017] hover:text-[#f6c34f]">
              Inquiries
            </Link>
            .
          </>
        }
        actions={
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className={adminBtnPrimaryClass}>
                <Plus className="w-4 h-4 mr-2" />
                New Thread
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900 border-[rgba(212,160,23,0.15)] text-white max-w-md">
              <DialogHeader>
                <DialogTitle>Start Internal Thread</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <Label className="text-gray-300">Client / Contact Name *</Label>
                  <Input
                    value={newConvo.participant_name}
                    onChange={(e) =>
                      setNewConvo({ ...newConvo, participant_name: e.target.value })
                    }
                    required
                    className={`mt-1 ${adminFieldClass}`}
                  />
                </div>
                <div>
                  <Label className="text-gray-300">Subject</Label>
                  <Input
                    value={newConvo.subject}
                    onChange={(e) => setNewConvo({ ...newConvo, subject: e.target.value })}
                    placeholder="e.g. Follow-up on website quote"
                    className={`mt-1 ${adminFieldClass}`}
                  />
                </div>
                <Button type="submit" className={`w-full ${adminBtnPrimaryClass}`}>
                  Create Thread
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className={`${adminCardClass} p-4 flex items-start gap-3 min-w-0`}>
        <Mail className="w-4 h-4 text-[#d4a017] shrink-0 mt-0.5" />
        <p className="text-gray-400 text-sm leading-relaxed">
          Clients reach you by email through the contact form. Use this page to log follow-ups
          and internal notes — not to send email to customers.
        </p>
      </div>

      <AdminSplitLayout
        sidebar={
          <>
            <div className="shrink-0 px-4 py-3 border-b border-[rgba(212,160,23,0.1)]">
              <p className="text-gray-400 text-xs uppercase tracking-wider">
                {conversations.length} threads
              </p>
            </div>
            <ScrollArea className="flex-1 min-h-0">
              {conversations.length === 0 ? (
                <p className="text-gray-500 text-sm p-4 text-center">No threads yet</p>
              ) : (
                conversations.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveId(c.id)}
                    className={`w-full text-left px-4 py-3 border-b border-[rgba(212,160,23,0.06)] hover:bg-[rgba(212,160,23,0.04)] transition-colors min-w-0 ${
                      activeId === c.id ? "bg-[rgba(212,160,23,0.08)] border-l-2 border-l-[#d4a017]" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">{c.participant_name}</p>
                      <Badge
                        className={`border-0 text-[10px] shrink-0 ${
                          c.status === "open"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-gray-500/20 text-gray-400"
                        }`}
                      >
                        {c.status}
                      </Badge>
                    </div>
                    {c.subject && (
                      <p className="text-gray-500 text-xs truncate">{c.subject}</p>
                    )}
                  </button>
                ))
              )}
            </ScrollArea>
          </>
        }
        main={
          !active ? (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-500 p-6 text-center">
              <MessageSquare className="w-12 h-12 mb-3 opacity-30" />
              <p>Select a thread or create a new one</p>
            </div>
          ) : (
            <>
              <div className="shrink-0 px-4 py-3 border-b border-[rgba(212,160,23,0.1)] flex items-start justify-between gap-3 min-w-0">
                <div className="min-w-0">
                  <p className="text-white font-medium truncate">{active.participant_name}</p>
                  {active.subject && (
                    <p className="text-gray-500 text-xs truncate">{active.subject}</p>
                  )}
                </div>
                {active.status === "open" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gray-400 hover:text-[#f6c34f] shrink-0"
                    onClick={() => closeConversation(active.id)}
                  >
                    <X className="w-4 h-4 mr-1" />
                    Close
                  </Button>
                )}
              </div>

              <ScrollArea className="flex-1 min-h-0 p-4">
                <div className="space-y-3">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex ${m.is_outbound ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-2.5 text-sm break-words ${
                          m.is_outbound
                            ? "admin-btn-primary rounded-br-sm"
                            : "bg-white/10 text-gray-200 rounded-bl-sm"
                        }`}
                      >
                        <p>{m.body}</p>
                        <p className="text-[10px] opacity-60 mt-1">
                          {new Date(m.created_at).toLocaleTimeString("en-ZA", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              {active.status === "open" && (
                <div className="shrink-0 p-3 sm:p-4 border-t border-[rgba(212,160,23,0.1)] flex flex-col sm:flex-row gap-2">
                  <Textarea
                    value={newMsg}
                    onChange={(e) => setNewMsg(e.target.value)}
                    placeholder="Add an internal note…"
                    rows={2}
                    className={`${adminTextareaClass} resize-none flex-1 min-w-0`}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                  />
                  <Button
                    onClick={handleSend}
                    disabled={sending || !newMsg.trim()}
                    className={`${adminBtnPrimaryClass} self-end sm:self-auto shrink-0`}
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </>
          )
        }
      />
    </AdminPage>
  );
}
