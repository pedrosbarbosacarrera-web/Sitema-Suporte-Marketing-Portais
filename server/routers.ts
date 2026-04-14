import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import {
  getNextTicketCode,
  createTicket,
  getUserTickets,
  updateTicketStatus,
  updateTicket,
  deleteTicket,
} from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  tickets: router({
    list: publicProcedure.query(async () => {
      return await getUserTickets(0);
    }),

    create: publicProcedure
      .input(
        z.object({
          createdBy: z.string().min(1, "Campo obrigatório"),
          problem: z.string().min(1, "Campo obrigatório"),
          treatment: z.string().optional(),
          priority: z.enum(["Baixa", "Média", "Alta", "Urgente"]).default("Média"),
          previsao: z.date().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const code = await getNextTicketCode();
        await createTicket(code, input.createdBy, input.problem, input.treatment || null, 0, input.priority, input.previsao || null);
        return { code };
      }),

    updateStatus: publicProcedure
      .input(
        z.object({
          ticketId: z.number(),
          status: z.enum(["Não visualizado", "Em andamento", "Concluído"]),
        })
      )
      .mutation(async ({ input }) => {
        await updateTicketStatus(input.ticketId, input.status);
        return { success: true };
      }),

    update: publicProcedure
      .input(
        z.object({
          ticketId: z.number(),
          createdBy: z.string().optional(),
          problem: z.string().optional(),
          treatment: z.string().optional(),
          status: z.enum(["Não visualizado", "Em andamento", "Concluído"]).optional(),
          priority: z.enum(["Baixa", "Média", "Alta", "Urgente"]).optional(),
          previsao: z.date().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await updateTicket(input.ticketId, {
          createdBy: input.createdBy,
          problem: input.problem,
          treatment: input.treatment,
          status: input.status,
          priority: input.priority,
          previsao: input.previsao,
        });
        return { success: true };
      }),

    delete: publicProcedure
      .input(z.object({ ticketId: z.number() }))
      .mutation(async ({ input }) => {
        await deleteTicket(input.ticketId);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
