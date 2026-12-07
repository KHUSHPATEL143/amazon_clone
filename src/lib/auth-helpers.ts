import { auth } from "@/auth";
import { ServiceError } from "@/lib/services/errors";
import type { UserRole } from "@/lib/order-status";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const session = await auth();
  if (!session?.user?.id) return null;

  return {
    id: session.user.id,
    name: session.user.name || "Customer",
    email: session.user.email || "",
    role: session.user.role || "USER",
  };
}

export async function requireUser(): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new ServiceError("Please log in to continue.", 401);
  }
  return user;
}

export async function requireAdmin(): Promise<AuthenticatedUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    throw new ServiceError("Admin access required.", 403);
  }
  return user;
}
