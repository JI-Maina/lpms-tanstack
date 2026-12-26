import { EyeIcon } from "lucide-react";
import InvoicePaymentDetails from "#/components/payment-accounts/invoice-payment-details";
import ActionButton from "#/components/shared/action-button";
import { formatDate, formatMonth } from "#/lib/format";
import type { InvoicedBill } from "#/lib/invoices";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "../ui/dialog";
import InvoiceLines from "./invoice-lines";

export type Invoice = {
	id: string;
	invoiceDate: string;
	billingMonth: string;
	rentAmount: string;
	totalAmount: string;
	tenantName: string;
	recordedBy: string | null;
	property: { id: string; name: string };
	unit: { id: string; name: string };
	bills: InvoicedBill[];
};

export default function ViewInvoiceDialog({ invoice }: { invoice: Invoice }) {
	return (
		<Dialog>
			<DialogTrigger asChild>
				<ActionButton icon={EyeIcon} tooltip="View invoice" color="blue" />
			</DialogTrigger>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				<DialogHeader>
					<DialogTitle>
						Invoice for {formatMonth(invoice.billingMonth.slice(0, 7))}
					</DialogTitle>
					<DialogDescription>
						{invoice.tenantName} · {invoice.unit.name}, {invoice.property.name}.
						Dated {formatDate(invoice.invoiceDate)}.
					</DialogDescription>
				</DialogHeader>

				<InvoiceLines invoice={invoice} />
				<InvoicePaymentDetails invoice={invoice} />
			</DialogContent>
		</Dialog>
	);
}
