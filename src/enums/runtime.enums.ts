export const RuntimeEnvironment = {
  Development: "development",
  Test: "test",
  Production: "production",
} as const;
export type RuntimeEnvironment = (typeof RuntimeEnvironment)[keyof typeof RuntimeEnvironment];
