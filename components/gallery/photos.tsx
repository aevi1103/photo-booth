"use client";

import { useEffect, useId, useRef, useState } from "react";
import { DeletePhotosDialog } from "@/components/gallery/delete-photos-dialog";
import { GalleryHeader } from "@/components/gallery/gallery-header";
import { GalleryPhotoCard } from "@/components/gallery/gallery-photo-card";
import { PhotoDialogContent } from "@/components/gallery/photo-dialog";
import type { GalleryState } from "@/components/gallery/use-gallery";
import { Button } from "@/components/ui/button";
import {
	Carousel,
	type CarouselApi,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
} from "@/components/ui/carousel";
import { Dialog } from "@/components/ui/dialog";
import { downloadPhotos } from "@/features/share/downloadPhotos";
import { useQuota } from "@/lib/queries/account";
import { fetchAllPhotos, useDeletePhoto } from "@/lib/queries/photos";
import { cn } from "@/lib/utils";

export function GalleryPhotos({
	gallery,
	layout = "page",
}: {
	gallery: GalleryState;
	layout?: "page" | "booth";
}) {
	const booth = layout === "booth";
	const selectionId = useId();
	const quota = useQuota();
	const canDelete = !booth && quota.isSuccess && quota.data.role === "admin";
	const [viewedName, setViewedName] = useState<string | null>(null);
	const [carousel, setCarousel] = useState<CarouselApi>();
	const scrollRef = useRef<HTMLDivElement>(null);
	const newestName = gallery.photos[0]?.name;
	const previousNewest = useRef(newestName);
	useEffect(() => {
		if (booth && newestName && newestName !== previousNewest.current) {
			scrollRef.current?.scrollTo({ top: 0 });
			carousel?.scrollTo(0, true);
		}
		previousNewest.current = newestName;
	}, [booth, newestName, carousel]);
	const [photosToDelete, setPhotosToDelete] = useState<string[]>([]);
	const [downloadError, setDownloadError] = useState("");
	const [downloading, setDownloading] = useState(false);
	const [selectedNames, setSelectedNames] = useState<ReadonlySet<string>>(
		new Set(),
	);
	const deletion = useDeletePhoto();
	const {
		photos,
		isPending,
		loadError,
		staleError,
		isFetchingNextPage,
		isFetching,
		hasNextPage,
		loadMore,
		failedUrls,
		markImageFailed,
	} = gallery;
	const selectedPhotos = photos
		.filter((photo) => selectedNames.has(photo.name))
		.map((photo) => photo.name);
	const viewedPhoto = photos.find((photo) => photo.name === viewedName);

	function requestDeletion(names: string[]) {
		deletion.reset();
		setPhotosToDelete(names);
	}

	async function download(all: boolean) {
		setDownloading(true);
		setDownloadError("");
		try {
			await downloadPhotos(
				all
					? await fetchAllPhotos()
					: photos.filter((photo) => selectedNames.has(photo.name)),
			);
		} catch {
			setDownloadError(
				`Could not download ${all ? "all" : "the selected"} photos. Refresh photos and try again. No ZIP was saved.`,
			);
		} finally {
			setDownloading(false);
		}
	}

	return (
		<Dialog
			open={!!viewedPhoto}
			onOpenChange={(open) => {
				if (!open) setViewedName(null);
			}}
		>
			<section
				className={cn(
					"min-w-0 rounded-lg border bg-card p-5 text-card-foreground",
					booth &&
						"booth-gallery flex flex-col gap-3 rounded-none border-0 bg-transparent p-0 min-[801px]:h-[calc(100dvh-24px)] [.capture-shell:has(.booth-preview.is-photo-mode)_&]:hidden",
				)}
				aria-label="Saved photos"
			>
				<GalleryHeader
					gallery={gallery}
					booth={booth}
					canDelete={canDelete}
					selectedCount={selectedPhotos.length}
					downloading={downloading}
					deleting={deletion.isPending}
					onDownload={() => download(false)}
					onDownloadAll={() => download(true)}
					onDelete={() => requestDeletion(selectedPhotos)}
					onToggleAll={() =>
						setSelectedNames(
							new Set(
								selectedPhotos.length === photos.length
									? []
									: photos.map((photo) => photo.name),
							),
						)
					}
				/>
				<div
					ref={scrollRef}
					className={cn(
						"gallery-scroll min-w-0",
						booth && "min-h-0 flex-1 min-[801px]:overflow-y-auto",
					)}
				>
					{loadError && (
						<p
							className="mt-3.5 rounded-lg bg-destructive/10 p-[11px] text-[13px] text-destructive"
							role="alert"
						>
							{loadError.message}
						</p>
					)}
					{staleError && (
						<p
							className="mt-3.5 rounded-lg bg-destructive/10 p-[11px] text-[13px] text-destructive"
							role="alert"
						>
							{staleError.message} Showing previously loaded photos.
						</p>
					)}
					{downloadError && <p role="alert">{downloadError}</p>}
					{!isPending && !loadError && !photos.length && (
						<p className="py-12 text-center">
							No photos yet. Capture a photo in the booth to start making
							memories.
						</p>
					)}
					<Carousel
						setApi={setCarousel}
						opts={{
							align: "start",
							active: booth,
							breakpoints: { "(min-width: 801px)": { active: false } },
						}}
						aria-label={booth ? "Photo gallery" : "Photo thumbnails"}
						aria-roledescription={booth ? "carousel" : undefined}
					>
						<CarouselContent
							className={cn(
								booth
									? "-ml-3 min-[801px]:ml-0 min-[801px]:grid min-[801px]:grid-cols-1 min-[801px]:gap-3"
									: "ml-0 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3",
							)}
						>
							{photos.map((photo, index) => (
								<CarouselItem
									key={photo.name}
									className={booth ? "basis-2/3 pl-3 min-[801px]:pl-0" : "pl-0"}
								>
									<GalleryPhotoCard
										photo={photo}
										index={index}
										booth={booth}
										canDelete={canDelete}
										selectionId={selectionId}
										selected={selectedNames.has(photo.name)}
										busy={deletion.isPending || downloading}
										failed={failedUrls.has(photo.url)}
										onSelectedChange={(checked) => {
											setSelectedNames((previous) => {
												const next = new Set(previous);
												if (checked) next.add(photo.name);
												else next.delete(photo.name);
												return next;
											});
										}}
										onDelete={() => requestDeletion([photo.name])}
										onOpen={() => setViewedName(photo.name)}
										onImageError={() => markImageFailed(photo.url)}
									/>
								</CarouselItem>
							))}
						</CarouselContent>
						{booth && photos.length > 0 && (
							<div className="mt-3 flex justify-end gap-2 min-[801px]:hidden">
								<CarouselPrevious className="static m-0" />
								<CarouselNext className="static m-0" />
							</div>
						)}
					</Carousel>
					<DeletePhotosDialog
						count={photosToDelete.length}
						canDelete={canDelete}
						deleting={deletion.isPending}
						error={deletion.error}
						onClose={() => setPhotosToDelete([])}
						onConfirm={() => {
							deletion.mutate(photosToDelete, {
								onSuccess: () => {
									setSelectedNames(
										(previous) =>
											new Set(
												[...previous].filter(
													(name) => !photosToDelete.includes(name),
												),
											),
									);
									setPhotosToDelete([]);
								},
							});
						}}
					/>
					<div className="mt-5 text-center">
						{isFetchingNextPage && <p role="status">Loading more photos...</p>}
						{hasNextPage && (
							<Button disabled={isFetching} onClick={loadMore}>
								Load more photos
							</Button>
						)}
					</div>
				</div>
				{viewedPhoto && (
					<PhotoDialogContent key={viewedPhoto.name} photo={viewedPhoto} />
				)}
			</section>
		</Dialog>
	);
}
