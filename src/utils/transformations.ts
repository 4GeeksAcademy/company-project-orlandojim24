import {
  Candidate,
  Vacancy,
  SeniorityLevel,
  CandidateStatus,
  SelectionProcess,
} from "../types/models";

export function calculateCandidateScore(
  candidate: Candidate,
  vacancy: Vacancy
): number {
  // Return 0 if candidate or vacancy is null, undefined, or not an object
  if (
    candidate === null ||
    candidate === undefined ||
    typeof candidate !== "object"
  ) {
    return 0;
  }

  if (
    vacancy === null ||
    vacancy === undefined ||
    typeof vacancy !== "object"
  ) {
    return 0;
  }

  let totalScore: number = 0;

  // Skills scoring (max 40 points)
  const skillsScore: number = calculateSkillsScore(candidate, vacancy);
  totalScore += skillsScore;

  // Experience scoring (max 20 points)
  const experienceScore: number = calculateExperienceScore(candidate, vacancy);
  totalScore += experienceScore;

  // Seniority scoring (max 15 points)
  const seniorityScore: number = calculateSeniorityScore(candidate, vacancy);
  totalScore += seniorityScore;

  // English level scoring (max 15 points)
  const englishScore: number = calculateEnglishScore(candidate, vacancy);
  totalScore += englishScore;

  // Salary scoring (max 10 points)
  const salaryScore: number = calculateSalaryScore(candidate, vacancy);
  totalScore += salaryScore;

  // Ensure the final score is between 0 and 100
  return Math.min(Math.max(totalScore, 0), 100);
}

function calculateSkillsScore(candidate: Candidate, vacancy: Vacancy): number {
  // Award 0 if skills arrays are invalid
  if (!Array.isArray(candidate.skills) || !Array.isArray(vacancy.requiredSkills) || !Array.isArray(vacancy.preferredSkills)) {
    return 0;
  }

  // Validate that all elements are strings
  const hasInvalidCandidateSkills = candidate.skills.some((skill) => typeof skill !== "string");
  const hasInvalidRequiredSkills = vacancy.requiredSkills.some((skill) => typeof skill !== "string");
  const hasInvalidPreferredSkills = vacancy.preferredSkills.some((skill) => typeof skill !== "string");

  if (hasInvalidCandidateSkills || hasInvalidRequiredSkills || hasInvalidPreferredSkills) {
    return 0;
  }

  const requiredSkills: string[] = vacancy.requiredSkills;
  const preferredSkills: string[] = vacancy.preferredSkills;
  const candidateSkills: string[] = candidate.skills.map((skill: string) =>
    skill.toLowerCase()
  );
  const lowerRequiredSkills: string[] = requiredSkills.map((skill: string) =>
    skill.toLowerCase()
  );
  const lowerPreferredSkills: string[] = preferredSkills.map((skill: string) =>
    skill.toLowerCase()
  );

  // Calculate base score based on required skills match
  let baseScore: number = 0;

  // Only award 40 points if there are required skills AND candidate has all of them
  if (requiredSkills.length > 0) {
    const hasAllRequired: boolean = lowerRequiredSkills.every(
      (skill: string) => candidateSkills.includes(skill)
    );
    if (hasAllRequired) {
      baseScore = 40;
    } else {
      // Check if candidate has at least 50% of required skills
      const matchedRequired: number = lowerRequiredSkills.filter(
        (skill: string) => candidateSkills.includes(skill)
      ).length;
      const percentageMatch: number = matchedRequired / requiredSkills.length;

      if (percentageMatch >= 0.5) {
        baseScore = 20;
      }
    }
  }

  // Calculate preferred skills bonus independently (10 points per skill, max 20)
  let preferredCount: number = 0;
  for (const preferredSkill of lowerPreferredSkills) {
    if (candidateSkills.includes(preferredSkill)) {
      preferredCount += 1;
    }
  }
  const preferredBonus: number = Math.min(preferredCount * 10, 20);

  // Return total capped at 40
  return Math.min(baseScore + preferredBonus, 40);
}

function calculateExperienceScore(
  candidate: Candidate,
  vacancy: Vacancy
): number {
  const candidateExp: number = candidate.yearsOfExperience;
  const minExp: number = vacancy.minYearsExperience;
  const maxExp: number = vacancy.maxYearsExperience;

  // Award 0 if any value is not finite
  if (!Number.isFinite(candidateExp) || !Number.isFinite(minExp) || !Number.isFinite(maxExp)) {
    return 0;
  }

  // Check if within range
  if (candidateExp >= minExp && candidateExp <= maxExp) {
    return 20;
  }

  // Check if outside range by up to 2 years
  if (
    (candidateExp < minExp && minExp - candidateExp <= 2) ||
    (candidateExp > maxExp && candidateExp - maxExp <= 2)
  ) {
    return 10;
  }

  return 0;
}

function calculateSeniorityScore(
  candidate: Candidate,
  vacancy: Vacancy
): number {
  const seniorityOrder: SeniorityLevel[] = [
    "Junior",
    "Semi-Senior",
    "Senior",
    "Lead",
    "Executive",
  ];

  const candidateIndex: number = seniorityOrder.indexOf(candidate.seniority);
  const requiredIndex: number = seniorityOrder.indexOf(vacancy.requiredSeniority);

  // Return 0 if either value is invalid
  if (candidateIndex === -1 || requiredIndex === -1) {
    return 0;
  }

  // Exact match
  if (candidateIndex === requiredIndex) {
    return 15;
  }

  // One level above or below
  if (Math.abs(candidateIndex - requiredIndex) === 1) {
    return 7;
  }

  return 0;
}

function calculateEnglishScore(candidate: Candidate, vacancy: Vacancy): number {
  const englishOrder: string[] = ["A1", "A2", "B1", "B2", "C1", "C2", "Native"];

  const candidateIndex: number = englishOrder.indexOf(candidate.englishLevel);
  const requiredIndex: number = englishOrder.indexOf(
    vacancy.requiredEnglishLevel
  );

  // Return 0 if either value is invalid
  if (candidateIndex === -1 || requiredIndex === -1) {
    return 0;
  }

  // Candidate meets or exceeds required level
  if (candidateIndex >= requiredIndex) {
    return 15;
  }

  return 0;
}

function calculateSalaryScore(candidate: Candidate, vacancy: Vacancy): number {
  // Validate that all salary values are finite numbers
  if (
    !Number.isFinite(candidate.expectedSalary) ||
    !Number.isFinite(vacancy.salaryRangeMin) ||
    !Number.isFinite(vacancy.salaryRangeMax)
  ) {
    return 0;
  }

  const { expectedSalary } = candidate;
  const { salaryRangeMin, salaryRangeMax } = vacancy;

  // Within range or below minimum: 10 points (max for salary)
  if (expectedSalary <= salaryRangeMax) {
    return 10;
  }

  // Up to 20% above maximum: 5 points
  if (expectedSalary <= salaryRangeMax * 1.2) {
    return 5;
  }

  // More than 20% above: 0 points
  return 0;
}

export function rankCandidatesForVacancy(
  candidates: Candidate[],
  vacancy: Vacancy
): Array<{ candidate: Candidate; score: number }> {
  // Return [] if candidates is null, undefined, or not an array
  if (!Array.isArray(candidates)) {
    return [];
  }

  // Return [] if vacancy is null, undefined, or not an object
  if (vacancy === null || vacancy === undefined || typeof vacancy !== "object") {
    return [];
  }

  // Filter to only valid candidates
  const validCandidates: Candidate[] = candidates.filter(
    (candidate) =>
      candidate !== null &&
      candidate !== undefined &&
      typeof candidate === "object"
  );

  const scored: Array<{ candidate: Candidate; score: number }> = validCandidates.map(
    (candidate: Candidate) => ({
      candidate: { ...candidate },
      score: calculateCandidateScore(candidate, vacancy),
    })
  );

  const sorted: Array<{ candidate: Candidate; score: number }> = [...scored];
  sorted.sort(
    (a: { candidate: Candidate; score: number }, b: {
      candidate: Candidate;
      score: number;
    }) => b.score - a.score
  );

  return sorted;
}

export function groupCandidatesBySeniority(
  candidates: Candidate[]
): Record<SeniorityLevel, Candidate[]> {
  const validSeniorityLevels: SeniorityLevel[] = [
    "Junior",
    "Semi-Senior",
    "Senior",
    "Lead",
    "Executive",
  ];

  const result: Record<SeniorityLevel, Candidate[]> = {
    Junior: [],
    "Semi-Senior": [],
    Senior: [],
    Lead: [],
    Executive: [],
  };

  // Return empty groups if candidates is null, undefined, or not an array
  if (!Array.isArray(candidates)) {
    return result;
  }

  for (const candidate of candidates) {
    // Skip null, undefined, and non-object elements
    if (
      candidate === null ||
      candidate === undefined ||
      typeof candidate !== "object"
    ) {
      continue;
    }

    // Skip candidates with invalid seniority values
    if (!validSeniorityLevels.includes(candidate.seniority)) {
      continue;
    }

    // Add a copy of the candidate to the corresponding group
    result[candidate.seniority].push({ ...candidate });
  }

  return result;
}

export function countCandidatesByStatus(
  candidates: Candidate[]
): Record<CandidateStatus, number> {
  const validStatuses: CandidateStatus[] = [
    "Active",
    "In process",
    "Hired",
    "Inactive",
  ];

  const result: Record<CandidateStatus, number> = {
    Active: 0,
    "In process": 0,
    Hired: 0,
    Inactive: 0,
  };

  // Return empty groups if candidates is null, undefined, or not an array
  if (!Array.isArray(candidates)) {
    return result;
  }

  for (const candidate of candidates) {
    // Skip null, undefined, and non-object elements
    if (
      candidate === null ||
      candidate === undefined ||
      typeof candidate !== "object"
    ) {
      continue;
    }

    if (validStatuses.includes(candidate.status)) {
      result[candidate.status] += 1;
    }
  }

  return result;
}

export function calculateAverageSalary(candidates: Candidate[]): number {
  // Return 0 if candidates is null, undefined, or not an array
  if (!Array.isArray(candidates)) {
    return 0;
  }

  // Filter to valid candidates with finite expectedSalary values
  const validCandidates: Candidate[] = candidates.filter(
    (candidate: Candidate) =>
      candidate !== null &&
      candidate !== undefined &&
      typeof candidate === "object" &&
      Number.isFinite(candidate.expectedSalary)
  );

  if (validCandidates.length === 0) {
    return 0;
  }

  const totalSalary: number = validCandidates.reduce(
    (sum: number, candidate: Candidate) => sum + candidate.expectedSalary,
    0
  );
  const average: number = totalSalary / validCandidates.length;

  return Math.round(average * 100) / 100;
}

export function findTopSkills(
  candidates: Candidate[],
  topN: number
): Array<{ skill: string; count: number }> {
  // Return empty array if topN is not a positive integer
  if (!Number.isInteger(topN) || topN <= 0) {
    return [];
  }

  // Return empty array if candidates is null, undefined, or not an array
  if (!Array.isArray(candidates)) {
    return [];
  }

  const skillCounts: Map<string, number> = new Map();

  for (const candidate of candidates) {
    // Skip null, undefined, and non-object elements
    if (
      candidate === null ||
      candidate === undefined ||
      typeof candidate !== "object"
    ) {
      continue;
    }

    // Skip if skills is not an array or contains non-string elements
    if (!Array.isArray(candidate.skills)) {
      continue;
    }

    const hasInvalidSkills = candidate.skills.some(
      (skill) => typeof skill !== "string"
    );
    if (hasInvalidSkills) {
      continue;
    }

    // Use Set to track unique skills per candidate (normalized to lowercase)
    const uniqueSkills: Set<string> = new Set(
      candidate.skills.map((skill: string) => skill.toLowerCase())
    );

    for (const skill of uniqueSkills) {
      skillCounts.set(skill, (skillCounts.get(skill) ?? 0) + 1);
    }
  }

  const skillArray: Array<{ skill: string; count: number }> = Array.from(
    skillCounts
  ).map((entry: [string, number]) => ({
    skill: entry[0],
    count: entry[1],
  }));

  const sorted: Array<{ skill: string; count: number }> = skillArray.sort(
    (a: { skill: string; count: number }, b: {
      skill: string;
      count: number;
    }) => b.count - a.count
  );

  return sorted.slice(0, topN);
}

export function calculateVacancyFillRate(
  processes: SelectionProcess[]
): number {
  // Return 0 if processes is null, undefined, or not an array
  if (!Array.isArray(processes)) {
    return 0;
  }

  // Filter to valid processes with valid stage
  const validProcesses: SelectionProcess[] = processes.filter(
    (process: SelectionProcess) =>
      process !== null &&
      process !== undefined &&
      typeof process === "object" &&
      [
  "Screening",
  "Interview",
  "Technical test",
  "Final interview",
  "Offer",
  "Rejected",
  "Hired"
].includes(process.stage)
  );

  if (validProcesses.length === 0) {
    return 0;
  }

  const hiredCount: number = validProcesses.filter(
    (process: SelectionProcess) => process.stage === "Hired"
  ).length;
  const fillRate: number = (hiredCount / validProcesses.length) * 100;

  return Math.round(fillRate * 100) / 100;
}
