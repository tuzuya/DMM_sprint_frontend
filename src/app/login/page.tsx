"use client";

import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/auth/AuthProvider";
import  Link  from "next/link";

export default function Page() {
  // username / password は useState で持つ
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // tryでルーティングも包むのは嫌だったので外に出してみた
    try {
      await login(username, password);
    } catch (error) {
      console.log(error);
      return;
    }
    // authの中ではuserはstateで管理されているので、次の描画の時にやっと差分として変更される
    console.log(`ログイン成功：${username}`);
    router.push("/");
    // Cookie 保存・遷移は次のステップ以降
  }
        
  
  return (
    <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-sm flex-col justify-center px-4">
      <h1 className="mb-6 text-center text-2xl font-bold text-gray-900">
        ログイン
      </h1>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          handleSubmit(e);
          // 送信処理は次のステップで書く
        }}
      >
        <label className="flex flex-col gap-1 text-sm text-gray-700">
          ユーザー名
          <Input
            type="text"
            name="username"
            placeholder="john"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-gray-700">
          パスワード
          <Input
            type="password"
            name="password"
            placeholder="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <Button type="submit" className="w-full">
          ログイン
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-gray-600">
        アカウントがない場合は{" "}
        <Link href="/signup" className="text-blue-500 hover:underline">
          新規登録
        </Link>
      </p>
    </div>
  );
}