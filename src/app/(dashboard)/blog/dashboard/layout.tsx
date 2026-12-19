import { redirect } from "next/navigation";
import { getCurrentUser, isStaff } from "@/lib/auth-guards";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  if (!isStaff(user)) redirect("/blog");

  return children;
}
