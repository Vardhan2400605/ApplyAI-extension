import { useState, useEffect, useCallback } from "react";
import { getHistory, addToHistory, updateHistoryStatus } from "@/utils/storage";
import type { ApplicationRecord } from "@/types";

export function useHistory() {
  const [history, setHistory] = useState<ApplicationRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const records = await getHistory();
    setHistory(records);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const logApplication = useCallback(
    async (record: Omit<ApplicationRecord, "id" | "appliedAt" | "status">) => {
      const full: ApplicationRecord = {
        ...record,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        appliedAt: new Date().toISOString(),
        status: "applied",
      };
      await addToHistory(full);
      await refresh();
      return full;
    },
    [refresh]
  );

  const changeStatus = useCallback(
    async (id: string, status: ApplicationRecord["status"]) => {
      await updateHistoryStatus(id, status);
      await refresh();
    },
    [refresh]
  );

  const stats = {
    total: history.length,
    shortlisted: history.filter((r) => r.status === "shortlisted").length,
    pending: history.filter((r) => r.status === "applied" || r.status === "pending").length,
    rejected: history.filter((r) => r.status === "rejected").length,
  };

  return { history, loading, stats, logApplication, changeStatus, refresh };
}
