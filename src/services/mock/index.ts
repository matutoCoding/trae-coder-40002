import dayjs from 'dayjs';
import type {
  ProcessCard,
  FurnaceBatch,
  CarburizingRecord,
  TemperingRecord,
  HardnessTest,
  MetallographicTest,
  DeformationRecord,
  DashboardStats,
  TimePoint,
  TraceabilityData,
} from '@/types';

const generateTempCurve = (targetTemp: number, duration: number): TimePoint[] => {
  const points: TimePoint[] = [];
  for (let i = 0; i <= duration; i += 10) {
    let value: number;
    if (i < 30) {
      value = (targetTemp / 30) * i + Math.random() * 10 - 5;
    } else if (i < duration - 30) {
      value = targetTemp + Math.random() * 6 - 3;
    } else {
      value = targetTemp - ((i - (duration - 30)) / 30) * (targetTemp - 100) + Math.random() * 5;
    }
    points.push({ time: i, value: Math.max(20, value) });
  }
  return points;
};

const generateCoolingCurve = (): TimePoint[] => {
  const points: TimePoint[] = [];
  for (let i = 0; i <= 120; i += 5) {
    const value = 850 * Math.exp(-i / 25) + 60 + Math.random() * 10 - 5;
    points.push({ time: i, value: Math.max(40, value) });
  }
  return points;
};

const processCards: ProcessCard[] = [
  {
    id: 'PC001',
    cardNo: 'GY-2024-001',
    partName: '主动齿轮轴',
    partNo: 'D2023-0012',
    material: '20CrMnTi',
    carburizingTemp: 930,
    carburizingTime: 6,
    quenchingTemp: 830,
    quenchingMedium: '快速淬火油',
    temperingTemp: 180,
    temperingTime: 3,
    requiredCaseDepth: '0.8-1.2mm',
    requiredHardness: 'HRC58-62',
    status: 'released',
    version: 'V1.0',
    createTime: '2024-01-15 09:30:00',
    updateTime: '2024-01-15 14:20:00',
    creator: '张工程师',
    remark: '适用于重载齿轮轴类零件',
  },
  {
    id: 'PC002',
    cardNo: 'GY-2024-002',
    partName: '从动齿轮',
    partNo: 'D2023-0028',
    material: '20CrMnTi',
    carburizingTemp: 925,
    carburizingTime: 5,
    quenchingTemp: 825,
    quenchingMedium: '快速淬火油',
    temperingTemp: 200,
    temperingTime: 2.5,
    requiredCaseDepth: '0.6-1.0mm',
    requiredHardness: 'HRC56-61',
    status: 'released',
    version: 'V1.2',
    createTime: '2024-01-18 10:15:00',
    updateTime: '2024-02-10 16:30:00',
    creator: '李工程师',
    remark: '修订版：调整回火温度',
  },
  {
    id: 'PC003',
    cardNo: 'GY-2024-003',
    partName: '行星齿轮',
    partNo: 'D2024-0003',
    material: '20CrNiMo',
    carburizingTemp: 930,
    carburizingTime: 7,
    quenchingTemp: 840,
    quenchingMedium: '等温分级淬火油',
    temperingTemp: 170,
    temperingTime: 4,
    requiredCaseDepth: '1.0-1.5mm',
    requiredHardness: 'HRC59-63',
    status: 'approved',
    version: 'V1.0',
    createTime: '2024-03-01 08:45:00',
    updateTime: '2024-03-05 11:20:00',
    creator: '王工程师',
  },
  {
    id: 'PC004',
    cardNo: 'GY-2024-004',
    partName: '轴承内圈',
    partNo: 'D2024-0015',
    material: 'G20CrNi2Mo',
    carburizingTemp: 920,
    carburizingTime: 8,
    quenchingTemp: 810,
    quenchingMedium: '快速淬火油',
    temperingTemp: 190,
    temperingTime: 5,
    requiredCaseDepth: '1.2-1.8mm',
    requiredHardness: 'HRC60-64',
    status: 'draft',
    version: 'V0.5',
    createTime: '2024-05-10 14:00:00',
    updateTime: '2024-05-12 09:30:00',
    creator: '赵工程师',
    remark: '待审核',
  },
  {
    id: 'PC005',
    cardNo: 'GY-2023-045',
    partName: '半轴套管',
    partNo: 'D2023-0056',
    material: '20MnVB',
    carburizingTemp: 930,
    carburizingTime: 5.5,
    quenchingTemp: 835,
    quenchingMedium: '快速淬火油',
    temperingTemp: 185,
    temperingTime: 3,
    requiredCaseDepth: '0.7-1.1mm',
    requiredHardness: 'HRC57-62',
    status: 'obsolete',
    version: 'V2.1',
    createTime: '2023-11-20 10:00:00',
    updateTime: '2024-04-01 08:00:00',
    creator: '钱工程师',
    remark: '已作废，被新工艺替代',
  },
];

const furnaceBatches: FurnaceBatch[] = [
  {
    id: 'FB001',
    furnaceNo: 'LC-2024-0615-01',
    processCardId: 'PC001',
    processCardNo: 'GY-2024-001',
    equipmentId: 'EQ001',
    equipmentName: '渗碳炉#1',
    planDate: '2024-06-15',
    actualStartDate: '2024-06-15 08:00:00',
    status: 'carburizing',
    partCount: 24,
    operator: '王师傅',
    parts: [
      { id: 'P001', partNo: 'D2023-0012-01', partName: '主动齿轮轴', material: '20CrMnTi', quantity: 12, position: { row: 0, col: 0 } },
      { id: 'P002', partNo: 'D2023-0012-02', partName: '主动齿轮轴', material: '20CrMnTi', quantity: 12, position: { row: 0, col: 1 } },
    ],
  },
  {
    id: 'FB002',
    furnaceNo: 'LC-2024-0615-02',
    processCardId: 'PC002',
    processCardNo: 'GY-2024-002',
    equipmentId: 'EQ002',
    equipmentName: '渗碳炉#2',
    planDate: '2024-06-15',
    actualStartDate: '2024-06-15 06:00:00',
    status: 'quenching',
    partCount: 48,
    operator: '李师傅',
    parts: [
      { id: 'P003', partNo: 'D2023-0028-01', partName: '从动齿轮', material: '20CrMnTi', quantity: 24, position: { row: 0, col: 0 } },
      { id: 'P004', partNo: 'D2023-0028-02', partName: '从动齿轮', material: '20CrMnTi', quantity: 24, position: { row: 1, col: 0 } },
    ],
  },
  {
    id: 'FB003',
    furnaceNo: 'LC-2024-0614-03',
    processCardId: 'PC003',
    processCardNo: 'GY-2024-003',
    equipmentId: 'EQ001',
    equipmentName: '渗碳炉#1',
    planDate: '2024-06-14',
    actualStartDate: '2024-06-14 20:00:00',
    actualEndDate: '2024-06-15 07:00:00',
    status: 'tempering',
    partCount: 36,
    operator: '张师傅',
    parts: [
      { id: 'P005', partNo: 'D2024-0003-01', partName: '行星齿轮', material: '20CrNiMo', quantity: 36, position: { row: 0, col: 0 } },
    ],
  },
  {
    id: 'FB004',
    furnaceNo: 'LC-2024-0614-01',
    processCardId: 'PC001',
    processCardNo: 'GY-2024-001',
    equipmentId: 'EQ001',
    equipmentName: '渗碳炉#1',
    planDate: '2024-06-14',
    actualStartDate: '2024-06-14 08:00:00',
    actualEndDate: '2024-06-14 22:00:00',
    status: 'testing',
    partCount: 24,
    operator: '王师傅',
    parts: [
      { id: 'P006', partNo: 'D2023-0012-03', partName: '主动齿轮轴', material: '20CrMnTi', quantity: 24, position: { row: 0, col: 0 } },
    ],
  },
  {
    id: 'FB005',
    furnaceNo: 'LC-2024-0613-02',
    processCardId: 'PC002',
    processCardNo: 'GY-2024-002',
    equipmentId: 'EQ002',
    equipmentName: '渗碳炉#2',
    planDate: '2024-06-13',
    actualStartDate: '2024-06-13 10:00:00',
    actualEndDate: '2024-06-14 00:00:00',
    status: 'completed',
    partCount: 48,
    operator: '李师傅',
    parts: [
      { id: 'P007', partNo: 'D2023-0028-03', partName: '从动齿轮', material: '20CrMnTi', quantity: 48, position: { row: 0, col: 0 } },
    ],
  },
  {
    id: 'FB006',
    furnaceNo: 'LC-2024-0615-03',
    processCardId: 'PC004',
    processCardNo: 'GY-2024-004',
    equipmentId: 'EQ003',
    equipmentName: '渗碳炉#3',
    planDate: '2024-06-15',
    status: 'pending',
    partCount: 60,
    operator: '',
    parts: [],
  },
];

const carburizingRecords: CarburizingRecord[] = [
  {
    id: 'CR001',
    furnaceBatchId: 'FB004',
    furnaceNo: 'LC-2024-0614-01',
    startTemp: 25,
    carburizingTemp: 930,
    carburizingTime: 6,
    diffusionTemp: 900,
    diffusionTime: 2,
    quenchingTemp: 830,
    quenchingMedium: '快速淬火油',
    oilInitialTemp: 60,
    oilMaxTemp: 125,
    coolingTime: 120,
    caseDepth: 1.05,
    temperatureCurve: generateTempCurve(930, 480),
    coolingCurve: generateCoolingCurve(),
    operator: '王师傅',
    recordTime: '2024-06-14 22:00:00',
    remark: '渗碳过程正常，温度波动在允许范围内',
  },
  {
    id: 'CR002',
    furnaceBatchId: 'FB005',
    furnaceNo: 'LC-2024-0613-02',
    startTemp: 28,
    carburizingTemp: 925,
    carburizingTime: 5,
    diffusionTemp: 895,
    diffusionTime: 1.5,
    quenchingTemp: 825,
    quenchingMedium: '快速淬火油',
    oilInitialTemp: 58,
    oilMaxTemp: 118,
    coolingTime: 110,
    caseDepth: 0.92,
    temperatureCurve: generateTempCurve(925, 420),
    coolingCurve: generateCoolingCurve(),
    operator: '李师傅',
    recordTime: '2024-06-14 00:00:00',
  },
];

const temperingRecords: TemperingRecord[] = [
  {
    id: 'TR001',
    furnaceBatchId: 'FB004',
    furnaceNo: 'LC-2024-0614-01',
    temperingTemp: 180,
    temperingTime: 3,
    tempCurve: generateTempCurve(180, 240),
    operator: '王师傅',
    recordTime: '2024-06-15 02:00:00',
  },
  {
    id: 'TR002',
    furnaceBatchId: 'FB005',
    furnaceNo: 'LC-2024-0613-02',
    temperingTemp: 200,
    temperingTime: 2.5,
    tempCurve: generateTempCurve(200, 210),
    operator: '李师傅',
    recordTime: '2024-06-14 04:00:00',
  },
];

const hardnessTests: HardnessTest[] = [
  {
    id: 'HT001',
    furnaceBatchId: 'FB005',
    furnaceNo: 'LC-2024-0613-02',
    partNo: 'D2023-0028-03',
    testPoints: [
      { position: '齿顶1', value: 59.2 },
      { position: '齿顶2', value: 58.8 },
      { position: '节圆1', value: 60.1 },
      { position: '节圆2', value: 59.5 },
      { position: '齿根1', value: 58.5 },
      { position: '齿根2', value: 58.9 },
    ],
    averageHRC: 59.2,
    coreHRC: 38.5,
    judge: 'qualified',
    inspector: '陈检验员',
    testTime: '2024-06-14 09:00:00',
  },
  {
    id: 'HT002',
    furnaceBatchId: 'FB004',
    furnaceNo: 'LC-2024-0614-01',
    partNo: 'D2023-0012-03',
    testPoints: [
      { position: '轴颈1', value: 60.5 },
      { position: '轴颈2', value: 61.0 },
      { position: '轴身1', value: 60.2 },
      { position: '轴身2', value: 59.8 },
      { position: '花键1', value: 59.5 },
      { position: '花键2', value: 59.7 },
    ],
    averageHRC: 60.1,
    coreHRC: 40.2,
    judge: 'qualified',
    inspector: '陈检验员',
    testTime: '2024-06-15 10:00:00',
  },
];

const metallographicTests: MetallographicTest[] = [
  {
    id: 'MT001',
    furnaceBatchId: 'FB005',
    furnaceNo: 'LC-2024-0613-02',
    partNo: 'D2023-0028-03',
    structure: '回火马氏体+少量残余奥氏体',
    grainSize: '7-8级',
    carbideGrade: '2级',
    retainedAustenite: '≤5%',
    judge: 'qualified',
    inspector: '刘检验员',
    testTime: '2024-06-14 10:30:00',
    remark: '组织正常，碳化物分布均匀',
  },
  {
    id: 'MT002',
    furnaceBatchId: 'FB004',
    furnaceNo: 'LC-2024-0614-01',
    partNo: 'D2023-0012-03',
    structure: '回火马氏体+残余奥氏体',
    grainSize: '8级',
    carbideGrade: '1级',
    retainedAustenite: '≤3%',
    judge: 'qualified',
    inspector: '刘检验员',
    testTime: '2024-06-15 11:00:00',
  },
];

const deformationRecords: DeformationRecord[] = [
  {
    id: 'DR001',
    furnaceBatchId: 'FB005',
    furnaceNo: 'LC-2024-0613-02',
    partNo: 'D2023-0028-03',
    beforeStraightening: 0.15,
    afterStraightening: 0.03,
    straighteningMethod: '压力机校直',
    straighteningPressure: 25,
    judge: 'qualified',
    operator: '赵师傅',
    recordTime: '2024-06-14 14:00:00',
    remark: '校直后变形量满足图纸要求',
  },
  {
    id: 'DR002',
    furnaceBatchId: 'FB004',
    furnaceNo: 'LC-2024-0614-01',
    partNo: 'D2023-0012-03',
    beforeStraightening: 0.22,
    afterStraightening: 0.05,
    straighteningMethod: '压力机校直',
    straighteningPressure: 30,
    judge: 'qualified',
    operator: '赵师傅',
    recordTime: '2024-06-15 15:00:00',
  },
];

const generateDashboardStats = (): DashboardStats => {
  const monthlyTrend = [];
  for (let i = 14; i >= 0; i--) {
    const date = dayjs().subtract(i, 'day').format('MM-DD');
    const total = Math.floor(Math.random() * 5) + 3;
    const qualified = total - Math.floor(Math.random() * 2);
    monthlyTrend.push({ date, qualified, total });
  }

  return {
    todayFurnaceCount: 3,
    qualifiedRate: 96.8,
    inProgressCount: 3,
    pendingTestCount: 2,
    monthlyTrend,
    furnaceStatusList: furnaceBatches.slice(0, 5),
    todoList: [
      { id: '1', title: '审核工艺卡 GY-2024-004', type: 'process', priority: 'high' },
      { id: '2', title: '录入 LC-2024-0614-01 硬度检测数据', type: 'test', priority: 'high' },
      { id: '3', title: '确认 LC-2024-0613-02 最终检验报告', type: 'test', priority: 'medium' },
      { id: '4', title: '安排明天炉次计划', type: 'plan', priority: 'medium' },
      { id: '5', title: '查看渗碳炉#1 维护记录', type: 'equip', priority: 'low' },
    ],
  };
};

export const mockApi = {
  getProcessCards: (): Promise<ProcessCard[]> => {
    return new Promise((resolve) => setTimeout(() => resolve([...processCards]), 300));
  },

  getProcessCardById: (id: string): Promise<ProcessCard | null> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(processCards.find((p) => p.id === id) || null), 200);
    });
  },

  getFurnaceBatches: (): Promise<FurnaceBatch[]> => {
    return new Promise((resolve) => setTimeout(() => resolve([...furnaceBatches]), 300));
  },

  getFurnaceBatchById: (id: string): Promise<FurnaceBatch | null> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(furnaceBatches.find((f) => f.id === id) || null), 200);
    });
  },

  getCarburizingRecords: (): Promise<CarburizingRecord[]> => {
    return new Promise((resolve) => setTimeout(() => resolve([...carburizingRecords]), 300));
  },

  getCarburizingRecordByBatchId: (batchId: string): Promise<CarburizingRecord | null> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(carburizingRecords.find((c) => c.furnaceBatchId === batchId) || null), 200);
    });
  },

  getTemperingRecords: (): Promise<TemperingRecord[]> => {
    return new Promise((resolve) => setTimeout(() => resolve([...temperingRecords]), 300));
  },

  getTemperingRecordByBatchId: (batchId: string): Promise<TemperingRecord | null> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(temperingRecords.find((t) => t.furnaceBatchId === batchId) || null), 200);
    });
  },

  getHardnessTests: (): Promise<HardnessTest[]> => {
    return new Promise((resolve) => setTimeout(() => resolve([...hardnessTests]), 300));
  },

  getHardnessTestsByBatchId: (batchId: string): Promise<HardnessTest[]> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(hardnessTests.filter((h) => h.furnaceBatchId === batchId)), 200);
    });
  },

  getMetallographicTests: (): Promise<MetallographicTest[]> => {
    return new Promise((resolve) => setTimeout(() => resolve([...metallographicTests]), 300));
  },

  getMetallographicTestsByBatchId: (batchId: string): Promise<MetallographicTest[]> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(metallographicTests.filter((m) => m.furnaceBatchId === batchId)), 200);
    });
  },

  getDeformationRecords: (): Promise<DeformationRecord[]> => {
    return new Promise((resolve) => setTimeout(() => resolve([...deformationRecords]), 300));
  },

  getDeformationRecordsByBatchId: (batchId: string): Promise<DeformationRecord[]> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(deformationRecords.filter((d) => d.furnaceBatchId === batchId)), 200);
    });
  },

  getDashboardStats: (): Promise<DashboardStats> => {
    return new Promise((resolve) => setTimeout(() => resolve(generateDashboardStats()), 300));
  },

  getTraceabilityData: (furnaceNo: string): Promise<TraceabilityData | null> => {
    return new Promise((resolve) => {
      const batch = furnaceBatches.find((f) => f.furnaceNo === furnaceNo);
      if (!batch) {
        resolve(null);
        return;
      }
      const processCard = processCards.find((p) => p.id === batch.processCardId)!;
      const carburizing = carburizingRecords.find((c) => c.furnaceBatchId === batch.id);
      const tempering = temperingRecords.find((t) => t.furnaceBatchId === batch.id);
      const hardness = hardnessTests.filter((h) => h.furnaceBatchId === batch.id);
      const metallographic = metallographicTests.filter((m) => m.furnaceBatchId === batch.id);
      const deformation = deformationRecords.filter((d) => d.furnaceBatchId === batch.id);

      setTimeout(() => {
        resolve({
          furnaceBatch: batch,
          processCard,
          carburizingRecord: carburizing,
          temperingRecord: tempering,
          hardnessTests: hardness,
          metallographicTests: metallographic,
          deformationRecords: deformation,
        });
      }, 300);
    });
  },
};
