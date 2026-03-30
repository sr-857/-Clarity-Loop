import { useEffect } from "react";
import { useLocation } from "wouter";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, TrendingUp, AlertOctagon, MoreHorizontal } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { mockTeacherData } from "@/data/mock-data";
import { useAuth } from "@/hooks/use-auth";

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!user) setLocation('/auth');
    if (user?.role === 'student') setLocation('/student-dashboard');
  }, [user]);

  if (!user || user.role !== 'teacher') return null;

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <Navbar />
      
      <main className="container mx-auto px-4 pt-10">
        <div className="mb-10">
          <h1 className="text-3xl font-extrabold mb-2">Class Overview</h1>
          <p className="text-muted-foreground text-lg">Monitor student performance and identify areas needing attention.</p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <Card className="rounded-3xl shadow-md border-border/50 hover:shadow-lg transition-shadow">
            <CardContent className="p-6 flex items-center gap-6">
              <div className="bg-primary/10 p-4 rounded-2xl">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Students</p>
                <h2 className="text-4xl font-bold">{mockTeacherData.totalStudents}</h2>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-3xl shadow-md border-border/50 hover:shadow-lg transition-shadow">
            <CardContent className="p-6 flex items-center gap-6">
              <div className="bg-green-500/10 p-4 rounded-2xl">
                <TrendingUp className="h-8 w-8 text-green-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Class Average</p>
                <h2 className="text-4xl font-bold">{mockTeacherData.avgScore}%</h2>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-3xl shadow-md border-destructive/30 bg-destructive/5 hover:shadow-lg transition-shadow">
            <CardContent className="p-6 flex items-center gap-6">
              <div className="bg-destructive/10 p-4 rounded-2xl">
                <AlertOctagon className="h-8 w-8 text-destructive" />
              </div>
              <div>
                <p className="text-sm font-medium text-destructive">At-Risk Students</p>
                <h2 className="text-4xl font-bold text-destructive">{mockTeacherData.atRiskCount}</h2>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Chart Section */}
          <div className="lg:col-span-2">
            <Card className="rounded-3xl shadow-md border-border/50 h-full">
              <CardHeader className="pb-2 pt-6 px-8">
                <CardTitle>Performance Trend</CardTitle>
                <CardDescription>Class average score over the last 5 weeks</CardDescription>
              </CardHeader>
              <CardContent className="p-6 h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={mockTeacherData.weeklyPerformance} margin={{ top: 20, right: 20, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))'}} dy={10} />
                    <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))'}} />
                    <Tooltip 
                      contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)'}} 
                      itemStyle={{color: 'hsl(var(--primary))', fontWeight: 'bold'}}
                    />
                    <Line type="monotone" dataKey="avgScore" stroke="hsl(var(--primary))" strokeWidth={4} dot={{r: 6, fill: 'hsl(var(--background))', strokeWidth: 3}} activeDot={{r: 8}} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Student List */}
          <div className="lg:col-span-1">
            <Card className="rounded-3xl shadow-md border-border/50 h-full flex flex-col">
              <CardHeader className="px-8 pt-6 pb-4 border-b border-border/50">
                <CardTitle>Student Roster</CardTitle>
                <CardDescription>Recent assessment status</CardDescription>
              </CardHeader>
              <CardContent className="p-0 flex-1 overflow-auto max-h-[400px]">
                <div className="divide-y divide-border/50">
                  {mockTeacherData.students.map((student, i) => (
                    <div key={i} className="flex items-center justify-between p-4 px-8 hover:bg-muted/30 transition-colors">
                      <div>
                        <p className="font-semibold text-foreground">{student.name}</p>
                        <p className="text-sm text-muted-foreground">Score: {student.score}%</p>
                      </div>
                      <div className="flex items-center gap-3">
                        {student.status === 'at-risk' && <Badge variant="destructive" className="bg-destructive/10 text-destructive border-transparent shadow-none hover:bg-destructive/20">At Risk</Badge>}
                        {student.status === 'average' && <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-700 border-transparent shadow-none hover:bg-yellow-500/20">Average</Badge>}
                        {student.status === 'good' && <Badge variant="outline" className="bg-green-500/10 text-green-700 border-transparent shadow-none hover:bg-green-500/20">Good</Badge>}
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground"><MoreHorizontal className="h-4 w-4" /></Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
