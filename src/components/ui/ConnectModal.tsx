"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Mail, Copy, Check, Send } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "./BrandIcons";
import { PORTFOLIO_PROFILE } from "@/data/portfolio";

interface ConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ConnectModal: React.FC<ConnectModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("");

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_PROFILE.contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleSendMailto = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      senderName
        ? `Hello Josvita — from ${senderName}`
        : "Hello Josvita — Let's Connect"
    );
    const body = encodeURIComponent(
      message ||
        "Hi Josvita,\n\nI explored your 3D portfolio and would love to connect!"
    );
    window.location.href = `mailto:${PORTFOLIO_PROFILE.contact.email}?subject=${subject}&body=${body}`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="connect-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B140E]/75 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.26 }}
            onClick={(e) => e.stopPropagation()}
            className="hud-panel relative w-full max-w-lg rounded-md p-6 sm:p-8 text-[#F6F1E7]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close connect dialog"
              className="absolute top-5 right-5 rounded-full border border-white/15 bg-white/5 p-2 text-[#D8D1C2] transition hover:border-[#DFBE7F]/50 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <p className="text-xs font-semibold tracking-[0.22em] text-[#9CC7A5] uppercase">
              Let&apos;s Connect
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#FAF6EE]">
              {PORTFOLIO_PROFILE.outro.subheadline}
            </h2>
            <p className="mt-2 text-sm text-[#D8D1C2]">
              Open to software engineering internships, full-stack opportunities, and meaningful collaborative builds.
            </p>

            {/* Direct Contact Channels */}
            <div className="mt-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5">
                <a
                  href={`mailto:${PORTFOLIO_PROFILE.contact.email}`}
                  className="flex items-center gap-2.5 text-sm text-[#FAF6EE] hover:text-[#DFBE7F] truncate"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#9CC7A5]" />
                  <span className="truncate">{PORTFOLIO_PROFILE.contact.email}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[11px] text-[#D8D1C2] transition hover:border-[#DFBE7F]/50 hover:text-white"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-[#9CC7A5]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={PORTFOLIO_PROFILE.contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-[#FAF6EE] transition hover:border-[#9CC7A5]/50 hover:bg-white/[0.08]"
                >
                  <LinkedInIcon className="h-4 w-4 text-[#9CC7A5]" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={PORTFOLIO_PROFILE.contact.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-[#FAF6EE] transition hover:border-[#DFBE7F]/50 hover:bg-white/[0.08]"
                >
                  <GitHubIcon className="h-4 w-4 text-[#DFBE7F]" />
                  <span>GitHub</span>
                </a>
              </div>
            </div>

            {/* Quick Note Composer */}
            <form onSubmit={handleSendMailto} className="mt-5 space-y-3 border-t border-white/10 pt-5">
              <input
                type="text"
                placeholder="Your name or team"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#101C15]/70 px-3.5 py-2.5 text-sm text-[#FAF6EE] placeholder-[#B4B0A2]/60 focus:border-[#9CC7A5] focus:outline-none"
              />
              <textarea
                rows={3}
                placeholder="Write a brief note..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#101C15]/70 px-3.5 py-2.5 text-sm text-[#FAF6EE] placeholder-[#B4B0A2]/60 focus:border-[#9CC7A5] focus:outline-none"
              />
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#DFBE7F] px-5 py-2.5 text-xs font-semibold text-[#15241B] transition hover:bg-[#ebd099]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Compose Email to Josvita</span>
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
