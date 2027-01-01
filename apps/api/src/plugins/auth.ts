import fp from "fastify-plugin";
import fastifyJwt from "@fastify/jwt";
import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { config } from "../config.js";
import { ACCESS_COOKIE_NAME } from "../utils/cookies.js";

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: {
      sub: string;
      role: string;
      brandId: string | null;
    };
    user: {
      sub: string;
      role: string;
      brandId: string | null;
    };
  }
}

declare module "fastify" {
  interface FastifyInstance {
    /** True when the access token is valid and its account still exists */
    verifyAccount: (request: FastifyRequest) => Promise<boolean>;
    authenticate: (
      request: FastifyRequest,
      reply: FastifyReply,
    ) => Promise<void>;
  }
}

export default fp(async (fastify: FastifyInstance) => {
  // Access token JWT (15min) — extracted from galileo_at cookie
  await fastify.register(fastifyJwt, {
    secret: config.JWT_SECRET,
    sign: {
      expiresIn: "15m",
    },
    cookie: {
      cookieName: ACCESS_COOKIE_NAME,
      signed: false,
    },
  });

  // Refresh token JWT (7d) — separate secret + namespace
  await fastify.register(fastifyJwt, {
    secret: config.JWT_REFRESH_SECRET,
    namespace: "refresh",
    sign: {
      expiresIn: "7d",
    },
  });

  fastify.decorate("verifyAccount", async (request: FastifyRequest) => {
    try {
      await request.jwtVerify();
    } catch {
      return false;
    }
    const account = await fastify.prisma.user.findUnique({
      where: { id: request.user.sub },
      select: { id: true },
    });
    if (account) return true;
    // Erased account: the identifier must not reach the logs or the audit trail
    (request as { user: unknown }).user = null;
    return false;
  });

  fastify.decorate(
    "authenticate",
    async (request: FastifyRequest, reply: FastifyReply) => {
      if (!(await fastify.verifyAccount(request))) {
        return reply.status(401).send({
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "Invalid or expired token",
          },
        });
      }
    },
  );
});
