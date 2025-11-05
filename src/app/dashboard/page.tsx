"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Archive, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/notes/search-bar";
import { NoteCard } from "@/components/notes/note-card";
import { DashboardHeader } from "@/components/dashboard/header";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export default function DashboardPage() {
  const router = useRouter();
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"active" | "archived">("active");

  // Fetch notes from API
  const fetchNotes = async (archived: boolean = false) => {
    try {
      setIsLoading(true);
      const response = await fetch(
        `/api/notes?archived=${archived}&search=${encodeURIComponent(searchQuery)}`
      );
      
      if (!response.ok) {
        throw new Error("Failed to fetch notes");
      }
      
      const data = await response.json();
      setNotes(data.notes || []);
    } catch (error) {
      toast.error("Failed to load notes");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchNotes(activeTab === "archived");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, searchQuery]);

  // Handle note deletion
  const handleDelete = async (noteId: string) => {
    try {
      const response = await fetch(`/api/notes/${noteId}`, {
        method: "DELETE",
      });
      
      if (!response.ok) {
        throw new Error("Failed to delete note");
      }
      
      toast.success("Note deleted successfully");
      fetchNotes(activeTab === "archived");
    } catch (error) {
      toast.error("Failed to delete note");
      console.error(error);
    }
  };

  // Handle note archiving
  const handleArchive = async (noteId: string, isArchived: boolean) => {
    try {
      const response = await fetch(`/api/notes/${noteId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isArchived }),
      });
      
      if (!response.ok) {
        throw new Error("Failed to archive note");
      }
      
      toast.success(isArchived ? "Note archived" : "Note restored");
      fetchNotes(activeTab === "archived");
    } catch (error) {
      toast.error("Failed to archive note");
      console.error(error);
    }
  };

  // Handle note edit
  const handleEdit = (note: Note) => {
    router.push(`/notes/${note.id}`);
  };

  // Handle create new note
  const handleCreateNote = () => {
    router.push("/notes/new");
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <DashboardHeader />
        
        <main className="container py-8">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">My Notes</h2>
              <p className="text-muted-foreground">
                Create and manage your notes with AI assistance
              </p>
            </div>
            <Button onClick={handleCreateNote} size="lg">
              <Plus className="mr-2 h-4 w-4" />
              New Note
            </Button>
          </div>

          <div className="mb-6">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search your notes..."
            />
          </div>

          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "active" | "archived")}>
            <TabsList>
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="archived">
                <Archive className="mr-2 h-4 w-4" />
                Archived
              </TabsTrigger>
            </TabsList>

            <TabsContent value="active" className="mt-6">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : notes.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <p className="text-lg font-medium text-muted-foreground">
                    {searchQuery ? "No notes found" : "No notes yet"}
                  </p>
                  <p className="text-sm text-muted-foreground mb-4">
                    {searchQuery
                      ? "Try a different search term"
                      : "Create your first note to get started"}
                  </p>
                  {!searchQuery && (
                    <Button onClick={handleCreateNote}>
                      <Plus className="mr-2 h-4 w-4" />
                      Create Note
                    </Button>
                  )}
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {notes.map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                      onArchive={handleArchive}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="archived" className="mt-6">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : notes.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Archive className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-lg font-medium text-muted-foreground">
                    No archived notes
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {notes.map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                      onArchive={handleArchive}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </ProtectedRoute>
  );
}
