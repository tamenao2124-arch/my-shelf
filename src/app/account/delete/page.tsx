"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useSocial } from "@/components/social-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const WARNING =
  "削除すると投稿・コメント・いいね・フォロー等の全データが完全に削除され、元に戻せません。";

export default function DeleteAccountPage() {
  const router = useRouter();
  const { ready, isAuthenticated, session, deleteAccount } = useSocial();
  const [step, setStep] = useState<1 | 2>(1);
  const [understood, setUnderstood] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPhrase, setConfirmPhrase] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!ready) {
    return (
      <main className="mx-auto w-full max-w-lg px-4 py-10">
        <p className="text-sm text-muted-foreground">読み込み中…</p>
      </main>
    );
  }

  if (!isAuthenticated || !session) {
    return (
      <main className="mx-auto w-full max-w-lg px-4 py-10">
        <h1 className="font-heading text-3xl">アカウントを削除</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          削除するにはログインしている必要があります。
        </p>
        <Button nativeButton={false} className="mt-6" render={<Link href="/login" />}>
          ログイン
        </Button>
      </main>
    );
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!understood) {
      setError("内容を理解したうえでチェックを入れてください。");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await deleteAccount({ password, confirmPhrase });
      router.replace("/login?accountDeleted=1");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "削除に失敗しました。");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col px-4 pt-8 pb-28 md:pb-16">
      <p className="text-xs font-semibold tracking-[0.22em] text-foreground/55 uppercase">
        Account
      </p>
      <h1 className="font-heading mt-1 text-4xl">アカウントを削除</h1>

      {step === 1 ? (
        <div className="mt-6">
          <section className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm leading-relaxed">
            <p className="font-semibold text-destructive">ご確認ください</p>
            <p className="mt-3 text-foreground">{WARNING}</p>
            <p className="mt-3 text-muted-foreground">
              プロフィール、棚の作品、レビュー、フィード投稿、いいね、コメント、フォロー関係、アイコン画像、ログイン情報が対象です。
            </p>
            <p className="mt-3 text-muted-foreground">ログイン中: {session.email}</p>
          </section>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <Button type="button" variant="destructive" onClick={() => setStep(2)}>
              削除の確認へ進む
            </Button>
            <Button
              type="button"
              variant="ghost"
              nativeButton={false}
              render={<Link href="/account/settings" />}
            >
              キャンセル
            </Button>
          </div>
        </div>
      ) : (
        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <section className="rounded-lg border border-foreground/12 bg-white p-4 text-sm">
            <p className="leading-relaxed text-foreground">{WARNING}</p>
          </section>

          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-foreground/12 p-3 text-sm">
            <input
              type="checkbox"
              className="mt-1 size-4 shrink-0 accent-destructive"
              checked={understood}
              onChange={(event) => setUnderstood(event.target.checked)}
              disabled={busy}
            />
            <span>上記の内容を理解し、アカウントを完全に削除します</span>
          </label>

          <div className="space-y-2">
            <Label htmlFor="delete-password">パスワード（本人確認）</Label>
            <Input
              id="delete-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={busy}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="delete-confirm">
              確認のため <strong className="font-semibold">削除</strong> と入力
            </Label>
            <Input
              id="delete-confirm"
              type="text"
              autoComplete="off"
              value={confirmPhrase}
              onChange={(event) => setConfirmPhrase(event.target.value)}
              disabled={busy}
              required
            />
          </div>

          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Button
              type="submit"
              variant="destructive"
              disabled={busy || !understood}
            >
              {busy ? "削除中…" : "アカウントを完全に削除する"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={busy}
              onClick={() => setStep(1)}
            >
              戻る
            </Button>
          </div>
        </form>
      )}

      <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
        削除できない場合は{" "}
        <Link href="/support" className="underline">
          サポート
        </Link>
        からご連絡ください。
      </p>
    </main>
  );
}
