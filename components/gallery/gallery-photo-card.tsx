import { Trash } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DialogTrigger } from "@/components/ui/dialog";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { PrintButton } from "@/features/print/PrintButton";
import type { GalleryPhoto } from "@/lib/queries/photos";
import { cn } from "@/lib/utils";

export function GalleryPhotoCard({
	photo,
	index,
	booth,
	canDelete,
	selectionId,
	selected,
	busy,
	failed,
	onSelectedChange,
	onDelete,
	onOpen,
	onImageError,
}: {
	photo: GalleryPhoto;
	index: number;
	booth: boolean;
	canDelete: boolean;
	selectionId: string;
	selected: boolean;
	busy: boolean;
	failed: boolean;
	onSelectedChange: (checked: boolean) => void;
	onDelete: () => void;
	onOpen: () => void;
	onImageError: () => void;
}) {
	const checkboxId = `${selectionId}-${encodeURIComponent(photo.name)}`;

	return (
		<figure
			className={cn(
				"gallery-photo group overflow-hidden rounded-lg border bg-card transition duration-300 ease-out motion-safe:hover:-translate-y-1 hover:border-primary/60 hover:shadow-[0_8px_30px_-6px] hover:shadow-primary/40",
				booth && "mx-auto w-fit border-0 bg-transparent",
			)}
		>
			{!booth && (
				<div className="flex gap-2 justify-between">
					<label
						htmlFor={checkboxId}
						className="flex items-center gap-2 p-2 text-xs"
					>
						<Checkbox
							id={checkboxId}
							aria-label={`Select photo ${photo.name}`}
							checked={selected}
							disabled={busy}
							onCheckedChange={onSelectedChange}
						/>
					</label>
					{canDelete && (
						<Button
							variant="ghost"
							size="sm"
							aria-label="Delete"
							disabled={busy}
							onClick={onDelete}
						>
							<Trash className="h-4 w-4 text-red-500" />
						</Button>
					)}
				</div>
			)}
			<Tooltip disabled={!booth}>
				<TooltipTrigger
					render={
						<DialogTrigger
							render={
								<button
									type="button"
									className="block w-full cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-ring"
								/>
							}
							aria-label={`Open photo ${photo.name}`}
							onClick={onOpen}
						/>
					}
				>
					<Image
						className={cn(
							"mx-auto block h-auto max-h-56 transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.04]",
							booth ? "w-auto max-w-full" : "w-full object-contain",
						)}
						src={photo.url}
						alt={`Photo booth memory ${photo.name}`}
						loading={index === 0 ? "eager" : "lazy"}
						width={1153}
						height={768}
						unoptimized
						referrerPolicy="no-referrer"
						onError={onImageError}
					/>
				</TooltipTrigger>
				<TooltipContent>
					Uploaded{" "}
					<time dateTime={photo.createdAt}>
						{new Date(photo.createdAt).toLocaleString()}
					</time>
				</TooltipContent>
			</Tooltip>
			{(!booth || failed) && (
				<figcaption
					className={cn(
						"p-3 text-sm text-muted-foreground",
						booth && "p-2 text-xs",
					)}
				>
					{!booth && (
						<div className="flex flex-wrap items-center justify-between gap-2">
							<time
								dateTime={photo.createdAt}
								className="text-muted-foreground text-[10px]"
							>
								{new Date(photo.createdAt).toLocaleString()}
							</time>
							{canDelete && photo.downloadCount !== undefined && (
								<span className="text-xs text-muted-foreground">
									{photo.downloadCount} downloads
								</span>
							)}
							<div className="flex items-center gap-2">
								<PrintButton
									src={photo.shareUrl ? `${photo.shareUrl}/image` : photo.url}
									photoName={photo.name}
									disabled={failed}
								/>
							</div>
						</div>
					)}
					{failed && (
						<p className="text-destructive" role="alert">
							Image unavailable or link expired. Refresh photos to retry.
						</p>
					)}
				</figcaption>
			)}
		</figure>
	);
}
