import { apiErrorSchema, API_V1_PREFIX, HEADERS, HTTP_STATUS } from "@afterimage/contracts";
import { AfterimageApiError, SDK_ERROR_CODES, SDK_ERROR_MESSAGES } from "./errors";

export type ClientOptions = {
  baseUrl: string;
  getAccessToken?: () => Promise<string | null>;
  getOrganizationId?: () => Promise<string | null>;
  fetcher?: typeof fetch;
  requestId?: () => string;
};

export class ApiTransport {
  private readonly baseUrl: string;
  private readonly fetcher: typeof fetch;

  constructor(private readonly options: ClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/$/, "");
    this.fetcher = options.fetcher ?? fetch;
  }

  async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers);
    headers.set("accept", "application/json");
    headers.set("x-request-id", this.options.requestId?.() ?? crypto.randomUUID());
    if (init.body && !headers.has("content-type")) headers.set("content-type", "application/json");
    const token = await this.options.getAccessToken?.();
    if (token) headers.set("authorization", `Bearer ${token}`);
    const organizationId = await this.options.getOrganizationId?.();
    if (organizationId) headers.set(HEADERS.tenant, organizationId);
    const response = await this.fetcher(`${this.baseUrl}${API_V1_PREFIX}${path}`, { ...init, headers });
    if (response.status === HTTP_STATUS.NoContent) return undefined as T;
    const payload: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const parsed = apiErrorSchema.safeParse(payload);
      throw new AfterimageApiError(
        response.status,
        parsed.success ? parsed.data.error.code : SDK_ERROR_CODES.UnexpectedResponse,
        parsed.success ? parsed.data.error.message : SDK_ERROR_MESSAGES.RequestFailed,
      );
    }
    return payload as T;
  }
}
