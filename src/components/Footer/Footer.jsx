import React from "react";
import { FaLinkedin, FaInstagram, FaGithub, FaCode } from "react-icons/fa";
import Logo from "../Logo/logo";
import { BRAND, TAGLINE } from "../../brand";

const links = [
  { href: "https://www.linkedin.com/in/nishant-singh-529441237/", label: "LinkedIn", Icon: FaLinkedin },
  { href: "https://www.instagram.com/nishant_rajput750/", label: "Instagram", Icon: FaInstagram },
  { href: "https://github.com/Nishantsingh750", label: "GitHub", Icon: FaGithub },
  { href: "https://leetcode.com/u/nishantsingh7508/", label: "LeetCode", Icon: FaCode },
];

function Footer() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-center gap-3">
          <Logo width="40px" />
          <div>
            <p className="text-lg font-extrabold leading-none">{BRAND}</p>
            <p className="mt-1 text-sm text-mute">{TAGLINE} Built by Nishant Singh Rajput.</p>
          </div>
        </div>
        <div className="flex gap-2">
          {links.map(({ href, label, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-lav-100 text-brand transition-colors hover:bg-brand hover:text-white"
            >
              <Icon size={18} />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

export default Footer;
