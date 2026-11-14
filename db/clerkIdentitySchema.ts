import { pgTable, text, uuid } from "drizzle-orm/pg-core";
import { user } from "./userSchema";

export const clerkIdentity = pgTable("clerk_identities", {
  clerkUserId: text("clerk_user_id").primaryKey(),
  userId: uuid("user_id").notNull().unique().references(() => user.id, { onDelete: "cascade" }),
});
