import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
export const responses = sqliteTable("responses", { id: text("id").primaryKey(), name: text("name").notNull(), contact: text("contact").notNull(), attendance: text("attendance").notNull(), guests: integer("guests").notNull(), note: text("note").notNull(), createdAt: text("created_at").notNull() });
export const wishes = sqliteTable("wishes", { id: text("id").primaryKey(), name: text("name").notNull(), message: text("message").notNull(), createdAt: text("created_at").notNull() });
// Existing wishes intentionally have no owner: a matching display name cannot claim them.
export const wishOwnership = sqliteTable('wish_ownership', {
 wishId: text('wish_id').primaryKey().references(() => wishes.id, {onDelete: 'cascade'}),
 ownerHash: text('owner_hash'),
 googleId: text('google_id'),
});
export const raffleResults = sqliteTable('raffle_results', {
 id: text('id').primaryKey(), name: text('name').notNull(), winnerKey: text('winner_key').notNull().unique(),
 prize: text('prize').notNull(), participantCount: integer('participant_count').notNull(), createdAt: text('created_at').notNull()
});
