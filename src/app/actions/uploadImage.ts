'use server'

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getUserEmail } from "@/lib/auth";
import { downloadImage } from "@/lib/importRecipe";

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

// Copies an imported recipe's photo into our bucket, so it keeps working if the original site changes.
export async function uploadImageFromUrl(url: string) {
  if (!(await getUserEmail())) {
    throw new Error('Please sign in');
  }

  const { body, type, extension } = await downloadImage(String(url));
  const key = `uploads/${Date.now()}-imported.${extension}`;
  await s3Client.send(new PutObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: key,
    Body: body,
    ContentType: type,
  }));

  return { url: `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}` };
}

export async function uploadImage(formData: FormData) {
  if (!(await getUserEmail())) {
    throw new Error('Please sign in');
  }

  const file = formData.get('file') as File;
  if (!file) {
    throw new Error('No file uploaded');
  }

  const fileBuffer = await file.arrayBuffer();
  const key = `uploads/${Date.now()}-${file.name}`;

  // Generate a pre-signed URL for PUT operation
  const putCommand = new PutObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: key,
    ContentType: file.type,
  });
  const putUrl = await getSignedUrl(s3Client, putCommand, { expiresIn: 3600 }); // 1 hour to upload

  // Upload the file using the pre-signed URL
  const putResponse = await fetch(putUrl, {
    method: 'PUT',
    body: fileBuffer,
    headers: {
      'Content-Type': file.type,
    },
  });

  if (!putResponse.ok) {
    throw new Error('Failed to upload image');
  }

  // Generate a public URL for the uploaded object
  const publicUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

  return { url: publicUrl };
}