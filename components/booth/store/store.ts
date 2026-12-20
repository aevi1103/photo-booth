import { createJSONStorage, persist } from "zustand/middleware";
import { createStore } from "zustand/vanilla";

export type { Backdrop } from "@/lib/backdrops";

import type { Backdrop } from "@/lib/backdrops";
import type { FilterId } from "@/lib/filters";
import type { FrameSize, Opening } from "@/lib/frame-geometry";
export type Photo = { url: string; blob: Blob };
export type Settings = {
	color: string;
	threshold: number;
	softness: number;
	mirror: boolean;
	greenScreen: boolean;
	filter: FilterId;
	/** 0 to 1; how much of the filter is blended over the camera. */
	filterStrength: number;
};

export const initialSettings: Settings = {
	color: "#00a000",
	threshold: 0.25,
	softness: 0.2,
	mirror: true,
	greenScreen: false,
	filter: "none",
	filterStrength: 1,
};

export type BoothState = {
	settings: Settings;
	autoCapture: boolean;
	autoCountdown: boolean;
	autoCapturePaused: boolean;
	galleryVisible: boolean;
	savedPreviewOpen: boolean;
	devices: MediaDeviceInfo[];
	deviceId: string;
	background: string;
	backgroundChosen: boolean;
	keyDetected: boolean | null;
	frameReady: boolean;
	frameSize: FrameSize | null;
	/** Photo boxes in capture order, as fractions of the frame. */
	frameOpenings: Opening[];
	frameError: string;
	connected: boolean;
	connecting: boolean;
	resolution: string;
	message: string;
	countdown: number | null;
	/** Box being captured while a multi-shot sequence runs; null when idle. */
	shotIndex: number | null;
	photo: Photo | null;
};

type PersistedBoothState = Pick<
	BoothState,
	"deviceId" | "background" | "backgroundChosen" | "autoCapture"
> & { settings: Omit<Settings, "mirror" | "filter" | "filterStrength"> };

export type BoothStore = ReturnType<typeof createBoothStore>;

export function createBoothStore(backgrounds: Backdrop[]) {
	return createStore<BoothState>()(
		persist<BoothState, [], [], PersistedBoothState>(
			() => ({
				settings: initialSettings,
				autoCapture: false,
				autoCountdown: false,
				autoCapturePaused: false,
				galleryVisible: true,
				savedPreviewOpen: false,
				devices: [],
				deviceId: "",
				background: backgrounds[0]?.url ?? "",
				backgroundChosen: false,
				keyDetected: null,
				frameReady: false,
				frameSize: null,
				frameOpenings: [],
				frameError: "",
				connected: false,
				connecting: false,
				resolution: "",
				message: "",
				countdown: null,
				shotIndex: null,
				photo: null,
			}),
			{
				name: "photo-booth-preferences",
				storage: createJSONStorage(() => localStorage),
				partialize: (state) => {
					// Mirroring and filters reset each visit, like the frame choice.
					const {
						mirror: _mirror,
						filter: _filter,
						...settings
					} = state.settings;
					return {
						settings,
						deviceId: state.deviceId,
						background: state.background,
						backgroundChosen: state.backgroundChosen,
						autoCapture: state.autoCapture,
					};
				},
				merge: (persistedState, currentState) => {
					const persisted = persistedState as
						| Partial<PersistedBoothState>
						| undefined;
					return {
						...currentState,
						...persisted,
						// Each visit starts with the booth default, not an old frame choice.
						background: currentState.background,
						backgroundChosen: false,
						autoCapture:
							typeof persisted?.autoCapture === "boolean"
								? persisted.autoCapture
								: currentState.autoCapture,
						settings: {
							...currentState.settings,
							...persisted?.settings,
							mirror: currentState.settings.mirror,
							filter: currentState.settings.filter,
							filterStrength: currentState.settings.filterStrength,
						},
					};
				},
				skipHydration: true,
			},
		),
	);
}
