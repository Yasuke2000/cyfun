"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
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
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { getManualControls } from "@/lib/cyfun/controls";
import { FUNCTION_COLORS } from "@/lib/cyfun/controls";
import type { ComplianceStatus, ManualAttestation } from "@/lib/cyfun/types";
import {
  getStatusBgColor,
  getStatusLabel,
} from "@/lib/cyfun/types";
import {
  getAttestations,
  saveAttestation,
} from "@/lib/store";
import {
  ClipboardCheck,
  FileUp,
  Calendar,
  User,
  Hand,
  CheckCircle2,
} from "lucide-react";

export default function AttestationsPage() {
  const manualControls = useMemo(() => getManualControls(), []);
  const [attestations, setAttestations] = useState<
    Record<string, ManualAttestation>
  >({});

  // Load persisted attestations on mount
  useEffect(() => {
    setAttestations(getAttestations());
  }, []);

  const attested = Object.keys(attestations).length;
  const total = manualControls.length;

  const handleSaveAttestation = (attestation: ManualAttestation) => {
    saveAttestation(attestation);
    setAttestations(getAttestations());
    toast.success(`Attestation saved for ${attestation.controlId}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Manual Attestations
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Attest compliance for controls that require human verification.
            Attestations are saved automatically.
          </p>
        </div>
        <Badge variant="outline" className="gap-1">
          <ClipboardCheck className="h-3 w-3" />
          {attested}/{total} Attested
        </Badge>
      </div>

      {/* Progress */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Attestation Progress</span>
            <span className="text-sm text-muted-foreground">
              {total > 0 ? Math.round((attested / total) * 100) : 0}%
            </span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all"
              style={{ width: `${total > 0 ? (attested / total) * 100 : 0}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Controls List */}
      <div className="space-y-3">
        {manualControls.map((control) => {
          const attestation = attestations[control.id];
          const isAttested = !!attestation;

          return (
            <Card
              key={control.id}
              className={
                isAttested
                  ? "border-emerald-200 dark:border-emerald-800"
                  : ""
              }
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor:
                            FUNCTION_COLORS[control.function],
                        }}
                      />
                      <span className="text-xs font-mono text-muted-foreground">
                        {control.id}
                      </span>
                      <Badge variant="outline" className="text-[10px] gap-1">
                        <Hand className="h-3 w-3" />
                        Manual
                      </Badge>
                      {isAttested && (
                        <Badge
                          className={`text-[10px] ${getStatusBgColor(attestation.status)}`}
                        >
                          {getStatusLabel(attestation.status)}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm font-medium">
                      {control.requirement}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {control.description}
                    </p>
                    {isAttested && (
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {attestation.attestedBy}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(attestation.attestedAt).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>

                  <Dialog>
                    <DialogTrigger
                      render={
                        <Button
                          variant={isAttested ? "outline" : "default"}
                          size="sm"
                        />
                      }
                    >
                      {isAttested ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 mr-1" />
                          Update
                        </>
                      ) : (
                        <>
                          <ClipboardCheck className="h-4 w-4 mr-1" />
                          Attest
                        </>
                      )}
                    </DialogTrigger>
                    <DialogContent className="max-w-lg">
                      <DialogHeader>
                        <DialogTitle>
                          Attest: {control.id}
                        </DialogTitle>
                        <DialogDescription>
                          {control.requirement}
                        </DialogDescription>
                      </DialogHeader>
                      <AttestationForm
                        controlId={control.id}
                        existing={attestation}
                        onSubmit={handleSaveAttestation}
                      />
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function AttestationForm({
  controlId,
  existing,
  onSubmit,
}: {
  controlId: string;
  existing?: ManualAttestation;
  onSubmit: (attestation: ManualAttestation) => void;
}) {
  const [status, setStatus] = useState<ComplianceStatus>(
    existing?.status || "compliant"
  );
  const [docMaturity, setDocMaturity] = useState(
    String(existing?.documentationMaturity || 3)
  );
  const [implMaturity, setImplMaturity] = useState(
    String(existing?.implementationMaturity || 3)
  );
  const [notes, setNotes] = useState(existing?.notes || "");
  const [attestedBy, setAttestedBy] = useState(existing?.attestedBy || "");

  const handleSubmit = () => {
    onSubmit({
      controlId,
      attestedBy: attestedBy || "Current User",
      attestedAt: new Date(),
      status,
      documentationMaturity: parseInt(docMaturity) as 1 | 2 | 3 | 4 | 5,
      implementationMaturity: parseInt(implMaturity) as 1 | 2 | 3 | 4 | 5,
      notes,
      evidenceUrls: [],
    });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Compliance Status</Label>
        <Select
          value={status}
          onValueChange={(v) => v && setStatus(v as ComplianceStatus)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="compliant">Compliant</SelectItem>
            <SelectItem value="partially_compliant">
              Partially Compliant
            </SelectItem>
            <SelectItem value="non_compliant">Non-Compliant</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Documentation Maturity (1-5)</Label>
          <Select value={docMaturity} onValueChange={(v) => v && setDocMaturity(v)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[1, 2, 3, 4, 5].map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {n} - {maturityLabel(n)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Implementation Maturity (1-5)</Label>
          <Select value={implMaturity} onValueChange={(v) => v && setImplMaturity(v)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[1, 2, 3, 4, 5].map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {n} - {maturityLabel(n)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Attested By</Label>
        <Input
          placeholder="Your name"
          value={attestedBy}
          onChange={(e) => setAttestedBy(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label>Notes & Evidence</Label>
        <Textarea
          placeholder="Describe the evidence supporting this attestation..."
          rows={4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <Separator />

      <Button onClick={handleSubmit} className="w-full">
        <ClipboardCheck className="h-4 w-4 mr-2" />
        Submit Attestation
      </Button>
    </div>
  );
}

function maturityLabel(level: number): string {
  switch (level) {
    case 1: return "Initial";
    case 2: return "Repeatable";
    case 3: return "Defined";
    case 4: return "Managed";
    case 5: return "Optimized";
    default: return "";
  }
}
