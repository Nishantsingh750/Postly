import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaCalendarAlt, FaCamera } from "react-icons/fa";
import api from "../services/api";
import { PostCard } from "../components";

function PublicProfile() {
  const { id } = useParams();

  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const [userResponse, postsResponse] = await Promise.all([
          api.get(`/users/${id}`),
          api.get("/posts"),
        ]);

        if (!active) return;

        const profileUser = userResponse.data.user || userResponse.data;

        const allPosts = Array.isArray(postsResponse.data)
          ? postsResponse.data
          : postsResponse.data.posts || [];

        setUser(profileUser);

        const userPosts = allPosts.filter((post) => {
          const author = post.user || post.author || post.createdBy;
          const authorId =
            typeof author === "string" ? author : author?._id || author?.id;

          return String(authorId) === String(id);
        });

        setPosts(userPosts);
      } catch (err) {
        console.error("Public profile error:", err);

        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load this user's profile.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProfile();

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="font-semibold text-purple-600">Loading profile...</p>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
        <h2 className="text-2xl font-bold text-gray-800">
          Profile unavailable
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          {error || "This user could not be found."}
        </p>
        <Link
          to="/"
          className="mt-4 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const username =
    user.username ||
    user.name?.toLowerCase().replace(/\s+/g, "") ||
    "postlyuser";

  const bio = user.bio || "Sharing moments, thoughts and stories.";

  const joinedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })
    : "";

  return (
    <div className="min-h-screen bg-[#f8f6ff] px-3 py-4 sm:px-6 sm:py-6">
      <div className="mx-auto max-w-4xl">
        {/* Compact Profile */}
        <section className="rounded-2xl border border-purple-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-4 sm:gap-6">
            {/* Profile Picture */}
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-[3px] border-purple-100 bg-purple-100 sm:h-28 sm:w-28">
              {user.profilePicture ? (
                <img
                  src={user.profilePicture}
                  alt={user.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-3xl font-bold text-purple-600 sm:text-4xl">
                  {user.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
              )}
            </div>

            {/* Name and Username */}
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-xl font-extrabold text-gray-900 sm:text-2xl">
                {user.name}
              </h1>

              <p className="mt-0.5 text-sm font-medium text-purple-600">
                @{username}
              </p>

              {joinedDate && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-400">
                  <FaCalendarAlt />
                  Joined {joinedDate}
                </p>
              )}
            </div>
          </div>

          {/* Bio */}
          <p className="mt-4 text-sm leading-6 text-gray-600">{bio}</p>

          {/* Statistics */}
          <div className="mt-5 grid grid-cols-3 border-t border-purple-100 pt-4">
            <div className="text-center">
              <p className="text-xl font-extrabold text-gray-900">
                {posts.length}
              </p>
              <p className="text-xs text-gray-500">Posts</p>
            </div>

            <div className="border-x border-purple-100 text-center">
              <p className="text-xl font-extrabold text-gray-900">
                {user.followers?.length || 0}
              </p>
              <p className="text-xs text-gray-500">Followers</p>
            </div>

            <div className="text-center">
              <p className="text-xl font-extrabold text-gray-900">
                {user.following?.length || 0}
              </p>
              <p className="text-xs text-gray-500">Following</p>
            </div>
          </div>
        </section>

        {/* Posts */}
        <section className="mt-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-gray-900">Posts</h2>
              <p className="text-xs text-gray-500">
                What {user.name} has shared
              </p>
            </div>

            <span className="rounded-full bg-purple-100 px-3 py-1.5 text-xs font-semibold text-purple-700">
              {posts.length} {posts.length === 1 ? "Post" : "Posts"}
            </span>
          </div>

          {posts.length === 0 ? (
            <div className="rounded-2xl border border-purple-100 bg-white px-4 py-10 text-center">
              <FaCamera className="mx-auto text-3xl text-purple-300" />

              <h3 className="mt-3 font-bold text-gray-800">No posts yet</h3>

              <p className="mt-1 text-sm text-gray-500">
                {user.name} hasn't shared anything yet.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => (
                <PostCard key={post._id} {...post} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default PublicProfile;
