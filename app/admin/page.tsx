"use client";

import { useDocuments } from "@/hooks/use-documents";
import { DocumentUploadForm } from "@/components/admin/document-upload-form";
import { DocumentList } from "@/components/admin/document-list";

export default function AdminPage() {
  const { documents, isLoading, uploadFile, deleteDocument } = useDocuments();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Knowledge Base</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload and manage company documents for the chatbot
        </p>
      </div>

      <DocumentUploadForm onUpload={uploadFile} />

      <div>
        <h2 className="mb-4 text-lg font-semibold">Documents</h2>
        <DocumentList
          documents={documents}
          isLoading={isLoading}
          onDelete={deleteDocument}
        />
      </div>
    </div>
  );
}
