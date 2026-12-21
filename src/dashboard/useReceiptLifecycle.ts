"use client";

import { useEffect, useState } from "react";
import type { ReceiptIntegrityResponse } from "@afterimage/contracts";
import { DASHBOARD_ERROR_MESSAGES, dashboardRequestError } from "../errors";
import type { DashboardConfiguration } from "../config";
import { createDashboardClient } from "../auth";

export function useReceiptLifecycle({
  configuration,
  organizationId,
  projectId,
  setBusyId,
  setError,
  setNotice,
}: {
  configuration: DashboardConfiguration;
  organizationId: string;
  projectId: string;
  setBusyId: (value: string) => void;
  setError: (value: string) => void;
  setNotice: (value: string) => void;
}) {
  const [receipt, setReceipt] = useState<ReceiptIntegrityResponse["data"] | null>(null);
  useEffect(() => { setReceipt(null); }, [projectId]);

  async function issueReceipt(deletionId: string) {
    setBusyId(deletionId);
    setError("");
    setNotice("");
    try {
      const response = await createDashboardClient(configuration, organizationId).issueReceipt({ deletionId });
      setReceipt(response.data);
      const integrityValid = response.data.signatureValid && response.data.digestValid;
      setNotice(`Receipt ${response.data.receipt.id} ${integrityValid
        ? "issued and integrity verified"
        : "issued with an integrity verification failure"}.`);
    } catch (cause) {
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.RequestFailed));
    } finally {
      setBusyId("");
    }
  }

  return { receipt, issueReceipt };
}
