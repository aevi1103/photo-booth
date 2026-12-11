"use client";

import {
	Camera,
	Check,
	Download,
	RotateCcw,
	ScanFace,
	Trash2,
} from "lucide-react";
import type { ReactElement } from "react";
import { AutoCaptureToast } from "@/components/booth/auto-capture-toast";
import type { UploadView } from "@/components/booth/hooks/use-booth-capture";
import type { BoothState, BoothStore } from "@/components/booth/store/store";
import { Button, buttonVariants } from "@/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { STILLNESS_SECONDS } from "@/lib/face-stillness";

function Tip({ label, children }: { label: string; children: ReactElement }) {
	return (
		<Tooltip>
			<TooltipTrigger render={children} />
			<TooltipContent>{label}</TooltipContent>
		</Tooltip>
	);
}

export function AutoCaptureButton({
	store,
	enabled,
	isPhotoMode,
}: {
	store: BoothStore;
	enabled: boolean;
	isPhotoMode: boolean;
}) {
	return (
		<Tip
			label={
				enabled
					? "Turn off automatic capture"
					: "Capture automatically when a face holds still"
			}
		>
			<Button
				variant={enabled ? "secondary" : isPhotoMode ? "default" : "outline"}
				size={isPhotoMode ? "icon-lg" : "default"}
				type="button"
				className={
					isPhotoMode
						? `size-24 cursor-pointer !p-0 border border-white/10 bg-linear-to-b from-slate-600 via-slate-800 to-slate-950 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.15),0_12px_32px_-8px_rgb(0_0_0/0.7)] hover:brightness-125 [&_svg]:size-8 ${enabled ? "ring-2 ring-ring" : ""}`
						: undefined
				}
				aria-pressed={enabled}
				aria-label="Automatic capture"
				aria-describedby="auto-capture-status"
				onClick={() =>
					store.setState((state) => ({
						autoCapture: !state.autoCapture,
						autoCapturePaused: false,
					}))
				}
			>
				<ScanFace data-icon="inline-start" />
				{!isPhotoMode && `Auto capture: ${enabled ? "On" : "Off"}`}
			</Button>
		</Tip>
	);
}

export function PreviewActions({
	store,
	photo,
	connected,
	frameReady,
	canCapture,
	capturing,
	isPhotoMode,
	vertical = false,
	autoCaptureEnabled,
	autoCapture,
	upload,
	onCapture,
	onDiscard,
	onSave,
	onRetake,
	onUpload,
}: {
	store: BoothStore;
	photo: BoothState["photo"];
	connected: boolean;
	frameReady: boolean;
	canCapture: boolean;
	capturing: boolean;
	isPhotoMode: boolean;
	vertical?: boolean;
	autoCaptureEnabled: boolean;
	autoCapture: { status: string; error: boolean };
	upload: UploadView;
	onCapture: () => void;
	onDiscard: () => void;
	onSave: () => void;
	onRetake: () => void;
	onUpload: (blob: Blob) => void;
}) {
	return (
		<>
			<div
				className={`actions relative z-10 mt-5 flex shrink-0 flex-wrap justify-center gap-2.5 min-[801px]:mt-3 ${isPhotoMode ? "mr-6" : ""} ${vertical ? "[@media(min-width:801px)_and_(min-height:600px)]:mt-0 [@media(min-width:801px)_and_(min-height:600px)]:mr-0 [@media(min-width:801px)_and_(min-height:600px)]:flex-col [@media(min-width:801px)_and_(min-height:600px)]:flex-nowrap [@media(min-width:801px)_and_(min-height:600px)]:*:w-full [@media(min-width:801px)_and_(min-height:600px)]:*:flex-none [@media(min-width:801px)_and_(min-height:600px)]:*:h-auto [@media(min-width:801px)_and_(min-height:600px)]:*:aspect-square [@media(min-width:801px)_and_(min-height:600px)]:*:flex-col [@media(min-width:801px)_and_(min-height:600px)]:*:gap-1 [@media(min-width:801px)_and_(min-height:600px)]:*:whitespace-normal [@media(min-width:801px)_and_(min-height:600px)]:*:text-center [@media(min-width:801px)_and_(min-height:600px)]:[&_svg]:size-8! " : ""} [&_a]:min-h-11.5 [&_a]:px-[clamp(8px,2vw,23px)] [&_[data-slot=button]]:min-h-[46px] [&_[data-slot=button]]:px-[clamp(8px,2vw,23px)]`}
			>
				{!photo ? (
					<Tip label="Start the countdown and take a photo">
						<Button
							size="lg"
							className="h-24 min-w-0 flex-1 cursor-pointer border border-white/10 bg-linear-to-b from-slate-600 via-slate-800 to-slate-950 text-2xl font-bold tracking-tight text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.15),0_12px_32px_-8px_rgb(0_0_0/0.7)] transition-[filter,box-shadow,transform] hover:brightness-125 hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_16px_40px_-8px_rgb(0_0_0/0.8)] [&_svg]:size-7"
							disabled={!connected || !frameReady || !canCapture || capturing}
							onClick={onCapture}
						>
							<Camera data-icon="inline-start" />{" "}
							{capturing ? "Get ready…" : "Capture"}
						</Button>
					</Tip>
				) : upload.status === "idle" ? (
					<>
						<Tip label="Retake the photo">
							<Button
								size="lg"
								variant="outline"
								className="h-14 cursor-pointer"
								disabled={!connected || !canCapture}
								onClick={onRetake}
							>
								<RotateCcw data-icon="inline-start" /> Retake
							</Button>
						</Tip>
						<Tip label="Save to the gallery">
							<Button
								size="lg"
								className="h-14 min-w-0 flex-1 cursor-pointer text-base font-semibold"
								onClick={onSave}
							>
								<Check data-icon="inline-start" /> Save photo
							</Button>
						</Tip>
					</>
				) : upload.status === "failed" ? (
					<>
						<Tip label="Discard this photo">
							<Button
								size="lg"
								variant="outline"
								onClick={onDiscard}
								className="cursor-pointer"
							>
								<Trash2 data-icon="inline-start" /> Discard photo
							</Button>
						</Tip>
						<Tip label="Download a backup copy">
							<a
								className={buttonVariants({ variant: "outline", size: "lg" })}
								href={photo.url}
								download="nugget-photo.jpg"
							>
								<Download /> Download photo
							</a>
						</Tip>
					</>
				) : (
					<Button size="lg" className="h-14 min-w-0 flex-1" disabled>
						Saving…
					</Button>
				)}
				{isPhotoMode && (
					<AutoCaptureButton
						store={store}
						enabled={autoCaptureEnabled}
						isPhotoMode
					/>
				)}
			</div>
			<span id="auto-capture-status" className="sr-only">
				Automatic capture starts when a centered face holds still for{" "}
				{STILLNESS_SECONDS} second.
			</span>
			<AutoCaptureToast
				message={
					autoCapture.error ||
					(!capturing &&
						(autoCapture.status === "Waiting for a face." ||
							autoCapture.status.startsWith("Automatic capture paused.") ||
							autoCapture.status.startsWith("Face detected.")))
						? autoCapture.status
						: null
				}
			/>
			{upload.status !== "idle" && (
				<div
					className={
						isPhotoMode
							? "mt-3 rounded-lg bg-background/90 p-3 text-center text-xs text-foreground"
							: "mt-[13px] text-center text-xs text-muted-foreground"
					}
				>
					<p role={upload.status === "failed" ? "alert" : "status"}>
						{upload.message}
					</p>
					{upload.status === "failed" && photo && (
						<>
							<p className="text-xs leading-[1.5] text-muted-foreground">
								Download this photo as a backup, or retry saving before taking
								another photo.
							</p>
							<Button
								variant="outline"
								onClick={() => void onUpload(photo.blob)}
							>
								Retry saving
							</Button>
						</>
					)}
				</div>
			)}
		</>
	);
}
