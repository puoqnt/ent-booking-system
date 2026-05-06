import Redis from "ioredis";

if (!process.env.REDIS_URL) {
  throw new Error("REDIS_URL is not defined in environment variables");
}

const redisConnection = new Redis(process.env.REDIS_URL, {
  tls: {}, // Bắt buộc với Upstash
  maxRetriesPerRequest: null, // Bắt buộc với BullMQ
  enableReadyCheck: false,
});

redisConnection.on("error", (err) => {
  console.error("[Redis] Connection error:", err.message);
});

redisConnection.on("connect", () => {
  console.log("[Redis] Connected to Upstash");
});

export default redisConnection;
