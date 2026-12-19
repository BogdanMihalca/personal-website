import { Prisma } from "@prisma/client";

/** A value that must be unique is already taken. */
export const isDuplicate = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  error.code === "P2002";
