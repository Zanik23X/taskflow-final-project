import { createUploadthing } from "uploadthing/next";

const f = createUploadthing();

export const ourFileRouter = {
  avatarUploader: f({ image: { maxFileSize: "2MB", maxFileCount: 1 } })
    .middleware(async () => ({ purpose: "avatar" }))
    .onUploadComplete(async ({ file, metadata }) => ({ ...metadata, url: file.url, key: file.key })),

  projectAssetUploader: f({
    image: { maxFileSize: "4MB", maxFileCount: 1 },
    pdf: { maxFileSize: "8MB", maxFileCount: 1 }
  })
    .middleware(async () => ({ purpose: "project-asset" }))
    .onUploadComplete(async ({ file, metadata }) => ({ ...metadata, url: file.url, key: file.key }))
};
