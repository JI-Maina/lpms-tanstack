// For dialogs opened from a menu item. The menu closes and removes its items, so
// the menu's component keeps track of which dialog is open.
export type MenuDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	// Without a trigger, the dialog doesn't know where to move focus when it closes
	onCloseAutoFocus: () => void;
};
