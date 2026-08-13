import React, { useState } from "react";
import { useIdentifyMedicine } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Camera, Info, Upload, AlertCircle } from "lucide-react";

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(",")[1] ?? "");
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function MedicineIdentifier() {
  const [preview, setPreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const identifyMutation = useIdentifyMedicine();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
      const base64 = await fileToBase64(file);
      setImageBase64(base64);
    }
  };

  const handleIdentify = () => {
    if (!imageBase64) return;
    identifyMutation.mutate({ data: { imageBase64 } });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Camera className="h-7 w-7 text-primary" />
          AI Medicine Image Recognition
        </h1>
        <p className="text-muted-foreground">
          Upload a photo of a pill or medicine package to identify it using AI.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Upload an image</CardTitle>
          <CardDescription>Take a clear photo of the pill, blister pack, or box label.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <label
            htmlFor="medicine-image"
            className="flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-10 text-center cursor-pointer hover:bg-accent/50 transition-colors"
          >
            {preview ? (
              <img src={preview} alt="Preview" className="max-h-48 rounded-md object-contain" />
            ) : (
              <>
                <Upload className="h-8 w-8 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Click to upload an image</span>
              </>
            )}
            <input id="medicine-image" type="file" accept="image/*" className="hidden" onChange={handleFileChange} data-testid="input-medicine-image" />
          </label>

          <Button
            className="w-full"
            disabled={!imageBase64 || identifyMutation.isPending}
            onClick={handleIdentify}
            data-testid="button-identify"
          >
            {identifyMutation.isPending ? "Analyzing..." : "Identify Medicine with AI"}
          </Button>

          {identifyMutation.isPending && (
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          )}

          {identifyMutation.isError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Something went wrong</AlertTitle>
              <AlertDescription>
                {identifyMutation.error instanceof Error
                  ? identifyMutation.error.message
                  : "Could not analyze the image. Please try again."}
              </AlertDescription>
            </Alert>
          )}

          {identifyMutation.isSuccess && (
            <div className="rounded-lg border p-4 whitespace-pre-wrap text-sm" data-testid="result-medicine-identification">
              {identifyMutation.data.result}
            </div>
          )}

          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>AI-generated content</AlertTitle>
            <AlertDescription>
              Visual identification is not always reliable. Always confirm with a licensed
              pharmacist before taking any medication.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}
