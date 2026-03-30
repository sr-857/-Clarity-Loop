import { Link } from "wouter";
import { ArrowRight, BookOpen, BrainCircuit, LineChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/Navbar";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-20 pb-32 lg:pt-32 lg:pb-40">
          <div className="absolute inset-0 -z-10">
            {/* Using generated image from requirements */}
            <img 
              src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
              alt="Hero background" 
              className="w-full h-full object-cover opacity-60"
            />
            <div className="absolute inset-0 bg-background/80 backdrop-blur-[2px]"></div>
          </div>
          
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 max-w-4xl mx-auto leading-tight">
              Learn Smarter with <span className="text-gradient">Clarity Loop</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              Experience a new way of learning. Interactive stories, AI-assisted doubt solving, and intelligent quizzes that adapt to your pace.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/auth">
                <Button size="lg" className="rounded-full px-8 text-lg h-14 shadow-xl shadow-primary/25 hover:-translate-y-1 transition-all">
                  Start Learning Now <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/library">
                <Button variant="outline" size="lg" className="rounded-full px-8 text-lg h-14 bg-background/50 backdrop-blur-sm border-2">
                  Browse Library
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Why choose Clarity Loop?</h2>
              <p className="text-muted-foreground text-lg">Everything you need to master complex subjects.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {/* Feature 1 */}
              <div className="bg-card p-8 rounded-3xl shadow-lg border border-border/50 hover:shadow-xl transition-shadow group">
                <div className="h-14 w-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <BookOpen className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">Interactive Stories</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Learn through engaging narratives rather than dry textbooks. Concepts stick when they're part of a story.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="bg-card p-8 rounded-3xl shadow-lg border border-border/50 hover:shadow-xl transition-shadow group">
                <div className="h-14 w-14 bg-secondary/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <BrainCircuit className="h-7 w-7 text-secondary" />
                </div>
                <h3 className="text-xl font-bold mb-3">AI Doubt Solving</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Highlight confusing text to instantly get simplified explanations or chat directly with our AI tutor.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="bg-card p-8 rounded-3xl shadow-lg border border-border/50 hover:shadow-xl transition-shadow group">
                <div className="h-14 w-14 bg-accent/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <LineChart className="h-7 w-7 text-accent" />
                </div>
                <h3 className="text-xl font-bold mb-3">Smart Analytics</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Track your progress, identify weak topics, and watch your scores improve over time with detailed dashboards.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
