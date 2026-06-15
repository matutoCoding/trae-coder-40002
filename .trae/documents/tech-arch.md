## 1. 架构设计

```mermaid
graph TD
    subgraph "前端应用层"
        A["React SPA 单页应用"]
        B["路由管理 (React Router)"]
        C["状态管理 (Zustand)"]
        D["UI组件库 (Ant Design + TailwindCSS)"]
        E["图表组件 (ECharts)"]
    end

    subgraph "业务模块层"
        F["工艺卡片模块"]
        G["装炉排产模块"]
        H["渗碳淬火模块"]
        I["回火处理模块"]
        J["金相检测模块"]
        K["硬度检验模块"]
        L["变形矫正模块"]
        M["质量追溯模块"]
    end

    subgraph "数据服务层"
        N["API Service 封装"]
        O["Mock 数据服务"]
        P["本地存储 (LocalStorage)"]
    end

    A --> B
    A --> C
    A --> D
    A --> E
    F & G & H & I & J & K & L & M --> A
    F & G & H & I & J & K & L & M --> N
    N --> O & P
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript@5
- **构建工具**：Vite@5
- **路由管理**：react-router-dom@6
- **状态管理**：zustand@4（轻量级状态管理，适合中小型应用）
- **UI组件库**：antd@5 + TailwindCSS@3
- **图表组件**：echarts@5 + echarts-for-react@3
- **图标库**：@ant-design/icons@5
- **日期处理**：dayjs@1
- **代码规范**：ESLint + Prettier
- **类型定义**：TypeScript Interface 统一管理

## 3. 目录结构

```
src/
├── assets/              # 静态资源（图片、字体等）
├── components/          # 公共组件
│   ├── Layout/          # 布局组件
│   ├── Chart/           # 图表组件封装
│   ├── Table/           # 表格组件封装
│   └── common/          # 通用业务组件
├── pages/               # 页面组件
│   ├── Dashboard/       # 首页仪表板
│   ├── ProcessCard/     # 工艺卡片模块
│   ├── FurnacePlan/     # 装炉排产模块
│   ├── Carburizing/     # 渗碳淬火模块
│   ├── Tempering/       # 回火处理模块
│   ├── Metallographic/  # 金相检测模块
│   ├── Hardness/        # 硬度检验模块
│   ├── Deformation/     # 变形矫正模块
│   └── Traceability/    # 质量追溯模块
├── store/               # 状态管理
│   └── index.ts
├── services/            # API服务
│   ├── mock/            # Mock数据
│   └── api.ts           # API封装
├── types/               # TypeScript类型定义
│   └── index.ts
├── utils/               # 工具函数
│   ├── format.ts        # 格式化工具
│   └── validate.ts      # 验证工具
├── router/              # 路由配置
│   └── index.tsx
├── styles/              # 全局样式
│   └── index.css
├── App.tsx
└── main.tsx
```

## 4. 路由定义

| 路由路径 | 页面名称 | 模块归属 |
|----------|----------|----------|
| `/dashboard` | 首页仪表板 | 数据概览 |
| `/process-card` | 工艺卡片列表 | 工艺卡片管理 |
| `/process-card/new` | 新建工艺卡片 | 工艺卡片管理 |
| `/process-card/:id` | 工艺卡片详情 | 工艺卡片管理 |
| `/process-card/:id/edit` | 编辑工艺卡片 | 工艺卡片管理 |
| `/furnace-plan` | 装炉排产 | 装炉排产管理 |
| `/carburizing` | 渗碳淬火记录 | 渗碳淬火管理 |
| `/carburizing/:id` | 渗碳淬火详情 | 渗碳淬火管理 |
| `/tempering` | 回火处理记录 | 回火处理管理 |
| `/tempering/:id` | 回火处理详情 | 回火处理管理 |
| `/metallographic` | 金相检测 | 金相检测管理 |
| `/hardness` | 硬度检验 | 硬度检验管理 |
| `/deformation` | 变形矫正 | 变形矫正管理 |
| `/traceability` | 炉次质量追溯 | 质量追溯 |
| `/traceability/:furnaceNo` | 追溯详情 | 质量追溯 |

## 5. 数据模型

### 5.1 实体关系图

```mermaid
erDiagram
    PROCESS_CARD ||--o{ FURNACE_BATCH : "被使用"
    FURNACE_BATCH ||--o{ CARBURIZING_RECORD : "产生"
    FURNACE_BATCH ||--o{ TEMPERING_RECORD : "产生"
    FURNACE_BATCH ||--o{ METALLOGRAPHIC_TEST : "产生"
    FURNACE_BATCH ||--o{ HARDNESS_TEST : "产生"
    FURNACE_BATCH ||--o{ DEFORMATION_RECORD : "产生"
    PART ||--o{ FURNACE_BATCH : "被装入"
    EQUIPMENT ||--o{ FURNACE_BATCH : "用于"

    PROCESS_CARD {
        string id PK "工艺卡ID"
        string cardNo "工艺卡编号"
        string partName "零件名称"
        string material "材料牌号"
        number carburizingTemp "渗碳温度(℃)"
        number carburizingTime "渗碳时间(h)"
        number quenchingTemp "淬火温度(℃)"
        number temperingTemp "回火温度(℃)"
        number temperingTime "回火时间(h)"
        string status "状态"
        string version "版本号"
    }

    FURNACE_BATCH {
        string id PK "炉次ID"
        string furnaceNo "炉次编号"
        string processCardId FK "工艺卡ID"
        string equipmentId FK "设备ID"
        date planDate "计划日期"
        string status "炉次状态"
        number partCount "零件数量"
        string operator "操作人员"
    }

    CARBURIZING_RECORD {
        string id PK "记录ID"
        string furnaceBatchId FK "炉次ID"
        number actualCarbTemp "实际渗碳温度"
        number actualCarbTime "实际渗碳时间"
        number caseDepth "渗碳层深度(mm)"
        number quenchingTemp "淬火温度"
        number oilTemp "淬火油温度"
        string coolingCurve "冷却曲线数据"
    }

    TEMPERING_RECORD {
        string id PK "记录ID"
        string furnaceBatchId FK "炉次ID"
        number actualTemp "实际回火温度"
        number actualTime "实际回火时间"
        string tempCurve "炉温曲线数据"
    }

    METALLOGRAPHIC_TEST {
        string id PK "检测ID"
        string furnaceBatchId FK "炉次ID"
        string structure "金相组织"
        string grade "评级"
        string imageUrl "金相图片"
        string judge "判定结果"
    }

    HARDNESS_TEST {
        string id PK "检测ID"
        string furnaceBatchId FK "炉次ID"
        number surfaceHRC "表面洛氏硬度"
        number coreHRC "心部洛氏硬度"
        number[] testPoints "多点检测数据"
        string judge "判定结果"
    }

    DEFORMATION_RECORD {
        string id PK "记录ID"
        string furnaceBatchId FK "炉次ID"
        number beforeDeform "矫正前变形量"
        number afterDeform "矫正后变形量"
        string straighteningParam "校直参数"
        string judge "判定结果"
    }

    PART {
        string id PK "零件ID"
        string partNo "零件编号"
        string partName "零件名称"
        string material "材料"
        string drawingNo "图号"
    }

    EQUIPMENT {
        string id PK "设备ID"
        string equipNo "设备编号"
        string equipName "设备名称"
        string type "设备类型"
        string status "设备状态"
    }
```

### 5.2 核心类型定义

```typescript
// 工艺卡片
interface ProcessCard {
  id: string;
  cardNo: string;
  partName: string;
  material: string;
  carburizingTemp: number;
  carburizingTime: number;
  quenchingTemp: number;
  quenchingMedium: string;
  temperingTemp: number;
  temperingTime: number;
  requiredCaseDepth: string;
  requiredHardness: string;
  status: 'draft' | 'approved' | 'released' | 'obsolete';
  version: string;
  createTime: string;
  updateTime: string;
  remark?: string;
}

// 炉次记录
interface FurnaceBatch {
  id: string;
  furnaceNo: string;
  processCardId: string;
  processCardNo: string;
  equipmentId: string;
  equipmentName: string;
  planDate: string;
  actualStartDate?: string;
  actualEndDate?: string;
  status: 'pending' | 'carburizing' | 'quenching' | 'tempering' | 'testing' | 'completed';
  partCount: number;
  operator: string;
  parts: FurnacePart[];
}

// 装炉零件
interface FurnacePart {
  id: string;
  partNo: string;
  partName: string;
  material: string;
  quantity: number;
  position: { row: number; col: number };
}

// 渗碳淬火记录
interface CarburizingRecord {
  id: string;
  furnaceBatchId: string;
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
}

// 回火记录
interface TemperingRecord {
  id: string;
  furnaceBatchId: string;
  temperingTemp: number;
  temperingTime: number;
  tempCurve: TimePoint[];
  operator: string;
  recordTime: string;
}

// 硬度检测
interface HardnessTest {
  id: string;
  furnaceBatchId: string;
  partNo: string;
  testPoints: HardnessPoint[];
  averageHRC: number;
  coreHRC?: number;
  judge: 'qualified' | 'unqualified';
  inspector: string;
  testTime: string;
}

// 金相检测
interface MetallographicTest {
  id: string;
  furnaceBatchId: string;
  partNo: string;
  structure: string;
  grainSize: string;
  carbideGrade: string;
  retainedAustenite: string;
  imageUrl?: string;
  judge: 'qualified' | 'unqualified';
  inspector: string;
  testTime: string;
  remark?: string;
}

// 变形记录
interface DeformationRecord {
  id: string;
  furnaceBatchId: string;
  partNo: string;
  beforeStraightening: number;
  afterStraightening: number;
  straighteningMethod: string;
  straighteningPressure?: number;
  judge: 'qualified' | 'unqualified' | 'rework';
  operator: string;
  recordTime: string;
}

// 公共类型
interface TimePoint {
  time: number;
  value: number;
}

interface HardnessPoint {
  position: string;
  value: number;
}
```

## 6. 关键技术实现

### 6.1 图表组件封装

- 基于ECharts封装通用图表组件（LineChart、BarChart、GaugeChart等）
- 炉温曲线实现多Y轴展示，支持缩放和数据点悬浮提示
- 实时数据更新使用React useEffect + setTimeout实现定时刷新

### 6.2 装炉布局可视化

- 使用SVG实现炉内零件排布可视化
- 支持拖拽调整零件位置
- 不同零件类型使用不同颜色区分，悬停显示详情

### 6.3 状态管理

- 使用Zustand管理全局状态（用户信息、当前炉次、通知等）
- 页面级状态使用React useState/useReducer管理
- 表单状态使用Antd Form组件内置管理

### 6.4 Mock数据

- 所有API接口先实现Mock版本，确保前端可独立开发
- Mock数据包含真实的热处理工艺参数范围
- 使用dayjs生成合理的时间序列数据

### 6.5 样式系统

- TailwindCSS实现原子化样式
- 自定义主题色配置（深蓝工业风）
- Antd主题定制，与整体风格统一
