"use client";

import { Cloud, Images } from "lucide-react";
import Link from "next/link";
import { GalleryPhotos } from "@/components/gallery/photos";
import { useGallery } from "@/components/gallery/use-gallery";
import { SignOut } from "@/components/sign-out";
import { Button } from "@/components/ui/button";

export function Gallery() {
	const gallery = useGallery();

	return (
		<main className="mx-auto w-full max-w-360 px-[6%]">
			<header className="topbar sticky top-0 z-30 flex h-20.5 items-center justify-between border-b border-border bg-background/80 backdrop-blur-[12px] [@media(max-width:480px)]:h-auto [@media(max-width:480px)]:min-h-[82px] [@media(max-width:480px)]:flex-wrap [@media(max-width:480px)]:gap-3 [@media(max-width:480px)]:py-3.5">
				<div className="flex items-center gap-2 text-[22px] font-bold text-primary [@media(max-width:480px)]:text-[19px]">
					<Cloud size={26} /> nugget{" "}
					<span className="ml-1 text-[9px] tracking-[.16em] text-muted-foreground [@media(max-width:800px)]:hidden">
						PHOTO BOOTH
					</span>
				</div>
				<div className="flex items-center gap-2">
					<Link href="/">
						<Button variant="outline">Back to booth</Button>
					</Link>
					<SignOut />
				</div>
			</header>
			<section className="px-3 pt-12.5 pb-8.75 text-center [@media(max-width:800px)]:pt-8">
				<span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[.18em] text-muted-foreground">
					<Images size={15} /> LITTLE MOMENTS, BIG MEMORIES
				</span>
				<h1 className="mt-3.5 mb-2.25 font-[Georgia,serif] text-[clamp(32px,4vw,48px)] font-normal text-foreground">
					Photo gallery
				</h1>
				<p className="text-[14px] text-muted-foreground">
					Your saved memories, newest first. Admins can view all
					event photos.
				</p>
			</section>
			<GalleryPhotos gallery={gallery} />
		</main>
	);
}
