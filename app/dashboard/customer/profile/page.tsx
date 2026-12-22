'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

export default function CustomerProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [isEditing, setIsEditing] = useState(false);

  const user = session?.user;
  const userName = user?.name || 'Customer';
  const userEmail = user?.email || '';
  const initials = userName
    .split(' ')
    .filter(Boolean)
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    if (!isPending && !session) {
      router.replace('/login');
    }
  }, [isPending, session, router]);

  if (isPending || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF9F3]">
        <p className="text-sm font-medium text-[#737373]">Loading...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF9F3]">
      <div className="container-shell py-8 md:py-10">
        <div className="grid gap-6 lg:grid-cols-[250px_1fr]">
          {/* Sidebar */}
          <aside className="h-fit rounded-2xl border border-[#EAEAEA] bg-white p-5">
            <h2 className="mb-5 text-lg font-bold text-[#252525]">
              Customer Dashboard
            </h2>

            <nav className="grid grid-cols-2 gap-2 lg:grid-cols-1">
              <Link
                href="/dashboard/customer"
                className="rounded-lg px-4 py-3 text-sm font-medium text-[#737373] transition hover:bg-[#FFF4E8] hover:text-[#F28C28]"
              >
                Overview
              </Link>

              <Link
                href="/dashboard/customer/bookings"
                className="rounded-lg px-4 py-3 text-sm font-medium text-[#737373] transition hover:bg-[#FFF4E8] hover:text-[#F28C28]"
              >
                My Bookings
              </Link>

              <Link
                href="/dashboard/customer/payments"
                className="rounded-lg px-4 py-3 text-sm font-medium text-[#737373] transition hover:bg-[#FFF4E8] hover:text-[#F28C28]"
              >
                Payment History
              </Link>

              <Link
                href="/dashboard/customer/profile"
                className="rounded-lg bg-[#FFF4E8] px-4 py-3 text-sm font-semibold text-[#F28C28]"
              >
                My Profile
              </Link>
            </nav>
          </aside>

          {/* Main Content */}
          <section className="min-w-0">
            <div className="mb-6">
              <p className="mb-1 text-sm font-medium text-[#F28C28]">
                Customer Dashboard
              </p>

              <h1 className="text-2xl font-bold text-[#252525] md:text-3xl">
                My Profile
              </h1>

              <p className="mt-2 text-sm text-[#737373]">
                View and manage your personal account information.
              </p>
            </div>

            {/* Profile Card */}
            <div className="overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white">
              <div className="bg-[#252525] px-6 py-8 md:px-8">
                <div className="flex flex-col items-center gap-4 sm:flex-row">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4 border-white/20 bg-[#F28C28] text-2xl font-bold text-white">
                    {initials}
                  </div>

                  <div className="text-center sm:text-left">
                    <h2 className="text-xl font-bold text-white">{userName}</h2>

                    <p className="mt-1 text-sm text-white/70">{userEmail}</p>

                    <span className="mt-3 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
                      Customer Account
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6 md:p-8">
                <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-lg font-bold text-[#252525]">
                      Personal Information
                    </h3>

                    <p className="mt-1 text-sm text-[#737373]">
                      Your registered account details.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsEditing(!isEditing)}
                    className="rounded-xl border border-[#F28C28] px-5 py-2.5 text-sm font-semibold text-[#F28C28] transition hover:bg-[#FFF4E8]"
                  >
                    {isEditing ? 'Cancel' : 'Edit Profile'}
                  </button>
                </div>

                {isEditing && (
                  <div className="mb-5 rounded-xl border border-[#F5D5B8] bg-[#FFF9F3] p-4 text-sm leading-6 text-[#737373]">
                    Profile editing is not available yet. The profile update
                    feature will be connected after the backend API is ready.
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 text-sm font-medium text-[#737373]">
                      Full Name
                    </p>

                    <div className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] px-4 py-3 text-sm font-medium text-[#252525]">
                      {userName}
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-sm font-medium text-[#737373]">
                      Email Address
                    </p>

                    <div className="break-all rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] px-4 py-3 text-sm font-medium text-[#252525]">
                      {userEmail}
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-sm font-medium text-[#737373]">
                      Account Type
                    </p>

                    <div className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] px-4 py-3 text-sm font-medium text-[#252525]">
                      Customer
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-sm font-medium text-[#737373]">
                      Account Status
                    </p>

                    <div className="flex items-center gap-2 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] px-4 py-3 text-sm font-medium text-[#252525]">
                      <span className="h-2 w-2 rounded-full bg-green-500" />
                      Active
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Account Actions */}
            <div className="mt-6 rounded-2xl border border-[#EAEAEA] bg-white p-6">
              <h3 className="text-lg font-bold text-[#252525]">
                Account Actions
              </h3>

              <p className="mt-1 text-sm text-[#737373]">
                Manage your bookings and payment information.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <Link
                  href="/dashboard/customer/bookings"
                  className="rounded-xl border border-[#EAEAEA] px-4 py-4 text-sm font-semibold text-[#252525] transition hover:border-[#F28C28] hover:bg-[#FFF9F3]"
                >
                  View My Bookings →
                </Link>

                <Link
                  href="/dashboard/customer/payments"
                  className="rounded-xl border border-[#EAEAEA] px-4 py-4 text-sm font-semibold text-[#252525] transition hover:border-[#F28C28] hover:bg-[#FFF9F3]"
                >
                  View Payment History →
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
