"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import Image from "next/image";
import { useStore } from "zustand";
import type { Backdrop, BoothStore } from "@/components/booth/store/store";
import { NO_FRAME } from "@/lib/backdrops";

export function FramePicker({
	store,
	backgrounds,
}: {
	store: BoothStore;
	backgrounds: Backdrop[];
}) {
	const { background, countdown, shotIndex, photo, savedPreviewOpen } =
		useStore(store);
	if (backgrounds.length <= 1) return null;

	return (
		<section
			className="backdrop-picker mt-4 min-w-0 [@media(not_((min-width:801px)_and_(min-height:600px)))]:in-[.is-photo-mode]:hidden [@media(min-width:801px)_and_(min-height:600px)]:order-first [@media(min-width:801px)_and_(min-height:600px)]:mt-0 [@media(min-width:801px)_and_(min-height:600px)]:flex [@media(min-width:801px)_and_(min-height:600px)]:w-36 [@media(min-width:801px)_and_(min-height:600px)]:shrink-0 [@media(min-width:801px)_and_(min-height:600px)]:flex-col"
			aria-label="Choose a frame"
		>
			<h2 className="text-base font-semibold text-white">Choose a frame</h2>
			<ToggleGroup
				aria-label="Available frames"
				className="mt-2 flex gap-3 overflow-x-auto p-1 [@media(min-width:801px)_and_(min-height:600px)]:min-h-0 [@media(min-width:801px)_and_(min-height:600px)]:flex-col [@media(min-width:801px)_and_(min-height:600px)]:overflow-x-visible [@media(min-width:801px)_and_(min-height:600px)]:overflow-y-auto"
				value={[background]}
				disabled={
					countdown !== null ||
					shotIndex !== null ||
					photo !== null ||
					savedPreviewOpen
				}
				onValueChange={([url]) => {
					// Keep one frame selected when the active thumbnail is clicked again.
					if (!url) return;
					store.setState((state) => ({
						background: url,
						backgroundChosen: true,
						frameReady: state.background === url && state.frameReady,
					}));
				}}
			>
				{backgrounds.map((item, index) => (
					<Toggle
						key={item.url}
						value={item.url}
						aria-label={item.name}
						className="background-option flex w-28 shrink-0 cursor-pointer flex-col gap-2 rounded-xl border-2 border-border bg-card
						 p-2 text-card-foreground transition-colors hover:border-primary focus-visible:outline-2
						  focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed
							 disabled:opacity-60 data-pressed:border-primary data-pressed:bg-secondary"
					>
						<span className="relative flex h-28 w-full items-center justify-center text-sm font-medium">
							{item.url === NO_FRAME.url ? (
								item.name
							) : (
								<Image
									className="object-contain"
									src={item.url}
									alt=""
									fill
									sizes="92px"
									loading={index === 0 ? "eager" : "lazy"}
									unoptimized
								/>
							)}
						</span>
					</Toggle>
				))}
			</ToggleGroup>
		</section>
	);
}
