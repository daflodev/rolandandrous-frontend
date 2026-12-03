import { ClientHeader } from "@/components/client-header"
import { ClientFooter } from "@/components/client-footer"
import { MenuContent } from "@/components/menu/menu-content"

export default function MenuPage() {
  return (
    <div className="min-h-screen">
      <ClientHeader />
      <main>
        <MenuContent />
      </main>
      <ClientFooter />
    </div>
  )
}
