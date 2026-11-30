import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login as authLogin } from "../Store/authSlice";
import { Button, Input } from ".";
import AuthShell from "./AuthShell";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { register, handleSubmit } = useForm();
  const [error, setError] = useState("");

  const login = async (data) => {
    setError("");

    try {
      const response = await api.post("/auth/login", data);

      const { token, user } = response.data;

      localStorage.setItem("token", token);
      dispatch(authLogin(user));
      navigate("/");
    } catch (error) {
      setError(
        error.response?.data?.message || error.message || "Login failed",
      );
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle={
        <>
          New to Postly?{" "}
          <Link
            to="/signup"
            className="font-semibold text-brand hover:underline"
          >
            Create an account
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

      <form onSubmit={handleSubmit(login)} className="mt-8 space-y-5">
        <Input
          label="Email"
          placeholder="you@example.com"
          type="email"
          {...register("email", {
            required: "Email is required",
          })}
        />

        <Input
          label="Password"
          type="password"
          placeholder="Your password"
          {...register("password", {
            required: "Password is required",
          })}
        />

        <Button type="submit" className="w-full py-3.5 text-base">
          Log in
        </Button>
      </form>
    </AuthShell>
  );
}

export default Login;
