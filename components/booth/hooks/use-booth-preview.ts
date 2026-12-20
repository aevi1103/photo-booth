"use client";

import { useEffect, useRef } from "react";
import { useStore } from "zustand";
import type { BoothStore } from "@/components/booth/store/store";
import { initialSettings } from "@/components/booth/store/store";
import { MAX_BACKDROP_PIXELS, NO_FRAME } from "@/lib/backdrops";
import { createCompositor } from "@/lib/compositor";

const blankFrames = new Map<string, string>();
// A fully transparent frame gives one full-canvas opening, so the camera fills the photo uncropped.
function blankFrameUrl(width: number, height: number) {
	// Stay under the frame pixel cap for cameras above 4K.
	const scale = Math.min(1, Math.sqrt(MAX_BACKDROP_PIXELS / (width * height)));
	const key = `${Math.floor(width * scale)}x${Math.floor(height * scale)}`;
	let url = blankFrames.get(key);
	if (!url) {
		const canvas = document.createElement("canvas");
		canvas.width = Math.floor(width * scale);
		canvas.height = Math.floor(height * scale);
		url = canvas.toDataURL("image/png");
		blankFrames.set(key, url);
	}
	return url;
}

type Compositor = ReturnType<typeof createCompositor>;

export function useBoothPreview(store: BoothStore) {
	const { settings, background, connected, resolution } = useStore(store);
	// Rebuild the blank frame when a camera with a new size connects.
	const noFrameKey = background === NO_FRAME.url ? resolution : "";
	const videoRef = useRef<HTMLVideoElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const compositorRef = useRef<Compositor | null>(null);
	const settingsRef = useRef(initialSettings);

	useEffect(() => {
		settingsRef.current = settings;
	}, [settings]);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		let compositor: Compositor;
		try {
			compositor = createCompositor(canvas);
		} catch (error) {
			queueMicrotask(() =>
				store.setState({
					message:
						error instanceof Error
							? error.message
							: "Could not start the preview.",
				}),
			);
			return;
		}
		compositorRef.current = compositor;
		let animation = 0;
		const render = () => {
			try {
				const video = videoRef.current;
				if (video && video.readyState >= 2)
					compositor.draw(video, settingsRef.current);
				animation = requestAnimationFrame(render);
			} catch (error) {
				store.setState({
					frameReady: false,
					message:
						error instanceof Error
							? error.message
							: "Could not render the camera preview.",
				});
			}
		};
		animation = requestAnimationFrame(render);
		return () => {
			cancelAnimationFrame(animation);
			compositor.destroy();
			compositorRef.current = null;
		};
	}, [store]);

	// The shared default image is the frame overlay; the camera shows
	// through its transparent areas.
	// biome-ignore lint/correctness/useExhaustiveDependencies: noFrameKey reloads the blank frame at the new camera size, read from the video.
	useEffect(() => {
		store.setState({ frameReady: false, frameError: "" });
		if (!background) return;
		let cancelled = false;
		const image = new Image();
		image.crossOrigin = "anonymous";
		image.onload = () => {
			if (cancelled || !compositorRef.current) return;
			try {
				const { openings, ...frameSize } =
					compositorRef.current.setFrame(image);
				const video = videoRef.current;
				if (video && video.readyState >= 2)
					compositorRef.current.draw(video, settingsRef.current);
				store.setState({
					frameReady: true,
					frameSize,
					frameOpenings: openings,
				});
			} catch (error) {
				store.setState({
					frameError:
						error instanceof Error
							? error.message
							: "Could not use the frame. Refresh the page or contact the host.",
				});
			}
		};
		image.onerror = () => {
			if (!cancelled)
				store.setState({
					frameError:
						"Could not load that frame image. Refresh the page or contact the host.",
				});
		};
		const video = videoRef.current;
		image.src =
			background === NO_FRAME.url
				? // Before the camera connects, use the 4K 16:9 the camera asks for.
					blankFrameUrl(video?.videoWidth || 3840, video?.videoHeight || 2160)
				: background;
		return () => {
			cancelled = true;
		};
	}, [background, noFrameKey, store]);

	// Warn when green-screen replacement is on but the camera sees no key color,
	// which otherwise makes selected backdrops silently invisible.
	useEffect(() => {
		const video = videoRef.current;
		if (!connected || !video) return;
		const sampler = document.createElement("canvas");
		sampler.width = 48;
		sampler.height = 27;
		const context = sampler.getContext("2d", { willReadFrequently: true });
		if (!context) return;
		const update = (value: boolean | null) => {
			if (store.getState().keyDetected !== value)
				store.setState({ keyDetected: value });
		};
		// Same chroma mapping as the compositor shader.
		const chroma = (red: number, green: number, blue: number) => {
			const sum = Math.max(red + green + blue, 0.001);
			return [blue / sum - green / sum, red / sum - green / sum];
		};
		const sample = () => {
			const { color, threshold, greenScreen } = settingsRef.current;
			if (!greenScreen) return update(null);
			const key = color.match(/[a-f\d]{2}/gi);
			if (key?.length !== 3 || video.readyState < 2) return;
			const [keyBlue, keyRed] = chroma(
				...(key.map((part) => parseInt(part, 16) / 255) as [
					number,
					number,
					number,
				]),
			);
			context.drawImage(video, 0, 0, sampler.width, sampler.height);
			const pixels = context.getImageData(
				0,
				0,
				sampler.width,
				sampler.height,
			).data;
			let keyed = 0;
			for (let index = 0; index < pixels.length; index += 4) {
				const [blue, red] = chroma(
					pixels[index] / 255,
					pixels[index + 1] / 255,
					pixels[index + 2] / 255,
				);
				if (Math.hypot(blue - keyBlue, red - keyRed) <= threshold) keyed++;
			}
			update(keyed / (pixels.length / 4) >= 0.02);
		};
		sample();
		const timer = setInterval(sample, 1500);
		return () => {
			clearInterval(timer);
			update(null);
		};
	}, [connected, store]);

	return { videoRef, canvasRef, compositorRef, settingsRef };
}
