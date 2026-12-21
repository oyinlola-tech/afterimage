export const SDK_ERROR_CODES = { UnexpectedResponse: "unexpected_response" } as const;
export const SDK_ERROR_MESSAGES = { RequestFailed: "The API request failed" } as const;

export class AfterimageApiError extends Error {
  constructor(readonly status: number, readonly code: string, message: string) {
    super(message);
    this.name = "AfterimageApiError";
  }
}
