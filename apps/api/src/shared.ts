// Code from the shared package, not only types. A relative path makes Vercel compile it with the API;
// through node_modules it would reach production as TypeScript.
export * from "../../../packages/shared/src/index.js";
