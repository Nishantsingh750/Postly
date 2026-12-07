import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { FaCamera, FaEdit, FaUser } from "react-icons/fa";
import api from "../services/api";

function Profile() {
  const user = useSelector((state) => state.auth.userData);

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [profilePreview, setProfilePreview] = useState("");
  const fileInputRef = useRef(null);

  const userId = user?._id || user?.id;

  const userName = user?.name || "Postly User";
  const userEmail = user?.email || "";

  const profilePicture =
    profilePreview ||
    user?.profilePicture ||
    user?.avatar ||
    user?.profileImage ||
    "";

    useEffect(() => {
      const fetchProfile = async () => {
        try {
          const response = await api.get("/auth/profile");

          const currentUser = response.data.user;

          if (currentUser?.profilePicture) {
            setProfilePreview(currentUser.profilePicture);
          }
        } catch (error) {
          console.error("Unable to fetch profile:", error);
        }
      };

      fetchProfile();
    }, []);

  useEffect(() => {
    let active = true;

    const fetchUserPosts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/posts");
        const data = response.data;

        const allPosts = Array.isArray(data)
          ? data
          : data.posts || data.data || [];

        const myPosts = allPosts.filter((post) => {
          const postUserId =
            typeof post.user === "string"
              ? post.user
              : post.user?._id || post.user?.id;

          return String(postUserId) === String(userId);
        });

        if (active) setPosts(myPosts);
      } catch (err) {
        console.error("Profile posts error:", err);

        if (active) {
          setError(err.response?.data?.message || "Unable to load your posts.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    if (userId) {
      fetchUserPosts();
    } else {
      setLoading(false);
      setError("Please log in to view your profile.");
    }

    return () => {
      active = false;
    };
  }, [userId]);

  // Select profile picture

const handlePictureChange = async (event) => {
  const file = event.target.files?.[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please select a valid image.");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    alert("Image size must be less than 5MB.");
    return;
  }

  try {
    const formData = new FormData();

    formData.append("profilePicture", file);

    const response = await api.put("/auth/profile-picture", formData);

    const updatedUser = response.data.user;

    // Update the displayed image immediately
    setProfilePreview(updatedUser.profilePicture);

    // Update Redux if your auth slice provides
    // an action for updating userData.

    alert("Profile picture updated successfully!");
  } catch (error) {
    console.error(
      "Profile picture upload error:",
      error.response?.data || error,
    );

    alert(error.response?.data?.message || "Unable to upload profile picture.");
  } finally {
    // Allow selecting the same image again
    event.target.value = "";
  }
};


  const totalLikes = posts.reduce(
    (total, post) => total + (post.likes?.length || 0),
    0,
  );

  const totalFollowers = user?.followers?.length || 0;
  const totalFollowing = user?.following?.length || 0;

  const getImage = (post) =>
    post.image || post.imageUrl || post.featuredImage || post.photo || "";

  const getContent = (content = "") =>
    content
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  const formatPostDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-lav-50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-5xl">
        {/* Profile Header */}
        <section className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            {/* Profile Picture */}
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <div className="relative">
                {profilePicture ? (
                  <img
                    src={profilePicture}
                    alt={userName}
                    className="h-32 w-32 rounded-full border-4 border-violet-100 object-cover shadow-md sm:h-36 sm:w-36"
                  />
                ) : (
                  <div className="flex h-32 w-32 items-center justify-center rounded-full border-4 border-violet-100 bg-violet-100 text-5xl font-extrabold text-violet-600 shadow-md sm:h-36 sm:w-36">
                    {userName.charAt(0).toUpperCase()}
                  </div>
                )}

                {/* Camera Button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-violet-600 text-white shadow-md transition hover:bg-violet-700"
                  title="Change profile picture"
                >
                  <FaCamera size={15} />
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePictureChange}
                />
              </div>

              {/* User Details */}
              <div className="text-center sm:text-left">
                <h1 className="text-3xl font-extrabold text-gray-900">
                  {userName}
                </h1>

                <p className="mt-1 text-sm text-gray-500">{userEmail}</p>

                <p className="mt-3 text-sm text-gray-600">
                  Welcome to my Postly profile!
                </p>
              </div>
            </div>

            {/* Edit Profile */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-violet-200 px-6 py-3 text-sm font-bold text-violet-600 transition hover:bg-violet-50"
            >
              <FaEdit />
              Edit Profile Picture
            </button>
          </div>

          {/* Statistics */}
          <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl bg-violet-50 p-5 text-center">
              <p className="text-2xl font-extrabold text-violet-700">
                {posts.length}
              </p>
              <p className="mt-1 text-xs font-semibold text-gray-500">Posts</p>
            </div>

            <div className="rounded-2xl bg-pink-50 p-5 text-center">
              <p className="text-2xl font-extrabold text-pink-600">
                {totalFollowers}
              </p>
              <p className="mt-1 text-xs font-semibold text-gray-500">
                Followers
              </p>
            </div>

            <div className="rounded-2xl bg-blue-50 p-5 text-center">
              <p className="text-2xl font-extrabold text-blue-600">
                {totalFollowing}
              </p>
              <p className="mt-1 text-xs font-semibold text-gray-500">
                Following
              </p>
            </div>

            <div className="rounded-2xl bg-orange-50 p-5 text-center">
              <p className="text-2xl font-extrabold text-orange-600">
                {totalLikes}
              </p>
              <p className="mt-1 text-xs font-semibold text-gray-500">
                Total Likes
              </p>
            </div>
          </div>
        </section>

        {/* My Posts */}
        <section className="mt-10">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-gray-900">
                My Posts
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                All the stories you've shared on Postly.
              </p>
            </div>

            <Link
              to="/all-posts"
              className="text-sm font-semibold text-violet-600 hover:underline"
            >
              Explore posts →
            </Link>
          </div>

          {loading ? (
            <div className="rounded-3xl bg-white p-12 text-center shadow-card">
              <p className="text-gray-500">Loading your posts...</p>
            </div>
          ) : error ? (
            <div className="rounded-3xl bg-white p-10 text-center shadow-card">
              <p className="text-sm text-red-500">{error}</p>
            </div>
          ) : posts.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-violet-200 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-violet-50 text-3xl">
                ✨
              </div>

              <h3 className="mt-5 text-xl font-bold text-gray-900">
                Your story starts here!
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
                You haven't shared any posts yet. Create your first post and let
                the community see what you're thinking.
              </p>

              <Link
                to="/add-post"
                className="mt-6 inline-flex rounded-full bg-violet-600 px-7 py-3 font-semibold text-white transition hover:bg-violet-700"
              >
                Create your first post
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => {
                const image = getImage(post);

                return (
                  <Link
                    key={post._id}
                    to={`/post/${post._id}`}
                    className="group overflow-hidden rounded-2xl border border-line bg-white shadow-card transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    {image ? (
                      <img
                        src={image}
                        alt="Post"
                        className="h-56 w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="flex h-56 items-center justify-center bg-gradient-to-br from-violet-100 to-pink-100 text-5xl">
                        ✨
                      </div>
                    )}

                    <div className="p-5">
                      <p className="line-clamp-3 text-sm leading-relaxed text-gray-700">
                        {getContent(post.content) || "Shared a new post"}
                      </p>

                      <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                        <span className="text-xs text-gray-400">
                          {formatPostDate(post.createdAt)}
                        </span>

                        <span className="text-xs font-semibold text-violet-600">
                          ♥ {post.likes?.length || 0} likes
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Profile;
