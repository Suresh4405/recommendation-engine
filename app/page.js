import Header from "@/components/Header";
import Footer from "@/components/Footer";
import RecommendationStrip from "@/components/RecommendationStrip";
import ProductGrid from "@/components/ProductGrid";

export default function HomePage({ searchParams }) {
  const category = searchParams?.category || null;

  return (
    <div className="min-h-screen">
      <Header />
      <main className="py-8">
        <RecommendationStrip />
        <ProductGrid category={category} />
      </main>
      <Footer />
    </div>
  );
}
