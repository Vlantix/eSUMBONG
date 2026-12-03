"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type MatchResult = {
  faceMatch: boolean;
  similarity: number;
  needsManualReview: true;
};

export function IdVerificationForm() {
  const [documentType, setDocumentType] = useState("philippine-national-id");
  const [idImage, setIdImage] = useState<File | null>(null);
  const [selfie, setSelfie] = useState<File | null>(null);
  const [consented, setConsented] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MatchResult | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setResult(null);

    if (!idImage || !selfie) {
      setError("Choose an image of your ID and a selfie to continue.");
      return;
    }
    if (!consented) {
      setError("Consent is required before the images can be processed.");
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.set("documentType", documentType);
      formData.set("idImage", idImage);
      formData.set("selfie", selfie);
      formData.set("consent", "true");

      const response = await fetch("/api/kyc/face-match", {
        method: "POST",
        body: formData,
      });
      const body = await response.json();
      if (!response.ok) {
        throw new Error(body.error ?? "We could not process these images.");
      }
      setResult(body as MatchResult);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "We could not process these images. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Document and selfie check</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="document-type">
              Philippine ID type
            </label>
            <select
              id="document-type"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={documentType}
              onChange={(event) => setDocumentType(event.target.value)}
            >
              <option value="philippine-national-id">Philippine National ID</option>
              <option value="drivers-license">Driver’s license</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="id-image">
              Front of your ID
            </label>
            <input
              id="id-image"
              type="file"
              accept="image/jpeg,image/png"
              required
              onChange={(event) => setIdImage(event.target.files?.[0] ?? null)}
              className="block w-full text-sm file:mr-4 file:rounded-md file:border-0 file:bg-secondary file:px-4 file:py-2"
            />
            <p className="text-xs text-muted-foreground">
              Use a clear image showing the ID photo. JPEG or PNG, up to 5 MB.
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="selfie">
              Current selfie
            </label>
            <input
              id="selfie"
              type="file"
              accept="image/jpeg,image/png"
              capture="user"
              required
              onChange={(event) => setSelfie(event.target.files?.[0] ?? null)}
              className="block w-full text-sm file:mr-4 file:rounded-md file:border-0 file:bg-secondary file:px-4 file:py-2"
            />
            <p className="text-xs text-muted-foreground">
              Take a clear, front-facing selfie in good lighting. This check
              compares still images and does not detect liveness.
            </p>
          </div>

          <label className="flex items-start gap-3 text-sm leading-5">
            <input
              type="checkbox"
              className="mt-1 size-4 accent-primary"
              checked={consented}
              onChange={(event) => setConsented(event.target.checked)}
            />
            <span>
              I consent to sending these images to Amazon Rekognition for face
              comparison. This app does not save the images. A face match does
              not prove the ID is genuine; a person must review the document.
            </span>
          </label>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {result && (
            <div role="status" className="rounded-md border p-4 text-sm">
              <p className="font-medium">
                {result.faceMatch
                  ? "The faces appear to match."
                  : "The faces did not meet the match threshold."}
              </p>
              <p className="mt-1 text-muted-foreground">
                Similarity score: {result.similarity.toFixed(1)}%. This is not
                an approval. Your ID still needs human review for validity.
              </p>
            </div>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={isSubmitting || !consented}
          >
            {isSubmitting ? "Comparing images…" : "Compare faces"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
