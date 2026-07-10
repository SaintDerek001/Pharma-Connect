import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Sparkles, Info } from "lucide-react";

export default function DrugSummarizer() {
  const [query, setQuery] = useState("");

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Sparkles className="h-7 w-7 text-primary" />
          AI Drug Information Summarizer
        </h1>
        <p className="text-muted-foreground">
          Get an easy-to-understand AI summary of any medicine's uses, dosage, and side effects.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Ask about a medicine</CardTitle>
          <CardDescription>e.g. "Tell me about Amoxicillin" or "What are the side effects of Ibuprofen?"</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Enter a medicine name or question..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            rows={3}
            data-testid="input-drug-query"
          />
          <Button disabled className="w-full" data-testid="button-summarize">
            Summarize with AI
          </Button>

          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Coming soon</AlertTitle>
            <AlertDescription>
              This AI feature requires an OpenAI API key to be configured. Once connected, it will
              generate plain-language summaries of drug information on demand.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}
