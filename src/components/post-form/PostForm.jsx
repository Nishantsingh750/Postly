import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { FaRegImage, FaRegPaperPlane, FaTimes } from "react-icons/fa";

import api from "../../services/api";
import { htmlToText, textToHtml, titleFromText } from "../../utils/text";

const ACCEPT = "image/png,image/jpeg,image/gif,image/webp";
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

export default function PostForm({ post }) {
  const navigate = useNavigate();
  const userData = useSelector((state) => state.auth.userData);

  const [text, setText] = useState(() => htmlToText(post?.content));
  const [title, setTitle] = useState(post?.Title || "");
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const box = useRef(null);
  const picker = useRef(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;

    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 128)}px`;
  }, [text]);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  const existingImage = post?.image || post?.featuredImage || "";
  const hasMedia = Boolean(file || existingImage);
  const canPost = (text.trim().length > 0 || hasMedia) && !busy;
  const name = userData?.name || "You";

  const pick = (selectedFile) => {
    if (!selectedFile) return;

    if (!ACCEPT.split(",").includes(selectedFile.type)) {
      setError("Please choose a PNG, JPG, GIF, or WEBP image.");
      return;
    }

    if (selectedFile.size > MAX_IMAGE_SIZE) {
      setError("Image size must be less than 10 MB.");
      return;
    }

    setError("");
    setFile(selectedFile);

    console.log("Selected image:", {
      name: selectedFile.name,
      type: selectedFile.type,
      size: selectedFile.size,
    });
  };

  const submit = async (e) => {
    e.preventDefault();

    if (!canPost) return;

    setBusy(true);
    setError("");

    try {
      const formData = new FormData();

      const finalTitle = title.trim() || titleFromText(text) || "Untitled post";

      formData.append("content", textToHtml(text));

      // Attach selected image
      if (file) {
        formData.append("image", file);
      }

      // Debugging: check what is being sent
      console.log("Submitting post...");
      console.log("Content:", formData.get("content"));
      console.log("Image:", formData.get("image"));
      console.log("Image file:", file);

      let response;

      if (post) {
        response = await api.put(`/posts/${post._id}`, formData);
      } else {
        response = await api.post("/posts", formData);
      }

      console.log("Backend response:", response.data);

      const savedPost = response.data.post;

      if (!savedPost?._id) {
        throw new Error("Post was saved but its ID was not returned.");
      }

      if (file && !savedPost.image) {
        console.error(
          "WARNING: Image was selected but backend returned no image URL.",
        );
      }

      setSent(true);

      setTimeout(() => {
        navigate(`/post/${savedPost._id}`);
      }, 700);
    } catch (err) {
      console.error("Post error:", err);
      console.error("Backend error response:", err.response?.data);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Couldn't post that. Please try again.",
      );

      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight">
        {post ? "Edit post" : "New post"}
      </h1>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          pick(e.dataTransfer.files?.[0]);
        }}
        className={`rounded-3xl border bg-white p-5 shadow-card transition-all duration-200 sm:p-6 ${
          dragging
            ? "-translate-y-0.5 border-brand ring-4 ring-lav-200"
            : "border-line"
        }`}
      >
        <div className="flex gap-4">
          <span className="avatar flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-bold">
            {name.charAt(0).toUpperCase()}
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{name}</p>

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Add a title (optional)"
              maxLength={120}
              className="mt-1 w-full bg-transparent text-lg font-bold outline-none placeholder:font-medium placeholder:text-mute/60"
            />

            <textarea
              ref={box}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="What's on your mind?"
              rows={4}
              autoFocus
              className="mt-1 block w-full resize-none bg-transparent text-base leading-relaxed outline-none placeholder:text-mute/60"
            />

            {hasMedia && (
              <div className="media-in relative mt-3 overflow-hidden rounded-2xl bg-lav-100">
                <img
                  src={previewUrl || existingImage}
                  alt="Post preview"
                  className="max-h-96 w-full object-contain"
                />

                {file && (
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    aria-label="Remove selected image"
                    className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-ink/70 text-white transition-colors hover:bg-ink"
                  >
                    <FaTimes size={13} />
                  </button>
                )}
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="mt-3 rounded-2xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700"
              >
                {error}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4">
          <button
            type="button"
            onClick={() => picker.current?.click()}
            className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-brand transition-colors hover:bg-lav-100"
          >
            <FaRegImage size={18} />
            {hasMedia ? "Change photo" : "Add photo"}
          </button>

          <input
            ref={picker}
            type="file"
            accept={ACCEPT}
            className="sr-only"
            onChange={(e) => {
              pick(e.target.files?.[0]);
              e.target.value = "";
            }}
          />

          <button
            type="submit"
            disabled={!canPost}
            className="btn-grad ml-auto flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
          >
            <span className={`inline-flex ${sent ? "plane-launch" : ""}`}>
              <FaRegPaperPlane size={15} />
            </span>

            {sent ? "Posted" : busy ? "Posting..." : post ? "Save" : "Post"}
          </button>
        </div>
      </div>

      <p className="mt-3 text-center text-xs text-mute">
        You can also drop a photo anywhere on the box.
      </p>
    </form>
  );
}
