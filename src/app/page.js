import Banner from "@/components/Banner";
import TopRatedBooks from "@/components/TopRatedBooks";
import BookOfTheDay from "@/components/BookOfTheDay";
import LibraryRules from "@/components/LibraryRules";
import PopularCategories from "@/components/PopularCategories";
import UserReviews from "@/components/UserReviews";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50/50 via-slate-50 to-indigo-50/50 pb-12">
      <Banner />
      <PopularCategories />
      <TopRatedBooks />
      <LibraryRules />
      <BookOfTheDay />
      <UserReviews />
    </main>
  );
}
