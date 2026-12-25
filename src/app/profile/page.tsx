import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import ProfileClient from "@/components/profile/ProfileClient";

export const dynamic = "force-dynamic";

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[65vh] items-center justify-center bg-[#FAF9F6] text-sm text-stone-600">
          <Loader2 className="mr-2.5 size-4 animate-spin text-[#1C3516]" />
          Loading your account…
        </div>
      }
    >
      <ProfileClient />
    </Suspense>
  );
}