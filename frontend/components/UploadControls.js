"use client";

import { UploadButton } from "@uploadthing/react";
import { api } from "../lib/api";

const uploadAppearance = {
  container: "ut-custom-container",
  button: "ut-custom-button",
  allowedContent: "ut-custom-allowed"
};

export function AvatarUpload({ onUploaded, label = "Upload avatar" }) {
  return (
    <UploadButton
      endpoint="avatarUploader"
      appearance={uploadAppearance}
      content={{
        button({ isUploading }) {
          return isUploading ? "Uploading..." : label;
        },
        allowedContent() {
          return "PNG, JPG, WEBP up to 2MB";
        }
      }}
      onClientUploadComplete={async ([file]) => {
        const data = await api("/api/uploads", {
          method: "POST",
          body: JSON.stringify({
            url: file.url,
            key: file.key,
            type: "avatar",
            mimeType: file.type || "image/*",
            size: file.size
          })
        });
        onUploaded?.(data.upload.url);
      }}
      onUploadError={(error) => {
        onUploaded?.("", error.message || "Upload failed");
      }}
    />
  );
}

export function ProjectAssetUpload({ projectId, taskId, onUploaded, label = "Upload file" }) {
  return (
    <UploadButton
      endpoint="projectAssetUploader"
      appearance={uploadAppearance}
      content={{
        button({ isUploading }) {
          return isUploading ? "Uploading..." : label;
        },
        allowedContent() {
          return taskId ? "Attach image or PDF" : "Cover image or PDF";
        }
      }}
      onClientUploadComplete={async ([file]) => {
        const type = taskId ? "task-attachment" : "project-cover";
        const data = await api("/api/uploads", {
          method: "POST",
          body: JSON.stringify({
            url: file.url,
            key: file.key,
            type,
            mimeType: file.type || "application/octet-stream",
            size: file.size,
            project: projectId,
            task: taskId
          })
        });
        onUploaded?.(data.upload.url);
      }}
      onUploadError={(error) => {
        onUploaded?.("", error.message || "Upload failed");
      }}
    />
  );
}
