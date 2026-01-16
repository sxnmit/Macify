import { Zap, Compass, Shield, ArrowUpRight } from "lucide-react"

const features = [
  {
    icon: Zap,
    title: "Quick Access from Anywhere",
    description: "Access shortcuts to McMaster systems from any website — no more digging through menus.",
  },
  {
    icon: Compass,
    title: "Guided Navigation",
    description: "Context-aware shortcuts and helpers that make legacy systems easier to use without modifying them.",
  },
  {
    icon: Shield,
    title: "Safety & Clarity First",
    description: "Designed to reduce confusion, prevent mistakes, and respect institutional privacy and security.",
  },
]

export function FeaturesSection() {
  return (
    <section id="features" className="py-32 md:py-40 relative">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section header like Orbit */}
        <div className="mb-20">
          <p className="text-sm font-medium text-primary uppercase tracking-[0.2em] mb-4">Current Focus</p>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-semibold text-foreground max-w-3xl">
            What Macify Does Now
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group relative bg-card rounded-2xl p-8 border border-border hover:border-primary/50 transition-all duration-300"
            >
              <div className="flex items-start justify-between mb-6">
                <div className="w-14 h-14 rounded-xl bg-secondary flex items-center justify-center">
                  <feature.icon className="w-7 h-7 text-primary" />
                </div>
                <ArrowUpRight className="w-5 h-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <h3 className="text-xl font-semibold text-card-foreground mb-3">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
