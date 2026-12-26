import type { MaintenanceStatus } from "./schemas/maintenance";
import type { PaymentType } from "./schemas/payment";

type StatementPayment = {
	paymentFor: PaymentType;
	paymentDate: string;
	amount: string;
};

type StatementJob = {
	status: MaintenanceStatus;
	date: string;
	fee: string | null;
};

type Totals = {
	income: number;
	expenses: number;
	net: number;
	// Not part of the income, because they may have to be paid back
	deposits: number;
};

// The month is YYYY-MM
export type Statement = Totals & { month: string };

// Avoids results like 0.30000000000000004
function add(a: number, b: number) {
	return Math.round((a + b) * 100) / 100;
}

// One statement for each month with payments or completed jobs, newest first
export function getStatements(
	payments: StatementPayment[],
	jobs: StatementJob[],
): Statement[] {
	const statements = new Map<string, Statement>();

	function getStatement(date: string) {
		const month = date.slice(0, 7);
		const statement = statements.get(month) ?? {
			month,
			income: 0,
			expenses: 0,
			net: 0,
			deposits: 0,
		};
		statements.set(month, statement);
		return statement;
	}

	for (const payment of payments) {
		const statement = getStatement(payment.paymentDate);
		const amount = Number(payment.amount);

		if (payment.paymentFor === "deposit") {
			statement.deposits = add(statement.deposits, amount);
		} else {
			statement.income = add(statement.income, amount);
			statement.net = add(statement.net, amount);
		}
	}

	for (const job of jobs) {
		if (job.status !== "done") continue;

		const statement = getStatement(job.date);
		const fee = Number(job.fee ?? 0);
		statement.expenses = add(statement.expenses, fee);
		statement.net = add(statement.net, -fee);
	}

	return [...statements.values()].sort((a, b) =>
		b.month.localeCompare(a.month),
	);
}

export function getStatementTotals(statements: Statement[]): Totals {
	return statements.reduce<Totals>(
		(totals, statement) => ({
			income: add(totals.income, statement.income),
			expenses: add(totals.expenses, statement.expenses),
			net: add(totals.net, statement.net),
			deposits: add(totals.deposits, statement.deposits),
		}),
		{ income: 0, expenses: 0, net: 0, deposits: 0 },
	);
}
