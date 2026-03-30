import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { ArrowLeft, CheckCircle2, ChevronDown, ChevronUp, GraduationCap, Sparkles } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { stories } from "@/data/mock-data";
import { useProgress } from "@/hooks/use-progress";
import { useAuth } from "@/hooks/use-auth";
import { DoubtChat } from "@/components/chat/DoubtChat";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { saveLastStory, logActivity } from "@/utils/storage";
import { getSimplification } from "@/utils/logic";

export default function Reader() {
  const [, params] = useRoute("/reader/:id");
  const [, setLocation] = useLocation();
  const storyId = Number(params?.id);
  const story = stories.find(s => s.id === storyId);
  const { saveProgress, getProgress } = useProgress();
  const { user, loading } = useAuth();

  const [scrollProgress, setScrollProgress] = useState(0);
  const [examModeOpen, setExamModeOpen] = useState(false);
  const [openQuestions, setOpenQuestions] = useState<number[]>([]);
  const [viewedQuestions, setViewedQuestions] = useState<Set<number>>(new Set());

  // Quiz State
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizLocked, setQuizLocked] = useState<Record<number, boolean>>({});
  const [showResults, setShowResults] = useState(false);
  const [finalScore, setFinalScore] = useState(0);

  // Text Selection State
  const [selection, setSelection] = useState<{ text: string; x: number; y: number } | null>(null);
  const [simplifyOpen, setSimplifyOpen] = useState(false);
  const [simplifyText, setSimplifyText] = useState("");
  const [simplification, setSimplification] = useState("");

  // Auth protection
  useEffect(() => {
    if (!loading && !user) setLocation('/auth');
  }, [user, loading]);

  // Track story as opened and save to localStorage
  useEffect(() => {
    if (story) {
      saveLastStory(story.id, story.title);
      logActivity({
        type: 'story_opened',
        message: `Started reading "${story.title}"`,
        storyId: story.id,
        storyTitle: story.title,
      });
    }
  }, [storyId]);

  // Redirect if story not found
  useEffect(() => {
    if (!loading && !story) setLocation('/library');
  }, [story, loading]);

  // Load existing progress
  useEffect(() => {
    if (!story) return;
    const existing = getProgress(storyId);
    if (existing && existing.completed) {
      setShowResults(true);
      setFinalScore(existing.score);
    }
  }, [storyId]);

  // Scroll progress bar
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollTop;
      const windowHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      setScrollProgress(windowHeight > 0 ? (totalScroll / windowHeight) * 100 : 0);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Text selection tooltip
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
            x: rect.left + rect.width / 2,
            y: rect.top + window.scrollY - 10,
          });
        } else {
          setSelection(null);
        }
      }, 10);
    };
    document.addEventListener("mouseup", handleMouseUp);
    return () => document.removeEventListener("mouseup", handleMouseUp);
  }, []);

  if (loading || !user || !story) return null;

  const toggleQuestion = (index: number) => {
    setOpenQuestions(prev =>
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
    // Track which questions the student has viewed
    setViewedQuestions(prev => new Set([...prev, index]));
  };

  const handleQuizSelect = (qIndex: number, optIndex: number) => {
    // Lock individual questions on first answer (immediate feedback)
    if (quizLocked[qIndex]) return;
    setQuizAnswers(prev => ({ ...prev, [qIndex]: optIndex }));
    setQuizLocked(prev => ({ ...prev, [qIndex]: true }));

    // Log quiz attempt
    logActivity({
      type: 'quiz_attempted',
      message: `Answered a question in "${story.title}"`,
      storyId: story.id,
      storyTitle: story.title,
    });
  };

  const submitQuiz = () => {
    let score = 0;
    story.quiz.forEach((q, i) => {
      if (quizAnswers[i] === q.answer) score++;
    });
    setFinalScore(score);
    setShowResults(true);
    saveProgress(story.id, score, story.quiz.length);

    logActivity({
      type: 'quiz_completed',
      message: `Completed quiz for "${story.title}" — ${score}/${story.quiz.length}`,
      storyId: story.id,
      storyTitle: story.title,
    });
  };

  const retakeQuiz = () => {
    setShowResults(false);
    setQuizAnswers({});
    setQuizLocked({});
    setFinalScore(0);
  };

  const handleAskDoubt = () => {
    if (selection) {
      window.dispatchEvent(new CustomEvent("open-chat", { detail: { query: selection.text } }));
      setSelection(null);
    }
  };

  const handleSimplify = () => {
    if (selection) {
      const text = selection.text;
      setSimplifyText(text);
      setSimplification(getSimplification(text));
      setSimplifyOpen(true);
      setSelection(null);
    }
  };

  const allAnswered = Object.keys(quizAnswers).length === story.quiz.length;

  return (
    <div className="min-h-screen bg-background relative pb-32">
      {/* Fixed Reading Progress Bar */}
      <div className="fixed top-0 left-0 w-full z-50 h-1.5 bg-muted">
        <div
          className="h-full bg-primary transition-all duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <Navbar />

      <main className="max-w-3xl mx-auto px-6 pt-12">
        <div className="flex items-center justify-between mb-8">
          <Button
            variant="ghost"
            onClick={() => setLocation("/library")}
            className="-ml-4 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Library
          </Button>
          {/* Scroll progress label */}
          <span className="text-sm text-muted-foreground font-medium">
            {Math.round(scrollProgress)}% read
          </span>
        </div>

        <div className="mb-12">
          <span className="text-primary font-bold tracking-wider uppercase text-sm mb-4 block">
            {story.subject} • {story.readTime}
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mb-8">
            {story.title}
          </h1>
        </div>

        {/* Story Content */}
        <div className="prose prose-lg dark:prose-invert prose-headings:font-bold prose-p:leading-relaxed max-w-none mb-16 relative">

          {/* The Story */}
          <div className="bg-muted/30 p-8 rounded-3xl border border-border/50 mb-12">
            <h3 className="text-2xl mt-0 mb-4 flex items-center gap-2">
              <span className="text-3xl">📖</span> The Story
            </h3>
            <p className="text-xl text-foreground/90">{story.story}</p>
          </div>

          {/* Core Concept */}
          <h3 className="text-2xl mt-12 mb-4 text-primary">Core Concept</h3>
          <p>{story.concept}</p>

          {/* Key Points */}
          <h3 className="text-2xl mt-12 mb-4">Key Points</h3>
          <ul className="space-y-2 list-none pl-0">
            {story.keyPoints.map((point, i) => (
              <li key={i} className="flex items-start">
                <CheckCircle2 className="w-6 h-6 text-green-500 mr-3 shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Floating text-selection toolbar */}
        {selection && (
          <div
            className="fixed z-50 -translate-x-1/2 animate-in fade-in zoom-in duration-200"
            style={{ left: selection.x, top: selection.y - window.scrollY }}
          >
            <div className="bg-card text-card-foreground shadow-2xl rounded-xl p-1 flex items-center gap-1 border border-border -translate-y-full mb-2">
              <Button size="sm" variant="ghost" onClick={handleSimplify} className="h-8 text-xs font-semibold px-3">
                <Sparkles className="w-3 h-3 mr-1 text-primary" /> Simplify
              </Button>
              <div className="w-px h-4 bg-border mx-1" />
              <Button size="sm" variant="ghost" onClick={handleAskDoubt} className="h-8 text-xs font-semibold px-3 text-primary hover:text-primary">
                Ask Doubt
              </Button>
            </div>
          </div>
        )}

        <hr className="my-12 border-border/50" />

        {/* Exam Practice Section */}
        <div className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold">Exam Practice</h2>
              <p className="text-sm text-muted-foreground mt-1">
                {viewedQuestions.size}/{story.questions.length} questions reviewed
              </p>
            </div>
            <Button
              onClick={() => setExamModeOpen(true)}
              className="rounded-full shadow-md bg-secondary hover:bg-secondary/90 text-secondary-foreground"
            >
              <GraduationCap className="w-5 h-5 mr-2" />
              Exam Mode
            </Button>
          </div>

          {/* Q&A toggle list */}
          <div className="space-y-4 mb-16">
            {story.questions.map((q, i) => (
              <div key={i} className={`border rounded-2xl overflow-hidden bg-card transition-colors ${viewedQuestions.has(i) ? 'border-green-500/40' : 'border-border/50'}`}>
                <button
                  onClick={() => toggleQuestion(i)}
                  className="w-full text-left px-6 py-4 font-semibold text-lg flex items-center justify-between hover:bg-muted/50 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    {viewedQuestions.has(i) && <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />}
                    {q.q}
                  </span>
                  {openQuestions.includes(i) ? (
                    <ChevronUp className="w-5 h-5 text-muted-foreground shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-muted-foreground shrink-0" />
                  )}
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
            <h3 className="text-2xl font-bold mb-2">Concept Quiz</h3>
            <p className="text-sm text-muted-foreground mb-6">
              {showResults ? `Final score: ${finalScore}/${story.quiz.length}` : "Select an answer for each question, then submit."}
            </p>

            <div className="space-y-10">
              {story.quiz.map((q, qIndex) => (
                <div key={qIndex}>
                  <p className="font-semibold text-lg mb-4">{qIndex + 1}. {q.question}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {q.options.map((opt, optIndex) => {
                      const isSelected = quizAnswers[qIndex] === optIndex;
                      const isCorrect = q.answer === optIndex;
                      const isLocked = quizLocked[qIndex];

                      let btnStyle = "border-border/50 bg-card hover:border-primary hover:bg-primary/5 text-foreground";

                      if (isLocked || showResults) {
                        if (isCorrect) btnStyle = "border-green-500 bg-green-500/10 text-green-700 dark:text-green-400";
                        else if (isSelected && !isCorrect) btnStyle = "border-red-500 bg-red-500/10 text-red-700 dark:text-red-400";
                        else btnStyle = "border-border/30 bg-card opacity-40";
                      } else if (isSelected) {
                        btnStyle = "border-primary bg-primary/10 text-primary";
                      }

                      return (
                        <button
                          key={optIndex}
                          disabled={isLocked || showResults}
                          onClick={() => handleQuizSelect(qIndex, optIndex)}
                          className={`text-left px-5 py-4 rounded-xl border-2 transition-all font-medium ${btnStyle}`}
                        >
                          {opt}
                          {(isLocked || showResults) && isCorrect && (
                            <span className="ml-2 text-green-600 font-bold">✓</span>
                          )}
                          {(isLocked || showResults) && isSelected && !isCorrect && (
                            <span className="ml-2 text-red-600 font-bold">✗</span>
                          )}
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
                  disabled={!allAnswered}
                  className="rounded-full px-12 h-14 text-lg"
                >
                  {allAnswered ? "Submit Quiz" : `Answer all ${story.quiz.length} questions to submit`}
                </Button>
              ) : (
                <div className="text-center animate-in fade-in slide-in-from-bottom-4">
                  <div className="text-6xl mb-2 font-black text-primary">
                    {finalScore} / {story.quiz.length}
                  </div>
                  <p className="text-xl font-medium text-muted-foreground mb-6">
                    {finalScore === story.quiz.length
                      ? "Perfect score! Brilliant work. 🎉"
                      : finalScore >= Math.ceil(story.quiz.length * 0.6)
                        ? "Good job! Keep studying to improve."
                        : "Keep practicing — review the key points above!"}
                  </p>
                  <div className="flex gap-3 flex-wrap justify-center">
                    <Button variant="outline" onClick={retakeQuiz} className="rounded-full">
                      Retake Quiz
                    </Button>
                    <Button onClick={() => setLocation("/library")} className="rounded-full">
                      Back to Library
                    </Button>
                  </div>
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
            <DialogDescription>Quick revision for the exam — no distractions.</DialogDescription>
          </DialogHeader>
          <div className="mt-4 space-y-6">
            <div className="p-4 bg-muted/30 rounded-xl border border-border/50">
              <h4 className="font-bold mb-2 text-sm uppercase tracking-wide text-muted-foreground">TL;DR Summary</h4>
              <p className="text-base leading-relaxed">{story.concept}</p>
            </div>
            <div>
              <h4 className="font-bold mb-3 text-lg">Key Takeaways</h4>
              <ul className="space-y-3">
                {story.keyPoints.map((point, i) => (
                  <li key={i} className="flex items-start text-sm bg-background rounded-xl p-3 border border-border/40">
                    <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold mr-3 shrink-0">
                      {i + 1}
                    </div>
                    <span className="font-medium">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-3 text-lg">Short Answers</h4>
              <div className="space-y-3">
                {story.questions.map((q, i) => (
                  <div key={i} className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                    <p className="font-semibold text-sm mb-1">{q.q}</p>
                    <p className="text-sm text-muted-foreground">{q.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Simplify Dialog */}
      <Dialog open={simplifyOpen} onOpenChange={setSimplifyOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" /> Simplified Explanation
            </DialogTitle>
            <DialogDescription>Selected text broken down simply for you.</DialogDescription>
          </DialogHeader>
          <div className="mt-2 space-y-4">
            <div className="p-3 bg-muted/50 rounded-lg border border-border/50 text-sm italic text-muted-foreground line-clamp-3">
              "{simplifyText}"
            </div>
            <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl text-base leading-relaxed">
              {simplification}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
