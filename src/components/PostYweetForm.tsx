"use client";

import { useAuth } from "@/auth/AuthProvider";
import { Button } from "@/components/Button";
import { Textarea } from "@/components/Textarea";
import type { Yweet } from "@/types/yweet";
import { useState } from "react";

type PostYweetFormProps = {
  /** 投稿に成功したとき、作成された Yweet を親に渡す */
  onPosted: (yweet: Yweet) => void;
};

export function PostYweetForm({ onPosted }: PostYweetFormProps) {
  // 入力値は次のステップで useState で持つ
  const [ content, setContent ] = useState("");
  const [ error, setError ] = useState<string | null>(null);
  const [ isSubmitting, setIsSubmitting ] = useState(false);
  const { getAuthenticationHeader } = useAuth();
  // onPosted は送信成功後（手順 6）で呼ぶ
  const handleSubmit = async(e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if(content.trim() === "") {
        setError("Yweetの内容を入力してください");
        return;
    }

    const authentication = getAuthenticationHeader();
    if(!authentication) {
        setError("ログインしてください");
        return;
    }

    setError("");
    //　最初にボタンを無効化すると、空白や認証エラーで戻るたびにボタンを戻す必要が出てくる
    //　try/catchの直前にtrueにすることで、のちにfinallyで一発でfalseに戻せば良くできる
    setIsSubmitting(true);

    try {
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/v1/yweets`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authentication: authentication,
                },
                body: JSON.stringify({
                  yweet: content,
                }),
            }
        );

        if(!res.ok) {
            setError("投稿に失敗しました");
            return;
        }

        const created = (await res.json()) as Yweet;
        // 親から渡されたタイムラインへの追加関数を呼ぶ
        onPosted(created);
        setContent("");
    } finally {
        setIsSubmitting(false);
    }
  }

  return (
    <form
      className="flex flex-col gap-3 border-b border-gray-200 px-4 py-3"
      onSubmit={(e) => {handleSubmit(e)}}
    >
      <Textarea
        name="yweet"
        placeholder="いまどうしてる？"
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
      {error && <p>error</p>}
      <div className="flex justify-end">
        <Button type="submit" disabled={!content || isSubmitting}>投稿する</Button>
      </div>
    </form>
  );
}