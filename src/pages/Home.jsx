import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import appwriteService from "../appwrite/config";
import { PostCard } from "../components";
import MediaView from "../components/MediaView";
import PlaneField from "../components/PlaneField";
import { BRAND } from "../brand";
import { formatDate } from "../components/PostCard";

function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const authStatus = useSelector((state) => state.auth.status);
  const navigate = useNavigate();

  useEffect(() => {
    appwriteService
      .getPosts()
      .then((response) => {
        if (response) setPosts(response.documents || []);
      })
      .catch((error) => console.error("Unable to load posts:", error))
      .finally(() => setLoading(false));
  }, []);

  const handleAction = () => navigate(authStatus ? "/add-post" : "/signup");
  const delay = (n) => ({ animationDelay: `${n * 0.12}s` });

  return (
    <div className="bg-lav-50 text-ink">
      {/* Hero: the paper plane flies behind the copy and chases the cursor. */}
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
            <a
              href="/all-posts"
              className="rounded-full border border-line bg-white px-8 py-4 text-base font-semibold transition-colors hover:border-brand hover:text-brand"
            >
              Browse the feed
            </a>
          </div>
          <p
            className="rise mt-8 hidden text-sm text-mute [@media(hover:hover)]:block"
            style={delay(3)}
          >
            Move your mouse around. The plane follows.
          </p>
        </div>
      </section>

      {/* Feed + sidebar */}
      <section
        id="feed"
        className="mx-auto grid max-w-7xl scroll-mt-20 gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px]"
      >
        <div>
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="text-3xl font-extrabold tracking-tight">
              Latest posts
            </h2>
            <Link
              to="/all-posts"
              className="text-sm font-semibold text-brand hover:underline"
            >
              View all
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
          ) : posts.length > 0 ? (
            <div className="mx-auto max-w-2xl space-y-6 lg:mx-0">
              {posts.slice(0, 6).map((post) => (
                <PostCard key={post.$id} {...post} />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-lav-200 bg-white px-6 py-16 text-center">
              <h3 className="text-xl font-bold">Your feed starts here</h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-mute">
                There are no published posts yet. Be the first to share
                something.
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

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl bg-gradient-to-br from-[#6a4cff] to-[#312e81] p-6 text-white shadow-lift">
            <h3 className="text-xl font-extrabold">
              {authStatus ? "Got something to share?" : "Join the conversation"}
            </h3>
            <p className="mt-2 text-sm text-white/80">
              {authStatus
                ? "Add a photo, write a caption and publish."
                : "Create an account to post, like and comment."}
            </p>
            <button
              onClick={handleAction}
              className="mt-5 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-indigo-deep transition-transform hover:-translate-y-0.5"
            >
              {authStatus ? "New post" : "Sign up free"}
            </button>
          </div>

          {posts.length > 0 && (
            <div className="rounded-3xl border border-line bg-white p-5 shadow-card">
              <h3 className="font-bold">Recently added</h3>
              <ul className="mt-3 space-y-3">
                {posts.slice(0, 5).map((p) => (
                  <li key={p.$id}>
                    <Link to={`/post/${p.$id}`} className="group flex gap-3">
                      {p.featuredImage ? (
                        <MediaView
                          id={p.featuredImage}
                          className="h-14 w-14 shrink-0 rounded-xl object-cover"
                        />
                      ) : (
                        <span className="avatar flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-lg font-bold">
                          {p.Title?.charAt(0).toUpperCase()}
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold group-hover:text-brand">
                          {p.Title}
                        </span>
                        <span className="text-xs text-mute">
                          {formatDate(p.$createdAt)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </section>
    </div>
  );
}

export default Home;
