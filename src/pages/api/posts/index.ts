import type { APIRoute } from "astro";
import defaultPosts from "../../../data/default-posts.json";
import { getDb, listPosts, seedIfEmpty, upsertPost } from "../../../lib/db";

export const prerender = false;

export const GET: APIRoute = async ({ locals }) => {
  try {
    const db = getDb(locals);
    if (!db) {
      return new Response(JSON.stringify({ message: "数据库未绑定" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    await seedIfEmpty(db, defaultPosts);
    const posts = await listPosts(db);
    return new Response(JSON.stringify(posts), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ message: "无法获取文章列表", error: String(error) }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const db = getDb(locals);
    if (!db) {
      return new Response(JSON.stringify({ message: "数据库未绑定" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    const payload = await request.json();
    const title = String(payload.title || "").trim();
    const summary = String(payload.summary || "").trim();
    const content = String(payload.content || "").trim();
    const tags = Array.isArray(payload.tags) ? payload.tags : [];
    const date = String(payload.date || "").trim();

    if (!title || !summary || !content) {
      return new Response(
        JSON.stringify({ message: "标题、摘要和正文不能为空" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const id = String(payload.id || `post-${Date.now()}`);
    const saved = await upsertPost(db, { id, title, summary, content, tags, date });

    return new Response(JSON.stringify(saved), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ message: "保存文章失败", error: String(error) }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};
