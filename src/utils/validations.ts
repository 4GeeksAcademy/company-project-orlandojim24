import { Candidate, Vacancy } from "../types/models";

export function isValidEmail(email: string): boolean {
  if (typeof email !== "string" || email.length === 0) {
    return false;
  }

  // Check for whitespace
  if (/\s/.test(email)) {
    return false;
  }

  const atIndex: number = email.indexOf("@");
  const lastDotIndex: number = email.lastIndexOf(".");

  // @ must exist exactly once and not be first character
  const atCount: number = (email.match(/@/g) || []).length;
  if (atCount !== 1 || atIndex <= 0) {
    return false;
  }

  // . must exist after @ and not be last character
  if (lastDotIndex <= atIndex || lastDotIndex === email.length - 1) {
    return false;
  }

  // At least one character between @ and final dot
  if (lastDotIndex - atIndex < 2) {
    return false;
  }

  // At least one character after final dot
  if (email.length - lastDotIndex < 2) {
    return false;
  }

  return true;
}

export function validateCandidate(
  candidate: Candidate
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Check if input is a valid object
  if (candidate === null || candidate === undefined || typeof candidate !== "object") {
    return {
      valid: false,
      errors: ["Candidate must be a valid object."],
    };
  }

  // Validate yearsOfExperience
  if (
    !Number.isFinite(candidate.yearsOfExperience) ||
    candidate.yearsOfExperience < 0 ||
    candidate.yearsOfExperience > 50
  ) {
    errors.push(
      "yearsOfExperience must be a finite number between 0 and 50, inclusive."
    );
  }

  // Validate currentSalary
  if (!Number.isFinite(candidate.currentSalary) || candidate.currentSalary <= 0) {
    errors.push("currentSalary must be a finite number greater than 0.");
  }

  // Validate expectedSalary
  if (!Number.isFinite(candidate.expectedSalary) || candidate.expectedSalary <= 0) {
    errors.push("expectedSalary must be a finite number greater than 0.");
  }

  // Validate skills
  if (!Array.isArray(candidate.skills) || candidate.skills.length === 0) {
    errors.push("skills must contain at least one skill.");
  } else {
    for (let i: number = 0; i < candidate.skills.length; i += 1) {
      const skill: unknown = candidate.skills[i];
      if (typeof skill !== "string" || skill.length === 0) {
        errors.push("Each skill must be a non-empty string.");
        break;
      }
    }
  }

  // Validate email
  if (!isValidEmail(candidate.email)) {
    errors.push("email must be a valid email address.");
  }

  // Validate phone
  if (
    typeof candidate.phone !== "string" ||
    candidate.phone.trim().length === 0
  ) {
    errors.push("phone must not be empty.");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateVacancy(
  vacancy: Vacancy
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Check if input is a valid object
  if (vacancy === null || vacancy === undefined || typeof vacancy !== "object") {
    return {
      valid: false,
      errors: ["Vacancy must be a valid object."],
    };
  }

  // Validate requiredSkills
  if (!Array.isArray(vacancy.requiredSkills) || vacancy.requiredSkills.length === 0) {
    errors.push("requiredSkills must contain at least one skill.");
  } else {
    for (let i: number = 0; i < vacancy.requiredSkills.length; i += 1) {
      const skill: unknown = vacancy.requiredSkills[i];
      if (typeof skill !== "string" || skill.length === 0) {
        errors.push("Each required skill must be a non-empty string.");
        break;
      }
    }
  }

  // Validate minYearsExperience
  if (!Number.isFinite(vacancy.minYearsExperience) || vacancy.minYearsExperience < 0) {
    errors.push("minYearsExperience must be a finite number greater than or equal to 0.");
  }

  // Validate maxYearsExperience
  if (!Number.isFinite(vacancy.maxYearsExperience)) {
    errors.push("maxYearsExperience must be a finite number.");
  } else if (
    Number.isFinite(vacancy.minYearsExperience) &&
    vacancy.maxYearsExperience < vacancy.minYearsExperience
  ) {
    errors.push(
      "maxYearsExperience must be greater than or equal to minYearsExperience."
    );
  }

  // Validate salaryRangeMin
  if (!Number.isFinite(vacancy.salaryRangeMin) || vacancy.salaryRangeMin <= 0) {
    errors.push("salaryRangeMin must be a finite number greater than 0.");
  }

  // Validate salaryRangeMax
  if (!Number.isFinite(vacancy.salaryRangeMax) || vacancy.salaryRangeMax <= 0) {
    errors.push("salaryRangeMax must be a finite number greater than 0.");
  } else if (
    Number.isFinite(vacancy.salaryRangeMin) &&
    vacancy.salaryRangeMax < vacancy.salaryRangeMin
  ) {
    errors.push(
      "salaryRangeMax must be greater than or equal to salaryRangeMin."
    );
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
