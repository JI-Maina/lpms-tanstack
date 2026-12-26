import { and, asc, eq, inArray, sql, sum } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import db from "#/db";
import {
	payment,
	paymentAccount,
	property,
	tenant,
	unit,
	user,
} from "#/db/schema";
import { selectTenantBalances } from "./tenant-balances";

const caretakerUser = alias(user, "caretaker_user");

// Server only: call this from inside server function handlers.
// Always filtered by the tenant, never only by their property, or they would see
// what their neighbours pay and owe
export async function getTenantDashboard(userId: string) {
	const isMine = eq(tenant.userId, userId);

	const [units, deposits, balances] = await Promise.all([
		db
			.select({
				id: unit.id,
				name: unit.name,
				rent: unit.rent,
				deposit: unit.deposit,
				property: { id: property.id, name: property.name },
			})
			.from(unit)
			.innerJoin(tenant, eq(unit.tenantId, tenant.id))
			.innerJoin(property, eq(unit.propertyId, property.id))
			.where(isMine)
			.orderBy(asc(property.name), asc(unit.name)),
		db
			.select({
				unitId: payment.unitId,
				total: sql<string>`${sum(payment.amount)}`,
			})
			.from(payment)
			.innerJoin(tenant, eq(payment.tenantId, tenant.id))
			.where(and(isMine, eq(payment.paymentFor, "deposit")))
			.groupBy(payment.unitId),
		selectTenantBalances(isMine),
	]);

	// Where they live, and where they still owe something after moving out
	const propertyIds = new Set([
		...units.map((item) => item.property.id),
		...balances
			.filter(({ balance }) => Number(balance) > 0)
			.map((item) => item.property.id),
	]);

	return {
		units: units.map((item) => ({
			...item,
			depositPaid:
				deposits.find(({ unitId }) => unitId === item.id)?.total ?? "0",
		})),
		balances,
		properties: await getPropertyDetails([...propertyIds]),
	};
}

// How to pay on each property, and who to contact there
async function getPropertyDetails(propertyIds: string[]) {
	if (propertyIds.length <= 0) return [];

	const [properties, accounts] = await Promise.all([
		db
			.select({
				id: property.id,
				name: property.name,
				owner: { name: user.name, phoneNumber: user.phoneNumber },
				caretaker: {
					id: caretakerUser.id,
					name: caretakerUser.name,
					phoneNumber: caretakerUser.phoneNumber,
				},
			})
			.from(property)
			.innerJoin(user, eq(property.ownerId, user.id))
			.leftJoin(caretakerUser, eq(property.caretakerId, caretakerUser.id))
			.where(inArray(property.id, propertyIds))
			.orderBy(asc(property.name)),
		db
			.select({
				id: paymentAccount.id,
				propertyId: paymentAccount.propertyId,
				type: paymentAccount.type,
				number: paymentAccount.number,
				accountName: paymentAccount.accountName,
				bankName: paymentAccount.bankName,
				paybillAccount: paymentAccount.paybillAccount,
			})
			.from(paymentAccount)
			.where(inArray(paymentAccount.propertyId, propertyIds))
			.orderBy(asc(paymentAccount.createdAt), asc(paymentAccount.id)),
	]);

	return properties.map(({ id, name, owner, caretaker }) => ({
		id,
		name,
		// Tenants go to the caretaker. The owner's number is only sent to them when
		// there is no caretaker
		contact: caretaker
			? {
					role: "Caretaker",
					name: caretaker.name,
					phoneNumber: caretaker.phoneNumber,
				}
			: { role: "Owner", ...owner },
		accounts: accounts.filter((account) => account.propertyId === id),
	}));
}

export type TenantDashboardData = Awaited<
	ReturnType<typeof getTenantDashboard>
>;
