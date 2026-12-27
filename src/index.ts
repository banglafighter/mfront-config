export type Platform = "web" | "mobile";

export interface PlatformConfig {
    port: number;
    buildDir: string;
}

export interface MFrontConfig {
    name: string;
    platforms: { web: PlatformConfig; mobile?: PlatformConfig };
    envDir?: string;
    publicEnvKeys?: readonly string[];
    base?: string;
    open?: boolean;
    capacitor?: { appId: string; appName: string };
}

export function defineConfig<T extends MFrontConfig>(config: T): T {
    return config;
}

export function parseAppConfig(mode: string, command: "serve" | "build", platforms: MFrontConfig["platforms"]) {
    const fallback = command === "build" ? "production" : "development";
    const parts = mode.split(":");
    const singlePlatform = mode === "web" || mode === "mobile";
    const platform = parts.length === 2 || singlePlatform ? parts[0] : "web";
    const environment = parts.length === 2 ? parts[1] : singlePlatform ? fallback : mode;

    if (platform !== "web" && platform !== "mobile") {
        throw new Error("Unsupported platform: " + platform);
    }

    if (parts.length > 2 || !/^[a-z0-9_-]+$/i.test(environment) || environment === "local") {
        throw new Error("Invalid environment in mode: " + mode);
    }

    const config = platforms[platform];
    if (!config) {
        throw new Error("Platform is not configured: " + platform);
    }

    return {...config, platform, environment} as const;
}
