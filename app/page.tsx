import { Hero } from "@/components/home/hero"
import { About } from "@/components/home/about"
import { FeaturedDishes } from "@/components/home/featured-dishes"
import { ClientHeader } from "@/components/client-header"
import { ClientFooter } from "@/components/client-footer"

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <ClientHeader />
      <main>
        <Hero />
        <About />
        <FeaturedDishes />
      </main>
      <ClientFooter />
    </div>
  )
}
