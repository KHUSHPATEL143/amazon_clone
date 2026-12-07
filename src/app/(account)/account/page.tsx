import { getCurrentUser } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export default async function AccountProfilePage() {
  const user = await getCurrentUser();

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6">
      <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
      <dl className="mt-6 space-y-4 text-sm">
        <div>
          <dt className="font-medium text-gray-500">Full Name</dt>
          <dd className="mt-1 font-semibold text-gray-900">{user?.name}</dd>
        </div>
        <div>
          <dt className="font-medium text-gray-500">Email Address</dt>
          <dd className="mt-1 font-semibold text-gray-900">{user?.email}</dd>
        </div>
        <div>
          <dt className="font-medium text-gray-500">Account Role</dt>
          <dd className="mt-1 inline-block rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700">
            {user?.role}
          </dd>
        </div>
      </dl>
    </div>
  );
}
