import { Layout } from "@/components/layout";
import { useGetSession, getGetSessionQueryKey, useAnalyzeSession } from "@workspace/api-client-react";
import { useRoute } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Play, Copy, CheckCircle2, AlertTriangle, Code2, FileText, Bug } from "lucide-react";
import { useState } from "react";

export default function SessionDetail() {
  const [, params] = useRoute("/sessions/:id");
  const id = parseInt(params?.id || "0", 10);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [copied, setCopied] = useState(false);

  const { data: session, isLoading, isError } = useGetSession(id, {
    query: {
      enabled: !!id,
      queryKey: getGetSessionQueryKey(id),
      refetchInterval: 5000
    }
  });

  const analyzeMutation = useAnalyzeSession();

  const handleAnalyze = () => {
    analyzeMutation.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Analysis Complete", description: "Root cause identified." });
        queryClient.invalidateQueries({ queryKey: getGetSessionQueryKey(id) });
      },
      onError: (error) => {
        toast({ title: "Analysis Failed", description: error instanceof Error ? error.message : "Could not complete analysis.", variant: "destructive" });
      }
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: "Copied", description: "Code copied to clipboard." });
  };

  if (isLoading) {
    return <Layout><div className="flex justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div></Layout>;
  }

  if (isError || !session) {
    return <Layout><div className="text-center py-24 text-destructive font-mono">Session not found or error loading.</div></Layout>;
  }

  const isAnalyzed = session.status === "analyzed" && session.analysis;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card p-6 rounded-xl border border-border">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <Badge variant="outline" className="font-mono text-xs border-primary/50 text-primary">{session.language}</Badge>
              <Badge variant={session.status === 'analyzed' ? 'default' : session.status === 'failed' ? 'destructive' : 'secondary'} className={session.status === 'analyzed' ? 'bg-green-500/10 text-green-500 border-green-500/20' : session.status === 'pending' || session.status === 'analyzing' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' : ''}>
                {session.status}
              </Badge>
            </div>
            <h1 className="text-2xl font-mono font-bold tracking-tight">{session.title}</h1>
          </div>
          
          <div>
            {!isAnalyzed && (
              <Button 
                onClick={handleAnalyze} 
                disabled={analyzeMutation.isPending || session.status === 'analyzing'}
                className="font-mono font-bold"
              >
                {analyzeMutation.isPending || session.status === 'analyzing' ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Play className="h-4 w-4 mr-2" />
                )}
                Run AI Analysis
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column: Inputs */}
          <div className="space-y-6">
            <Card className="bg-card border-border overflow-hidden">
              <CardHeader className="bg-muted/30 border-b border-border py-3 flex flex-row items-center justify-between">
  <CardTitle className="text-sm font-mono flex items-center">
    <Code2 className="h-4 w-4 mr-2 text-primary" />
    Source Code
  </CardTitle>

  <Button
    variant="ghost"
    size="sm"
    className="h-7 text-xs font-mono"
    onClick={() => copyToClipboard(session.code)}
  >
    <Copy className="h-3 w-3 mr-1" />
    Copy Code
  </Button>
</CardHeader>
              <CardContent className="p-0">
                <pre className="p-4 text-sm font-mono overflow-x-auto text-foreground/90">
                  {session.code}
                </pre>
              </CardContent>
            </Card>

            <Card className="bg-card border-border overflow-hidden">
              <CardHeader className="bg-destructive/5 border-b border-destructive/10 py-3">
                <CardTitle className="text-sm font-mono flex items-center text-destructive">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Error Message
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <pre className="p-4 text-sm font-mono overflow-x-auto text-destructive-foreground/80 whitespace-pre-wrap break-words">
                  {session.errorMessage}
                </pre>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Output */}
          <div className="space-y-6">
            {isAnalyzed ? (
              <>
                <Card className="bg-card border-primary/20 shadow-[0_0_15px_rgba(var(--primary),0.05)] overflow-hidden">
                  <CardHeader className="bg-primary/5 border-b border-primary/10 py-3">
                    <CardTitle className="text-sm font-mono flex items-center text-primary">
                      <Bug className="h-4 w-4 mr-2" />
                      Root Cause Analysis
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-5">
                    <p className="text-sm leading-relaxed text-foreground/90 font-sans">
                      {session.analysis?.rootCause}
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-card border-green-500/20 shadow-[0_0_15px_rgba(34,197,94,0.05)] overflow-hidden">
                  <CardHeader className="bg-green-500/5 border-b border-green-500/10 py-3 flex flex-row items-center justify-between">
                    <CardTitle className="text-sm font-mono flex items-center text-green-500">
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Fixed Code
                    </CardTitle>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-7 text-xs font-mono text-green-500 hover:text-green-400 hover:bg-green-500/10"
                      onClick={() => session.analysis?.fixedCode && copyToClipboard(session.analysis.fixedCode)}
                    >
                      {copied ? <CheckCircle2 className="h-3 w-3 mr-1" /> : <Copy className="h-3 w-3 mr-1" />}
                      Copy Fix
                    </Button>
                  </CardHeader>
                  <CardContent className="p-0">
                    <pre className="p-4 text-sm font-mono overflow-x-auto text-foreground/90 bg-[#0a0a0a]">
                      {session.analysis?.fixedCode}
                    </pre>
                  </CardContent>
                </Card>

                <Card className="bg-card border-border overflow-hidden">
                  <CardHeader className="bg-muted/30 border-b border-border py-3">
                    <CardTitle className="text-sm font-mono flex items-center">
                      <FileText className="h-4 w-4 mr-2 text-primary" />
                      Explanation
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-5">
                    <p className="text-sm leading-relaxed text-foreground/80 font-sans whitespace-pre-wrap">
                      {session.analysis?.explanation}
                    </p>
                  </CardContent>
                </Card>
              </>
            ) : (
              <div className="h-full min-h-[400px] border border-dashed border-border rounded-xl flex flex-col items-center justify-center p-8 text-center bg-card/50">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Code2 className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-mono font-bold mb-2">Awaiting Analysis</h3>
                <p className="text-sm text-muted-foreground max-w-[250px]">
                  Click the "Run AI Analysis" button to identify the root cause and generate a fix.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
