import { Candidate, SeniorityLevel, AvailabilityStatus } from "../types/models";

export function filterCandidatesBySkills(
  candidates: Candidate[],
  requiredSkills: string[]
): Candidate[] {
  // Return empty array if candidates is null, undefined, or not an array
  if (!Array.isArray(candidates)) {
    return [];
  }

  // Return empty array if requiredSkills is null, undefined, or not an array
  if (!Array.isArray(requiredSkills)) {
    return [];
  }

  // Validate requiredSkills: if any element is not a string, return empty array
  if (requiredSkills.some((skill: unknown) => typeof skill !== "string")) {
    return [];
  }

  return candidates.filter((candidate: Candidate | null | undefined) => {
    // Skip null, undefined, and non-object candidate elements
    if (candidate === null || candidate === undefined || typeof candidate !== "object") {
      return false;
    }

    // Skip candidates whose skills property is not an array
    if (!Array.isArray(candidate.skills)) {
      return false;
    }

    // Skip candidates whose skills array contains any non-string element
    if (candidate.skills.some((skill: unknown) => typeof skill !== "string")) {
      return false;
    }

    // Return true if candidate has all required skills (case-insensitive)
    return requiredSkills.every((skill: string) =>
      candidate.skills.some(
        (candidateSkill: string) =>
          candidateSkill.toLowerCase() === skill.toLowerCase()
      )
    );
  });
}

export function filterCandidatesBySeniority(
  candidates: Candidate[],
  seniority: SeniorityLevel
): Candidate[] {
  // Return empty array if candidates is null, undefined, or not an array
  if (!Array.isArray(candidates)) {
    return [];
  }

  // Valid seniority levels
  const validSeniorityLevels: SeniorityLevel[] = ["Junior", "Semi-Senior", "Senior", "Lead", "Executive"];

  // Return empty array if seniority is null, undefined, or not in valid levels
  if (seniority === null || seniority === undefined || !validSeniorityLevels.includes(seniority)) {
    return [];
  }

  return candidates.filter((candidate: Candidate | null | undefined) => {
    // Skip null, undefined, and non-object candidate elements
    if (candidate === null || candidate === undefined || typeof candidate !== "object") {
      return false;
    }

    return candidate.seniority === seniority;
  });
}

export function filterCandidatesByAvailability(
  candidates: Candidate[],
  availability: AvailabilityStatus[]
): Candidate[] {
  // Return empty array if candidates is null, undefined, or not an array
  if (!Array.isArray(candidates)) {
    return [];
  }

  // Return empty array if availability is null, undefined, or not an array
  if (!Array.isArray(availability)) {
    return [];
  }

  // Valid availability statuses
  const validAvailabilityStatuses: AvailabilityStatus[] = ["Immediate", "2 weeks", "1 month", "Not available"];

  // Return empty array if any element in availability is not a valid status
  if (availability.some((status: unknown) => !validAvailabilityStatuses.includes(status as AvailabilityStatus))) {
    return [];
  }

  return candidates.filter((candidate: Candidate | null | undefined) => {
    // Skip null, undefined, and non-object candidate elements
    if (candidate === null || candidate === undefined || typeof candidate !== "object") {
      return false;
    }

    return availability.includes(candidate.availability);
  });
}

export function sortCandidatesBySalary(
  candidates: Candidate[],
  order: "asc" | "desc"
): Candidate[] {
  // Return empty array if candidates is null, undefined, or not an array
  if (!Array.isArray(candidates)) {
    return [];
  }

  // Filter to only candidates with finite expectedSalary, skip null/undefined/non-objects
  const validCandidates: Candidate[] = candidates.filter(
    (candidate: Candidate | null | undefined) => {
      if (candidate === null || candidate === undefined || typeof candidate !== "object") {
        return false;
      }
      return Number.isFinite(candidate.expectedSalary);
    }
  );

  const sorted: Candidate[] = [...validCandidates];
  sorted.sort((a: Candidate, b: Candidate) => {
    if (order === "asc") {
      return a.expectedSalary - b.expectedSalary;
    } else {
      return b.expectedSalary - a.expectedSalary;
    }
  });
  return sorted;
}

export function sortCandidatesByExperience(
  candidates: Candidate[],
  order: "asc" | "desc"
): Candidate[] {
  // Return empty array if candidates is null, undefined, or not an array
  if (!Array.isArray(candidates)) {
    return [];
  }

  // Filter to only candidates with finite yearsOfExperience, skip null/undefined/non-objects
  const validCandidates: Candidate[] = candidates.filter(
    (candidate: Candidate | null | undefined) => {
      if (candidate === null || candidate === undefined || typeof candidate !== "object") {
        return false;
      }
      return Number.isFinite(candidate.yearsOfExperience);
    }
  );

  const sorted: Candidate[] = [...validCandidates];
  sorted.sort((a: Candidate, b: Candidate) => {
    if (order === "asc") {
      return a.yearsOfExperience - b.yearsOfExperience;
    } else {
      return b.yearsOfExperience - a.yearsOfExperience;
    }
  });
  return sorted;
}
