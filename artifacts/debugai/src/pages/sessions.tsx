import { useState } from "react";
import { Layout } from "@/components/layout";
import { useListSessions, getListSessionsQueryKey } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, Code2, Clock } from "lucide-react";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";

export default function Sessions() {
  const [language, setLanguage] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [search, setSearch] = useState("");

  const params: any = {};
  if (language !== "all") params.language = language;
  if (status !== "all") params.status = status;

  const { data: sessions, isLoading } = useListSessions(params, {
    query: {
      queryKey: getListSessionsQueryKey(params)
    }
  });

  const filteredSessions = sessions?.filter(s => 
    s.title.toLowerCase().includes(search.toLowerCase()) || 
    s.errorMessage.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-mono font-bold tracking-tight">Session Log</h1>
            <p className="text-muted-foreground mt-1">Browse and filter past debugging sessions.</p>
          </div>
          <Link href="/sessions/new" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 font-mono">
            New Session
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by title or error..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 font-mono text-sm bg-card"
            />
          </div>
          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger className="w-[180px] font-mono text-sm bg-card">
              <SelectValue placeholder="Language" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Languages</SelectItem>
              <SelectItem value="Python">Python</SelectItem>
              <SelectItem value="JavaScript">JavaScript</SelectItem>
              <SelectItem value="TypeScript">TypeScript</SelectItem>
              <SelectItem value="Go">Go</SelectItem>
              <SelectItem value="Rust">Rust</SelectItem>
              <SelectItem value="Java">Java</SelectItem>
              <SelectItem value="C++">C++</SelectItem>
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-[180px] font-mono text-sm bg-card">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="analyzing">Analyzing</SelectItem>
              <SelectItem value="analyzed">Analyzed</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : filteredSessions && filteredSessions.length > 0 ? (
          <div className="grid gap-4">
            {filteredSessions.map((session) => (
              <Link key={session.id} href={`/sessions/${session.id}`} className="block group">
                <div className="bg-card border border-border p-4 rounded-lg hover:border-primary/50 transition-colors flex items-center justify-between">
                  <div className="flex-1 min-w-0 pr-4">
                    <h3 className="font-mono text-base font-semibold truncate group-hover:text-primary transition-colors">
                      {session.title || "Untitled Session"}
                    </h3>
                    <div className="mt-1 flex items-center space-x-4 text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <Code2 className="h-4 w-4 mr-1.5" />
                        {session.language}
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1.5" />
                        {formatDistanceToNow(new Date(session.createdAt))} ago
                      </div>
                    </div>
                  </div>
                  <div>
                    <Badge variant={session.status === 'analyzed' ? 'default' : session.status === 'failed' ? 'destructive' : 'secondary'} className={session.status === 'analyzed' ? 'bg-green-500/10 text-green-500 border-green-500/20' : session.status === 'pending' || session.status === 'analyzing' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' : ''}>
                      {session.status}
                    </Badge>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 border border-dashed border-border rounded-lg">
            <p className="text-muted-foreground text-sm">No sessions match your criteria.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
