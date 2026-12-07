import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";

import { Input, Button } from "../components";
import AuthShell from "../components/AuthShell";
import api from "../services/api";
import { login } from "../Store/authSlice.js";

function Signup() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const create = async (data) => {
    try {
      setError("");
      setLoading(true);

      const response = await api.post("/auth/register", {
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        password: data.password,
      });

      if (response.status === 201) {
        // Register successful. Now log in to obtain a JWT.
        const loginResponse = await api.post("/auth/login", {
          email: data.email.trim().toLowerCase(),
          password: data.password,
        });

        const { token, user } = loginResponse.data;

        localStorage.setItem("token", token);

        dispatch(login(user));

        navigate("/");
      }
    } catch (err) {
      console.error("Signup error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to create account. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle={
        <>
          Already on Postly?{" "}
          <Link
            to="/login"
            className="font-semibold text-brand hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      {error && (
        <p
          role="alert"
          className="mt-5 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit(create)} className="mt-8 space-y-5">
        <div>
          <Input
            label="Full name"
            placeholder="Your name"
            {...register("name", {
              required: "Please enter your name",
              minLength: {
                value: 2,
                message: "Name must contain at least 2 characters",
              },
            })}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
          )}
        </div>

        <div>
          <Input
            label="Email"
            placeholder="you@example.com"
            type="email"
            {...register("email", {
              required: "Please enter your email",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Please enter a valid email address",
              },
            })}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
          )}
        </div>

        <div>
          <Input
            label="Password"
            type="password"
            placeholder="Choose a password"
            {...register("password", {
              required: "Please enter a password",
              minLength: {
                value: 6,
                message: "Password must be at least 6 characters",
              },
            })}
          />
          {errors.password && (
            <p className="mt-1 text-xs text-red-500">
              {errors.password.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 text-base"
        >
          {loading ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthShell>
  );
}

export default Signup;
