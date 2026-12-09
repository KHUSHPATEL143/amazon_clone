import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-helpers";
import { AmazonLogo } from "@/components/layout/Navbar";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (user) {
    redirect("/");
  }

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center bg-white px-4 py-10">
      <Link href="/" className="mb-5">
        <AmazonLogo light={false} />
      </Link>
      <div className="w-full max-w-sm rounded-lg border border-gray-300 bg-white p-6 shadow-xs">
        {children}
      </div>
    </div>
  );
}
