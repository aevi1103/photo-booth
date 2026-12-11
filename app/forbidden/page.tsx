import { Cloud } from "lucide-react";
import { SignOut } from "@/components/sign-out";

export const metadata = { title: "403 · No access" };

export default function ForbiddenPage() {
	return (
		<main className="mx-auto flex min-h-dvh max-w-105 flex-col items-center justify-center gap-4 px-6 text-center text-foreground">
			<Cloud size={40} className="text-primary" aria-hidden />
			<p className="text-[11px] font-bold tracking-[.18em] text-muted-foreground">
				ERROR 403
			</p>
			<h1 className="font-[Georgia,serif] text-[32px] text-foreground">
				You don&apos;t have access to this site
			</h1>
			<p className="text-[14px] text-muted-foreground">
				Your account has not been given a role yet. Ask the host to grant you
				access, then sign in again.
			</p>
			<SignOut />
		</main>
	);
}
