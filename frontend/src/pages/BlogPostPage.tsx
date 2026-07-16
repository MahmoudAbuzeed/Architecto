import { useParams, Link, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CalendarDays, Clock, ArrowLeft, ArrowRight } from 'lucide-react';
import { getBlogPost, blogPosts } from '@/lib/blog-posts';
import ReactMarkdown from 'react-markdown';

const BASE_URL = 'https://www.archeticto.com';

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getBlogPost(slug) : undefined;

  if (!post) return <Navigate to="/blog" replace />;

  const currentIndex = blogPosts.findIndex((p) => p.slug === post.slug);
  const nextPost = currentIndex < blogPosts.length - 1 ? blogPosts[currentIndex + 1] : undefined;
  const prevPost = currentIndex > 0 ? blogPosts[currentIndex - 1] : undefined;
  const url = `${BASE_URL}/blog/${post.slug}`;
  const pageTitle = `${post.title} | Architecto Blog`;

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={post.description} />
        <meta name="keywords" content={post.keywords} />
        <link rel="canonical" href={url} />

        <meta property="og:type" content="article" />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.description} />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={`${BASE_URL}/og-image.png?v=2`} />
        <meta property="article:published_time" content={post.date} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={post.title} />
        <meta name="twitter:description" content={post.description} />
        <meta name="twitter:image" content={`${BASE_URL}/og-image.png?v=2`} />

        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: post.title,
            description: post.description,
            datePublished: post.date,
            url,
            author: { '@type': 'Organization', name: 'Architecto' },
            publisher: {
              '@type': 'Organization',
              name: 'Architecto',
              url: BASE_URL,
            },
          })}
        </script>
      </Helmet>

      <Link to="/blog" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Blog
      </Link>

      <article>
        <header className="mb-8">
          <Badge variant="outline" className="mb-3">{post.category}</Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">{post.title}</h1>
          <p className="text-lg text-muted-foreground mb-4">{post.description}</p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" />
              {new Date(post.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              {post.readTime}
            </div>
          </div>
        </header>

        <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:scroll-mt-20 prose-h2:text-2xl prose-h3:text-lg prose-pre:bg-slate-900 prose-pre:text-slate-50 prose-code:text-sm">
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </div>
      </article>

      {/* CTA */}
      <div className="mt-12 rounded-lg border bg-primary/5 p-6 text-center">
        <h3 className="text-xl font-bold mb-2">Ready to practice?</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Learn system design interactively with AI — 111 topics, mock interviews, and architecture generation.
        </p>
        <Button asChild>
          <Link to="/register">Start Free →</Link>
        </Button>
      </div>

      {/* Prev / Next */}
      <div className="mt-8 flex justify-between gap-4">
        {prevPost ? (
          <Link to={`/blog/${prevPost.slug}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3.5 w-3.5" /> {prevPost.title}
          </Link>
        ) : <div />}
        {nextPost ? (
          <Link to={`/blog/${nextPost.slug}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground text-right">
            {nextPost.title} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        ) : <div />}
      </div>
    </div>
  );
}
