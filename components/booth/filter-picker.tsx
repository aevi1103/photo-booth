"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { useStore } from "zustand";
import type { BoothStore } from "@/components/booth/store/store";
import { FILTERS, type FilterId } from "@/lib/filters";

export function FilterPicker({ store }: { store: BoothStore }) {
	const { settings, countdown, shotIndex, photo, savedPreviewOpen } =
		useStore(store);
	const disabled =
		countdown !== null ||
		shotIndex !== null ||
		photo !== null ||
		savedPreviewOpen;
	const percent = Math.round(settings.filterStrength * 100);

	return (
		<section className="mt-4 min-w-0" aria-label="Choose a filter">
			<h2 className="text-base font-semibold text-white">Choose a filter</h2>
			<ToggleGroup
				aria-label="Available filters"
				className="mt-2 flex gap-2 overflow-x-auto p-1"
				value={[settings.filter]}
				disabled={disabled}
				onValueChange={([id]) => {
					// Keep one filter selected when the active chip is clicked again.
					if (!id) return;
					store.setState((state) => ({
						settings: { ...state.settings, filter: id as FilterId },
					}));
				}}
			>
				{FILTERS.map((filter) => (
					<Toggle
						key={filter.id}
						value={filter.id}
						className="shrink-0 cursor-pointer rounded-full border-2 border-border bg-card px-4 py-1.5 text-sm font-medium text-card-foreground transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 data-pressed:border-primary data-pressed:bg-secondary"
					>
						{filter.name}
					</Toggle>
				))}
			</ToggleGroup>
			{settings.filter !== "none" && (
				<label className="mt-3 flex items-center gap-3 text-sm text-white">
					<span className="shrink-0">Intensity</span>
					<input
						type="range"
						min={0}
						max={100}
						step={5}
						value={percent}
						disabled={disabled}
						aria-valuetext={`${percent}%`}
						onChange={(event) => {
							const filterStrength = event.currentTarget.valueAsNumber / 100;
							store.setState((state) => ({
								settings: { ...state.settings, filterStrength },
							}));
						}}
						className="min-w-0 flex-1 cursor-pointer accent-primary disabled:cursor-not-allowed disabled:opacity-60"
					/>
					<output className="w-10 shrink-0 text-right tabular-nums">
						{percent}%
					</output>
				</label>
			)}
		</section>
	);
}
