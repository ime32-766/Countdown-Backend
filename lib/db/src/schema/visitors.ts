import {
  pgTable,
  text,
  serial,
  timestamp,
  integer,
} from "drizzle-orm/pg-core";

export const visitorsTable = pgTable("visitors", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  pagePath: text("page_path").notNull().default("/"),
  userId: integer("user_id"),
  userEmail: text("user_email"),
  userName: text("user_name"),
  referrer: text("referrer"),
  visitedAt: timestamp("visited_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Visitor = typeof visitorsTable.$inferSelect;
