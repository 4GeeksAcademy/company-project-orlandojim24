import { Candidate } from "../types/models";

export function findCandidateById(
  candidates: Candidate[],
  id: string
): Candidate | null {
  // Return null if candidates is null, undefined, or not an array
  if (!Array.isArray(candidates)) {
    return null;
  }

  // Return null if ID is not a string or is empty
  if (typeof id !== "string" || id === "") {
    return null;
  }

  // Linear search with defensive checks
  for (const candidate of candidates) {
    // Skip null, undefined, and non-object candidate elements
    if (candidate === null || candidate === undefined || typeof candidate !== "object") {
      continue;
    }

    // Skip candidates with missing or non-string IDs
    if (typeof candidate.id !== "string") {
      continue;
    }

    if (candidate.id === id) {
      return candidate;
    }
  }

  return null;
}

export function findCandidateByEmail(
  candidates: Candidate[],
  email: string
): Candidate | null {
  // Return null if candidates is null, undefined, or not an array
  if (!Array.isArray(candidates)) {
    return null;
  }

  // Return null if email is not a string or is empty
  if (typeof email !== "string" || email === "") {
    return null;
  }

  const lowerEmail: string = email.toLowerCase();

  // Linear search with defensive checks
  for (const candidate of candidates) {
    // Skip null, undefined, and non-object candidate elements
    if (candidate === null || candidate === undefined || typeof candidate !== "object") {
      continue;
    }

    // Skip candidates with missing or non-string email properties
    if (typeof candidate.email !== "string") {
      continue;
    }

    if (candidate.email.toLowerCase() === lowerEmail) {
      return candidate;
    }
  }

  return null;
}

export function binarySearchCandidateBySalary(
  sortedCandidates: Candidate[],
  targetSalary: number
): number {
  // Return -1 if candidates is null, undefined, or not an array
  if (!Array.isArray(sortedCandidates)) {
    return -1;
  }

  // Return -1 if salary is not a finite number
  if (!Number.isFinite(targetSalary)) {
    return -1;
  }

  let left: number = 0;
  let right: number = sortedCandidates.length - 1;

  while (left <= right) {
    const mid: number = Math.floor((left + right) / 2);
    const midCandidate = sortedCandidates[mid];

    // Return -1 if middle candidate is null, undefined, or non-object
    if (midCandidate === null || midCandidate === undefined || typeof midCandidate !== "object") {
      return -1;
    }

    // Return -1 if expectedSalary is missing or not a finite number
    if (!Number.isFinite(midCandidate.expectedSalary)) {
      return -1;
    }

    const midSalary: number = midCandidate.expectedSalary;

    if (midSalary === targetSalary) {
      return mid;
    } else if (midSalary < targetSalary) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  return -1;
}
