import React from "react";
import { useListBlogPosts } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Clock, User } from "lucide-react";

export default function Blog() {
  const { data: posts, isLoading } = useListBlogPosts();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Health Blog</h1>
        <p className="text-muted-foreground">Latest health tips, medical news, and wellness advice.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          [...Array(6)].map((_, i) => (
            <div key={i} className="flex flex-col space-y-3">
              <Skeleton className="h-48 w-full rounded-xl" />
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-20 w-full" />
            </div>
          ))
        ) : (
          posts?.map((post) => (
            <Link key={post.id} href={`/blog/${post.id}`}>
              <Card className="h-full overflow-hidden hover:shadow-md transition-all cursor-pointer group flex flex-col">
                {post.imageUrl ? (
                  <div className="h-48 overflow-hidden">
                    <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                  </div>
                ) : (
                  <div className="h-48 bg-primary/5 flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-primary font-bold text-xl">{post.category.substring(0,2)}</span>
                    </div>
                  </div>
                )}
                <CardHeader className="flex-1 pb-2">
                  <div className="mb-2">
                    <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">{post.category}</Badge>
                  </div>
                  <CardTitle className="line-clamp-2 text-xl">{post.title}</CardTitle>
                  <CardDescription className="line-clamp-3 mt-2">{post.excerpt}</CardDescription>
                </CardHeader>
                <CardFooter className="pt-4 border-t text-sm text-muted-foreground flex justify-between">
                  <div className="flex items-center">
                    <User className="mr-1 h-3 w-3" />
                    {post.authorName}
                  </div>
                  <div className="flex items-center">
                    <Clock className="mr-1 h-3 w-3" />
                    {post.readTimeMinutes} min read
                  </div>
                </CardFooter>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
