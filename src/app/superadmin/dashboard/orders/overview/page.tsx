import { redirect } from "next/navigation";
import { requirePermission } from "@/lib/auth";
import OrdersDashboardClient from "./OrderDahboardClient";

export const dynamic = "force-dynamic";

export default async function SuperAdminOrdersPage() {
  const auth = await requirePermission("orders:read");
  if (!auth.ok) {
    redirect("/superadmin/login"); // match your actual superadmin login route
  }

  return <OrdersDashboardClient />;
}