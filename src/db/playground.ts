import { db } from "./index";
import { posts } from "./schema";
import { eq } from "drizzle-orm";

console.log("---- All posts ----");
const allPosts = await db.select().from(posts);
console.log(allPosts);

console.log("\n---- Published posts ----");
const published = await db
  .select()
  .from(posts)
  .where(eq(posts.published, true));
console.log(published);

console.log("\n---- Titles only ----");
const titles = await db.select({ id: posts.id, title: posts.title }).from(posts);
console.log(titles);

console.log("\n---- Publishing draft post(s) ----");
const updated = await db
  .update(posts)
  .set({ published: true })
  .where(eq(posts.published, false))
  .returning();
console.log("Updated:", updated);

console.log("\n---- Deleting the last post ----");
const refreshed = await db.select().from(posts);
const last = refreshed[refreshed.length - 1];
if (last) {
  const deleted = await db.delete(posts).where(eq(posts.id, last.id)).returning();
  console.log("Deleted:", deleted);
} else {
  console.log("No posts to delete.");
}

console.log("\n---- Final state ----");
const remaining = await db.select().from(posts);
console.log(remaining);