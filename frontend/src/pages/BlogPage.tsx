import { Link } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { CalendarDays, Clock, ArrowRight } from 'lucide-react';
import { blogPosts } from '@/lib/blog-posts';

const categoryColors: Record<string, string> = {
  'Interview Prep': 'bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/20',
  'Architecture': 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20',
  'Databases': 'bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/20',
  'Distributed Systems': 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20',
  'Infrastructure': 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/20',
  'System Design': 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20',
};

export default function BlogPage() {
  return (
    <div className="container mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <SEO
        title="Blog — System Design Guides, Interview Prep & Architecture Patterns"
        description="Learn system design, prepare for interviews, and master software architecture. In-depth guides on distributed systems, databases, microservices, and more."
        path="/blog"
      />

      <div className="text-center mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
          System Design Blog
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          In-depth guides on system design, architecture patterns, and interview preparation.
        </p>
      </div>

      <div className="grid gap-6">
        {blogPosts.map((post) => (
          <Link key={post.slug} to={`/blog/${post.slug}`}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer group">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3 mb-2">
                  <Badge variant="outline" className={categoryColors[post.category] || ''}>
                    {post.category}
                  </Badge>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CalendarDays className="h-3 w-3" />
                    {new Date(post.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {post.readTime}
                  </div>
                </div>
                <h2 className="text-xl font-bold group-hover:text-primary transition-colors">
                  {post.title}
                </h2>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">{post.description}</p>
                <span className="text-sm font-medium text-primary flex items-center gap-1 group-hover:gap-2 transition-all">
                  Read article <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
