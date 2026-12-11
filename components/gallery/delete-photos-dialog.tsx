import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";

export function DeletePhotosDialog({
	count,
	canDelete,
	deleting,
	error,
	onClose,
	onConfirm,
}: {
	count: number;
	canDelete: boolean;
	deleting: boolean;
	error: Error | null;
	onClose: () => void;
	onConfirm: () => void;
}) {
	return (
		<Dialog
			open={canDelete && count > 0}
			onOpenChange={(open) => {
				if (!open && !deleting) onClose();
			}}
		>
			<DialogContent showCloseButton={!deleting}>
				<DialogHeader>
					<DialogTitle>
						{count > 1
							? `Delete ${count} selected photos?`
							: "Delete this photo?"}
					</DialogTitle>
					<DialogDescription>
						{count > 1
							? "This permanently removes the selected photos and does not restore your upload allowance."
							: "This permanently removes the photo and does not restore your upload allowance."}
					</DialogDescription>
				</DialogHeader>
				{error && (
					<p className="text-destructive" role="alert">
						{error.message}
					</p>
				)}
				<DialogFooter>
					<DialogClose
						disabled={deleting || !canDelete}
						render={<Button variant="outline" />}
					>
						Cancel
					</DialogClose>
					<Button
						variant="destructive"
						disabled={deleting || !canDelete}
						onClick={onConfirm}
					>
						{deleting
							? "Deleting…"
							: count > 1
								? "Delete selected photos"
								: "Delete photo"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
