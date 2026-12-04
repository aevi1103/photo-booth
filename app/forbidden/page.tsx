import { Cloud } from "lucide-react";
import { SignOut } from "@/components/sign-out";

export const metadata = { title: "403 · No access" };

export default function ForbiddenPage() {
	return (
		<main className="mx-auto flex min-h-dvh max-w-105 flex-col items-center justify-center gap-4 px-6 text-center text-[#274c63]">
			<Cloud size={40} className="text-[#558eae]" aria-hidden />
			<p className="text-[11px] font-bold tracking-[.18em] text-[#7aa4b9]">ERROR 403</p>
			<h1 className="font-[Georgia,serif] text-[32px] text-[#345d76]">
				You don&apos;t have access to this site
			</h1>
			<p className="text-[14px] text-[#89a1af]">
				Your account has not been given a role yet. Ask the host to grant you access, then sign in again.
			</p>
			<SignOut />
		</main>
	);
}
