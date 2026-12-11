"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useAutoCapture } from "@/components/booth/hooks/use-auto-capture";
import { useBoothCamera } from "@/components/booth/hooks/use-booth-camera";
import { useBoothCapture } from "@/components/booth/hooks/use-booth-capture";
import { useBoothPreview } from "@/components/booth/hooks/use-booth-preview";
import {
	type Backdrop,
	createBoothStore,
} from "@/components/booth/store/store";
import { quotaAllowsCapture, useQuota } from "@/lib/queries/account";
import { useBoothSounds } from "@/lib/use-booth-sounds";

const useHydrationEffect =
	typeof window === "undefined" ? useEffect : useLayoutEffect;

export function useBoothController(backgrounds: Backdrop[]) {
	const [store] = useState(() => createBoothStore(backgrounds));
	const [hydrated, setHydrated] = useState(false);
	useHydrationEffect(() => {
		void Promise.resolve(store.persist.rehydrate()).then(() =>
			setHydrated(true),
		);
	}, [store]);
	const sounds = useBoothSounds();
	const streamRef = useRef<MediaStream | null>(null);
	const autoFaceCheckRef = useRef<(() => boolean) | null>(null);
	const quota = useQuota();
	const { videoRef, canvasRef, compositorRef, settingsRef } =
		useBoothPreview(store);
	const capture = useBoothCapture({
		store,
		canvasRef,
		videoRef,
		compositorRef,
		settingsRef,
		streamRef,
		autoFaceCheckRef,
		sounds,
	});
	const camera = useBoothCamera({
		store,
		videoRef,
		streamRef,
		compositorRef,
		settingsRef,
		sounds,
		onInterrupted: capture.handleCameraInterruption,
	});
	const autoCapture = useAutoCapture({
		store,
		videoRef,
		streamRef,
		autoFaceCheckRef,
		ready:
			hydrated &&
			!capture.savedPreviewOpen &&
			quotaAllowsCapture(quota.status, quota.data),
		start: capture.startAutomatic,
		cancel: capture.cancelAutomatic,
	});

	return {
		store,
		sounds,
		autoCapture,
		camera,
		canvasRef,
		quota,
		canCapture:
			!capture.savedPreviewOpen && quotaAllowsCapture(quota.status, quota.data),
		startCountdown: capture.startCountdown,
		connect: camera.connect,
		upload: capture.upload,
		uploadView: capture.uploadView,
		discard: capture.discard,
		save: capture.save,
		retake: capture.retake,
		savedPhoto: capture.savedPhoto,
		savedPreviewOpen: capture.savedPreviewOpen,
		closeSavedPreview: capture.closeSavedPreview,
	};
}
