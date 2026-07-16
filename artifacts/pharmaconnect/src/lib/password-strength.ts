export type StrengthLevel = "empty" | "weak" | "fair" | "good" | "strong";

export interface PasswordStrength {
  level: StrengthLevel;
  score: number; // 0–4
  label: string;
  color: string;
  checks: {
    length: boolean;
    uppercase: boolean;
    lowercase: boolean;
    number: boolean;
    special: boolean;
  };
}

export function getPasswordStrength(password: string): PasswordStrength {
  if (!password) {
    return {
      level: "empty",
      score: 0,
      label: "",
      color: "bg-muted",
      checks: { length: false, uppercase: false, lowercase: false, number: false, special: false },
    };
  }

  const checks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  const passed = Object.values(checks).filter(Boolean).length;

  // Score: 0 (empty), 1 (weak), 2 (fair), 3 (good), 4 (strong)
  let score: number;
  if (password.length < 6) {
    score = 1;
  } else if (passed <= 2) {
    score = 1;
  } else if (passed === 3) {
    score = 2;
  } else if (passed === 4) {
    score = 3;
  } else {
    score = 4;
  }

  const levels: Record<number, { level: StrengthLevel; label: string; color: string }> = {
    1: { level: "weak", label: "Weak", color: "bg-destructive" },
    2: { level: "fair", label: "Fair", color: "bg-orange-400" },
    3: { level: "good", label: "Good", color: "bg-yellow-400" },
    4: { level: "strong", label: "Strong", color: "bg-green-500" },
  };

  return { ...levels[score], score, checks };
}
