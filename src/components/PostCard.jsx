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
  onDelete,
}) {
  const currentUser = useSelector((state) => state.auth.userData);

  const name = user?.name || "Postly member";
  const profilePicture = user?.profilePicture || "";
  const text = excerpt(content);
  const postImage = image || imageUrl || featuredImage || "";

  const currentUserId = currentUser?._id || currentUser?.id;

  const postOwnerId = typeof user === "string" ? user : user?._id || user?.id;

  const isOwner =
    currentUserId &&
    postOwnerId &&
    String(currentUserId) === String(postOwnerId);

  const profileLink = postOwnerId ? `/user/${postOwnerId}` : null;

  const [imageError, setImageError] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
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
          setCommentError("Unable to load comments.");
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
        throw new Error("Comment was not returned.");
      }

      setComments((previous) => [
        ...previous,
        {
          ...newComment,
          user: {
            _id: currentUserId,
            name: currentUser?.name || "You",
            profilePicture: currentUser?.profilePicture || "",
          },
        },
      ]);

      setCommentText("");
    } catch (error) {
      console.error("Add comment error:", error);

      setCommentError(
        error.response?.data?.message || "Unable to add comment.",
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <article className="relative mx-auto w-full max-w-[470px] overflow-visible rounded-2xl border border-line bg-white shadow-card">
      {/* User information */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          {profileLink ? (
            <Link
              to={profileLink}
              title={`View ${name}'s profile`}
              className="shrink-0"
            >
              {profilePicture ? (
                <img
                  src={profilePicture}
                  alt={name}
                  className="h-10 w-10 rounded-full object-cover transition hover:opacity-80"
                />
              ) : (
                <div className="avatar flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold">
                  {name.charAt(0).toUpperCase()}
                </div>
              )}
            </Link>
          ) : (
            <div className="avatar flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold">
              {name.charAt(0).toUpperCase()}
            </div>
          )}

          <div>
            {profileLink ? (
              <Link
                to={profileLink}
                className="text-sm font-bold text-ink hover:text-brand hover:underline"
              >
                {name}
              </Link>
            ) : (
              <p className="text-sm font-bold">{name}</p>
            )}

            <p className="text-xs text-mute">{formatDate(createdAt)}</p>
          </div>
        </div>

        {/* Three dot menu */}
        {isOwner && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowMenu((previous) => !previous)}
              aria-label="Post options"
              aria-expanded={showMenu}
              className="flex h-9 w-9 items-center justify-center rounded-full text-2xl font-bold text-mute hover:bg-lav-100"
            >
              ···
            </button>

            {showMenu && (
              <div className="absolute right-0 top-11 z-50 w-44 overflow-hidden rounded-xl border border-line bg-white py-1 shadow-xl">
                <Link
                  to={`/edit-post/${_id}`}
                  onClick={() => setShowMenu(false)}
                  className="block px-4 py-3 text-sm font-medium text-gray-700 hover:bg-lav-50"
                >
                  Edit Post
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setShowMenu(false);
                    onDelete?.(_id);
                  }}
                  className="block w-full px-4 py-3 text-left text-sm font-semibold text-red-500 hover:bg-red-50"
                >
                  Delete Post
                </button>
              </div>
            )}
          </div>
        )}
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
            {profileLink ? (
              <Link
                to={profileLink}
                className="mr-2 font-bold hover:text-brand hover:underline"
              >
                {name}
              </Link>
            ) : (
              <span className="mr-2 font-bold">{name}</span>
            )}
            {text}
          </p>
        )}
      </div>

      {/* Comments */}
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
              {comments.map((comment) => {
                const commentUser =
                  typeof comment.user === "object" ? comment.user : null;

                const commentUserId =
                  typeof comment.user === "string"
                    ? comment.user
                    : commentUser?._id || commentUser?.id;

                const commentName = commentUser?.name || "Postly member";

                const commentPicture = commentUser?.profilePicture || "";

                return (
                  <div key={comment._id} className="flex gap-3">
                    {commentUserId ? (
                      <Link to={`/user/${commentUserId}`} className="shrink-0">
                        {commentPicture ? (
                          <img
                            src={commentPicture}
                            alt={commentName}
                            className="h-8 w-8 rounded-full object-cover"
                          />
                        ) : (
                          <div className="avatar flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold">
                            {commentName.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </Link>
                    ) : (
                      <div className="avatar flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold">
                        {commentName.charAt(0).toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="text-sm">
                        {commentUserId ? (
                          <Link
                            to={`/user/${commentUserId}`}
                            className="mr-2 font-bold hover:text-brand hover:underline"
                          >
                            {commentName}
                          </Link>
                        ) : (
                          <span className="mr-2 font-bold">{commentName}</span>
                        )}

                        {comment.text}
                      </p>

                      <p className="mt-1 text-xs text-mute">
                        {formatDate(comment.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })}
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

      {/* Full post link */}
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
