import React from "react";
import { BRAND } from "../../brand";

/** Postly mark: a paper plane in a speech bubble. `width` keeps the old prop. */
function Logo({ classname = "", width = "80px" }) {
  return (
    <svg role="img" aria-label={`${BRAND} logo`} viewBox="0 0 48 48" className={classname} style={{ width, height: width }}>
      <defs>
        <linearGradient id="postly-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7c63ff" />
          <stop offset="1" stopColor="#3730a3" />
        </linearGradient>
      </defs>
      <path d="M24 3C12.4 3 4 11 4 21.5c0 5.6 2.6 10.4 6.8 13.6-.2 3.2-1.4 6-3.3 8.2 4.6-.4 8.2-2.1 10.6-4 1.9.5 3.9.7 5.9.7 11.6 0 20-8 20-18.5S35.6 3 24 3Z" fill="url(#postly-g)" />
      <path d="M12 22 35 12 28 33l-5-8Z" fill="#fff" />
      <path d="m23 25 12-13-9 15Z" fill="#c9bfff" />
    </svg>
  );
}
export default Logo;
