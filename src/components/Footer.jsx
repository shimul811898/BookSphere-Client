"use client";
import React, { useState } from "react";
import Link from "next/link";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaTwitter,
  FaCheckCircle,
} from "react-icons/fa";

const Footer = () => {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState(null);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setSending(true);
    setStatus(null);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      let res;
      try {
        res = await fetch(`${apiUrl}/contact`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, message: "Newsletter / Library Updates Subscription" }),
        });
      } catch {
        res = await fetch("http://localhost:5001/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, message: "Newsletter / Library Updates Subscription" }),
        });
      }

      if (res.ok) {
        setStatus({ type: "success", text: "Subscribed successfully!" });
        setEmail("");
        setTimeout(() => setStatus(null), 4000);
      } else {
        setStatus({ type: "error", text: "Could not subscribe. Try again." });
      }
    } catch {
      setStatus({ type: "error", text: "Server unavailable right now." });
    } finally {
      setSending(false);
    }
  };

  const quickLinks = [
    { label: "Home", href: "/" },
    { label: "Books Item", href: "/books" },
    { label: "Dashboard", href: "/dashboard" },
    { label: "Login", href: "/login" },
  ];

  const services = [
    "Free Book Borrowing",
    "Top Rated Collection",
    "Return & Star Rating",
    "Personal Member Dashboard",
  ];

  return (
    <footer className="w-full mt-auto relative bg-gradient-to-b from-purple-50/70 via-white/80 to-slate-100/90 backdrop-blur-2xl text-slate-800 rounded-t-[32px] sm:rounded-t-[48px] overflow-hidden border-t border-white/80 shadow-[0_-12px_40px_rgba(147,51,234,0.06)]">
      <div className="absolute top-0 left-1/4 w-[400px] h-[400px] bg-purple-300/20 blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-indigo-300/20 blur-[100px] rounded-full pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-10 lg:px-16 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          
          {/* Brand Info */}
          <div className="space-y-6">
            <div>
              <Link href="/" className="inline-block">
                <h2 className="text-3xl font-black tracking-tight text-slate-900">
                  Book
                  <span className="bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-500 bg-clip-text text-transparent">
                    Sphere
                  </span>
                </h2>
              </Link>
            </div>

            <p className="text-slate-500 leading-relaxed text-sm font-medium max-w-sm">
              Your modern digital library sanctuary. Discover curated books, borrow freely with flexible return dates, and share ratings with fellow readers.
            </p>

            <div className="flex items-center gap-3.5 pt-2">
              {[
                { icon: <FaFacebookF />, href: "#" },
                { icon: <FaInstagram />, href: "#" },
                { icon: <FaTwitter />, href: "#" },
                { icon: <FaLinkedinIn />, href: "#" },
              ].map((social, index) => (
                <Link
                  key={index}
                  href={social.href}
                  className="w-10 h-10 rounded-xl bg-white/70 backdrop-blur-md text-slate-600 border border-white/80 hover:border-transparent hover:bg-gradient-to-r hover:from-purple-600 hover:to-indigo-500 hover:text-white hover:-translate-y-1 shadow-sm hover:shadow-[0_8px_20px_rgba(147,51,234,0.25)] flex items-center justify-center transition-all duration-300"
                >
                  {social.icon}
                </Link>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-6 relative inline-block">
              Quick Links
              <span className="absolute bottom-[-6px] left-0 w-8 h-1 bg-purple-600 rounded-full" />
            </h3>

            <ul className="space-y-4 text-slate-500 font-semibold text-sm">
              {quickLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="hover:text-purple-600 transition-colors duration-200 flex items-center gap-1 group"
                  >
                    <span className="w-0 h-[2px] bg-purple-600 transition-all duration-200 group-hover:w-2" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-6 relative inline-block">
              Services
              <span className="absolute bottom-[-6px] left-0 w-8 h-1 bg-purple-600 rounded-full" />
            </h3>

            <ul className="space-y-4 text-slate-500 font-semibold text-sm">
              {services.map((service, idx) => (
                <li key={idx} className="flex items-center gap-2 group cursor-default">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 group-hover:scale-150 transition-transform duration-200" />
                  <span className="group-hover:text-slate-800 transition-colors duration-200">
                    {service}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Glass Newsletter Form */}
          <div className="bg-white/50 backdrop-blur-xl border border-white/80 rounded-3xl p-6 shadow-[0_8px_32px_rgba(147,51,234,0.08)]">
            <h3 className="text-lg font-bold text-slate-900 mb-5 relative inline-block">
              Newsletter
              <span className="absolute bottom-[-6px] left-0 w-8 h-1 bg-purple-600 rounded-full" />
            </h3>

            <p className="text-slate-500 text-xs leading-relaxed mb-4 font-medium">
              Subscribe to get new book arrivals and library updates.
            </p>

            {status && (
              <div
                className={`mb-3 p-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
                  status.type === "success"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-red-50 text-red-600 border border-red-200"
                }`}
              >
                {status.type === "success" && <FaCheckCircle className="w-3.5 h-3.5 shrink-0" />}
                <span>{status.text}</span>
              </div>
            )}

            <form onSubmit={handleSubscribe} className="space-y-3">
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full px-4 py-3 rounded-2xl bg-white/75 backdrop-blur-md border border-white focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 text-slate-800 placeholder:text-slate-400 font-medium text-sm transition-all shadow-sm"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-500 text-white font-bold text-sm shadow-[0_4px_15px_rgba(147,51,234,0.2)] hover:shadow-[0_8px_25px_rgba(147,51,234,0.3)] hover:opacity-95 active:scale-[0.98] transition-all duration-300 cursor-pointer disabled:opacity-50"
              >
                {sending ? "Subscribing..." : "Subscribe"}
              </button>
            </form>
          </div>
        </div>

        <div className="border-t border-purple-200/50 mt-14 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-slate-400">
          <p>&copy; 2026 BookSphere. All Rights Reserved.</p>

          <div className="flex items-center gap-6">
            <Link href="/books" className="hover:text-purple-600 transition-colors">
              Library Catalog
            </Link>
            <Link href="/dashboard" className="hover:text-purple-600 transition-colors">
              Member Dashboard
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
