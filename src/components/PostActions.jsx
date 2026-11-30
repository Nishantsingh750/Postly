import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  FaHeart,
  FaRegHeart,
  FaRegComment,
  FaRegPaperPlane,
} from "react-icons/fa";
import api from "../services/api";

export default function PostActions({
  postId,
  likes = [],
  onCommentClick,
  size = "md",
}) {
  const userData = useSelector((state) => state.auth.userData);
  const userId = userData?._id || userData?.id;

  const [likeList, setLikeList] = useState(likes);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLikeList(likes);
  }, [likes]);

  const liked = likeList.some((like) => {
    const id = typeof like === "string" ? like : like?._id;
    return id === userId;
  });

  const toggleLike = async () => {
    if (busy) return;

    if (!userId) {
      alert("Please log in to like this post.");
      return;
    }

    const previousLikes = likeList;
    const wasLiked = liked;

    const updatedLikes = wasLiked
      ? previousLikes.filter((like) => {
          const id = typeof like === "string" ? like : like?._id;
          return id !== userId;
        })
      : [...previousLikes, userId];

    setLikeList(updatedLikes);
    setBusy(true);

    try {
      const endpoint = wasLiked
        ? `/posts/${postId}/unlike`
        : `/posts/${postId}/like`;

      const response = await api.post(endpoint);

      if (Array.isArray(response.data.likes)) {
        setLikeList(response.data.likes);
      }
    } catch (error) {
      setLikeList(previousLikes);
      console.error("Like error:", error.response?.data || error);
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    const url = `${window.location.origin}/post/${postId}`;

    try {
      if (navigator.share) {
        await navigator.share({ url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // Sharing cancelled
    }
  };

  const btn = `flex items-center gap-2 rounded-full px-3 py-2 text-mute transition-colors hover:bg-lav-100 hover:text-brand ${
    size === "lg" ? "text-base" : "text-sm"
  }`;

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={toggleLike}
        disabled={busy}
        aria-pressed={liked}
        className={`${btn} ${liked ? "!text-rose-500" : ""}`}
      >
        {liked ? <FaHeart size={19} /> : <FaRegHeart size={19} />}
        {liked ? "Liked" : "Like"}
        <span className="font-semibold">{likeList.length}</span>
      </button>

      <button type="button" onClick={onCommentClick} className={btn}>
        <FaRegComment size={19} />
        Comment
      </button>

      <button type="button" onClick={share} className={`${btn} ml-auto`}>
        <FaRegPaperPlane size={18} />
        {copied ? "Copied" : "Share"}
      </button>
    </div>
  );
}
