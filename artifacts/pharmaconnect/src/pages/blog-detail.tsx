import React from "react";
import { useGetBlogPost } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Clock, User, Calendar } from "lucide-react";

export default function BlogDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const { data: post, isLoading } = useGetBlogPost(id);

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    );
  }

  if (!post) {
    return <div>Post not found</div>;
  }

  return (
    <article className="max-w-3xl mx-auto space-y-8 pb-12">
      <Link href="/blog" className="inline-flex items-center text-sm text-primary hover:underline font-medium">
        <ArrowLeft className="h-4 w-4 mr-1" />
        Back to articles
      </Link>

      <header className="space-y-4">
        <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 text-sm py-1 px-3">
          {post.category}
        </Badge>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">{post.title}</h1>
        
        <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground pt-4 border-t">
          <div className="flex items-center">
            <User className="mr-2 h-4 w-4" />
            <span className="font-medium text-foreground">{post.authorName}</span>
          </div>
          <div className="flex items-center">
            <Calendar className="mr-2 h-4 w-4" />
            {new Date(post.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
          <div className="flex items-center">
            <Clock className="mr-2 h-4 w-4" />
            {post.readTimeMinutes} min read
          </div>
        </div>
      </header>

      {post.imageUrl && (
        <div className="rounded-xl overflow-hidden aspect-video bg-muted">
          <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" />
        </div>
      )}

      {post.excerpt && (
        <div className="text-xl text-muted-foreground font-medium italic border-l-4 border-primary pl-6 py-2 my-8">
          {post.excerpt}
        </div>
      )}

      <div className="prose prose-slate dark:prose-invert max-w-none text-lg leading-relaxed">
        {/* Simulating markdown content rendering since it comes as plain string in the mock */}
        {post.content.split('\n\n').map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </div>

      {post.tags && (
        <div className="pt-8 border-t flex flex-wrap gap-2">
          <span className="text-sm text-muted-foreground mr-2 font-medium">Tags:</span>
          {post.tags.split(',').map(tag => (
            <Badge key={tag} variant="outline" className="text-xs bg-secondary/50">#{tag.trim()}</Badge>
          ))}
        </div>
      )}
    </article>
  );
}
