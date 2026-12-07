import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Container } from "../components";
import PostActions from "../components/PostActions";
import { formatDate } from "../components/PostCard";
import api from "../services/api";

export default function Post() {
  const { id } = useParams();
  const navigate = useNavigate();

  const currentUser = useSelector((state) => state.auth.userData);

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingComments, setLoadingComments] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [commentError, setCommentError] = useState("");

  const currentUserId = currentUser?._id || currentUser?.id;

  const postOwnerId =
    typeof post?.user === "string"
      ? post.user
      : post?.user?._id || post?.user?.id;

  const isAuthor =
    currentUserId &&
    postOwnerId &&
    String(currentUserId) === String(postOwnerId);

  useEffect(() => {
    let active = true;

    const fetchPost = async () => {
      try {
        setLoading(true);
        setError("");

        // Get posts and find the requested MongoDB document
        const response = await api.get("/posts");
        const data = response.data;

        const posts = Array.isArray(data)
          ? data
          : data.posts || data.data || [];

        const foundPost = posts.find((item) => String(item._id) === String(id));

        if (!foundPost) {
          throw new Error("Post not found.");
        }

        if (active) {
          setPost(foundPost);
        }
      } catch (err) {
        console.error("Fetch post error:", err);

        if (active) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load post.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchPost();

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!post?._id) return;

    let active = true;

    const fetchComments = async () => {
      setLoadingComments(true);

      try {
        const response = await api.get(`/posts/${post._id}/comments`);

        const data = response.data;
        const fetchedComments = Array.isArray(data)
          ? data
          : data.comments || [];

        if (active) setComments(fetchedComments);
      } catch (err) {
        console.error("Fetch comments error:", err);
        if (active) setCommentError("Unable to load comments.");
      } finally {
        if (active) setLoadingComments(false);
      }
    };

    fetchComments();

    return () => {
      active = false;
    };
  }, [post?._id]);

  const addComment = async (e) => {
    e.preventDefault();

    const cleanText = commentText.trim();

    if (!cleanText || sending) return;

    try {
      setSending(true);
      setCommentError("");

      const response = await api.post(`/posts/${post._id}/comments`, {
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
          user: {
            _id: currentUserId,
            name: currentUser?.name || "You",
            profilePicture: currentUser?.profilePicture || "",
          },
        },
      ]);

      setCommentText("");
    } catch (err) {
      console.error("Add comment error:", err);

      setCommentError(err.response?.data?.message || "Unable to add comment.");
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm("Delete this post?");

    if (!confirmed) return;

    try {
      await api.delete(`/posts/${post._id}`);
      navigate("/all-posts");
    } catch (err) {
      console.error("Delete post error:", err);
      setError(err.response?.data?.message || "Unable to delete post.");
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-mute">Loading post...</div>;
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-lav-50 px-4 py-20">
        <div className="mx-auto max-w-lg rounded-2xl bg-white p-8 text-center shadow-card">
          <h2 className="text-xl font-bold">Unable to open post</h2>
          <p className="mt-2 text-sm text-red-500">
            {error || "Post not found."}
          </p>
          <button
            onClick={() => navigate("/all-posts")}
            className="btn-grad mt-5 rounded-full px-6 py-3 font-semibold"
          >
            Back to Explore
          </button>
        </div>
      </div>
    );
  }

  const authorName = post.user?.name || "Postly member";

  const postImage =
    post.image || post.imageUrl || post.featuredImage || post.photo || "";

  return (
    <div className="min-h-screen bg-lav-50 px-4 py-8 sm:py-10">
      <Container>
        <article className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-line bg-white shadow-card">
          {/* Header */}
          <div className="flex items-center justify-between p-5">
            <div className="flex items-center gap-3">
              {post.user?.profilePicture ? (
                <img
                  src={post.user.profilePicture}
                  alt={authorName}
                  className="h-12 w-12 rounded-full object-cover"
                />
              ) : (
                <div className="avatar flex h-12 w-12 items-center justify-center rounded-full font-bold">
                  {authorName.charAt(0).toUpperCase()}
                </div>
              )}

              <div>
                <p className="font-bold">{authorName}</p>
                <p className="text-xs text-mute">
                  {formatDate(post.createdAt)}
                </p>
              </div>
            </div>

            {isAuthor && (
              <div className="flex gap-2">
                <Link
                  to={`/edit-post/${post._id}`}
                  className="rounded-full bg-lav-100 px-4 py-2 text-sm font-semibold text-brand hover:bg-lav-200"
                >
                  Edit
                </Link>

                <button
                  onClick={handleDelete}
                  className="rounded-full bg-red-50 px-4 py-2 text-sm font-semibold text-red-500 hover:bg-red-100"
                >
                  Delete
                </button>
              </div>
            )}
          </div>

          {/* Image */}
          {postImage && (
            <div className="bg-lav-100">
              <img
                src={postImage}
                alt="Post"
                className="max-h-[75vh] w-full object-contain"
              />
            </div>
          )}

          {/* Actions */}
          <div className="px-4 pt-3">
            <PostActions postId={post._id} likes={post.likes || []} />
          </div>

          {/* Caption */}
          <div className="px-5 py-5">
            <p className="text-base leading-relaxed">
              <span className="mr-2 font-bold">{authorName}</span>
              {post.content?.replace(/<[^>]*>/g, " ").trim()}
            </p>
          </div>

          {/* Comments */}
          <section className="border-t border-line bg-lav-50/60 p-5">
            <h2 className="text-lg font-bold">Comments</h2>

            {loadingComments ? (
              <p className="mt-4 text-sm text-mute">Loading comments...</p>
            ) : comments.length === 0 ? (
              <p className="mt-4 text-sm text-mute">
                No comments yet. Be the first to comment!
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {comments.map((item) => (
                  <div key={item._id} className="flex gap-3">
                    <div className="avatar flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold">
                      {(item.user?.name || "U").charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <p className="text-sm">
                        <span className="mr-2 font-bold">
                          {item.user?.name || "Postly member"}
                        </span>
                        {item.text}
                      </p>
                      <p className="mt-1 text-xs text-mute">
                        {formatDate(item.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {commentError && (
              <p className="mt-3 text-sm text-red-500">{commentError}</p>
            )}

            {currentUser ? (
              <form onSubmit={addComment} className="mt-5 flex gap-3">
                <input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add a comment..."
                  className="min-w-0 flex-1 rounded-full border border-line bg-white px-5 py-3 text-sm outline-none focus:border-brand"
                />

                <button
                  type="submit"
                  disabled={!commentText.trim() || sending}
                  className="font-bold text-brand disabled:opacity-40"
                >
                  {sending ? "Posting..." : "Post"}
                </button>
              </form>
            ) : (
              <p className="mt-5 text-sm text-mute">
                <Link to="/login" className="font-semibold text-brand">
                  Log in
                </Link>{" "}
                to join the conversation.
              </p>
            )}
          </section>

          <div className="border-t border-line p-5">
            <button
              onClick={() => navigate("/all-posts")}
              className="text-sm font-semibold text-brand hover:underline"
            >
              ← Back to Explore
            </button>
          </div>
        </article>
      </Container>
    </div>
  );
}
