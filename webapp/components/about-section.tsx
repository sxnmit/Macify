export function AboutSection() {
  return (
    <section id="about" className="py-32 md:py-40 bg-card relative overflow-hidden">
      <div className="absolute top-1/2 left-0 w-72 h-72 bg-primary/10 rounded-full blur-3xl -translate-y-1/2" />
      <div className="absolute top-1/2 right-0 w-72 h-72 bg-primary/10 rounded-full blur-3xl -translate-y-1/2" />

      <div className="relative max-w-4xl mx-auto px-6 text-center">
        <p className="text-sm font-medium text-primary uppercase tracking-[0.2em] mb-6">About the Project</p>
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-semibold text-foreground mb-10 text-balance leading-tight">
          A Student-Led Innovation Initiative
        </h2>

        <p className="text-xl md:text-2xl text-muted-foreground leading-relaxed mb-8 text-balance">
          Macify is a student-led innovation initiative exploring how thoughtful UX, accessibility, and safety-first
          design can improve the student experience in large institutional systems.
        </p>

        <p className="text-lg text-muted-foreground">
          Built independently and designed to operate alongside existing McMaster platforms.
        </p>
      </div>
    </section>
  )
}
