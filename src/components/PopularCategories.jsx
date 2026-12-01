import React from "react";
import Link from "next/link";
import { FaCode, FaLightbulb, FaBookOpen, FaLandmark } from "react-icons/fa";

const categories = [
  {
    name: "Programming",
    subtitle: "Software, coding & tech guides",
    icon: FaCode,
    cardClass: "bg-blue-50/75 border-blue-100/90 hover:border-blue-200 hover:bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    name: "Self-Help",
    subtitle: "Habits, focus & personal growth",
    icon: FaLightbulb,
    cardClass: "bg-amber-50/75 border-amber-100/90 hover:border-amber-200 hover:bg-amber-50",
    iconColor: "text-amber-500",
  },
  {
    name: "Fiction",
    subtitle: "Classic novels & timeless stories",
    icon: FaBookOpen,
    cardClass: "bg-purple-50/75 border-purple-100/90 hover:border-purple-200 hover:bg-purple-50",
    iconColor: "text-purple-600",
  },
  {
    name: "History",
    subtitle: "Civilization, history & knowledge",
    icon: FaLandmark,
    cardClass: "bg-cyan-50/75 border-cyan-100/90 hover:border-cyan-200 hover:bg-cyan-50",
    iconColor: "text-cyan-600",
  },
];

export default function PopularCategories() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-10 lg:px-16 py-12 sm:py-16 space-y-8 sm:space-y-10">
      {/* Header matching reference image */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="inline-block px-4 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs font-bold">
          Browse by Category
        </span>

        <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Popular{" "}
          <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Categories
          </span>
        </h2>

        <p className="text-slate-500 text-sm">
          Click on your preferred category to easily find and borrow the books you need.
        </p>
      </div>

      {/* 4 Pastel Category Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((cat) => {
          const Icon = cat.icon;
          return (
            <Link
              key={cat.name}
              href={`/books?category=${encodeURIComponent(cat.name)}`}
              className={`${cat.cardClass} rounded-2xl border p-8 text-center flex flex-col items-center justify-center space-y-4 shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all duration-300`}
            >
              <div className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center">
                <Icon className={`w-6 h-6 ${cat.iconColor}`} />
              </div>

              <div className="space-y-1">
                <h3 className="font-bold text-slate-900 text-base">{cat.name}</h3>
                <p className="text-xs text-slate-500">{cat.subtitle}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
