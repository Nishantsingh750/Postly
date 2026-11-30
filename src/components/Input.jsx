import React, { useId, useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const field =
  "w-full rounded-2xl border border-line bg-white px-4 py-3 text-ink outline-none transition placeholder:text-mute/60 focus:border-brand focus:ring-4 focus:ring-lav-200";

const Input = React.forwardRef(function Input({ label, type = "text", className = "", ...props }, ref) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <div className="w-full">
      {label && (
        <label className="mb-1.5 block text-sm font-semibold" htmlFor={id}>
          {label}
        </label>
      )}
      <div className="relative">
        <input
          type={isPassword && show ? "text" : type}
          className={`${field} ${isPassword ? "pr-12" : ""} ${className}`}
          ref={ref}
          {...props}
          id={id}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-2 text-mute hover:text-brand"
          >
            {show ? <FaEyeSlash size={17} /> : <FaEye size={17} />}
          </button>
        )}
      </div>
    </div>
  );
});

export default Input;
