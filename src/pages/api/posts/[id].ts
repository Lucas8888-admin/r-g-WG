import type { APIRoute } from "astro";
import defaultPosts from "../../../data/default-posts.json";
import { deletePostById, getDb, getPostById, seedIfEmpty } from "../../../lib/db";

export const prerender = false;

export const GET: APIRoute = async ({ params, locals }) => {
  try {
    const db = getDb(locals);
    if (!db) {
      return new Response(JSON.stringify({ message: "数据库未绑定" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    await seedIfEmpty(db, defaultPosts);
    const id = String(params.id || "");
    if (!id) {
      return new Response(JSON.stringify({ message: "缺少文章 ID" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const post = await getPostById(db, id);
    if (!post) {
      return new Response(JSON.stringify({ message: "文章不存在" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify(post), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ message: "无法获取文章", error: String(error) }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};

export const DELETE: APIRoute = async ({ params, locals }) => {
  try {
    const db = getDb(locals);
    if (!db) {
      return new Response(JSON.stringify({ message: "数据库未绑定" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    const id = String(params.id || "");
    if (!id) {
      return new Response(JSON.stringify({ message: "缺少文章 ID" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    await deletePostById(db, id);

    return new Response(JSON.stringify({ message: "删除成功" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ message: "删除文章失败", error: String(error) }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};
