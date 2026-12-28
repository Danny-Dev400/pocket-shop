/** Contract between the web app and the API. Change it here and both sides must agree. */
export type Health = {
  status: "ok" | "degraded";
  database: "online" | "offline";
  version: string;
  /** Short commit of the running build, or null outside Vercel. */
  commit: string | null;
};
