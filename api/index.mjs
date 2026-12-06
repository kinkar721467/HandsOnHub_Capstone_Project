let cachedApp = null;
let cachedConnectDB = null;

export default async function handler(req, res) {
  try {
    if (!cachedApp || !cachedConnectDB) {
      const [{ default: app }, { default: connectDB }] = await Promise.all([
        import("../server/src/app.js"),
        import("../server/src/config/database.js"),
      ]);
      cachedApp = app;
      cachedConnectDB = connectDB;
    }

    await cachedConnectDB();
    return cachedApp(req, res);
  } catch (err) {
    console.error("Serverless handler error:", err);
    return res.status(500).json({
      message: err?.message || "Serverless initialization failed.",
    });
  }
}
