import React, { useState } from "react";
import appwriteService from "../appwrite/config";

/**
 * Shows a stored file as a photo, or as a video when it isn't an image.
 * Files carry no type in the post record, so we try an image first and
 * fall back to a video player if the browser can't draw it as one.
 */
export default function MediaView({ id, alt = "", className = "", controls = false, src }) {
  const [asVideo, setAsVideo] = useState(false);
  const url = src || (id ? appwriteService.getFileView(id) : null);
  if (!url) return null;

  return asVideo ? (
    <video
      src={url}
      className={className}
      controls={controls}
      muted={!controls}
      playsInline
      preload="metadata"
    />
  ) : (
    <img src={url} alt={alt} loading="lazy" className={className} onError={() => setAsVideo(true)} />
  );
}
