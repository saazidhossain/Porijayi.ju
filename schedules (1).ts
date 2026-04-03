import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  createBusSchedule,
  getActiveBusSchedule,
  getBusScheduleVersions,
} from "../db";
import { TRPCError } from "@trpc/server";

/**
 * Bus schedule router
 * Handles bus schedule uploads and management
 */
export const schedulesRouter = router({
  /**
   * Upload a new bus schedule (admin only)
   */
  uploadSchedule: protectedProcedure
    .input(
      z.object({
        scheduleData: z.any(), // JSON structure of routes
        version: z.string().min(1),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Only admins can upload schedules
        if (ctx.user.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Only admins can upload bus schedules",
          });
        }

        // Validate schedule data
        if (!input.scheduleData || typeof input.scheduleData !== "object") {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid schedule data format",
          });
        }

        // Create new schedule version
        const schedule = await createBusSchedule({
          scheduleData: input.scheduleData,
          version: input.version,
          createdBy: ctx.user.id,
        });

        if (!schedule) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to create bus schedule",
          });
        }

        return {
          success: true,
          schedule,
        };
      } catch (error) {
        console.error("[Schedules Router] Upload error:", error);
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to upload schedule",
        });
      }
    }),

  /**
   * Get the active bus schedule
   */
  getActive: protectedProcedure.query(async () => {
    try {
      const schedule = await getActiveBusSchedule();
      if (!schedule) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "No active schedule found",
        });
      }
      return schedule;
    } catch (error) {
      console.error("[Schedules Router] Get active error:", error);
      if (error instanceof TRPCError) throw error;
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch active schedule",
      });
    }
  }),

  /**
   * Get all schedule versions (admin only)
   */
  getVersions: protectedProcedure.query(async ({ ctx }) => {
    try {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only admins can view schedule versions",
        });
      }

      return await getBusScheduleVersions();
    } catch (error) {
      console.error("[Schedules Router] Get versions error:", error);
      if (error instanceof TRPCError) throw error;
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch schedule versions",
      });
    }
  }),
});
