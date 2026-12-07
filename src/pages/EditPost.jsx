import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Container } from "../components";
import api from "../services/api";

function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchPost = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/posts");

        const data = response.data;
        const posts = Array.isArray(data)
          ? data
          : data.posts || data.data || data.docs || [];

        console.log("Post ID from URL:", id);
        console.log("Posts received:", posts);

        const post = posts.find((item) => String(item._id) === String(id));

        if (!post) {
          throw new Error(
            "Post not found in the posts response. Check the browser console.",
          );
        }

        if (active) {
          setContent(post.content || "");

          const imageUrl =
            post.image ||
            post.imageUrl ||
            post.featuredImage ||
            post.photo ||
            "";

          setPreview(imageUrl);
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

  const handleImageChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    if (preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }

    setImage(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim()) {
      setError("Post content cannot be empty.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const formData = new FormData();
      formData.append("content", content);

      if (image) {
        formData.append("image", image);
      }

      const response = await api.put(`/posts/${id}`, formData);

      console.log("Updated post:", response.data);

      navigate("/");
    } catch (err) {
      console.error("Update post error:", err.response?.data || err);

      setError(err.response?.data?.message || "Unable to update post.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-mute">Loading post...</div>;
  }

  return (
    <div className="min-h-screen bg-lav-50 py-10">
      <Container>
        <div className="mx-auto max-w-xl rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
          <h1 className="text-2xl font-extrabold">Edit your post</h1>

          <p className="mb-6 mt-2 text-sm text-mute">
            Update your caption or change your image.
          </p>

          {error && (
            <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Caption
              </label>

              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={6}
                className="w-full rounded-2xl border border-line bg-lav-50 p-4 text-sm outline-none focus:border-brand"
              />
            </div>

            {preview && (
              <div>
                <p className="mb-2 text-sm font-semibold">Current image</p>

                <img
                  src={preview}
                  alt="Post preview"
                  onError={() =>
                    console.error("Could not load image:", preview)
                  }
                  className="max-h-80 w-full rounded-2xl bg-lav-50 object-contain"
                />
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Change image (optional)
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="block w-full text-sm"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => navigate("/")}
                className="flex-1 rounded-full border border-line px-5 py-3 text-sm font-semibold"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="btn-grad flex-1 rounded-full px-5 py-3 text-sm font-semibold disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </Container>
    </div>
  );
}

export default EditPost;
