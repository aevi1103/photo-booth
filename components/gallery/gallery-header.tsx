import { Download, Images, RefreshCw } from "lucide-react";
import type { GalleryState } from "@/components/gallery/use-gallery";
import { Button } from "@/components/ui/button";

export function GalleryHeader({
	gallery,
	booth,
	canDelete,
	selectedCount,
	downloading,
	deleting,
	onDownload,
	onDownloadAll,
	onDelete,
	onToggleAll,
}: {
	gallery: GalleryState;
	booth: boolean;
	canDelete: boolean;
	selectedCount: number;
	downloading: boolean;
	deleting: boolean;
	onDownload: () => void;
	onDownloadAll: () => void;
	onDelete: () => void;
	onToggleAll: () => void;
}) {
	const {
		photos,
		isPending,
		isRefreshing,
		updatedAt,
		isStale,
		isFetching,
		refresh,
	} = gallery;
	const allSelected = photos.length > 0 && selectedCount === photos.length;

	return (
		<div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-3">
			<div>
				{booth && (
					<h2 className="flex items-center gap-2">
						<Images className="size-4" /> Gallery
					</h2>
				)}
				<p role="status">
					{isPending
						? "Loading photos..."
						: `${photos.length} ${photos.length === 1 ? "photo" : "photos"} loaded`}
					{isRefreshing && " · Refreshing…"}
				</p>
				{updatedAt > 0 && (
					<p className="text-xs leading-[1.5] text-muted-foreground">
						Updated {new Date(updatedAt).toLocaleTimeString()}
						{isStale && !isFetching && " · may be out of date"}
					</p>
				)}
			</div>
			<div className="flex flex-wrap gap-2">
				{!booth && (
					<Button
						variant="outline"
						disabled={!photos.length || downloading || deleting}
						onClick={onToggleAll}
					>
						{allSelected ? "Deselect all" : "Select all"}
					</Button>
				)}
				{!booth && (
					<Button
						variant="outline"
						disabled={!selectedCount || downloading || deleting}
						aria-busy={downloading}
						onClick={onDownload}
					>
						<Download data-icon="inline-start" />
						{downloading
							? "Downloading..."
							: `Download selected (${selectedCount})`}
					</Button>
				)}
				{!booth && (
					<Button
						variant="outline"
						disabled={!photos.length || downloading || deleting}
						aria-busy={downloading}
						onClick={onDownloadAll}
					>
						<Download data-icon="inline-start" />
						Download all
					</Button>
				)}
				{canDelete && (
					<Button
						variant="destructive"
						disabled={!selectedCount || deleting || downloading}
						onClick={onDelete}
					>
						Delete selected ({selectedCount})
					</Button>
				)}
				<Button
					variant="outline"
					size="icon-sm"
					aria-label="Refresh photos"
					title="Refresh photos"
					disabled={isFetching}
					onClick={refresh}
				>
					<RefreshCw />
				</Button>
			</div>
		</div>
	);
}
