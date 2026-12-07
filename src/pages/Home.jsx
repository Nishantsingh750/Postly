import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";

import { PostCard } from "../components";
import PlaneField from "../components/PlaneField";
import { BRAND } from "../brand";
import { formatDate } from "../components/PostCard";
import api from "../services/api";

function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const authStatus = useSelector((state) => state.auth.status);
  const user = useSelector((state) => state.auth.userData);

  const navigate = useNavigate();

  // Fetch latest posts
  useEffect(() => {
    let active = true;

    const fetchPosts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/posts");

        const data = response.data;

        const fetchedPosts = Array.isArray(data)
          ? data
          : data.posts || data.data || [];

        const normalizedPosts = fetchedPosts.map((post) => ({
          ...post,
          image:
            post.image ||
            post.imageUrl ||
            post.featuredImage ||
            post.photo ||
            "",
        }));

        if (active) {
          setPosts(normalizedPosts);
        }
      } catch (err) {
        console.error("Unable to load posts:", err);

        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load posts. Please try again.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchPosts();

    return () => {
      active = false;
    };
  }, []);

  // Profile navigation
  const handleProfile = () => {
    if (authStatus && user) {
      navigate("/profile");
    } else {
      navigate("/login");
    }
  };

  // Create post navigation
  const handleAction = () => {
    if (authStatus) {
      navigate("/add-post");
    } else {
      navigate("/signup");
    }
  };

  const delay = (n) => ({
    animationDelay: `${n * 0.12}s`,
  });

  const getPostImage = (post) =>
    post.image || post.imageUrl || post.featuredImage || post.photo || "";

  const getAuthorName = (post) => {
    if (typeof post.user === "object" && post.user !== null) {
      return post.user.name || "Postly member";
    }

    return "Postly member";
  };

  const getPostContent = (content = "") =>
    content
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  return (
    <div className="bg-lav-50 text-ink">
      {/* Hero Section */}
      <section className="relative isolate overflow-hidden border-b border-line bg-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,#efebff,transparent_55%)]" />

        <PlaneField />

        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-20 sm:px-6 lg:pb-32 lg:pt-28">
          <h1
            className="rise max-w-3xl text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl"
            style={delay(0)}
          >
            Post what's on your mind. See who answers.
          </h1>

          <p className="rise mt-6 max-w-xl text-lg text-mute" style={delay(1)}>
            {BRAND} is where your thoughts, photos and ideas find people who
            care. Write your first post in a minute.
          </p>

          <div
            className="rise mt-9 flex flex-wrap items-center gap-4"
            style={delay(2)}
          >
            <button
              onClick={handleAction}
              className="btn-grad rounded-full px-8 py-4 text-base font-semibold"
            >
              {authStatus ? "Create a post" : "Join Postly"}
            </button>

            <Link
              to="/all-posts"
              className="rounded-full border border-line bg-white px-8 py-4 text-base font-semibold transition-colors hover:border-brand hover:text-brand"
            >
              Browse the feed
            </Link>

            {authStatus && (
              <button
                onClick={handleProfile}
                className="rounded-full border border-line bg-white px-8 py-4 text-base font-semibold transition-colors hover:border-brand hover:text-brand"
              >
                My Profile
              </button>
            )}
          </div>

          <p
            className="rise mt-8 hidden text-sm text-mute [@media(hover:hover)]:block"
            style={delay(3)}
          >
            Move your mouse around. The plane follows.
          </p>
        </div>
      </section>

      {/* Feed + Sidebar */}
      <section
        id="feed"
        className="mx-auto grid max-w-7xl scroll-mt-20 gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px]"
      >
        {/* Latest Posts */}
        <div>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight">
                Latest posts
              </h2>

              <p className="mt-1 text-sm text-mute">
                Discover what the Postly community is sharing.
              </p>
            </div>

            <Link
              to="/all-posts"
              className="shrink-0 text-sm font-semibold text-brand hover:underline"
            >
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="space-y-6">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-96 animate-pulse rounded-3xl bg-white"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-line bg-white px-6 py-12 text-center">
              <h3 className="text-lg font-bold">Couldn't load the feed</h3>

              <p className="mt-2 text-sm text-red-500">{error}</p>

              <button
                onClick={() => window.location.reload()}
                className="mt-5 rounded-full bg-violet-600 px-6 py-3 text-sm font-semibold text-white"
              >
                Try again
              </button>
            </div>
          ) : posts.length > 0 ? (
            <div className="mx-auto max-w-2xl space-y-6 lg:mx-0">
              {posts.slice(0, 6).map((post) => (
                <PostCard key={post._id} {...post} />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-lav-200 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-violet-50 text-3xl">
                ✨
              </div>

              <h3 className="mt-5 text-xl font-bold">Your feed starts here</h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-mute">
                There are no published posts yet. Be the first to share
                something with the community.
              </p>

              <button
                onClick={handleAction}
                className="btn-grad mt-6 rounded-full px-6 py-3 text-sm font-semibold"
              >
                Create the first post
              </button>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          {/* Create Post Card */}
          <div className="rounded-3xl bg-gradient-to-br from-[#6a4cff] to-[#312e81] p-6 text-white shadow-lift">
            <h3 className="text-xl font-extrabold">
              {authStatus
                ? `Hey, ${user?.name?.split(" ")[0] || "there"}!`
                : "Join the conversation"}
            </h3>

            <p className="mt-2 text-sm text-white/80">
              {authStatus
                ? "Have something on your mind? Share it with the community."
                : "Create an account to post, like and comment."}
            </p>

            <button
              onClick={handleAction}
              className="mt-5 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-indigo-deep transition-transform hover:-translate-y-0.5"
            >
              {authStatus ? "New post +" : "Sign up free"}
            </button>
          </div>

          {/* Profile Card */}
          {authStatus && (
            <div
              onClick={handleProfile}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  handleProfile();
                }
              }}
              className="cursor-pointer rounded-3xl border border-line bg-white p-5 shadow-card transition hover:-translate-y-1 hover:shadow-lift"
            >
              <h3 className="font-bold">Your account</h3>

              <div className="mt-4 flex items-center gap-3">
                {user?.profilePicture ? (
                  <img
                    src={user.profilePicture}
                    alt={user?.name || "Profile"}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="avatar flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold">
                    {(user?.name || "U").charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="truncate font-bold">
                    {user?.name || "Postly User"}
                  </p>

                  <p className="truncate text-xs text-mute">
                    {user?.email || ""}
                  </p>
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleProfile();
                }}
                className="mt-4 w-full rounded-full bg-lav-50 py-2.5 text-center text-sm font-semibold text-brand transition hover:bg-lav-100"
              >
                View my profile →
              </button>
            </div>
          )}

          {/* Recently Added */}
          {posts.length > 0 && (
            <div className="rounded-3xl border border-line bg-white p-5 shadow-card">
              <h3 className="font-bold">Recently added</h3>

              <ul className="mt-4 space-y-4">
                {posts.slice(0, 5).map((post) => {
                  const image = getPostImage(post);

                  return (
                    <li key={post._id}>
                      <Link
                        to={`/post/${post._id}`}
                        className="group flex gap-3"
                      >
                        {image ? (
                          <img
                            src={image}
                            alt="Post"
                            className="h-14 w-14 shrink-0 rounded-xl object-cover"
                          />
                        ) : (
                          <span className="avatar flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-lg font-bold">
                            {getPostContent(post.content)
                              .charAt(0)
                              .toUpperCase() || "P"}
                          </span>
                        )}

                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold group-hover:text-brand">
                            {getAuthorName(post)}
                          </span>

                          <span className="mt-1 block truncate text-xs text-mute">
                            {getPostContent(post.content) || "New post"}
                          </span>

                          <span className="mt-1 block text-xs text-mute">
                            {formatDate(post.createdAt)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </aside>
      </section>
    </div>
  );
}

export default Home;
  