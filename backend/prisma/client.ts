// src/prisma/client.ts
import PrismaClientPkg from '@prisma/client';

const PrismaClient = (PrismaClientPkg as any).PrismaClient || PrismaClientPkg;
const prisma = new PrismaClient();
export default prisma;



