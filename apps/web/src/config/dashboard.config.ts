import { z } from "@afterimage/contracts";

const dashboardConfigSchema = z.strictObject({
  apiUrl: z.url().refine((value) => {
    const url = new URL(value);
    return url.protocol === "https:"
      || ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  }),
  userPoolId: z.string().regex(/^[\w-]+_[A-Za-z0-9]+$/),
  userPoolClientId: z.string().trim().min(1),
});

export type DashboardConfiguration = z.infer<typeof dashboardConfigSchema>;

type DashboardEnvironment = {
  apiUrl?: string;
  userPoolId?: string;
  userPoolClientId?: string;
};

export function loadDashboardConfiguration(environment: DashboardEnvironment = {
  apiUrl: process.env.NEXT_PUBLIC_AFTERIMAGE_API_URL,
  userPoolId: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID,
  userPoolClientId: process.env.NEXT_PUBLIC_COGNITO_APP_CLIENT_ID,
}): DashboardConfiguration {
  return dashboardConfigSchema.parse({
    apiUrl: environment.apiUrl,
    userPoolId: environment.userPoolId,
    userPoolClientId: environment.userPoolClientId,
  });
}
