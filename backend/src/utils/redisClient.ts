import { createClient } from "redis";

const isDev = process.env.NODE_ENV === "development";

const client = createClient({
    username: isDev ? undefined : 'default',
    password: isDev ? undefined : process.env.REDIS_PASSWORD,
    socket: {
        host: isDev ? '127.0.0.1' : process.env.REDIS_URL,
        port: isDev ? 6379 : (process.env.REDIS_PORT as unknown as number),
        connectTimeout: 5000,
    }
});

client.on('error', err => {
    // Suppress connection refused spam when local redis isn't running
    if (isDev && err.code === 'ECONNREFUSED') return;
    console.log('Redis Client Error', err);
});

let isConnected = false;

try {
    console.log("Connecting to Redis...");
    const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Redis connection timeout")), 3000)
    );
    await Promise.race([client.connect(), timeoutPromise]);
    isConnected = true;
    console.log("Connected to Redis successfully!");
} catch (err) {
    console.warn("Could not connect to Redis. Disconnecting client and falling back to disabled mode:", err);
    try {
        await client.disconnect();
    } catch (e) {
        // ignore
    }
}

export const saveToRedis = async (key: string, value: string, expiresIn?: number) => {
    if (!isConnected) return;
    try {
        const options = expiresIn ? { EX: expiresIn } : undefined;
        await client.set(key, value, options);
    } catch (e) {
        console.error("Redis save error:", e);
    }
};

export const getFromRedis = async (key: string) => {
    if (!isConnected) return null;
    try {
        const value = await client.get(key);
        return value;
    } catch (err) {
        console.error("Redis get error:", err);
        return null;
    }
};

export const exist = async (key: string) => {
    if (!isConnected) return false;
    try {
        const exists = await client.exists(key);
        return exists === 1;
    } catch (err) {
        console.error("Redis exists error:", err);
        return false;
    }
};

export const deleteFromRedis = async (key: string) => {
    if (!isConnected) return;
    try {
        await client.del(key);
    } catch (err) {
        console.error("Redis delete error:", err);
    }
};

export const updateRedis = async (key: string, value: string) => {
    if (!isConnected) return;
    try {
        const exists = await client.exists(key);
        if (exists) {
            await client.set(key, value);
        }
    } catch (err) {
        console.error("Redis update error:", err);
    }
};

export const disconnectRedis = async () => {
    if (!isConnected) return;
    await client.quit();
};