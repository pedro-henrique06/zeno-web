export type EntryKind = 0 | 1 | 2 | 3 | 4;
export const EntryKind = {
  Entrada: 0,
  Saida: 1,
  Diario: 2,
  Economia: 3,
  Cartao: 4,
} as const;

export type Currency = 'BRL' | 'USD' | 'EUR';

export type Language = 'PtBR' | 'EnUS' | 'Es';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  confirmPassword?: string;
  phone?: string;
  document?: string;
  birthDate?: string;
  currency?: Currency;
  language?: Language;
}

export interface AuthResponse {
  userId: string;
  name: string;
  email: string;
  phone?: string;
  document?: string;
  birthDate?: string;
  oAuthProvider: string;
  token: string;
  refreshToken?: string;
}

export interface UserProfile {
  userId: string;
  name: string;
  email: string;
  phone?: string;
  document?: string;
  birthDate?: string;
  oAuthProvider: string;
  hasPassword: boolean;
  dailyBudget?: number;
  currency: Currency;
  language: Language;
}

export interface UpdateProfileRequest {
  name: string;
  email: string;
  phone?: string;
  document?: string;
  birthDate?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface UpdateDailyBudgetRequest {
  dailyBudget: number;
}

export interface UpdateCurrencyRequest {
  currency: Currency;
}

export interface UpdateLanguageRequest {
  language: Language;
}

export interface Tag {
  id: string;
  userId: string;
  name: string;
  createdAt: string;
}

export interface CreateTagRequest {
  name: string;
}

export interface UpdateTagRequest {
  id: string;
  name: string;
}

export interface MonthlyExpenseCategory {
  id: string;
  userId: string;
  name: string;
  amount: number;
  createdAt: string;
}

export interface CreateMonthlyExpenseCategoryRequest {
  name: string;
  amount: number;
}

export interface UpdateMonthlyExpenseCategoryRequest {
  id: string;
  name: string;
  amount: number;
}

export interface Entry {
  id: string;
  userId: string;
  title: string;
  value: number;
  kind: EntryKind;
  description: string;
  tagId: string | null;
  date: string;
  isRecurring: boolean;
  recurrenceEndDate: string | null;
  houseId?: string | null;
}

export interface CreateEntryRequest {
  title: string;
  value: number;
  kind: EntryKind;
  description?: string;
  tagId?: string | null;
  date: string;
  isRecurring: boolean;
  recurrenceEndDate?: string | null;
  houseId?: string | null;
}

export interface UpdateEntryRequest extends CreateEntryRequest {
  id: string;
}

export interface HouseMember {
  userId: string;
  email: string;
  name: string;
  joinedAt: string;
}

export interface House {
  id: string;
  userId: string;
  name: string;
  description: string;
  createdAt: string;
  members: HouseMember[];
}

export interface CreateHouseRequest {
  name: string;
  description?: string;
}

export interface UpdateHouseRequest {
  id: string;
  name: string;
  description?: string;
}

export interface AddHouseMemberRequest {
  email: string;
}

export interface BalanceDay {
  day: number;
  entrada: number;
  saida: number;
  diario: number;
  economia: number;
  cartao: number;
  balance: number;
  isProjected: boolean;
  isToday: boolean;
}

export interface BalancesResponse {
  month: number;
  year: number;
  days: BalanceDay[];
}

export interface BalancesHorizonResponse {
  year: number;
  months: BalancesResponse[];
}

export interface Movements {
  entrada: number;
  saida: number;
  diario: number;
  economia: number;
  cartao: number;
}

export interface SummaryResponse {
  performance: number;
  economizedPercent: number;
  costOfLiving: number;
  dailyAverageReal: number;
  dailyBudget: number;
  daysElapsed: number;
  daysRemaining: number;
  daysInMonth: number;
  movements: Movements;
}

export interface EconomizedMonth {
  month: number;
  economizedPercent: number;
  economia: number;
  entrada: number;
}

export interface EconomizedHorizonResponse {
  year: number;
  economizedPercent: number;
  economia: number;
  entrada: number;
  months: EconomizedMonth[];
}

export interface PerformanceMonth {
  month: number;
  performance: number;
}

export interface PerformanceHorizonResponse {
  year: number;
  months: PerformanceMonth[];
}

export interface CostOfLivingMonth {
  month: number;
  costOfLiving: number;
}

export interface CostOfLivingHorizonResponse {
  year: number;
  costOfLiving: number;
  months: CostOfLivingMonth[];
}

export interface DailyAverageMonth {
  month: number;
  dailyAverage: number;
  totalDiario: number;
  daysInMonth: number;
}

export interface DailyAverageHorizonResponse {
  year: number;
  months: DailyAverageMonth[];
}


export interface PagedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  errors: string[];
}

/** Conexão de um banco. Status vem do backend como texto (Connected, Error, Pending...). */
export interface BankConnection {
  id: string;
  userId: string | null;
  institutionName: string;
  status: string;
  lastSyncAt: string | null;
}

/** Banco disponível para conexão. id é o bankId usado ao conectar. */
export interface BankConnector {
  id: string;
  name: string;
  access: string;
  type: string;
}

export interface ConnectSession {
  id: string;
  url: string;
  expiresAt: string | null;
}

export interface OpenFinanceSyncResult {
  accounts: number;
  imported: number;
  skipped: number;
  failedConnections: number;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  monthlyContribution: number;
  initialAmount: number;
  annualRatePercent: number;
  startDate: string;
  /** Initial amount plus Economia entries since the goal start. */
  savedAmount: number;
  /** savedAmount / targetAmount in %, capped at 100. */
  progressPercent: number;
}

export interface SaveGoalRequest {
  name: string;
  targetAmount: number;
  monthlyContribution: number;
  initialAmount: number;
  annualRatePercent: number;
}

export interface HouseGoal {
  name: string;
  targetAmount: number;
  startDate: string;
  /** Sum of each month's 20% slice since the goal start. */
  accumulatedAmount: number;
  progressPercent: number;
  /** The 20% slice of the requested month. */
  monthlyContribution: number;
  monthsRemaining: number | null;
}

/** 50/30/20 budget of a house. Totals only: never per-resident income or balances. */
export interface HouseBudget {
  houseId: string;
  month: number;
  year: number;
  currency: Currency;
  residentCount: number;
  isOwner: boolean;
  totalIncome: number;
  needs: number;
  /** Recurring expenses linked to the house, for the month. */
  fixedExpenses: number;
  /** needs - fixedExpenses; negative when the fixed expenses exceed the 50% slice. */
  needsRemaining: number;
  wants: number;
  savings: number;
  freePerPerson: number;
  goal: HouseGoal | null;
}

export interface SaveHouseGoalRequest {
  name: string;
  targetAmount: number;
}
