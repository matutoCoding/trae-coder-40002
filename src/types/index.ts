export type ProcessCardStatus = 'draft' | 'approved' | 'released' | 'obsolete';
export type FurnaceBatchStatus = 'pending' | 'carburizing' | 'quenching' | 'tempering' | 'testing' | 'completed';
export type JudgeResult = 'qualified' | 'unqualified' | 'rework';

export interface TimePoint {
  time: number;
  value: number;
}

export interface HardnessPoint {
  position: string;
  value: number;
}

export interface ProcessCard {
  id: string;
  cardNo: string;
  partName: string;
  partNo: string;
  material: string;
  carburizingTemp: number;
  carburizingTime: number;
  quenchingTemp: number;
  quenchingMedium: string;
  temperingTemp: number;
  temperingTime: number;
  requiredCaseDepth: string;
  requiredHardness: string;
  status: ProcessCardStatus;
  version: string;
  createTime: string;
  updateTime: string;
  creator: string;
  remark?: string;
}

export interface FurnacePart {
  id: string;
  partNo: string;
  partName: string;
  material: string;
  quantity: number;
  position: { row: number; col: number };
}

export interface FurnaceBatch {
  id: string;
  furnaceNo: string;
  processCardId: string;
  processCardNo: string;
  equipmentId: string;
  equipmentName: string;
  planDate: string;
  actualStartDate?: string;
  actualEndDate?: string;
  status: FurnaceBatchStatus;
  partCount: number;
  operator: string;
  parts: FurnacePart[];
}

export interface CarburizingRecord {
  id: string;
  furnaceBatchId: string;
  furnaceNo: string;
  startTemp: number;
  carburizingTemp: number;
  carburizingTime: number;
  diffusionTemp: number;
  diffusionTime: number;
  quenchingTemp: number;
  quenchingMedium: string;
  oilInitialTemp: number;
  oilMaxTemp: number;
  coolingTime: number;
  caseDepth: number;
  temperatureCurve: TimePoint[];
  coolingCurve: TimePoint[];
  operator: string;
  recordTime: string;
  remark?: string;
}

export interface TemperingRecord {
  id: string;
  furnaceBatchId: string;
  furnaceNo: string;
  temperingTemp: number;
  temperingTime: number;
  tempCurve: TimePoint[];
  operator: string;
  recordTime: string;
  remark?: string;
}

export interface HardnessTest {
  id: string;
  furnaceBatchId: string;
  furnaceNo: string;
  partNo: string;
  testPoints: HardnessPoint[];
  averageHRC: number;
  coreHRC?: number;
  judge: JudgeResult;
  inspector: string;
  testTime: string;
  remark?: string;
}

export interface MetallographicTest {
  id: string;
  furnaceBatchId: string;
  furnaceNo: string;
  partNo: string;
  structure: string;
  grainSize: string;
  carbideGrade: string;
  retainedAustenite: string;
  imageUrl?: string;
  judge: JudgeResult;
  inspector: string;
  testTime: string;
  remark?: string;
}

export interface DeformationRecord {
  id: string;
  furnaceBatchId: string;
  furnaceNo: string;
  partNo: string;
  beforeStraightening: number;
  afterStraightening: number;
  straighteningMethod: string;
  straighteningPressure?: number;
  judge: JudgeResult;
  operator: string;
  recordTime: string;
  remark?: string;
}

export interface DashboardStats {
  todayFurnaceCount: number;
  qualifiedRate: number;
  inProgressCount: number;
  pendingTestCount: number;
  monthlyTrend: { date: string; qualified: number; total: number }[];
  furnaceStatusList: FurnaceBatch[];
  todoList: { id: string; title: string; type: string; priority: string }[];
}

export interface TraceabilityData {
  furnaceBatch: FurnaceBatch;
  processCard: ProcessCard;
  carburizingRecord?: CarburizingRecord;
  temperingRecord?: TemperingRecord;
  hardnessTests: HardnessTest[];
  metallographicTests: MetallographicTest[];
  deformationRecords: DeformationRecord[];
}
