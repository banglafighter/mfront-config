import { defineConfig } from 'mfront-config'

export default defineConfig({
    name: 'bismillah',
    envDir: '../../../uienv',
    platforms: {
        web: { port: 1204, buildDir: 'dist' },
        mobile: { port: 1304, buildDir: 'dist-mobile' }
    },
    capacitor: { appId: 'com.example.bismillah', appName: 'Bismillah' }
})
