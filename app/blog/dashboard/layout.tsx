import { redirect } from "next/navigation";
import { getCurrentUser, isStaff } from "@/lib/auth-guards";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isStaff(await getCurrentUser())) {
    redirect("/blog");
  }

  return children;
}
