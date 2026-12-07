import React, { useCallback, useEffect, useState } from "react";
import { Container, PostCard } from "../components";
import { Link } from "react-router-dom";
import api from "../services/api";

function AllPosts() {
  const [posts, setPosts] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const fetchPosts = useCallback(async () => {
    try {
      setError("");

      const response = await api.get("/posts", {
        headers: { "Cache-Control": "no-cache" },
      });

      const data = response.data;

      const fetchedPosts = Array.isArray(data)
        ? data
        : data.posts || data.data || [];

      const normalizedPosts = fetchedPosts.map((post) => ({
        ...post,
        image:
          post.image || post.imageUrl || post.featuredImage || post.photo || "",
      }));

      setPosts(normalizedPosts);
    } catch (err) {
      console.error("Fetch posts error:", err);
      setError(err.response?.data?.message || "Unable to load posts.");
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleDeletePost = async () => {
    if (!deleteTarget || deleting) return;

    try {
      setDeleting(true);
      setDeleteError("");

      await api.delete(`/posts/${deleteTarget}`);

      setPosts((previousPosts) =>
        previousPosts.filter(
          (post) => String(post._id) !== String(deleteTarget),
        ),
      );

      setDeleteTarget(null);
    } catch (err) {
      console.error("Delete post error:", err);

      setDeleteError(
        err.response?.data?.message || "Unable to delete this post.",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-lav-50 py-8 sm:py-12">
      <Container>
        <div className="mx-auto mb-8 flex max-w-[600px] items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Explore</h1>
            <p className="mt-1 text-sm text-mute">
              Discover what the community is sharing.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={fetchPosts}
              className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold hover:bg-lav-100"
            >
              Refresh
            </button>

            <Link
              to="/add-post"
              className="btn-grad rounded-full px-4 py-2 text-sm font-semibold"
            >
              + Post
            </Link>
          </div>
        </div>

        {!loaded ? (
          <div className="py-16 text-center text-mute">Loading posts...</div>
        ) : error ? (
          <div className="mx-auto max-w-[600px] rounded-2xl bg-white p-8 text-center text-red-500">
            {error}

            <button
              onClick={fetchPosts}
              className="mt-4 block w-full font-semibold"
            >
              Try again
            </button>
          </div>
        ) : posts.length === 0 ? (
          <div className="mx-auto max-w-[600px] rounded-3xl border border-dashed border-lav-200 bg-white px-6 py-16 text-center text-mute">
            <h2 className="text-xl font-bold text-gray-800">No posts yet</h2>

            <p className="mt-2">
              Be the first to share something with the community.
            </p>

            <Link
              to="/add-post"
              className="btn-grad mt-5 inline-block rounded-full px-6 py-3 font-semibold"
            >
              Create a post
            </Link>
          </div>
        ) : (
          <div className="mx-auto flex max-w-[600px] flex-col gap-7">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                {...post}
                onDelete={(postId) => {
                  setDeleteError("");
                  setDeleteTarget(postId);
                }}
              />
            ))}
          </div>
        )}

        {/* Custom Delete Confirmation Modal */}
        {deleteTarget && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget && !deleting) {
                setDeleteTarget(null);
                setDeleteError("");
              }
            }}
          >
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl font-bold text-red-500">
                !
              </div>

              <h2 className="text-center text-xl font-extrabold text-gray-900">
                Delete this post?
              </h2>

              <p className="mt-2 text-center text-sm leading-relaxed text-gray-500">
                This post will be permanently deleted. You won't be able to undo
                this action.
              </p>

              {deleteError && (
                <p className="mt-3 text-center text-sm text-red-500">
                  {deleteError}
                </p>
              )}

              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => {
                    setDeleteTarget(null);
                    setDeleteError("");
                  }}
                  className="flex-1 rounded-full border border-line px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeletePost}
                  className="flex-1 rounded-full bg-red-500 px-4 py-3 text-sm font-bold text-white hover:bg-red-600 disabled:opacity-50"
                >
                  {deleting ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}

export default AllPosts;
