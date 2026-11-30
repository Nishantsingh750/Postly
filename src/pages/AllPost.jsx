import React, { useCallback, useEffect, useState } from "react";
import { Container, PostCard } from "../components";
import { Link } from "react-router-dom";
import api from "../services/api";

function AllPosts() {
  const [posts, setPosts] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  const fetchPosts = useCallback(async () => {
    try {
      setError("");

      const response = await api.get("/posts", {
        headers: {
          "Cache-Control": "no-cache",
        },
      });

      // Handle different response structures
      const fetchedPosts =
        response.data.posts ||
        response.data.data ||
        (Array.isArray(response.data) ? response.data : []);

      // Normalize post data so image URLs are consistently available
      const normalizedPosts = fetchedPosts.map((post) => ({
        ...post,
        image:
          post.image || post.imageUrl || post.featuredImage || post.photo || "",
      }));

      setPosts(normalizedPosts);
    } catch (err) {
      console.error("Error fetching posts:", err);
      setError(err.response?.data?.message || "Unable to load posts.");
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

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
              <PostCard key={post._id} {...post} />
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}

export default AllPosts;
