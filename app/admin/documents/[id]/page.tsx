"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DocumentDetail } from "@/components/admin/document-detail";
import type { DocumentDetail as DocumentDetailType } from "@/types";

export default function DocumentDetailPage() {
  const params = useParams<{ id: string }>();
  const [document, setDocument] = useState<DocumentDetailType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDocument() {
      try {
        const response = await fetch(`/api/documents/${params.id}`);
        if (!response.ok) {
          if (response.status === 404) {
            setError("Document not found");
            return;
          }
          throw new Error("Failed to fetch document");
        }
        const data = await response.json();
        setDocument(data.document);
      } catch {
        setError("Failed to load document");
      } finally {
        setIsLoading(false);
      }
    }

    fetchDocument();
  }, [params.id]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (error || !document) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-muted-foreground">{error || "Document not found"}</p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/admin">Back to Documents</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <Button asChild variant="ghost" size="sm" className="mb-4">
        <Link href="/admin">&larr; Back to Documents</Link>
      </Button>
      <DocumentDetail document={document} />
    </div>
  );
}
