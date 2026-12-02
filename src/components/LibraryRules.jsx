import {
  FaSearch,
  FaBookOpen,
  FaShieldAlt,
  FaCalendarCheck,
  FaStar,
  FaRedoAlt,
} from "react-icons/fa";

const LibraryRules = () => {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-10 lg:px-16 py-12 sm:py-16">
      <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-16 space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 border border-purple-100 px-4 py-1.5 text-xs font-bold text-purple-600 uppercase tracking-wider">
          Library Guide
        </span>
        <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Library Rules &amp;{" "}
          <span className="bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-500 bg-clip-text text-transparent">
            Benefits
          </span>
        </h2>
        <p className="text-slate-500 font-medium text-base">
          Follow these 6 simple guidelines to easily browse, borrow, and enjoy books from BookSphere.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8">

        <div className="group relative bg-gradient-to-br from-blue-50/60 to-white border border-blue-100/50 rounded-[32px] p-8 shadow-[0_16px_40px_rgba(30,99,255,0.02)] hover:shadow-[0_24px_60px_rgba(30,99,255,0.08)] hover:from-blue-50/80 hover:to-white hover:-translate-y-2 transition-all duration-500 ease-out">
          <span className="absolute top-6 right-8 text-5xl font-black text-blue-200/40 group-hover:text-blue-500/10 transition-colors select-none">
            01
          </span>
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-8 shadow-sm group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
            <FaSearch className="w-7 h-7 text-blue-600" />
          </div>
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-slate-900 tracking-tight group-hover:text-blue-600 transition-colors">
              Browse &amp; Filter Books
            </h3>
            <p className="text-slate-500 text-sm sm:text-base leading-relaxed font-medium">
              Explore our curated catalog by category, title, or author and check real-time copy availability before borrowing.
            </p>
          </div>
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[4px] rounded-full bg-blue-600 group-hover:w-1/3 transition-all duration-300" />
        </div>

        <div className="group relative bg-gradient-to-br from-cyan-50/60 to-white border border-cyan-100/50 rounded-[32px] p-8 shadow-[0_16px_40px_rgba(6,182,212,0.02)] hover:shadow-[0_24px_60px_rgba(6,182,212,0.08)] hover:from-cyan-50/80 hover:to-white hover:-translate-y-2 transition-all duration-500 ease-out">
          <span className="absolute top-6 right-8 text-5xl font-black text-cyan-200/40 group-hover:text-cyan-500/10 transition-colors select-none">
            02
          </span>
          <div className="w-16 h-16 bg-cyan-50 rounded-2xl flex items-center justify-center mb-8 shadow-sm group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
            <FaBookOpen className="w-7 h-7 text-cyan-500" />
          </div>
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-slate-900 tracking-tight group-hover:text-cyan-500 transition-colors">
              Free Library Borrowing
            </h3>
            <p className="text-slate-500 text-sm sm:text-base leading-relaxed font-medium">
              All registered members can collect and read books from BookSphere completely free of charge.
            </p>
          </div>
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[4px] rounded-full bg-cyan-500 group-hover:w-1/3 transition-all duration-300" />
        </div>

        <div className="group relative bg-gradient-to-br from-indigo-50/60 to-white border border-indigo-100/50 rounded-[32px] p-8 shadow-[0_16px_40px_rgba(99,102,241,0.02)] hover:shadow-[0_24px_60px_rgba(99,102,241,0.08)] hover:from-indigo-50/80 hover:to-white hover:-translate-y-2 transition-all duration-500 ease-out">
          <span className="absolute top-6 right-8 text-5xl font-black text-indigo-200/40 group-hover:text-indigo-500/10 transition-colors select-none">
            03
          </span>
          <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-8 shadow-sm group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
            <FaShieldAlt className="w-7 h-7 text-indigo-500" />
          </div>
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-slate-900 tracking-tight group-hover:text-indigo-500 transition-colors">
              One Copy Per Title
            </h3>
            <p className="text-slate-500 text-sm sm:text-base leading-relaxed font-medium">
              Each member can hold one active copy of a specific book at a time to ensure fair access for everyone.
            </p>
          </div>
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[4px] rounded-full bg-indigo-500 group-hover:w-1/3 transition-all duration-300" />
        </div>

        <div className="group relative bg-gradient-to-br from-emerald-50/60 to-white border border-emerald-100/50 rounded-[32px] p-8 shadow-[0_16px_40px_rgba(16,185,129,0.02)] hover:shadow-[0_24px_60px_rgba(16,185,129,0.08)] hover:from-emerald-50/80 hover:to-white hover:-translate-y-2 transition-all duration-500 ease-out">
          <span className="absolute top-6 right-8 text-5xl font-black text-emerald-200/40 group-hover:text-emerald-500/10 transition-colors select-none">
            04
          </span>
          <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mb-8 shadow-sm group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
            <FaCalendarCheck className="w-7 h-7 text-emerald-500" />
          </div>
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-slate-900 tracking-tight group-hover:text-emerald-500 transition-colors">
              Choose Return Date
            </h3>
            <p className="text-slate-500 text-sm sm:text-base leading-relaxed font-medium">
              Pick your preferred return date when collecting a book and return it on time—overdue books incur a late fee of ৳20 per day.
            </p>
          </div>
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[4px] rounded-full bg-emerald-500 group-hover:w-1/3 transition-all duration-300" />
        </div>

        <div className="group relative bg-gradient-to-br from-amber-50/60 to-white border border-amber-100/50 rounded-[32px] p-8 shadow-[0_16px_40px_rgba(245,158,11,0.02)] hover:shadow-[0_24px_60px_rgba(245,158,11,0.08)] hover:from-amber-50/80 hover:to-white hover:-translate-y-2 transition-all duration-500 ease-out">
          <span className="absolute top-6 right-8 text-5xl font-black text-amber-200/40 group-hover:text-amber-500/10 transition-colors select-none">
            05
          </span>
          <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mb-8 shadow-sm group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
            <FaStar className="w-7 h-7 text-amber-500" />
          </div>
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-slate-900 tracking-tight group-hover:text-amber-500 transition-colors">
              Return &amp; Star Rating
            </h3>
            <p className="text-slate-500 text-sm sm:text-base leading-relaxed font-medium">
              Return books on time from your dashboard and leave a 1 to 5 star rating with a review for fellow readers.
            </p>
          </div>
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[4px] rounded-full bg-amber-500 group-hover:w-1/3 transition-all duration-300" />
        </div>

        <div className="group relative bg-gradient-to-br from-purple-50/60 to-white border border-purple-100/50 rounded-[32px] p-8 shadow-[0_16px_40px_rgba(139,92,246,0.02)] hover:shadow-[0_24px_60px_rgba(139,92,246,0.08)] hover:from-purple-50/80 hover:to-white hover:-translate-y-2 transition-all duration-500 ease-out">
          <span className="absolute top-6 right-8 text-5xl font-black text-purple-200/40 group-hover:text-purple-500/10 transition-colors select-none">
            06
          </span>
          <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center mb-8 shadow-sm group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
            <FaRedoAlt className="w-7 h-7 text-purple-500" />
          </div>
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-slate-900 tracking-tight group-hover:text-purple-500 transition-colors">
              Re-Borrow Anytime
            </h3>
            <p className="text-slate-500 text-sm sm:text-base leading-relaxed font-medium">
              Once you return a book to the library, you can borrow that same title again whenever you need it.
            </p>
          </div>
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[4px] rounded-full bg-purple-500 group-hover:w-1/3 transition-all duration-300" />
        </div>

      </div>
    </section>
  );
};

export default LibraryRules;
