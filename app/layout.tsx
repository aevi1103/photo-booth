import type { Metadata, Viewport } from "next";
import { QueryProvider } from "@/components/query-provider";
import "./globals.css";
import { Figtree, Inter } from "next/font/google";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const figtreeHeading = Figtree({
	subsets: ["latin"],
	variable: "--font-heading",
});

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
	title: "Nugget Photo Booth",
	description: "A photo booth for capturing memories together.",
	appleWebApp: { capable: true, title: "Nugget Photo Booth" },
	icons: { apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = { themeColor: "#d66ce7" };

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html
			lang="en"
			className={cn(
				"dark h-full antialiased",
				"font-sans",
				inter.variable,
				figtreeHeading.variable,
			)}
		>
			<body className="flex min-h-full flex-col font-[Arial,sans-serif]">
				<TooltipProvider>
					<QueryProvider>{children}</QueryProvider>
				</TooltipProvider>
				<Toaster />
			</body>
		</html>
	);
}
