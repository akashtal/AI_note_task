"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AIButton } from "@/components/notes/ai-button";
import { DashboardHeader } from "@/components/dashboard/header";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export default function NoteEditorPage() {
  const router = useRouter();
  const params = useParams();
  const noteId = params.id as string;
  const isNewNote = noteId === "new";

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [isLoading, setIsLoading] = useState(!isNewNote);
  const [isSaving, setIsSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState<string | null>(null);

  // Fetch existing note if editing
  useEffect(() => {
    if (!isNewNote) {
      fetchNote();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noteId]);

  const fetchNote = async () => {
    try {
      const response = await fetch(`/api/notes/${noteId}`);
      if (!response.ok) throw new Error("Note not found");
      
      const data = await response.json();
      const note: Note = data.note;
      
      setTitle(note.title);
      setContent(note.content);
      setTags(note.tags || []);
    } catch {
      toast.error("Failed to load note");
      router.push("/dashboard");
    } finally {
      setIsLoading(false);
    }
  };

  // Save note
  const handleSave = async () => {
    if (!title.trim()) {
      toast.error("Please enter a title");
      return;
    }
    if (!content.trim()) {
      toast.error("Please enter some content");
      return;
    }

    setIsSaving(true);
    try {
      const url = isNewNote ? "/api/notes" : `/api/notes/${noteId}`;
      const method = isNewNote ? "POST" : "PATCH";
      
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, tags }),
      });

      if (!response.ok) throw new Error("Failed to save note");
      
      const data = await response.json();
      toast.success(isNewNote ? "Note created!" : "Note saved!");
      
      if (isNewNote) {
        router.push(`/notes/${data.note.id}`);
      }
    } catch {
      toast.error("Failed to save note");
    } finally {
      setIsSaving(false);
    }
  };

  // AI: Summarize
  const handleAISummarize = async () => {
    if (!content.trim()) {
      toast.error("Please enter some content first");
      return;
    }

    setAiLoading("summarize");
    try {
      const response = await fetch("/api/ai/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: content }),
      });

      if (!response.ok) throw new Error("Failed to summarize");
      
      const data = await response.json();
      toast.success("Summary generated!");
      
      // Append summary to content
      setContent((prev) => `${prev}\n\n---\n\n**AI Summary:**\n${data.summary}`);
    } catch {
      toast.error("Failed to generate summary");
    } finally {
      setAiLoading(null);
    }
  };

  // AI: Improve
  const handleAIImprove = async () => {
    if (!content.trim()) {
      toast.error("Please enter some content first");
      return;
    }

    setAiLoading("improve");
    try {
      const response = await fetch("/api/ai/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: content }),
      });

      if (!response.ok) throw new Error("Failed to improve");
      
      const data = await response.json();
      toast.success("Content improved!");
      setContent(data.improvedText);
    } catch {
      toast.error("Failed to improve content");
    } finally {
      setAiLoading(null);
    }
  };

  // AI: Generate Tags
  const handleAITags = async () => {
    const textToAnalyze = `${title}\n\n${content}`;
    
    if (!textToAnalyze.trim()) {
      toast.error("Please enter title and content first");
      return;
    }

    setAiLoading("tags");
    try {
      const response = await fetch("/api/ai/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textToAnalyze }),
      });

      if (!response.ok) throw new Error("Failed to generate tags");
      
      const data = await response.json();
      const newTags = data.tags.filter((tag: string) => !tags.includes(tag));
      
      if (newTags.length > 0) {
        setTags((prev) => [...prev, ...newTags]);
        toast.success(`Added ${newTags.length} new tag(s)!`);
      } else {
        toast.info("No new tags to add");
      }
    } catch {
      toast.error("Failed to generate tags");
    } finally {
      setAiLoading(null);
    }
  };

  // Tag management
  const handleAddTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTag();
    }
  };

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="flex h-screen items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <DashboardHeader />
        
        <main className="container max-w-4xl py-8">
          {/* Navigation and Actions */}
          <div className="mb-6 flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => router.push("/dashboard")}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Notes
            </Button>
            
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save
                </>
              )}
            </Button>
          </div>

          {/* Note Editor */}
          <div className="space-y-6">
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <Input
                    placeholder="Note Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="text-2xl font-bold border-none px-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                  />
                  
                  <Separator />
                  
                  <Textarea
                    placeholder="Start writing your note..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="min-h-[400px] resize-none border-none px-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                  />
                </div>
              </CardContent>
            </Card>

            {/* AI Tools */}
            <Card>
              <CardContent className="pt-6">
                <h3 className="mb-4 text-lg font-semibold">AI Tools</h3>
                <div className="flex flex-wrap gap-2">
                  <AIButton
                    onClick={handleAISummarize}
                    isLoading={aiLoading === "summarize"}
                    disabled={aiLoading !== null}
                  >
                    Summarize
                  </AIButton>
                  <AIButton
                    onClick={handleAIImprove}
                    isLoading={aiLoading === "improve"}
                    disabled={aiLoading !== null}
                  >
                    Improve Writing
                  </AIButton>
                  <AIButton
                    onClick={handleAITags}
                    isLoading={aiLoading === "tags"}
                    disabled={aiLoading !== null}
                  >
                    Generate Tags
                  </AIButton>
                </div>
              </CardContent>
            </Card>

            {/* Tags */}
            <Card>
              <CardContent className="pt-6">
                <h3 className="mb-4 text-lg font-semibold">Tags</h3>
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add a tag..."
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={handleKeyPress}
                    />
                    <Button onClick={handleAddTag} variant="secondary">
                      Add
                    </Button>
                  </div>
                  
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {tags.map((tag, index) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground"
                          onClick={() => handleRemoveTag(tag)}
                        >
                          {tag} ×
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}

