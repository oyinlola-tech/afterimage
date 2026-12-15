export const DomainEventName = {
  DeletionRequested: "deletion.requested",
  VerificationCompleted: "verification.completed",
} as const;
export type DomainEventName = (typeof DomainEventName)[keyof typeof DomainEventName];
