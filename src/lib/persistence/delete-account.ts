import { createSupabaseClient } from "@/lib/supabase";
import { isSupabaseConfigured } from "@/lib/supabase/env";

import { localDeleteAccount } from "./local-store";
import type { PersistenceMode } from "./types";

const CONFIRM_PHRASE = "削除";

export async function deleteAccountWithPassword(
  mode: PersistenceMode,
  input: { userId: string; email: string; password: string; confirmPhrase: string }
): Promise<void> {
  if (input.confirmPhrase.trim() !== CONFIRM_PHRASE) {
    throw new Error(`確認のため「${CONFIRM_PHRASE}」と入力してください。`);
  }
  if (!input.password.trim()) {
    throw new Error("パスワードを入力してください。");
  }

  if (mode === "local") {
    await localDeleteAccount(input.userId, input.password);
    return;
  }

  if (!isSupabaseConfigured()) {
    throw new Error("Supabase が設定されていません。");
  }

  const client = createSupabaseClient();
  if (!client) {
    throw new Error("Supabase に接続できません。");
  }

  const { error: signInError } = await client.auth.signInWithPassword({
    email: input.email.trim(),
    password: input.password,
  });
  if (signInError) {
    throw new Error("パスワードが正しくありません。");
  }

  const {
    data: { session },
  } = await client.auth.getSession();
  const accessToken = session?.access_token;
  if (!accessToken) {
    throw new Error("セッションを取得できませんでした。");
  }

  const { data, error } = await client.functions.invoke("delete-account", {
    body: { confirmPhrase: CONFIRM_PHRASE },
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (error) {
    throw new Error(error.message || "アカウントの削除に失敗しました。");
  }

  const payload = data as { error?: string; ok?: boolean } | null;
  if (payload?.error) {
    throw new Error(payload.error);
  }
  if (!payload?.ok) {
    throw new Error("アカウントの削除に失敗しました。");
  }

  await client.auth.signOut();
}
