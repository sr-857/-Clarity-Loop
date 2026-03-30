import { Link, useLocation } from "wouter";
import { useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Target, Trophy, AlertTriangle, BookOpen, ChevronRight } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { mockStudentData, stories } from "@/data/mock-data";
import { useAuth } from "@/hooks/use-auth";
import { DoubtChat } from "@/components/chat/DoubtChat";
import { useProgress } from "@/hooks/use-progress";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { progress } = useProgress();

  useEffect(() => {
    if (!user) setLocation('/auth');
    if (user?.role === 'teacher') setLocation('/teacher-dashboard');
  }, [user]);

  if (!user || user.role !== 'student') return null;

  // Calculate actual progress based on stored data
  const completedCount = Object.keys(progress).length;
  let totalScore = 0;
  let totalPossible = 0;
  Object.values(progress).forEach(p => {
    totalScore += p.score;
    totalPossible += p.total;
  });
  const accuracy = totalPossible > 0 ? Math.round((totalScore / totalPossible) * 100) : 0;

  const incompleteStories = stories.filter(s => !progress[s.id]);

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <Navbar />
      
      <main className="container mx-auto px-4 pt-10">
        <div className="mb-10">
          <h1 className="text-3xl font-extrabold mb-2">Welcome back, {user.name}! 👋</h1>
          <p className="text-muted-foreground text-lg">Here's an overview of your learning journey.</p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <Card className="rounded-3xl shadow-md border-border/50 bg-gradient-to-br from-card to-card hover:shadow-lg transition-shadow">
            <CardContent className="p-6 flex items-center gap-6">
              <div className="bg-primary/10 p-4 rounded-2xl">
                <Target className="h-8 w-8 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Average Accuracy</p>
                <h2 className="text-4xl font-bold">{accuracy > 0 ? accuracy : mockStudentData.accuracy}%</h2>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-3xl shadow-md border-border/50 bg-gradient-to-br from-card to-card hover:shadow-lg transition-shadow">
            <CardContent className="p-6 flex items-center gap-6">
              <div className="bg-green-500/10 p-4 rounded-2xl">
                <Trophy className="h-8 w-8 text-green-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Stories Completed</p>
                <h2 className="text-4xl font-bold">{completedCount > 0 ? completedCount : mockStudentData.completed}</h2>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-3xl shadow-md border-border/50 bg-gradient-to-br from-card to-card hover:shadow-lg transition-shadow">
            <CardContent className="p-6 flex items-center gap-6">
              <div className="bg-destructive/10 p-4 rounded-2xl">
                <AlertTriangle className="h-8 w-8 text-destructive" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Topics Need Review</p>
                <h2 className="text-4xl font-bold">{mockStudentData.weakTopics.length}</h2>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Chart Section */}
          <div className="lg:col-span-2 space-y-8">
            <Card className="rounded-3xl shadow-md border-border/50">
              <CardHeader className="pb-2 pt-6 px-8">
                <CardTitle>Weekly Performance</CardTitle>
                <CardDescription>Your quiz scores over the last 7 days</CardDescription>
              </CardHeader>
              <CardContent className="p-6 h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mockStudentData.weeklyPerformance} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))'}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))'}} />
                    <Tooltip cursor={{fill: 'hsl(var(--muted))'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)'}} />
                    <Bar dataKey="score" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} maxBarSize={50} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="rounded-3xl shadow-md border-border/50">
              <CardHeader className="px-8 pt-6">
                <CardTitle>Continue Learning</CardTitle>
                <CardDescription>Pick up where you left off</CardDescription>
              </CardHeader>
              <CardContent className="p-4 px-8">
                <div className="space-y-4">
                  {incompleteStories.slice(0, 3).map((story) => (
                    <Link key={story.id} href={`/reader/${story.id}`}>
                      <div className="flex items-center justify-between p-4 rounded-2xl hover:bg-muted/50 border border-transparent hover:border-border/50 transition-colors cursor-pointer group">
                        <div className="flex items-center gap-4">
                          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                            <BookOpen className="h-5 w-5" />
                          </div>
                          <div>
                            <h4 className="font-bold text-foreground group-hover:text-primary transition-colors">{story.title}</h4>
                            <p className="text-sm text-muted-foreground">{story.subject} • {story.readTime}</p>
                          </div>
                        </div>
                        <ChevronRight className="text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-transform" />
                      </div>
                    </Link>
                  ))}
                  {incompleteStories.length === 0 && (
                    <p className="text-center py-4 text-muted-foreground">You've completed all available stories! 🎉</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            <Card className="rounded-3xl shadow-md border-border/50 bg-destructive/5 border-destructive/20">
              <CardHeader className="px-8 pt-6">
                <CardTitle className="text-destructive flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" /> Focus Areas
                </CardTitle>
                <CardDescription>Topics where you scored below 70%</CardDescription>
              </CardHeader>
              <CardContent className="px-8 pb-8">
                <ul className="space-y-3">
                  {mockStudentData.weakTopics.map((topic, i) => (
                    <li key={i} className="bg-background px-4 py-3 rounded-xl border border-destructive/10 text-sm font-medium flex items-center justify-between shadow-sm">
                      {topic}
                      <Button size="sm" variant="ghost" className="h-7 text-xs text-primary">Review</Button>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <DoubtChat />
    </div>
  );
}
