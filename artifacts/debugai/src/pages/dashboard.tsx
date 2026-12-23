import { Layout } from "@/components/layout";
import { useGetStatsSummary, useGetRecentActivity } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Activity, CheckCircle2, Clock, Code2, AlertTriangle } from "lucide-react";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetStatsSummary();
  const { data: recent, isLoading: recentLoading } = useGetRecentActivity();

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-mono font-bold tracking-tight">System Status</h1>
          <p className="text-muted-foreground mt-2">Overview of your debugging activities.</p>
        </div>

        {statsLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : stats ? (
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="bg-card border-border shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Sessions</CardTitle>
                <Activity className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-mono font-bold">{stats.totalSessions}</div>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Analyzed</CardTitle>
                <CheckCircle2 className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-mono font-bold text-green-500">{stats.analyzedSessions}</div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Pending / Failed</CardTitle>
                <AlertTriangle className="h-4 w-4 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-mono font-bold text-yellow-500">{stats.pendingSessions}</div>
              </CardContent>
            </Card>
          </div>
        ) : null}

        <div className="grid gap-6 md:grid-cols-2">
          {/* Recent Activity */}
          <Card className="bg-card border-border shadow-sm col-span-1">
            <CardHeader>
              <CardTitle className="text-lg font-mono">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {recentLoading ? (
                <div className="flex justify-center py-4"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
              ) : recent && recent.length > 0 ? (
                <div className="space-y-4">
                  {recent.map((session) => (
                    <Link key={session.id} href={`/sessions/${session.id}`} className="flex items-center justify-between p-3 rounded-md border border-border bg-background hover:border-primary/50 transition-colors group">
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
                          {session.title || "Untitled Session"}
                        </p>
                        <div className="flex items-center mt-1 space-x-2 text-xs text-muted-foreground">
                          <Code2 className="h-3 w-3" />
                          <span>{session.language}</span>
                          <span>&bull;</span>
                          <Clock className="h-3 w-3" />
                          <span>{formatDistanceToNow(new Date(session.createdAt))} ago</span>
                        </div>
                      </div>
                      <div className="ml-4 flex-shrink-0">
                        <Badge variant={session.status === 'analyzed' ? 'default' : session.status === 'failed' ? 'destructive' : 'secondary'} className={session.status === 'analyzed' ? 'bg-green-500/10 text-green-500 hover:bg-green-500/20 border-green-500/20' : session.status === 'pending' || session.status === 'analyzing' ? 'bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20 border-yellow-500/20' : ''}>
                          {session.status}
                        </Badge>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-muted-foreground text-center py-8">No recent activity found.</div>
              )}
            </CardContent>
          </Card>

          {/* Languages Breakdown */}
          <Card className="bg-card border-border shadow-sm col-span-1">
            <CardHeader>
              <CardTitle className="text-lg font-mono">Language Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <div className="flex justify-center py-4"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
              ) : stats && stats.languageBreakdown.length > 0 ? (
                <div className="space-y-4">
                  {stats.languageBreakdown.map((item) => (
                    <div key={item.language} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Code2 className="h-4 w-4 text-muted-foreground" />
                        <span className="font-mono text-sm">{item.language}</span>
                      </div>
                      <span className="font-mono text-sm font-bold">{item.count}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-muted-foreground text-center py-8">No language data available.</div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
