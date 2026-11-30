import React from "react";

export default function Button({
  children,
  type = "button",
  bgColor = "btn-grad",
  textColor = "text-white",
  className = "",
  ...props
}) {
  return (
    <button
      type={type}
      className={`rounded-full px-6 py-2.5 text-sm font-semibold disabled:opacity-60 ${bgColor} ${textColor} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
