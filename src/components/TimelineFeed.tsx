"use client";
import { useState } from "react";
import { Yweet } from "@/types/yweet";
import { YweetCard } from "./YweetCard";
import { useAuth } from "@/auth/AuthProvider";
import { PostYweetForm } from "@/components/PostYweetForm"
import { ConfirmDialog } from "@/components/ConfirmDialog";


type TimelineFeedProps = {
  initialYweets: Yweet[];
};

export function TimelineFeed({ initialYweets }: TimelineFeedProps) {
  const { user, getAuthenticationHeader } = useAuth();
  const isLoggedIn = !!user;
  const [ isDone, setIsDone ] = useState(false);
  const [ yweets, setYweets ] = useState<Yweet[]>(initialYweets);
  const [ deletingId, setDeletingId ] = useState<number | null>(null);
  const isOpen = deletingId !== null;
  console.log("isOpen", isOpen, "deletingid", deletingId);

  function handleDeleteClick(id: number) {
    setIsDone(false);
    setDeletingId(id);
  }

  function handleCancel() {
    setDeletingId(null);
    setIsDone(false);
  }

  function handlePosted(createdYweet: Yweet) {
    setYweets([createdYweet, ...yweets]);
  }

  async function handleConfirm() {
    if(deletingId === null) return;

    const authentication = getAuthenticationHeader();
    if(!authentication) {
      setDeletingId(null);
      return ;
    }

    try {
      const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/v1/yweets/${deletingId}`,
      {
        method: "DELETE",
        headers: {
          Authentication: authentication,
        },
      }
      );

      if (!res.ok) {
        throw new Error("削除に失敗しました");
      }

      setYweets((prev) => prev.filter((yweet) => yweet.id !== deletingId));
      setIsDone(true);
    } catch {
    setDeletingId(null);
    setIsDone(false);
    }
  } 

  return (
    <>
      {isLoggedIn && <PostYweetForm onPosted={handlePosted} />}
      {yweets.length === 0 ? (
        <p className="px4 py-8 text-center text-sm text-gray-500">
          まだYweetがありません
        </p>
      ) : (
        yweets.map((yweet) => {
          const isOwn = user?.username === yweet.user.username;

          return <YweetCard
            key={yweet.id}
            username={yweet.user.username}
            content={yweet.content}
            avatarUrl={yweet.user.avatar}
            onDelete={isOwn ? () => handleDeleteClick(yweet.id) : undefined}
          />
        })
      )
      }
      <ConfirmDialog
        isOpen={isOpen}
        message={isDone ? "削除しました" : "この Yweet を削除しますか？"}
        showConfirm={!isDone}
        cancelLabel={isDone ? "閉じる" : "キャンセル"}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    </>
  )
}

