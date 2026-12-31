import 'dotenv/config';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { PrismaClient } from '@prisma/client';
import { hashPassword, validateAdminCredentials } from '../src/utils/password.js';

const prisma = new PrismaClient();

function promptHidden(promptText) {
  if (!input.isTTY || typeof input.setRawMode !== 'function') {
    const rl = readline.createInterface({ input, output });
    return rl.question(promptText).finally(() => rl.close());
  }

  return new Promise((resolve, reject) => {
    let value = '';
    output.write(promptText);
    const wasRaw = Boolean(input.isRaw);
    input.setRawMode(true);
    input.resume();
    input.setEncoding('utf8');

    const cleanup = () => {
      input.removeListener('data', onData);
      if (!wasRaw) {
        input.setRawMode(false);
      }
      input.pause();
    };

    const onData = (chunk) => {
      for (let i = 0; i < chunk.length; i += 1) {
        const ch = chunk[i];
        if (ch === '\r' || ch === '\n' || ch === '\u0004') {
          cleanup();
          output.write('\n');
          resolve(value);
          return;
        }
        if (ch === '\u0003') {
          cleanup();
          output.write('\n');
          reject(new Error('Input dibatalkan oleh pengguna.'));
          return;
        }
        if (ch === '\u007f' || ch === '\b') {
          if (value.length > 0) {
            value = value.slice(0, -1);
            output.write('\b \b');
          }
          continue;
        }
        if (ch === '\x1b') {
          break;
        }
        if (ch >= ' ') {
          value += ch;
          output.write('*');
        }
      }
    };

    input.on('data', onData);
  });
}

async function promptLine(promptText) {
  const rl = readline.createInterface({ input, output });
  try {
    return (await rl.question(promptText)).trim();
  } finally {
    rl.close();
  }
}

async function resolveAdminInput() {
  let username = process.env.CMS_ADMIN_USERNAME?.trim() || '';
  let password = process.env.CMS_ADMIN_PASSWORD || '';
  let displayName = process.env.CMS_ADMIN_DISPLAY_NAME?.trim() || '';

  if (!username) {
    username = await promptLine('Username admin CMS (2-60 karakter): ');
  }
  if (!password) {
    password = await promptHidden('Password admin CMS (8-128 karakter, tersembunyi): ');
  }
  if (!displayName) {
    displayName = await promptLine('Nama tampilan admin [Administrator]: ');
  }

  validateAdminCredentials({ username, password });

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
