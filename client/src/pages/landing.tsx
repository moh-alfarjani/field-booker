import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { CalendarDays, ShieldCheck, Trophy, ArrowRight } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="fixed w-full top-0 z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-display text-2xl font-bold text-primary">
            <Trophy className="h-6 w-6" />
            Fieldify
          </div>
          <div className="flex gap-4">
            <Link href="/auth">
              <Button variant="ghost" className="font-semibold">Sign In</Button>
            </Link>
            <Link href="/auth?tab=register">
              <Button className="shadow-lg shadow-primary/20">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 lg:pt-48 lg:pb-32 px-4 relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-10 pattern-grid-lg text-primary" />
        <div className="container mx-auto relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            <h1 className="text-5xl lg:text-7xl font-display font-bold leading-tight tracking-tight">
              Book your perfect <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-400">
                match field
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-lg">
              The easiest way to find, book, and manage football fields. Premium turfs, instant confirmation.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link href="/auth?tab=register">
                <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-xl shadow-primary/25 hover:scale-105 transition-transform">
                  Book a Field <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/auth">
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full border-2">
                  View Demo
                </Button>
              </Link>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="relative"
          >
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-border/50 bg-background">
              {/* Unsplash image of a soccer field at night */}
              <img 
                src="https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800&auto=format&fit=crop&q=80" 
                alt="Night soccer game" 
                className="w-full h-auto object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8">
                <div className="text-white">
                  <p className="font-bold text-lg">Downtown Arena</p>
                  <div className="flex items-center text-sm opacity-90">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse" />
                    Available Now
                  </div>
                </div>
              </div>
            </div>
            
            {/* Floating stats card */}
            <div className="absolute -bottom-6 -left-6 bg-card p-4 rounded-xl shadow-xl border border-border animate-bounce-slow">
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 p-2 rounded-lg text-primary">
                  <CalendarDays className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Fields Available</p>
                  <p className="text-xl font-bold">24 Locations</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-display font-bold mb-4">Why choose Fieldify?</h2>
            <p className="text-muted-foreground">Experience the future of sports facility booking. We make it simple so you can focus on the game.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <CalendarDays className="h-8 w-8" />,
                title: "Instant Booking",
                desc: "Real-time availability checking and instant confirmation for all venues."
              },
              {
                icon: <ShieldCheck className="h-8 w-8" />,
                title: "Secure Payments",
                desc: "Safe and secure payment processing for worry-free reservations."
              },
              {
                icon: <Trophy className="h-8 w-8" />,
                title: "Premium Venues",
                desc: "We partner with only the best quality turf and grass fields in your city."
              }
            ].map((feature, i) => (
              <div key={i} className="bg-background p-8 rounded-2xl border border-border/50 shadow-sm hover:shadow-md transition-shadow">
                <div className="bg-primary/5 w-14 h-14 rounded-xl flex items-center justify-center text-primary mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-background border-t py-12 mt-auto">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <div className="flex items-center justify-center gap-2 font-display text-xl font-bold text-foreground mb-4">
            <Trophy className="h-5 w-5 text-primary" />
            Fieldify
          </div>
          <p className="text-sm">© 2024 Fieldify Inc. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
