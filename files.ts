import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { storagePut } from "../storage";
import {
  createDocument,
  getUserDocuments,
  deleteDocument,
  getPublicDocuments,
  createUserFile,
  getUserFiles,
  deleteUserFile,
} from "../db";
import { TRPCError } from "@trpc/server";

/**
 * File management router
 * Handles file uploads, downloads, and deletion
 */
export const filesRouter = router({
  /**
   * Upload a file to S3 and create a document record
   */
  uploadDocument: protectedProcedure
    .input(
      z.object({
        fileName: z.string().min(1).max(255),
        fileData: z.string(), // Base64 encoded file data
        documentType: z.enum(["bus_schedule", "notice", "other"]).default("other"),
        description: z.string().optional(),
        isPublic: z.enum(["yes", "no"]).default("no"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Only admins can upload public documents
        if (input.isPublic === "yes" && ctx.user.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Only admins can upload public documents",
          });
        }

        // Decode base64 file data
        const fileBuffer = Buffer.from(input.fileData, "base64");
        const fileSize = fileBuffer.length;

        // Validate file size (max 50MB)
        if (fileSize > 50 * 1024 * 1024) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "File size exceeds 50MB limit",
          });
        }

        // Determine MIME type
        let mimeType = "application/octet-stream";
        if (input.fileName.endsWith(".pdf")) mimeType = "application/pdf";
        else if (input.fileName.endsWith(".csv")) mimeType = "text/csv";
        else if (input.fileName.endsWith(".xlsx")) mimeType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
        else if (input.fileName.endsWith(".png")) mimeType = "image/png";
        else if (input.fileName.endsWith(".jpg")) mimeType = "image/jpeg";

        // Upload to S3
        const fileKey = `documents/${ctx.user.id}/${Date.now()}-${input.fileName}`;
        const { url } = await storagePut(fileKey, fileBuffer, mimeType);

        // Create document record in database
        const document = await createDocument({
          userId: ctx.user.id,
          fileName: input.fileName,
          fileKey,
          fileUrl: url,
          fileSize,
          mimeType,
          documentType: input.documentType,
          description: input.description,
          isPublic: input.isPublic,
        });

        if (!document) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to create document record",
          });
        }

        return {
          success: true,
          document,
        };
      } catch (error) {
        console.error("[Files Router] Upload error:", error);
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to upload document",
        });
      }
    }),

  /**
   * Get user's documents
   */
  getUserDocuments: protectedProcedure.query(async ({ ctx }) => {
    try {
      return await getUserDocuments(ctx.user.id);
    } catch (error) {
      console.error("[Files Router] Get documents error:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch documents",
      });
    }
  }),

  /**
   * Get all public documents
   */
  getPublicDocuments: protectedProcedure.query(async () => {
    try {
      return await getPublicDocuments();
    } catch (error) {
      console.error("[Files Router] Get public documents error:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch public documents",
      });
    }
  }),

  /**
   * Delete a document
   */
  deleteDocument: protectedProcedure
    .input(z.object({ documentId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      try {
        const success = await deleteDocument(input.documentId, ctx.user.id);
        if (!success) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Document not found",
          });
        }
        return { success: true };
      } catch (error) {
        console.error("[Files Router] Delete error:", error);
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to delete document",
        });
      }
    }),

  /**
   * Upload a user file
   */
  uploadUserFile: protectedProcedure
    .input(
      z.object({
        fileName: z.string().min(1).max(255),
        fileData: z.string(), // Base64 encoded
        fileCategory: z.enum(["schedule", "document", "image", "other"]).default("other"),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Decode base64 file data
        const fileBuffer = Buffer.from(input.fileData, "base64");
        const fileSize = fileBuffer.length;

        // Validate file size (max 10MB for user files)
        if (fileSize > 10 * 1024 * 1024) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "File size exceeds 10MB limit",
          });
        }

        // Determine MIME type
        let mimeType = "application/octet-stream";
        if (input.fileName.endsWith(".pdf")) mimeType = "application/pdf";
        else if (input.fileName.endsWith(".csv")) mimeType = "text/csv";
        else if (input.fileName.endsWith(".png")) mimeType = "image/png";
        else if (input.fileName.endsWith(".jpg")) mimeType = "image/jpeg";

        // Upload to S3
        const fileKey = `user-files/${ctx.user.id}/${Date.now()}-${input.fileName}`;
        const { url } = await storagePut(fileKey, fileBuffer, mimeType);

        // Create user file record
        const userFile = await createUserFile({
          userId: ctx.user.id,
          fileName: input.fileName,
          fileKey,
          fileUrl: url,
          fileSize,
          mimeType,
          fileCategory: input.fileCategory,
          description: input.description,
        });

        if (!userFile) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to create file record",
          });
        }

        return {
          success: true,
          file: userFile,
        };
      } catch (error) {
        console.error("[Files Router] Upload user file error:", error);
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to upload file",
        });
      }
    }),

  /**
   * Get user's files
   */
  getUserFiles: protectedProcedure.query(async ({ ctx }) => {
    try {
      return await getUserFiles(ctx.user.id);
    } catch (error) {
      console.error("[Files Router] Get user files error:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch files",
      });
    }
  }),

  /**
   * Delete a user file
   */
  deleteUserFile: protectedProcedure
    .input(z.object({ fileId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      try {
        const success = await deleteUserFile(input.fileId, ctx.user.id);
        if (!success) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "File not found",
          });
        }
        return { success: true };
      } catch (error) {
        console.error("[Files Router] Delete user file error:", error);
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to delete file",
        });
      }
    }),
});
