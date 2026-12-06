"use client";

import Link from "next/link";
import { ChevronRight, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

import { ProfileEditor } from "@/components/profile-editor";
import { useSocial } from "@/components/social-provider";
import { Button } from "@/components/ui/button";

export default function AccountSettingsPage() {
  const { ready, isAuthenticated, currentUser } = useSocial();
  const [editorOpen, setEditorOpen] = useState(false);

  if (!ready) {
    return (
      <main className="mx-auto w-full max-w-lg px-4 py-10">
        <p className="text-sm text-muted-foreground">読み込み中…</p>
      </main>
    );
  }

  if (!isAuthenticated || !currentUser) {
    return (
      <main className="mx-auto w-full max-w-lg px-4 py-10">
        <h1 className="font-heading text-3xl">設定</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          設定を開くにはログインしてください。
        </p>
        <Button nativeButton={false} className="mt-6" render={<Link href="/login" />}>
          ログイン
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col px-4 pt-8 pb-28 md:pb-16">
      <p className="text-xs font-semibold tracking-[0.22em] text-foreground/55 uppercase">
        Account
      </p>
      <h1 className="font-heading mt-1 text-4xl">設定</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        ログイン中: {currentUser.name} (@{currentUser.handle})
      </p>

      <nav className="mt-8 overflow-hidden rounded-lg border border-foreground/12 bg-white">
        <button
          type="button"
          className="flex w-full items-center gap-3 border-b border-foreground/8 px-4 py-3.5 text-left text-sm hover:bg-muted/50"
          onClick={() => setEditorOpen(true)}
        >
          <Pencil className="size-4 shrink-0" />
          <span className="flex-1 font-medium">プロフィールを編集</span>
          <ChevronRight className="size-4 text-muted-foreground" />
        </button>
        <Link
          href="/account/delete"
          className="flex items-center gap-3 px-4 py-3.5 text-sm text-destructive hover:bg-muted/50"
        >
          <Trash2 className="size-4 shrink-0" />
          <span className="flex-1 font-medium">アカウントを削除</span>
          <ChevronRight className="size-4 opacity-60" />
        </Link>
      </nav>

      <ProfileEditor open={editorOpen} onOpenChange={setEditorOpen} />
    </main>
  );
}
