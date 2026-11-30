import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import PostActions from "./PostActions";
import { excerpt } from "../utils/text";
import api from "../services/api";

export function formatDate(date) {
  if (!date) return "";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function PostCard({
  _id,
  content,
  image,
  imageUrl,
  featuredImage,
  createdAt,
  user,
  likes = [],
}) {
  const currentUser = useSelector((state) => state.auth.userData);

  const name = user?.name || "Postly member";
  const profilePicture = user?.profilePicture;
  const text = excerpt(content);
  const postImage = image || imageUrl || featuredImage || "";

  const [imageError, setImageError] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [loadingComments, setLoadingComments] = useState(false);
  const [sending, setSending] = useState(false);
  const [commentError, setCommentError] = useState("");

  useEffect(() => {
    if (!showComments) return;

    let active = true;

    const fetchComments = async () => {
      setLoadingComments(true);
      setCommentError("");

      try {
        const response = await api.get(`/posts/${_id}/comments`);

        const data = response.data;
        const fetchedComments = Array.isArray(data)
          ? data
          : data.comments || [];

        if (active) setComments(fetchedComments);
      } catch (error) {
        console.error("Fetch comments error:", error);
        if (active) {
          setCommentError("Unable to load comments. Please try again.");
        }
      } finally {
        if (active) setLoadingComments(false);
      }
    };

    fetchComments();

    return () => {
      active = false;
    };
  }, [showComments, _id]);

  const addComment = async (e) => {
    e.preventDefault();

    const cleanText = commentText.trim();

    if (!cleanText || sending) return;

    setSending(true);
    setCommentError("");

    try {
      const response = await api.post(`/posts/${_id}/comments`, {
        text: cleanText,
      });

      const newComment = response.data.comment;

      if (!newComment) {
        throw new Error("Comment was not returned by the server.");
      }

      setComments((previous) => [
        ...previous,
        {
          ...newComment,
          user: newComment.user || {
            _id: currentUser?._id || currentUser?.id,
            name: currentUser?.name || "You",
            profilePicture: currentUser?.profilePicture || "",
          },
        },
      ]);

      setCommentText("");
    } catch (error) {
      console.error("Add comment error:", error.response?.data || error);
      setCommentError(
        error.response?.data?.message || "Unable to add comment.",
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <article className="mx-auto w-full max-w-[470px] overflow-hidden rounded-2xl border border-line bg-white shadow-card">
      {/* User information */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          {profilePicture ? (
            <img
              src={profilePicture}
              alt={name}
              className="h-10 w-10 rounded-full object-cover"
            />
          ) : (
            <div className="avatar flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold">
              {name.charAt(0).toUpperCase()}
            </div>
          )}

          <div>
            <p className="text-sm font-bold">{name}</p>
            <p className="text-xs text-mute">{formatDate(createdAt)}</p>
          </div>
        </div>

        <span className="text-xl font-bold text-mute">···</span>
      </div>

      {/* Post image */}
      {postImage && (
        <Link to={`/post/${_id}`} className="block bg-lav-100">
          {!imageError ? (
            <img
              src={postImage}
              alt="Post"
              className="block max-h-[600px] w-full object-contain"
              loading="lazy"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="flex h-64 items-center justify-center text-sm text-mute">
              Image could not be loaded
            </div>
          )}
        </Link>
      )}

      {/* Actions */}
      <div className="px-3 pt-3">
        <PostActions
          postId={_id}
          likes={likes}
          onCommentClick={() => setShowComments((previous) => !previous)}
        />
      </div>

      {/* Caption */}
      <div className="px-4 pb-3 pt-2">
        {text && (
          <p className="text-sm leading-relaxed">
            <span className="mr-2 font-bold">{name}</span>
            {text}
          </p>
        )}
      </div>

      {/* Instagram-style comments */}
      {showComments && (
        <div className="border-t border-line bg-white px-4 py-4">
          <h3 className="mb-3 text-sm font-bold">Comments</h3>

          {loadingComments ? (
            <p className="py-3 text-sm text-mute">Loading comments...</p>
          ) : comments.length === 0 ? (
            <p className="py-3 text-sm text-mute">
              No comments yet. Be the first to comment!
            </p>
          ) : (
            <div className="mb-4 max-h-64 space-y-4 overflow-y-auto">
              {comments.map((comment) => (
                <div key={comment._id} className="flex gap-3">
                  <div className="avatar flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold">
                    {(comment.user?.name || "U").charAt(0).toUpperCase()}
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm">
                      <span className="mr-2 font-bold">
                        {comment.user?.name || "Postly member"}
                      </span>
                      {comment.text}
                    </p>

                    <p className="mt-1 text-xs text-mute">
                      {formatDate(comment.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {commentError && (
            <p className="mb-3 text-xs text-red-500">{commentError}</p>
          )}

          <form onSubmit={addComment} className="flex items-center gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment..."
              className="min-w-0 flex-1 rounded-full border border-line bg-lav-50 px-4 py-2.5 text-sm outline-none focus:border-brand"
            />

            <button
              type="submit"
              disabled={!commentText.trim() || sending}
              className="text-sm font-bold text-brand disabled:opacity-40"
            >
              {sending ? "Posting..." : "Post"}
            </button>
          </form>
        </div>
      )}

      <div className="px-4 pb-4">
        <Link
          to={`/post/${_id}`}
          className="text-xs text-mute hover:text-gray-900"
        >
          View full post
        </Link>
      </div>
    </article>
  );
}

export default PostCard;
