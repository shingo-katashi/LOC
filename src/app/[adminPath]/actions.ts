"use server";

import { redirect } from "next/navigation";
import { deleteAllVisits } from "@/lib/visits";

function adminRedirect(
  adminPath: string,
  params: Record<string, string>,
): never {
  const search = new URLSearchParams({ page: "1", ...params });
  redirect(`/${adminPath}?${search.toString()}`);
}

export async function clearAllVisitsAction(adminPath: string): Promise<void> {
  const configuredPath = process.env.ADMIN_PATH;
  if (!configuredPath || adminPath !== configuredPath) {
    throw new Error("권한이 없습니다.");
  }

  const { deleted, error } = await deleteAllVisits();
  if (error) {
    adminRedirect(adminPath, { clearError: error });
  }

  adminRedirect(adminPath, { cleared: String(deleted) });
}