import { drizzle } from "drizzle-orm/d1-http";
import * as schema from "./schema";

export { schema };

export function createDb(config: {
	accountId: string;
	databaseId: string;
	token: string;
}) {
	return drizzle({
		accountId: config.accountId,
		databaseId: config.databaseId,
		token: config.token,
		schema,
	});
}

export type Db = ReturnType<typeof createDb>;
