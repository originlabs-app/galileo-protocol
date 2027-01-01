import { z } from "zod";
import type { FastifyInstance } from "fastify";
import { EventType } from "@galileo/shared";
import type { TxClient } from "../../plugins/prisma.js";
import { clearAuthCookies } from "../../utils/cookies.js";
import { requireCsrfHeader } from "../../middleware/csrf.js";

const dataErasureBody = z.object({
  confirm: z.literal("DELETE_MY_ACCOUNT"),
});

/** Regular expression matching the whole e-mail, not the end of a longer one */
function quotesEmail(email: string): string {
  const literal = email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return `(?<![a-z0-9_.+-])${literal}(?![a-z0-9-]|\\.[a-z0-9])`;
}

export default async function dataErasureRoute(fastify: FastifyInstance) {
  fastify.delete(
    "/auth/me/data",
    {
      onRequest: [requireCsrfHeader, fastify.authenticate],
      config: { auditAnonymously: true },
      schema: {
        description:
          "Delete all personal data for the authenticated user (GDPR Art. 17). " +
          "Requires body { confirm: 'DELETE_MY_ACCOUNT' }. " +
          "Anonymizes event references and audit log entries, removes user record, " +
          "and clears auth cookies. " +
          "Products and images belong to the brand and are NOT deleted.",
        tags: ["Auth", "GDPR"],
        security: [{ cookieAuth: [] }],
      },
    },
    async (request, reply) => {
      const parsed = dataErasureBody.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          error: {
            code: "CONFIRMATION_REQUIRED",
            message:
              'Send { "confirm": "DELETE_MY_ACCOUNT" } to confirm account deletion.',
            details: parsed.error.flatten().fieldErrors,
          },
        });
      }

      const { sub } = request.user;

      const user = await fastify.prisma.user.findUnique({
        where: { id: sub },
      });

      if (!user) {
        return reply.status(404).send({
          success: false,
          error: { code: "NOT_FOUND", message: "User not found" },
        });
      }

      await fastify.prisma.$transaction(async (tx: TxClient) => {
        // 1. Anonymize events performed by this user (set performedBy to null).
        //    A verification only holds the place and browser of its author
        await tx.productEvent.updateMany({
          where: { performedBy: sub, type: EventType.VERIFIED },
          data: { data: {} },
        });
        await tx.productEvent.updateMany({
          where: { performedBy: sub },
          data: { performedBy: null },
        });

        // 2. Anonymize the audit log: metadata goes when it describes the account
        //    itself, a verification or quotes the e-mail, then the actor and IP
        //    of every entry
        await tx.$executeRaw`
          UPDATE "AuditLog" SET "metadata" = '{}'
          WHERE ("actor" = ${sub}
                 AND ("action" LIKE '%/auth/%' OR "action" LIKE '%/verify'))
             OR EXISTS (
               SELECT 1 FROM jsonb_path_query("metadata", 'strict $.**') AS value
               WHERE value #>> '{}' ~* ${quotesEmail(user.email)}
                 AND jsonb_typeof(value) = 'string'
             )
        `;
        await tx.auditLog.updateMany({
          where: { actor: sub },
          data: { actor: null, ip: null },
        });

        // 3. Delete the user record (cascades brand membership via brandId nullification)
        await tx.user.delete({
          where: { id: sub },
        });
      });

      // 4. Clear auth cookies
      clearAuthCookies(reply);

      return reply.status(200).send({
        success: true,
        data: {
          message: "All personal data has been deleted",
          deletedAt: new Date().toISOString(),
        },
      });
    },
  );
}
