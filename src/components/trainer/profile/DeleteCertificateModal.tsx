"use client";

import React, { useState } from "react";
import { Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/toast";
import { api } from "@/lib/api-client";
import { CertificateItem } from "./types";

interface DeleteCertificateModalProps {
  cert: CertificateItem | null;
  onClose: () => void;
  onSuccess: () => Promise<void> | void;
}

export function DeleteCertificateModal({
  cert,
  onClose,
  onSuccess,
}: DeleteCertificateModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  if (!cert) return null;

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await api.delete(`/api/trainers/certificates/${cert.id}`);
      toast.success("Certificate deleted successfully.");
      onClose();
      await onSuccess();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete certificate.";
      toast.error(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={() => !isDeleting && onClose()}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-zinc-800 bg-[#0c1220] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 text-red-400">
          <div className="flex size-10 items-center justify-center rounded-xl bg-red-500/10 border border-red-500/20">
            <Trash2 className="size-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-white">
              Confirm Certificate Deletion
            </h3>
            <p className="text-xs text-zinc-400">This action cannot be undone</p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3.5 text-xs text-zinc-300">
          <p>Are you sure you want to delete certificate:</p>
          <p className="font-bold text-white mt-1 text-sm">{cert.name}</p>
          {cert.status === "APPROVED" && (
            <p className="mt-2 text-amber-400 text-[11px] leading-relaxed">
              Note: This certificate was verified by management. Deleting it will remove it from your public profile.
            </p>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 border-t border-zinc-800 pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={isDeleting}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={isDeleting}
            onClick={handleDelete}
            className="gap-2"
          >
            {isDeleting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="size-4" />
                Confirm Delete
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
