import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import appwriteService from "../appwrite/config";
import { Button } from "../components";
import MediaView from "../components/MediaView";
import PostActions from "../components/PostActions";
import { formatDate } from "../components/PostCard";
import parse from "html-react-parser";
import { useSelector } from "react-redux";

export default function Post() {
  const [post, setPost] = useState(null);
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState([]);
  const { slug } = useParams();
  const navigate = useNavigate();
  const userData = useSelector((state) => state.auth.userData);
  const authStatus = useSelector((state) => state.auth.status);
  const isAuthor = post && userData ? post.userId === userData.$id : false;

  useEffect(() => {
    if (slug) {
      appwriteService.getPost(slug).then((post) => {
        if (post) setPost(post);
        else navigate("/");
      });
    } else navigate("/");
  }, [slug, navigate]);

  const deletePost = () => {
    appwriteService.deletePost(post.$id).then((status) => {
      if (status) {
        appwriteService.deleteFile(post.featuredImage);
        navigate("/");
      }
    });
  };

  const addComment = (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setComments((c) => [{ id: Date.now(), text: comment.trim(), name: userData?.name || "You" }, ...c]);
    setComment("");
  };

  const authorName = post?.userName || (isAuthor && userData?.name) || "Postly member";

  return post ? (
    <div className="bg-lav-50 px-4 py-10 sm:px-6">
      <article className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-line bg-white shadow-card">
        <div className="flex items-center gap-3 p-6 pb-4">
          <span className="avatar flex h-12 w-12 items-center justify-center rounded-full font-bold">
            {authorName.charAt(0).toUpperCase()}
          </span>
          <div className="leading-tight">
            <p className="font-semibold">{authorName}</p>
            <p className="text-sm text-mute">{formatDate(post.$createdAt)}</p>
          </div>
          {isAuthor && (
            <div className="ml-auto flex gap-2">
              <Link to={`/edit-post/${post.$id}`}>
                <Button bgColor="bg-lav-100" textColor="text-brand" className="hover:bg-lav-200">Edit</Button>
              </Link>
              <Button bgColor="bg-rose-50" textColor="text-rose-700" className="hover:bg-rose-100" onClick={deletePost}>
                Delete
              </Button>
            </div>
          )}
        </div>

        {post.featuredImage && (
          <MediaView id={post.featuredImage} alt={post.Title} controls className="max-h-[75vh] w-full bg-black/5 object-contain" />
        )}

        <div className="px-3 pt-2"><PostActions postId={post.$id} size="lg" /></div>

        <div className="px-6 pb-8 pt-4">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{post.Title}</h1>
          <div className="post-body mt-5 text-ink/90">{parse(post.content)}</div>
        </div>

        <section id="comments" className="scroll-mt-20 border-t border-line bg-lav-50/60 p-6">
          <h2 className="text-lg font-bold">Comments</h2>
          {authStatus ? (
            <form onSubmit={addComment} className="mt-4 flex gap-3">
              <input
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add a comment"
                className="min-w-0 flex-1 rounded-full border border-line bg-white px-5 py-3 outline-none focus:border-brand focus:ring-4 focus:ring-lav-200"
              />
              <Button type="submit" disabled={!comment.trim()}>Post</Button>
            </form>
          ) : (
            <p className="mt-3 text-sm text-mute">
              <Link to="/login" className="font-semibold text-brand hover:underline">Log in</Link> to join the conversation.
            </p>
          )}
          <p className="mt-3 text-xs text-mute">Comments are shown on this screen only for now and are not saved yet.</p>
          <ul className="mt-4 space-y-3">
            {comments.map((c) => (
              <li key={c.id} className="rounded-2xl bg-white px-4 py-3 shadow-card">
                <p className="text-sm font-semibold">{c.name}</p>
                <p className="text-sm">{c.text}</p>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  ) : null;
}
