"use client";

import { Camera, Cloud, FlipHorizontal2, Maximize2, X } from "lucide-react";
import Image from "next/image";
import type { CSSProperties, ReactNode, RefObject } from "react";
import Webcam from "react-webcam";
import { useStore } from "zustand";
import { CameraControls } from "@/components/booth/camera-controls";
import type { BoothCamera } from "@/components/booth/hooks/use-booth-camera";
import { AutoCaptureButton } from "@/components/booth/preview-actions";
import type { BoothState, BoothStore } from "@/components/booth/store/store";
import ElectricBorder from "@/components/ElectricBorder";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Opening } from "@/lib/frame-geometry";

export function PreviewStage({
	store,
	camera: { session, attachWebcam, onUserMedia, onError },
	canvasRef,
	connected,
	resolution,
	photo,
	countdown,
	frameSize,
	frameOpenings,
	shotIndex,
	settings,
	capturing,
	autoCaptureEnabled,
	isPhotoMode,
	frameStyle,
	onConnect,
	onEnterPhotoMode,
	onExitPhotoMode,
	menu,
}: {
	store: BoothStore;
	camera: BoothCamera;
	canvasRef: RefObject<HTMLCanvasElement | null>;
	connected: boolean;
	resolution: string;
	photo: BoothState["photo"];
	countdown: number | null;
	frameSize: BoothState["frameSize"];
	frameOpenings: Opening[];
	shotIndex: number | null;
	settings: BoothState["settings"];
	capturing: boolean;
	autoCaptureEnabled: boolean;
	isPhotoMode: boolean;
	frameStyle: CSSProperties & { "--frame-aspect": number };
	onConnect: (deviceId: string) => void;
	onEnterPhotoMode: () => void;
	onExitPhotoMode: () => void;
	menu: ReactNode;
}) {
	const { deviceId, connecting } = useStore(store);
	const shotTotal = Math.max(1, frameOpenings.length);
	const activeOpening =
		shotIndex !== null ? frameOpenings[shotIndex] : undefined;

	return (
		<div
			className={`preview-stage ${
				isPhotoMode
					? "flex min-h-0 min-w-0 flex-1"
					: "[@media(min-width:801px)_and_(min-height:600px)]:flex [@media(min-width:801px)_and_(min-height:600px)]:min-h-0 [@media(min-width:801px)_and_(min-height:600px)]:min-w-0 [@media(min-width:801px)_and_(min-height:600px)]:flex-1"
			}`}
			style={frameStyle}
		>
			<div
				className={`preview-frame ${isPhotoMode ? "flex min-h-0 w-full flex-col" : "[@media(min-width:801px)_and_(min-height:600px)]:flex [@media(min-width:801px)_and_(min-height:600px)]:min-h-0 [@media(min-width:801px)_and_(min-height:600px)]:w-full [@media(min-width:801px)_and_(min-height:600px)]:flex-col"}`}
			>
				<div
					className={`preview-heading mb-4.5 flex shrink-0 flex-wrap items-center justify-between gap-3.75 min-[801px]:mb-2.5 [@media(min-width:801px)_and_(min-height:600px)]:flex-wrap ${isPhotoMode ? "hidden" : ""}`}
				>
					<div className="flex flex-col">
						<div className="flex items-center gap-2">
							<Cloud size={16} className="text-blue-500" />
							<h2 className="text-lg">Nugget Photo Booth</h2>
							<Badge
								className={`${connected ? "bg-green-100 text-green-800" : ""} h-full`}
							>
								{connected ? "LIVE" : "OFFLINE"}
							</Badge>
						</div>
						<p className="mt-1.25 text-xs text-muted-foreground">
							{connected
								? `Camera connected · ${resolution}`
								: "Connect a camera to get started"}
						</p>
					</div>
					<div className="flex w-full flex-wrap items-center justify-end gap-2 min-[801px]:w-auto">
						<CameraControls
							store={store}
							onConnect={onConnect}
							id="toolbar-camera"
							accessibleName="Camera device"
							className="flex w-full min-w-0 items-center gap-1.75 min-[801px]:w-62.5 min-[801px]:min-w-55"
						/>
						<Button
							variant={settings.mirror ? "secondary" : "outline"}
							aria-pressed={settings.mirror}
							disabled={capturing || photo !== null}
							onClick={() =>
								store.setState((state) => ({
									settings: {
										...state.settings,
										mirror: !state.settings.mirror,
									},
								}))
							}
						>
							<FlipHorizontal2 data-icon="inline-start" /> Mirror
						</Button>
						{!isPhotoMode && (
							<AutoCaptureButton
								store={store}
								enabled={autoCaptureEnabled}
								isPhotoMode={false}
							/>
						)}
						<Button
							variant="outline"
							disabled={!connected || photo !== null}
							onClick={onEnterPhotoMode}
						>
							<Maximize2 /> Photo mode
						</Button>
						{menu}
					</div>
				</div>
				<div
					className={
						isPhotoMode
							? "preview-viewport grid min-h-0 flex-1 place-items-center @container-size"
							: "preview-viewport [@media(min-width:801px)_and_(min-height:600px)]:grid [@media(min-width:801px)_and_(min-height:600px)]:min-h-0 [@media(min-width:801px)_and_(min-height:600px)]:flex-1 [@media(min-width:801px)_and_(min-height:600px)]:place-items-center [@media(min-width:801px)_and_(min-height:600px)]:@container-size"
					}
				>
					<ElectricBorder
						color="#d66ce7"
						borderRadius={isPhotoMode ? 0 : 8}
						interactive={false}
					>
						<div
							className={`preview overflow-hidden shadow-[0_14px_40px_-14px_rgba(99,165,200,0.62),0_8px_24px_-12px_rgba(228,156,182,0.48)]
						${
							isPhotoMode
								? "relative w-[min(100cqw,calc(100cqh*var(--frame-aspect)))] rounded-none bg-transparent"
								: `relative aspect-video rounded-lg ${connected || photo ? "bg-muted" : "border border-border/50 bg-card/15 backdrop-blur-[2px]"} [@media(min-width:801px)_and_(min-height:600px)]:w-[min(100cqw,calc(100cqh*var(--frame-aspect)))]`
						}`}
							style={{
								aspectRatio: frameSize
									? `${frameSize.width} / ${frameSize.height}`
									: "16 / 9",
							}}
						>
							{session && (
								<Webcam
									key={session.id}
									ref={attachWebcam}
									audio={false}
									videoConstraints={session.constraints}
									onUserMedia={(stream: MediaStream) => {
										void onUserMedia(session, stream);
									}}
									onUserMediaError={(error: unknown) => {
										onError(session.id, error);
									}}
									className="pointer-events-none absolute size-px opacity-0"
									aria-hidden="true"
									tabIndex={-1}
								/>
							)}
							<canvas
								className="block h-full w-full object-contain"
								ref={canvasRef}
								aria-label="Live photo booth preview"
							/>
							{isPhotoMode && (
								<Button
									className="absolute top-[max(12px,env(safe-area-inset-top))] right-3 z-3 size-11 rounded-full border border-white/40 bg-black/50 p-0 text-white hover:bg-black/90 hover:text-white [&_svg]:size-5"
									variant="ghost"
									size="icon-lg"
									aria-label="Close photo mode"
									onClick={onExitPhotoMode}
								>
									<X />
								</Button>
							)}
							{!connected && !photo && (
								<div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 text-muted-foreground">
									<Camera size={44} />
									<strong className="font-[Georgia,serif] text-[21px] font-normal text-muted-foreground">
										Your moment awaits
									</strong>
									<Button
										className="mt-2"
										size="lg"
										disabled={connecting}
										onClick={() => onConnect(deviceId)}
									>
										<Camera data-icon="inline-start" />
										{connecting ? "Connecting..." : "Connect camera"}
									</Button>
								</div>
							)}
							{photo && (
								<Image
									className="absolute inset-0 h-full w-full bg-muted object-contain"
									src={photo.url}
									alt="A photo booth moment"
									fill
									unoptimized
								/>
							)}
							{/* Align the countdown with the contained frame in letterboxed photo mode. */}
							{capturing && !photo && (
								<div className="pointer-events-none absolute inset-0 grid place-items-center @container-size">
									<div
										className="relative w-[min(100cqw,calc(100cqh*var(--frame-aspect)))]"
										style={{
											aspectRatio: frameSize
												? `${frameSize.width} / ${frameSize.height}`
												: "16 / 9",
										}}
									>
										<div
											className="absolute flex flex-col items-center justify-center gap-2.5 font-bold text-white [text-shadow:0_2px_20px_#0008]"
											style={
												activeOpening
													? {
															left: `${activeOpening.x * 100}%`,
															top: `${activeOpening.y * 100}%`,
															width: `${activeOpening.width * 100}%`,
															height: `${activeOpening.height * 100}%`,
														}
													: { inset: 0 }
											}
										>
											{countdown !== null && (
												<span className="text-[clamp(56px,9cqw,100px)] leading-none">
													{countdown}
												</span>
											)}
											{shotTotal > 1 && shotIndex !== null && (
												<span
													className="rounded-full bg-black/45 px-3 py-1 text-sm font-semibold text-shadow-none"
													role="status"
												>
													Photo {shotIndex + 1} of {shotTotal}
												</span>
											)}
										</div>
									</div>
								</div>
							)}
						</div>
					</ElectricBorder>
				</div>
			</div>
		</div>
	);
}
