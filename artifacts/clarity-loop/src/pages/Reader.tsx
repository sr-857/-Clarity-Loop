import { useState, useEffect, useRef } from "react";
import { useRoute, useLocation } from "wouter";
import { ArrowLeft, CheckCircle2, ChevronDown, ChevronUp, GraduationCap, X } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { stories } from "@/data/mock-data";
import { useProgress } from "@/hooks/use-progress";
import { DoubtChat } from "@/components/chat/DoubtChat";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export default function Reader() {
  const [, params] = useRoute("/reader/:id");
  const [, setLocation] = useLocation();
  const storyId = Number(params?.id);
  const story = stories.find(s => s.id === storyId);
  const { saveProgress, getProgress } = useProgress();

  const [scrollProgress, setScrollProgress] = useState(0);
  const [examModeOpen, setExamModeOpen] = useState(false);
  const [openQuestions, setOpenQuestions] = useState<number[]>([]);
  
  // Quiz State
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [finalScore, setFinalScore] = useState(0);

  // Text Selection State
  const [selection, setSelection] = useState<{text: string, x: number, y: number} | null>(null);
  const [simplifyOpen, setSimplifyOpen] = useState(false);

  // Load existing progress
  useEffect(() => {
    if (!story) setLocation('/library');
    const existing = getProgress(storyId);
    if (existing && existing.completed) {
      setShowResults(true);
      setFinalScore(existing.score);
    }
  }, [storyId]);

  // Scroll Progress logic
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollTop;
      const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scroll = `${totalScroll / windowHeight}`;
      setScrollProgress(Number(scroll) * 100);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Text Selection logic
  useEffect(() => {
    const handleMouseUp = () => {
      setTimeout(() => {
        const sel = window.getSelection();
        const text = sel?.toString().trim();
        
        if (text && text.length > 5) {
          const range = sel!.getRangeAt(0);
          const rect = range.getBoundingClientRect();
          setSelection({
            text,
            x: rect.left + (rect.width / 2),
            y: rect.top + window.scrollY - 10
          });
        } else {
          setSelection(null);
        }
      }, 10);
    };

    document.addEventListener('mouseup', handleMouseUp);
    return () => document.removeEventListener('mouseup', handleMouseUp);
  }, []);

  if (!story) return null;

  const toggleQuestion = (index: number) => {
    setOpenQuestions(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const handleQuizSelect = (qIndex: number, optIndex: number) => {
    if (showResults) return; // Prevent changing after submitted
    setQuizAnswers(prev => ({ ...prev, [qIndex]: optIndex }));
  };

  const submitQuiz = () => {
    let score = 0;
    story.quiz.forEach((q, i) => {
      if (quizAnswers[i] === q.answer) score++;
    });
    setFinalScore(score);
    setShowResults(true);
    saveProgress(story.id, score, story.quiz.length);
  };

  const handleAskDoubt = () => {
    if (selection) {
      window.dispatchEvent(new CustomEvent('open-chat', { detail: { query: selection.text } }));
      setSelection(null);
    }
  };

  const handleSimplify = () => {
    setSimplifyOpen(true);
    setSelection(null);
  };

  return (
    <div className="min-h-screen bg-background relative pb-32">
      {/* Fixed Progress Bar */}
      <div className="fixed top-0 left-0 w-full z-50 h-1.5 bg-muted">
        <div 
          className="h-full bg-primary transition-all duration-150 ease-out" 
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <Navbar />

      <main className="max-w-3xl mx-auto px-6 pt-12">
        <Button variant="ghost" onClick={() => setLocation('/library')} className="mb-8 -ml-4 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Library
        </Button>

        <div className="mb-12">
          <span className="text-primary font-bold tracking-wider uppercase text-sm mb-4 block">
            {story.subject} • {story.readTime}
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mb-8">
            {story.title}
          </h1>
        </div>

        {/* Content Section - Add id for selection boundaries if needed, but keeping it simple */}
        <div className="prose prose-lg dark:prose-invert prose-headings:font-display prose-headings:font-bold prose-p:leading-relaxed max-w-none mb-16 relative">
          
          <div className="bg-muted/30 p-8 rounded-3xl border border-border/50 mb-12">
            <h3 className="text-2xl mt-0 mb-4 flex items-center gap-2">
              <span className="text-3xl">📖</span> The Story
            </h3>
            <p className="text-xl text-foreground/90">{story.story}</p>
          </div>

          <h3 className="text-2xl mt-12 mb-4 text-primary">Core Concept</h3>
          <p>{story.concept}</p>

          <h3 className="text-2xl mt-12 mb-4">Key Points</h3>
          <ul className="space-y-2">
            {story.keyPoints.map((point, i) => (
              <li key={i} className="flex items-start">
                <CheckCircle2 className="w-6 h-6 text-green-500 mr-3 shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Text Selection Floating Toolbar */}
        {selection && (
          <div 
            className="absolute z-50 -translate-x-1/2 -translate-y-full pb-3 animate-in fade-in zoom-in duration-200"
            style={{ left: selection.x, top: selection.y }}
          >
            <div className="bg-card text-card-foreground shadow-2xl rounded-xl p-1 flex items-center gap-1 border border-border">
              <Button size="sm" variant="ghost" onClick={handleSimplify} className="h-8 text-xs font-semibold px-3">
                Simplify
              </Button>
              <div className="w-px h-4 bg-border mx-1"></div>
              <Button size="sm" variant="ghost" onClick={handleAskDoubt} className="h-8 text-xs font-semibold px-3 text-primary hover:text-primary">
                Ask Doubt
              </Button>
            </div>
            {/* Triangle pointing down */}
            <div className="absolute left-1/2 bottom-1.5 -translate-x-1/2 translate-y-full w-3 h-3 bg-card border-r border-b border-border rotate-45"></div>
          </div>
        )}

        <hr className="my-12 border-border/50" />

        {/* Practice Section */}
        <div className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">Exam Practice</h2>
            <Button onClick={() => setExamModeOpen(true)} className="rounded-full shadow-md bg-secondary hover:bg-secondary/90 text-secondary-foreground">
              <GraduationCap className="w-5 h-5 mr-2" />
              Exam Mode
            </Button>
          </div>

          <div className="space-y-4 mb-16">
            {story.questions.map((q, i) => (
              <div key={i} className="border border-border/50 rounded-2xl overflow-hidden bg-card">
                <button 
                  onClick={() => toggleQuestion(i)}
                  className="w-full text-left px-6 py-4 font-semibold text-lg flex items-center justify-between hover:bg-muted/50 transition-colors"
                >
                  {q.q}
                  {openQuestions.includes(i) ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
                </button>
                {openQuestions.includes(i) && (
                  <div className="px-6 pb-5 pt-2 text-muted-foreground border-t border-border/30 bg-muted/10">
                    <span className="font-bold text-foreground mr-2">Answer:</span> {q.a}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Quiz Section */}
          <div className="bg-primary/5 border border-primary/20 rounded-3xl p-8">
            <h3 className="text-2xl font-bold mb-6">Concept Quiz</h3>
            
            <div className="space-y-10">
              {story.quiz.map((q, qIndex) => (
                <div key={qIndex}>
                  <p className="font-semibold text-lg mb-4">{qIndex + 1}. {q.question}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {q.options.map((opt, optIndex) => {
                      const isSelected = quizAnswers[qIndex] === optIndex;
                      const isCorrect = q.answer === optIndex;
                      
                      let btnStyle = "border-border/50 bg-card hover:border-primary hover:bg-primary/5 text-foreground";
                      
                      if (showResults) {
                        if (isCorrect) btnStyle = "border-green-500 bg-green-500/10 text-green-700 dark:text-green-400";
                        else if (isSelected && !isCorrect) btnStyle = "border-red-500 bg-red-500/10 text-red-700 dark:text-red-400";
                        else btnStyle = "border-border/30 bg-card opacity-50";
                      } else if (isSelected) {
                        btnStyle = "border-primary bg-primary/10 text-primary";
                      }

                      return (
                        <button
                          key={optIndex}
                          disabled={showResults}
                          onClick={() => handleQuizSelect(qIndex, optIndex)}
                          className={`text-left px-5 py-4 rounded-xl border-2 transition-all font-medium ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 pt-8 border-t border-primary/20 flex flex-col items-center">
              {!showResults ? (
                <Button 
                  size="lg" 
                  onClick={submitQuiz}
                  disabled={Object.keys(quizAnswers).length < story.quiz.length}
                  className="rounded-full px-12 h-14 text-lg"
                >
                  Submit Quiz
                </Button>
              ) : (
                <div className="text-center animate-in fade-in slide-in-from-bottom-4">
                  <div className="text-6xl mb-2 font-display font-black text-primary">
                    {finalScore} / {story.quiz.length}
                  </div>
                  <p className="text-xl font-medium text-muted-foreground mb-6">
                    {finalScore === story.quiz.length ? 'Perfect score! Brilliant work.' : 'Good job! Review the concepts and try again.'}
                  </p>
                  <Button variant="outline" onClick={() => { setShowResults(false); setQuizAnswers({}); }} className="rounded-full">
                    Retake Quiz
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <DoubtChat />

      {/* Exam Mode Overlay */}
      <Dialog open={examModeOpen} onOpenChange={setExamModeOpen}>
        <DialogContent className="max-w-2xl bg-card">
          <DialogHeader>
            <DialogTitle className="text-2xl flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-primary" /> Exam Mode Summary
            </DialogTitle>
            <DialogDescription>Quick revision points for this concept.</DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            <div className="p-4 bg-muted/30 rounded-xl mb-6 border border-border/50">
              <h4 className="font-bold mb-2">TL;DR Summary</h4>
              <p className="text-sm text-muted-foreground">{story.concept}</p>
            </div>
            <h4 className="font-bold mb-3 text-lg">Key Takeaways to Remember</h4>
            <ul className="space-y-3">
              {story.keyPoints.map((point, i) => (
                <li key={i} className="flex items-start text-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 mr-3 shrink-0"></div>
                  <span className="font-medium">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </DialogContent>
      </Dialog>

      {/* Simplify Text Dialog */}
      <Dialog open={simplifyOpen} onOpenChange={setSimplifyOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Simplified Explanation</DialogTitle>
          </DialogHeader>
          <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl mt-2 text-base leading-relaxed">
            {/* Simulated AI simplification */}
            Think of it like this: <strong>{selection?.text?.substring(0, 30)}...</strong> means that in simple terms, the fundamental rule applies regardless of scale. We strip away the complex math, and it's just about how two things interact directly in the physical world!
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
