"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface ProfileContentProps {
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}

export function ProfileContent({ user }: ProfileContentProps) {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-3xl py-8">
        <div className="mb-6">
          <Button
            variant="ghost"
            className="gap-2"
            onClick={() => router.push("/dashboard")}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>
        </div>

        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
            <p className="text-muted-foreground">
              Manage your account settings and preferences
            </p>
          </div>

          <Separator />

          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>
                Your account details and contact information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <div className="text-sm font-medium text-muted-foreground">
                  Name
                </div>
                <div className="text-lg">{user.name || "Not set"}</div>
              </div>
              <Separator />
              <div className="grid gap-2">
                <div className="text-sm font-medium text-muted-foreground">
                  Email
                </div>
                <div className="text-lg">{user.email}</div>
              </div>
              <Separator />
              <div className="grid gap-2">
                <div className="text-sm font-medium text-muted-foreground">
                  User ID
                </div>
                <div className="font-mono text-sm text-muted-foreground">
                  {user.id}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>About AI Note-Taking App</CardTitle>
              <CardDescription>
                Smart note-taking with AI-powered features
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                <p>
                  <strong>AI Summarize:</strong> Automatically condense long notes
                  into concise summaries.
                </p>
                <p>
                  <strong>AI Improve:</strong> Enhance grammar, clarity, and
                  readability of your content.
                </p>
                <p>
                  <strong>AI Tags:</strong> Generate relevant tags automatically
                  based on note content.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

