import type { InferInsertModel, InferSelectModel } from "drizzle-orm";
import type {
	coverages as coveragesTable,
	insured as insuredTable,
	policies,
} from "../schema";

export type PolicyRow = InferSelectModel<typeof policies>;
export type PolicyInsert = InferInsertModel<typeof policies>;
export type InsuredRow = InferSelectModel<typeof insuredTable>;
export type InsuredInsert = InferInsertModel<typeof insuredTable>;
export type CoverageRow = InferSelectModel<typeof coveragesTable>;
export type CoverageInsert = InferInsertModel<typeof coveragesTable>;
