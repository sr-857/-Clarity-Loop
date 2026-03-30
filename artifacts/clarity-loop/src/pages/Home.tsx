import { Link, useLocation } from "wouter";
import { ArrowRight, BookOpen, BrainCircuit, LineChart, GraduationCap, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/Navbar";
import { useAuth } from "@/hooks/use-auth";

export default function Home() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  // "Browse Library" should go to library if logged in, or prompt sign up if not
  const handleBrowseLibrary = () => {
    if (user) {
      setLocation("/library");
    } else {
      setLocation("/auth");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-20 pb-32 lg:pt-32 lg:pb-40">
          <div className="absolute inset-0 -z-10">
            <img
              src={`${import.meta.env.BASE_URL}images/hero-bg.png`}
              alt="Hero background"
              className="w-full h-full object-cover opacity-60"
            />
            <div className="absolute inset-0 bg-background/80 backdrop-blur-[2px]" />
          </div>

          <div className="container mx-auto px-4 text-center">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-sm font-semibold px-4 py-2 rounded-full mb-8 border border-primary/20">
              <GraduationCap className="h-4 w-4" />
              Smart Learning Platform
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 max-w-4xl mx-auto leading-tight">
              Learn Smarter with{" "}
              <span className="text-gradient">Clarity Loop</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              Experience a new way of learning. Interactive stories, AI-assisted
              doubt solving, and intelligent quizzes that adapt to your pace.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {user ? (
                <Link href={user.role === "teacher" ? "/teacher-dashboard" : "/student-dashboard"}>
                  <Button
                    size="lg"
                    className="rounded-full px-8 text-lg h-14 shadow-xl shadow-primary/25 hover:-translate-y-1 transition-all"
                  >
                    Go to Dashboard <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              ) : (
                <Link href="/auth">
                  <Button
                    size="lg"
                    className="rounded-full px-8 text-lg h-14 shadow-xl shadow-primary/25 hover:-translate-y-1 transition-all"
                  >
                    Start Learning Now <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              )}
              <Button
                variant="outline"
                size="lg"
                onClick={handleBrowseLibrary}
                className="rounded-full px-8 text-lg h-14 bg-background/50 backdrop-blur-sm border-2"
              >
                Browse Library
              </Button>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Why choose Clarity Loop?
              </h2>
              <p className="text-muted-foreground text-lg">
                Everything you need to master complex subjects.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              <div className="bg-card p-8 rounded-3xl shadow-lg border border-border/50 hover:shadow-xl transition-shadow group">
                <div className="h-14 w-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <BookOpen className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">Interactive Stories</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Learn through engaging narratives rather than dry textbooks.
                  Concepts stick when they're part of a story.
                </p>
              </div>

              <div className="bg-card p-8 rounded-3xl shadow-lg border border-border/50 hover:shadow-xl transition-shadow group">
                <div className="h-14 w-14 bg-secondary/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <BrainCircuit className="h-7 w-7 text-secondary" />
                </div>
                <h3 className="text-xl font-bold mb-3">AI Doubt Solving</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Highlight confusing text to instantly get simplified
                  explanations or chat directly with our AI tutor.
                </p>
              </div>

              <div className="bg-card p-8 rounded-3xl shadow-lg border border-border/50 hover:shadow-xl transition-shadow group">
                <div className="h-14 w-14 bg-accent/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <LineChart className="h-7 w-7 text-accent" />
                </div>
                <h3 className="text-xl font-bold mb-3">Smart Analytics</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Track your progress, identify weak topics, and watch your
                  scores improve over time with detailed dashboards.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Stats / Social Proof Section */}
        <section className="py-20 border-t border-border/50">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto text-center">
              <div>
                <div className="text-5xl font-extrabold text-primary mb-2">6+</div>
                <p className="text-muted-foreground font-medium">Story Lessons</p>
              </div>
              <div>
                <div className="text-5xl font-extrabold text-primary mb-2">3</div>
                <p className="text-muted-foreground font-medium">Subjects Covered</p>
              </div>
              <div>
                <div className="text-5xl font-extrabold text-primary mb-2">100%</div>
                <p className="text-muted-foreground font-medium">Interactive</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 bg-primary/5 border-t border-primary/10">
          <div className="container mx-auto px-4 text-center max-w-2xl">
            <div className="h-16 w-16 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Users className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to start learning?
            </h2>
            <p className="text-muted-foreground text-lg mb-8">
              Join Clarity Loop and experience a smarter, story-based way to
              master Physics, Chemistry, and Biology.
            </p>
            {!user && (
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/auth">
                  <Button
                    size="lg"
                    className="rounded-full px-10 h-13 shadow-xl shadow-primary/20 hover:-translate-y-1 transition-all"
                  >
                    Sign Up as Student
                  </Button>
                </Link>
                <Link href="/auth">
                  <Button
                    variant="outline"
                    size="lg"
                    className="rounded-full px-10 h-13"
                  >
                    Join as Teacher
                  </Button>
                </Link>
              </div>
            )}
            {user && (
              <Link href={user.role === "teacher" ? "/teacher-dashboard" : "/library"}>
                <Button
                  size="lg"
                  className="rounded-full px-10 shadow-xl shadow-primary/20 hover:-translate-y-1 transition-all"
                >
                  {user.role === "teacher" ? "View Class Dashboard" : "Browse the Library"}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
