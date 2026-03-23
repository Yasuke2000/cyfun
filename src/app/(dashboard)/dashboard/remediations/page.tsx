"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  getRemediations,
  saveRemediation,
  deleteRemediation,
  type RemediationAction,
} from "@/lib/store";
import { getControlById, FUNCTION_COLORS } from "@/lib/cyfun/controls";
import {
  Wrench,
  Plus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Trash2,
  User,
  Calendar,
} from "lucide-react";

const STATUS_LABELS: Record<RemediationAction["status"], string> = {
  open: "Open",
  in_progress: "In Progress",
  done: "Done",
  wont_fix: "Won't Fix",
};

const STATUS_COLORS: Record<RemediationAction["status"], string> = {
  open: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  in_progress: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  done: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
  wont_fix: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400",
};

const PRIORITY_COLORS: Record<RemediationAction["priority"], string> = {
  critical: "text-red-600",
  high: "text-orange-600",
  medium: "text-amber-600",
  low: "text-blue-600",
};

export default function RemediationsPage() {
  const [remediations, setRemediations] = useState<RemediationAction[]>([]);
  const [filter, setFilter] = useState<"all" | RemediationAction["status"]>("all");

  useEffect(() => {
    setRemediations(getRemediations());
    const handler = () => setRemediations(getRemediations());
    window.addEventListener("cyfun-remediations-changed", handler);
    return () => window.removeEventListener("cyfun-remediations-changed", handler);
  }, []);

  const filtered =
    filter === "all"
      ? remediations
      : remediations.filter((r) => r.status === filter);

  const counts = {
    open: remediations.filter((r) => r.status === "open").length,
    in_progress: remediations.filter((r) => r.status === "in_progress").length,
    done: remediations.filter((r) => r.status === "done").length,
  };

  const handleSave = (action: RemediationAction) => {
    saveRemediation(action);
    setRemediations(getRemediations());
    toast.success("Remediation action saved");
  };

  const handleDelete = (id: string) => {
    deleteRemediation(id);
    setRemediations(getRemediations());
    toast.success("Remediation action removed");
  };

  const handleStatusChange = (id: string, status: RemediationAction["status"]) => {
    const action = remediations.find((r) => r.id === id);
    if (action) {
      handleSave({ ...action, status, updatedAt: new Date().toISOString() });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Remediation Tracking
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track and manage actions to close compliance gaps
          </p>
        </div>
        <Dialog>
          <DialogTrigger render={<Button size="sm" />}>
            <Plus className="h-4 w-4 mr-1" />
            New Action
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>New Remediation Action</DialogTitle>
            </DialogHeader>
            <RemediationForm onSubmit={handleSave} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            <div>
              <p className="text-2xl font-bold">{counts.open}</p>
              <p className="text-xs text-muted-foreground">Open</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Clock className="h-5 w-5 text-amber-500" />
            <div>
              <p className="text-2xl font-bold">{counts.in_progress}</p>
              <p className="text-xs text-muted-foreground">In Progress</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            <div>
              <p className="text-2xl font-bold">{counts.done}</p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {(["all", "open", "in_progress", "done", "wont_fix"] as const).map(
          (f) => (
            <Badge
              key={f}
              variant={filter === f ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setFilter(f)}
            >
              {f === "all" ? `All (${remediations.length})` : STATUS_LABELS[f]}
            </Badge>
          )
        )}
      </div>

      {/* Actions List */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Wrench className="h-8 w-8 mx-auto text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground">
              {remediations.length === 0
                ? "No remediation actions yet. Create one from findings in the Controls view, or add one manually."
                : "No actions match the current filter."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((action) => {
            const control = getControlById(action.controlId);
            return (
              <Card key={action.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {control && (
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{
                              backgroundColor:
                                FUNCTION_COLORS[control.function],
                            }}
                          />
                        )}
                        <span className="text-xs font-mono text-muted-foreground">
                          {action.controlId}
                        </span>
                        <Badge
                          className={`text-[10px] ${STATUS_COLORS[action.status]}`}
                        >
                          {STATUS_LABELS[action.status]}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={`text-[10px] ${PRIORITY_COLORS[action.priority]}`}
                        >
                          {action.priority}
                        </Badge>
                      </div>
                      <p className="text-sm font-medium">{action.title}</p>
                      {action.notes && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {action.notes}
                        </p>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        {action.assignee && (
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {action.assignee}
                          </span>
                        )}
                        {action.dueDate && (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Due: {action.dueDate}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Select
                        value={action.status}
                        onValueChange={(v) =>
                          v &&
                          handleStatusChange(
                            action.id,
                            v as RemediationAction["status"]
                          )
                        }
                      >
                        <SelectTrigger className="w-32 h-7 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="open">Open</SelectItem>
                          <SelectItem value="in_progress">
                            In Progress
                          </SelectItem>
                          <SelectItem value="done">Done</SelectItem>
                          <SelectItem value="wont_fix">
                            Won&apos;t Fix
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(action.id)}
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function RemediationForm({
  onSubmit,
}: {
  onSubmit: (action: RemediationAction) => void;
}) {
  const [title, setTitle] = useState("");
  const [controlId, setControlId] = useState("");
  const [priority, setPriority] = useState<RemediationAction["priority"]>("medium");
  const [assignee, setAssignee] = useState("");
  const [notes, setNotes] = useState("");
  const [dueDate, setDueDate] = useState("");

  const handleSubmit = () => {
    if (!title) {
      toast.error("Title is required");
      return;
    }
    onSubmit({
      id: crypto.randomUUID(),
      controlId: controlId || "General",
      findingId: "",
      title,
      assignee,
      status: "open",
      priority,
      notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      dueDate: dueDate || undefined,
    });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Title</Label>
        <Input
          placeholder="e.g., Implement MFA for all admin accounts"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Control ID (optional)</Label>
          <Input
            placeholder="e.g., PR.AC-3(b)"
            value={controlId}
            onChange={(e) => setControlId(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Priority</Label>
          <Select
            value={priority}
            onValueChange={(v) =>
              v && setPriority(v as RemediationAction["priority"])
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Assignee</Label>
          <Input
            placeholder="Name"
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Due Date</Label>
          <Input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Notes</Label>
        <Textarea
          placeholder="Additional details..."
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <Separator />

      <Button onClick={handleSubmit} className="w-full">
        <Plus className="h-4 w-4 mr-2" />
        Create Remediation Action
      </Button>
    </div>
  );
}
