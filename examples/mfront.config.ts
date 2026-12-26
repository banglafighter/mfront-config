import { defineConfig } from 'mfront-config'

export default defineConfig({
    name: 'starter',
    publicEnvKeys: ['APPLICATION_NAME', 'ENABLE_REVIEWS'],
    envDir: '../../../uienv',
    platforms: {
        web: { port: 1204, buildDir: 'dist' },
        mobile: { port: 1304, buildDir: 'dist-mobile' }
    },
    capacitor: { appId: 'com.example.starter', appName: 'Starter' }
})
