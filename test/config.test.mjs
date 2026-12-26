import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'vite'
import { defineConfig, parseAppConfig } from 'mfront-config'
import { createViteConfig } from 'mfront-config/vite'

const app = defineConfig({
    name: 'sample',
    publicEnvKeys: ['APPLICATION_NAME'],
    platforms: {
        web: { port: 1204, buildDir: 'dist' },
        mobile: { port: 1304, buildDir: 'dist-mobile' }
    }
})
const config = createViteConfig({ ...app, root: import.meta.dirname, envDir: '.' })

test('mode selection', () => {
    for (const [mode, command, platform, environment] of [
        ['development', 'serve', 'web', 'development'],
        ['production', 'build', 'web', 'production'],
        ['mobile', 'serve', 'mobile', 'development'],
        ['mobile', 'build', 'mobile', 'production'],
        ['plscr', 'serve', 'web', 'plscr'],
        ['web:plscr', 'serve', 'web', 'plscr'],
        ['mobile:plscr-prod', 'build', 'mobile', 'plscr-prod']
    ]) {
        const result = parseAppConfig(mode, command, app.platforms)
        assert.equal(result.platform, platform)
        assert.equal(result.environment, environment)
    }
})

test('invalid and missing platforms', () => {
    for (const mode of ['bad:prod', 'web:', 'web:a:b', '../bad', 'local']) {
        assert.throws(() => parseAppConfig(mode, 'serve', app.platforms))
    }
    assert.throws(() => parseAppConfig('mobile', 'build', { web: app.platforms.web }))
})

for (const [mode, dir] of [['production', 'dist'], ['mobile:production', 'dist-mobile']]) {
    test('in-memory Vite build for ' + mode, async () => {
        const original = process.env
        process.env = { ...original, PORT: '1305', APPLICATION_NAME: 'MFrontSample',
            APPLICATION_NAME_PRIVATE: 'excluded_marker', VITE_INTERNAL: 'excluded_marker' }
        try {
            const settings = config({ mode, command: 'build' })
            assert.equal(settings.build.outDir, dir)
            assert.equal(settings.server.port, 1305)
            assert.notEqual(settings.server.strictPort, true)
            const result = await build({
                ...settings, mode, configFile: false, logLevel: 'error',
                plugins: [...settings.plugins, {
                    name: 'sample-entry',
                    resolveId: id => id === 'sample-entry' ? id : null,
                    load: id => id === 'sample-entry' ? 'console.log(__APP_ENV__, import.meta.env.VITE_INTERNAL)' : null
                }],
                build: { ...settings.build, write: false, rolldownOptions: { input: 'sample-entry' } }
            })
            const js = result.output.find(x => x.type === 'chunk').code
            assert.match(js, /MFrontSample/)
            assert.doesNotMatch(js, /excluded_marker/)
        } finally {
            process.env = original
        }
    })
}

test('each application exposes only its own keys plus the shared URL keys', () => {
    const original = process.env
    try {
        process.env = { ...original, API_BASE_URL: '/api', APPLICATION_NAME: 'Shop', LOGIN_VIEW_TITLE: 'Login', PORT: '4300' }
        const read = publicEnvKeys => {
            const factory = createViteConfig({ ...app, root: import.meta.dirname, publicEnvKeys })
            return JSON.parse(factory({ mode: 'mobile', command: 'serve' }).define.__APP_ENV__)
        }
        const shop = read(['APPLICATION_NAME'])
        const portal = read(['LOGIN_VIEW_TITLE'])
        assert.equal(shop.APPLICATION_NAME, 'Shop')
        assert.equal(shop.LOGIN_VIEW_TITLE, undefined)
        assert.equal(portal.APPLICATION_NAME, undefined)
        assert.equal(portal.LOGIN_VIEW_TITLE, 'Login')
        assert.equal(portal.API_BASE_URL, '/api')
        assert.equal(portal.PORT, undefined)
        assert.equal(portal.__APP_CONFIG__.platform, 'mobile')
        assert.equal(read(undefined).APPLICATION_NAME, undefined)
        for (const key of ['', 'PORT', '__APP_CONFIG__', '__proto__', 'APP_*']) {
            assert.throws(() => read([key]), /environment key/)
        }
    } finally {
        process.env = original
    }
})
