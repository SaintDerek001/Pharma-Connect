import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Camera, Info, Upload } from "lucide-react";

export default function MedicineIdentifier() {
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
    }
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

          <Button disabled className="w-full" data-testid="button-identify">
            Identify Medicine with AI
          </Button>

          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Coming soon</AlertTitle>
            <AlertDescription>
              This AI feature requires an OpenAI API key to be configured. Once connected, it will
              analyze uploaded images to identify medicines and provide details.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}
