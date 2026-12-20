"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { DeletionScopePreviewResponse } from "@afterimage/contracts";
import type { DashboardConfiguration } from "../config";
import { createDashboardClient } from "../auth";
import { DASHBOARD_ERROR_MESSAGES, dashboardRequestError } from "../errors";

type Preview = DeletionScopePreviewResponse["data"];

export function useDeletionScopePreview({
  configuration,
  organizationId,
  sourceId,
}: {
  configuration: DashboardConfiguration;
  organizationId: string;
  sourceId: string;
}) {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const requestSequence = useRef(0);

  const loadPreview = useCallback(async () => {
    const sequence = ++requestSequence.current;
    if (!sourceId) {
      setPreview(null);
      setLoading(false);
      setError("");
      return;
    }
    setLoading(true);
    setPreview(null);
    setError("");
    try {
      const response = await createDashboardClient(configuration, organizationId)
        .previewDeletionScope({ sourceId });
      if (sequence === requestSequence.current) setPreview(response.data);
    } catch (cause) {
      if (sequence === requestSequence.current) {
        setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.RequestFailed));
      }
    } finally {
      if (sequence === requestSequence.current) setLoading(false);
    }
  }, [configuration, organizationId, sourceId]);

  useEffect(() => {
    void loadPreview();
    return () => { requestSequence.current += 1; };
  }, [loadPreview]);

  return { preview, loading, error, reload: loadPreview };
}
