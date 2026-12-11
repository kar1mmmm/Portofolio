import 'dotenv/config';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/password.js';

const prisma = new PrismaClient();

async function resolveAdminInput() {
  let username = process.env.CMS_ADMIN_USERNAME?.trim() || '';
  let password = process.env.CMS_ADMIN_PASSWORD || '';
  let displayName = process.env.CMS_ADMIN_DISPLAY_NAME?.trim() || '';

  if (!username || !password) {
    const rl = readline.createInterface({ input, output });
    try {
      if (!username) {
        username = (await rl.question('Username admin CMS (2-60 karakter): ')).trim();
      }
      if (!password) {
        password = await rl.question('Password admin CMS (minimal 8 karakter): ');
      }
      if (!displayName) {
        displayName = (await rl.question('Nama tampilan admin [Administrator]: ')).trim();
      }
    } finally {
      rl.close();
    }
  }

  if (username.length < 2 || username.length > 60) {
    throw new Error('Username admin harus 2-60 karakter.');
  }
  if (!/^[a-zA-Z0-9._-]+$/.test(username)) {
    throw new Error('Username admin hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung.');
  }
  if (password.length < 8 || password.length > 128) {
    throw new Error('Password admin harus 8-128 karakter.');
  }

  return {
    username,
    password,
    displayName: displayName || username,
  };
}

async function main() {
  const { username, password, displayName } = await resolveAdminInput();
  const passwordHash = await hashPassword(password);

  const admin = await prisma.adminUser.upsert({
    where: { username },
    update: { passwordHash, displayName },
    create: { username, passwordHash, displayName },
    select: { id: true, username: true, displayName: true, updatedAt: true },
  });

  console.log(`Akun admin CMS siap digunakan: ${admin.username} (${admin.displayName}).`);
}

main()
  .catch((error) => {
    console.error('Gagal membuat/memperbarui admin CMS:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
