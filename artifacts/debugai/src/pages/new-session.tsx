import { useState } from "react";
import { Layout } from "@/components/layout";
import { useCreateSession } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Code2, AlertCircle } from "lucide-react";

export default function NewSession() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [title, setTitle] = useState("");
  const [language, setLanguage] = useState("TypeScript");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const createMutation = useCreateSession();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !code || !errorMessage) {
      toast({ title: "Validation Error", description: "Please fill out all fields.", variant: "destructive" });
      return;
    }

    createMutation.mutate(
      { data: { title, language, code, errorMessage } },
      {
        onSuccess: (data) => {
          toast({ title: "Session Created", description: "Debug session initialized successfully." });
          setLocation(`/sessions/${data.id}`);
        },
        onError: () => {
          toast({ title: "Error", description: "Failed to create session.", variant: "destructive" });
        }
      }
    );
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-mono font-bold tracking-tight">Initialize Debug Session</h1>
          <p className="text-muted-foreground mt-1">Provide the broken code and error output for analysis.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 bg-card border border-border p-6 rounded-xl">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="title" className="font-mono">Session Title</Label>
              <Input 
                id="title" 
                placeholder="e.g., Null pointer in user authentication" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="font-mono text-sm bg-background border-border"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="language" className="font-mono">Language</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="font-mono text-sm bg-background border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TypeScript">TypeScript</SelectItem>
                  <SelectItem value="JavaScript">JavaScript</SelectItem>
                  <SelectItem value="Python">Python</SelectItem>
                  <SelectItem value="Go">Go</SelectItem>
                  <SelectItem value="Rust">Rust</SelectItem>
                  <SelectItem value="Java">Java</SelectItem>
                  <SelectItem value="C++">C++</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="code" className="flex items-center font-mono">
              <Code2 className="h-4 w-4 mr-2 text-primary" />
              Source Code
            </Label>
            <Textarea 
              id="code" 
              placeholder="// Paste your broken code here..." 
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="font-mono text-sm min-h-[300px] bg-background border-border resize-y p-4 whitespace-pre"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="error" className="flex items-center font-mono">
              <AlertCircle className="h-4 w-4 mr-2 text-destructive" />
              Error Message / Stack Trace
            </Label>
            <Textarea 
              id="error" 
              placeholder="Paste the exact error output or stack trace..." 
              value={errorMessage}
              onChange={(e) => setErrorMessage(e.target.value)}
              className="font-mono text-sm min-h-[150px] bg-background border-border resize-y p-4 text-destructive-foreground/80 whitespace-pre"
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-border">
            <Button type="submit" className="font-mono font-bold px-8" disabled={createMutation.isPending}>
              {createMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Submit for Analysis
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
