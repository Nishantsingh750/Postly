import React from "react";
import Logo from "./Logo/logo";
import { BRAND, TAGLINE } from "../brand";

/** Shared split layout for login and signup: brand panel on the left, form on the right. */
export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-stretch gap-0 px-4 py-8 sm:px-6 lg:grid-cols-2 lg:py-12">
      <aside className="relative hidden overflow-hidden rounded-l-[2rem] bg-gradient-to-br from-[#6a4cff] to-[#312e81] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3">
          <span className="rounded-2xl bg-white p-1.5"><Logo width="34px" /></span>
          <span className="text-2xl font-extrabold">{BRAND}</span>
        </div>
        <div>
          <h2 className="text-4xl font-extrabold leading-tight">{TAGLINE}</h2>
          <p className="mt-4 max-w-sm text-white/80">
            Write a post, add a photo and share it with people who want to read it.
          </p>
        </div>
        <svg viewBox="0 0 400 120" className="w-full opacity-60" aria-hidden="true">
          <path d="M0 100C80 100 100 30 180 40S300 100 400 10" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" />
        </svg>
      </aside>

      <section className="flex items-center rounded-3xl border border-line bg-white p-6 shadow-card sm:p-10 lg:rounded-l-none lg:rounded-r-[2rem]">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 lg:hidden"><Logo width="44px" /></div>
          <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
          <p className="mt-2 text-mute">{subtitle}</p>
          {children}
        </div>
      </section>
    </div>
  );
}
