import * as schemas from "./generated/api";
import * as types from "./generated/types";

// Explicitly export both for the conflicting ones to resolve ambiguity
export const AiSimulateBody = schemas.AiSimulateBody;
export type AiSimulateBody = types.AiSimulateBody;

export const AiMatchVolunteersBody = schemas.AiMatchVolunteersBody;
export type AiMatchVolunteersBody = types.AiMatchVolunteersBody;

export const AiOnboardBody = schemas.AiOnboardBody;
export type AiOnboardBody = types.AiOnboardBody;

export const AiDonorNudgeBody = schemas.AiDonorNudgeBody;
export type AiDonorNudgeBody = types.AiDonorNudgeBody;

export const AssignNeedBody = schemas.AssignNeedBody;
export type AssignNeedBody = types.AssignNeedBody;

// For everything else
export * from "./generated/api";
export * from "./generated/types";
