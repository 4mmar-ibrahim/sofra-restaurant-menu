"use client";

import React from "react";
import { useConfirmationStore } from "@/lib/stores/confirmation-store";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";

export function GlobalConfirmationDialog() {
  const { isOpen, options, isLoading, closeConfirmation, executeConfirm } =
    useConfirmationStore();

  if (!isOpen || !options) return null;

  return (
    <ConfirmationDialog
      isOpen={isOpen}
      onClose={closeConfirmation}
      onConfirm={executeConfirm}
      title={options.title}
      description={options.description}
      confirmLabel={options.confirmLabel || "تأكيد العملية"}
      cancelLabel={options.cancelLabel || "إلغاء"}
      variant={options.variant || "danger"}
      isLoading={isLoading}
    />
  );
}
