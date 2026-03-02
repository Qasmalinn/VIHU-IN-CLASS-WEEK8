import { db } from "./db";
import { posts } from "./db/schema";
import { eq } from "drizzle-orm";

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function badRequest(message: string) {
  return json({ error: message }, 400);
}

Bun.serve({
  port: 3000,
  async fetch(req) {
    const url = new URL(req.url);
    const path = url.pathname;

    // GET /posts  (optional: ?published=true)
    if (req.method === "GET" && path === "/posts") {
      const publishedParam = url.searchParams.get("published");
      if (publishedParam === "true") {
        const data = await db.select().from(posts).where(eq(posts.published, true));
        return json(data);
      }
      const data = await db.select().from(posts);
      return json(data);
    }

    // GET /posts/:id
    const postIdMatch = path.match(/^\/posts\/(\d+)$/);
    if (req.method === "GET" && postIdMatch) {
      const id = Number(postIdMatch[1]);
      const data = await db.select().from(posts).where(eq(posts.id, id));
      if (data.length === 0) return json({ error: "Not found" }, 404);
      return json(data[0]);
    }

    // POST /posts
    if (req.method === "POST" && path === "/posts") {
      const body = await req.json().catch(() => null) as null | {
        title?: string;
        content?: string;
        published?: boolean;
      };

      if (!body) return badRequest("Invalid JSON");
      if (!body.title) return badRequest("Missing 'title'");
      if (!body.content) return badRequest("Missing 'content'");

      const inserted = await db
        .insert(posts)
        .values({
          title: body.title,
          content: body.content,
          published: body.published ?? false,
        })
        .returning();

      return json(inserted[0], 201);
    }

    // PATCH /posts/:id  (update title/content/published)
    if (req.method === "PATCH" && postIdMatch) {
      const id = Number(postIdMatch[1]);
      const body = await req.json().catch(() => null) as null | {
        title?: string;
        content?: string;
        published?: boolean;
      };
      if (!body) return badRequest("Invalid JSON");

      const updated = await db
        .update(posts)
        .set({
          ...(body.title !== undefined ? { title: body.title } : {}),
          ...(body.content !== undefined ? { content: body.content } : {}),
          ...(body.published !== undefined ? { published: body.published } : {}),
        })
        .where(eq(posts.id, id))
        .returning();

      if (updated.length === 0) return json({ error: "Not found" }, 404);
      return json(updated[0]);
    }

    // DELETE /posts/:id
    if (req.method === "DELETE" && postIdMatch) {
      const id = Number(postIdMatch[1]);

      const deleted = await db.delete(posts).where(eq(posts.id, id)).returning();
      if (deleted.length === 0) return json({ error: "Not found" }, 404);
      return json(deleted[0]);
    }

    return json({ error: "Route not found" }, 404);
  },
});

console.log("Server running on http://localhost:3000");