import type { Address } from "@prisma/client";
import { prisma } from "@lib/prisma";
import { hashPassword, comparePassword } from "@utils/password";
import { sanitizeUser } from "@utils/sanitizeUser";
import { BadRequestError, NotFoundError, UnauthorizedError } from "@utils/AppError";
import type { SafeUser } from "@/types/auth.types";
import type { UpdateProfileInput, ChangePasswordInput, CreateAddressInput, UpdateAddressInput } from "@validators/user.validator";

export async function updateProfile(userId: string, input: UpdateProfileInput): Promise<SafeUser> {
  const updated = await prisma.user.update({ where: { id: userId }, data: input });
  return sanitizeUser(updated);
}

/* Ends every other session the same way a password reset does — a
   password change should immediately invalidate any refresh token that
   might already be compromised, not just future logins. */
export async function changePassword(userId: string, input: ChangePasswordInput): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new UnauthorizedError("User no longer exists");
  }

  const isValid = await comparePassword(input.currentPassword, user.passwordHash);
  if (!isValid) {
    throw new BadRequestError("Current password is incorrect");
  }

  const passwordHash = await hashPassword(input.newPassword);

  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { passwordHash } }),
    prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);
}

export async function listAddresses(userId: string): Promise<Address[]> {
  return prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
}

async function assertOwnedAddress(userId: string, addressId: string): Promise<Address> {
  const address = await prisma.address.findUnique({ where: { id: addressId } });
  if (!address || address.userId !== userId) {
    throw new NotFoundError("Address not found");
  }
  return address;
}

export async function createAddress(userId: string, input: CreateAddressInput): Promise<Address> {
  return prisma.$transaction(async (tx) => {
    if (input.isDefault) {
      await tx.address.updateMany({ where: { userId, isDefault: true }, data: { isDefault: false } });
    }
    return tx.address.create({ data: { ...input, userId } });
  });
}

export async function updateAddress(userId: string, addressId: string, input: UpdateAddressInput): Promise<Address> {
  await assertOwnedAddress(userId, addressId);

  return prisma.$transaction(async (tx) => {
    if (input.isDefault) {
      await tx.address.updateMany({
        where: { userId, isDefault: true, id: { not: addressId } },
        data: { isDefault: false },
      });
    }
    return tx.address.update({ where: { id: addressId }, data: input });
  });
}

export async function deleteAddress(userId: string, addressId: string): Promise<void> {
  await assertOwnedAddress(userId, addressId);
  await prisma.address.delete({ where: { id: addressId } });
}
