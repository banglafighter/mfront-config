import path from 'node:path'
import { loadEnv, type UserConfigExport } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { parseAppConfig, type MFrontConfig } from './index.ts'

const sharedKeys = ['API_BASE_URL', 'ASSETS_BASE_URL']

function resolvePublicKeys(keys: readonly string[] = []) {
    for (const key of keys) {
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key) || ['PORT', '__APP_CONFIG__', '__proto__'].includes(key)) {
            throw new Error('Invalid or reserved public environment key: ' + key)
        }
    }
    return [...new Set([...sharedKeys, ...keys])]
}

export interface ViteAppOptions extends Omit<MFrontConfig, 'name'> {
    root: string
    name?: string
}

export function createViteConfig(options: ViteAppOptions): UserConfigExport {
    const root = path.resolve(options.root)
    const publicKeys = resolvePublicKeys(options.publicEnvKeys)
    const envDir = path.resolve(root, options.envDir ?? '../../../uienv')

    return ({ mode, command }) => {
        const config = parseAppConfig(mode, command, options.platforms)
        const env = loadEnv(config.environment, envDir, [...publicKeys, 'PORT'])
        const client = Object.fromEntries(publicKeys.filter(key => Object.hasOwn(env, key)).map(key => [key, env[key]]))
        const port = env.PORT ? Number(env.PORT) : config.port
        if (!Number.isInteger(port) || port < 1 || port > 65535) {
            throw new Error('Invalid development port')
        }
        return {
            root,
            base: options.base ?? '/',
            envDir: false,
            envPrefix: [],
            plugins: [react(), tailwindcss()],
            server: { port, strictPort: true, open: options.open ?? true },
            resolve: { dedupe: ['react', 'react-dom'] },
            build: {
                outDir: config.buildDir,
                sourcemap: false,
                cssCodeSplit: true,
                chunkSizeWarningLimit: 1000
            },
            define: {
                __APP_ENV__: JSON.stringify({ ...client, __APP_CONFIG__: { platform: config.platform, environment: config.environment, port: config.port, buildDir: config.buildDir } })
            }
        }
    }
}
