import type { CapacitorConfig } from '@capacitor/cli'
import config from './mfront.config.ts'

export default {
    ...config.capacitor,
    webDir: config.platforms.mobile.buildDir
} satisfies CapacitorConfig
