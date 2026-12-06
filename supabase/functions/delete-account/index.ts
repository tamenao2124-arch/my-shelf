import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const CONFIRM_PHRASE = "削除";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function deleteAllUserData(
  admin: ReturnType<typeof createClient>,
  userId: string
) {
  const tables: Array<{ table: string; column: string }> = [
    { table: "post_comments", column: "user_id" },
    { table: "post_likes", column: "user_id" },
    { table: "feed_posts", column: "user_id" },
    { table: "follows", column: "follower_id" },
    { table: "follows", column: "following_id" },
    { table: "reviews", column: "user_id" },
    { table: "shelf_items", column: "user_id" },
    { table: "profiles", column: "id" },
  ];

  for (const { table, column } of tables) {
    const { error } = await admin.from(table).delete().eq(column, userId);
    if (error) {
      throw new Error(`${table} の削除に失敗しました: ${error.message}`);
    }
  }

  const { data: files } = await admin.storage.from("avatars").list(userId);
  if (files?.length) {
    const paths = files.map((file) => `${userId}/${file.name}`);
    await admin.storage.from("avatars").remove(paths);
  } else {
    await admin.storage.from("avatars").remove([`${userId}/avatar.jpg`]);
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  const authHeader = req.headers.get("Authorization") ?? "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!token) {
    return json({ error: "ログインが必要です。" }, 401);
  }

  let body: { confirmPhrase?: string } = {};
  try {
    body = await req.json();
  } catch {
    return json({ error: "リクエストが不正です。" }, 400);
  }

  if (body.confirmPhrase?.trim() !== CONFIRM_PHRASE) {
    return json(
      { error: `確認のため「${CONFIRM_PHRASE}」と入力してください。` },
      400
    );
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");

  if (!supabaseUrl || !serviceRoleKey || !anonKey) {
    return json({ error: "サーバー設定が不足しています。" }, 503);
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const {
    data: { user },
    error: userError,
  } = await userClient.auth.getUser(token);

  if (userError || !user) {
    return json({ error: userError?.message || "セッションが無効です。" }, 401);
  }

  const userId = user.id;

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    await deleteAllUserData(admin, userId);
    const { error: deleteError } = await admin.auth.admin.deleteUser(userId);
    if (deleteError) {
      throw deleteError;
    }
    return json({ ok: true });
  } catch (caught) {
    const message =
      caught instanceof Error ? caught.message : "アカウントの削除に失敗しました。";
    return json({ error: message }, 500);
  }
});
