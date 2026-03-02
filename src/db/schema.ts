import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// Posts table
export const posts = sqliteTable("posts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  content: text("content").notNull(),

  // NEW column (Exercise 8)
  author: text("author").notNull().default("Anonymous"),

  published: integer("published", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

// Comments table (Exercise 9)
export const comments = sqliteTable("comments", {
  id: integer("id").primaryKey({ autoIncrement: true }),

  // Foreign key → posts.id
  postId: integer("post_id")
    .notNull()
    .references(() => posts.id),

  author: text("author").notNull(),
  body: text("body").notNull(),

  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});