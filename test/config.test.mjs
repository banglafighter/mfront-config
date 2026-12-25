import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'vite'
import { defineConfig, parseAppConfig } from 'mfront-config'
import { createViteConfig } from 'mfront-config/vite'

const app = defineConfig({
    name: 'sample',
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
            APPLICATION_NAME_PRIVATE: 'excluded_marker' }
        try {
            const settings = config({ mode, command: 'build' })
            assert.equal(settings.build.outDir, dir)
            assert.equal(settings.server.port, 1305)
            const result = await build({
                ...settings, mode, configFile: false, logLevel: 'error',
                plugins: [...settings.plugins, {
                    name: 'sample-entry',
                    resolveId: id => id === 'sample-entry' ? id : null,
                    load: id => id === 'sample-entry' ? 'console.log(__APP_ENV__)' : null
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
