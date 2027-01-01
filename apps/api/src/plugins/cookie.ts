import fp from "fastify-plugin";
import fastifyCookie from "@fastify/cookie";
import type { FastifyInstance } from "fastify";
import { config } from "../config.js";

/**
 * Auth cookies are not signed by this plugin: they carry JWTs, which have their
 * own signature. COOKIE_SECRET only makes the signing helpers available.
 */
export default fp(async (fastify: FastifyInstance) => {
  await fastify.register(fastifyCookie, { secret: config.COOKIE_SECRET });
});
