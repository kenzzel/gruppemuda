import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        index: resolve(process.cwd(), 'index.html'),
        admin: resolve(process.cwd(), 'admin.html'),
        channels: resolve(process.cwd(), 'channels.html'),
        game: resolve(process.cwd(), 'game.html'),
        gameShooter: resolve(process.cwd(), 'game-shooter.html'),
        gameRunner: resolve(process.cwd(), 'game-runner.html'),
        gameBreaker: resolve(process.cwd(), 'game-breaker.html'),
        leaderboard: resolve(process.cwd(), 'leaderboard.html'),
        member: resolve(process.cwd(), 'member.html'),
        members: resolve(process.cwd(), 'members.html'),
        register: resolve(process.cwd(), 'register.html'),
        saldo: resolve(process.cwd(), 'saldo.html'),
        supabaseSetup: resolve(process.cwd(), 'supabase-setup.html'),
      },
    },
  },
});
