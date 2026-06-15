import React, { useEffect, useState, useMemo } from 'react';
import { Card, Table, Button, DatePicker, Select, Tag, Modal, Space, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  CalendarClock,
  Plus,
  Eye,
  Filter,
  Layers,
  Package,
  User,
  Calendar,
  Info,
} from 'lucide-react';
import dayjs from 'dayjs';
import type { FurnaceBatch, FurnacePart } from '@/types';
import { mockApi } from '@/services/mock';
import { statusMap, formatDate } from '@/utils/format';

const { RangePicker } = DatePicker;
const { Option } = Select;

const partColorMap: Record<string, { bg: string; border: string }> = {
  '主动齿轮轴': { bg: '#3b82f6', border: '#1d4ed8' },
  '从动齿轮': { bg: '#10b981', border: '#059669' },
  '行星齿轮': { bg: '#f59e0b', border: '#d97706' },
  '轴承内圈': { bg: '#8b5cf6', border: '#7c3aed' },
  '半轴套管': { bg: '#ef4444', border: '#dc2626' },
};

const FurnaceLayout: React.FC<{ parts: FurnacePart[]; furnaceNo: string }> = ({ parts, furnaceNo }) => {
  const [hoveredPart, setHoveredPart] = useState<FurnacePart | null>(null);
  const rows = 6;
  const cols = 8;
  const cellSize = 60;
  const gap = 4;
  const padding = 20;

  const width = cols * (cellSize + gap) + padding * 2;
  const height = rows * (cellSize + gap) + padding * 2;

  const partMap = useMemo(() => {
    const map = new Map<string, FurnacePart>();
    parts.forEach((p) => {
      map.set(`${p.position.row}-${p.position.col}`, p);
    });
    return map;
  }, [parts]);

  const getColor = (partName: string) => {
    return partColorMap[partName] || { bg: '#64748b', border: '#475569' };
  };

  return (
    <div className="relative">
      <svg width="100%" viewBox={`0 0 ${width} ${height}`} className="bg-slate-50 rounded-lg">
        <defs>
          <pattern id="grid" width={cellSize + gap} height={cellSize + gap} patternUnits="userSpaceOnUse">
            <rect
              width={cellSize}
              height={cellSize}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="1"
              rx="4"
            />
          </pattern>
        </defs>

        <rect
          x={padding - 2}
          y={padding - 2}
          width={cols * (cellSize + gap) + 4}
          height={rows * (cellSize + gap) + 4}
          fill="none"
          stroke="#1e3a5f"
          strokeWidth="3"
          rx="8"
        />

        <rect
          x={padding}
          y={padding}
          width={cols * (cellSize + gap)}
          height={rows * (cellSize + gap)}
          fill="url(#grid)"
        />

        {Array.from({ length: rows }).map((_, row) =>
          Array.from({ length: cols }).map((_, col) => {
            const part = partMap.get(`${row}-${col}`);
            if (!part) return null;

            const x = padding + col * (cellSize + gap);
            const y = padding + row * (cellSize + gap);
            const color = getColor(part.partName);

            return (
              <g
                key={`${row}-${col}`}
                onMouseEnter={() => setHoveredPart(part)}
                onMouseLeave={() => setHoveredPart(null)}
                className="cursor-pointer"
              >
                <rect
                  x={x + 2}
                  y={y + 2}
                  width={cellSize - 4}
                  height={cellSize - 4}
                  fill={color.bg}
                  stroke={color.border}
                  strokeWidth="2"
                  rx="6"
                  opacity="0.85"
                  className="transition-all duration-200 hover:opacity-100"
                />
                <text
                  x={x + cellSize / 2}
                  y={y + cellSize / 2 - 4}
                  textAnchor="middle"
                  fill="white"
                  fontSize="10"
                  fontWeight="600"
                  className="pointer-events-none select-none"
                >
                  {part.partName.slice(0, 2)}
                </text>
                <text
                  x={x + cellSize / 2}
                  y={y + cellSize / 2 + 10}
                  textAnchor="middle"
                  fill="white"
                  fontSize="9"
                  className="pointer-events-none select-none numbers-font"
                >
                  {part.quantity}件
                </text>
              </g>
            );
          })
        )}
      </svg>

      {hoveredPart && (
        <div className="absolute z-10 bg-slate-800 text-white px-3 py-2 rounded-lg shadow-lg text-sm pointer-events-none">
          <div className="font-medium mb-1">{hoveredPart.partName}</div>
          <div className="text-slate-300 text-xs space-y-0.5">
            <div>编号: {hoveredPart.partNo}</div>
            <div>数量: {hoveredPart.quantity} 件</div>
            <div>材质: {hoveredPart.material}</div>
            <div>位置: 第{hoveredPart.position.row + 1}行 第{hoveredPart.position.col + 1}列</div>
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-4">
        {Object.entries(partColorMap).map(([name, colors]) => (
          <div key={name} className="flex items-center gap-2">
            <div
              className="w-4 h-4 rounded"
              style={{ backgroundColor: colors.bg, border: `2px solid ${colors.border}` }}
            />
            <span className="text-sm text-slate-600">{name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const FurnacePlan: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [furnaceBatches, setFurnaceBatches] = useState<FurnaceBatch[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<FurnaceBatch | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const data = await mockApi.getFurnaceBatches();
      setFurnaceBatches(data);
      if (data.length > 0) {
        setSelectedBatch(data[0]);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const filteredData = useMemo(() => {
    return furnaceBatches.filter((batch) => {
      if (statusFilter !== 'all' && batch.status !== statusFilter) return false;
      if (dateRange) {
        const planDate = dayjs(batch.planDate);
        if (planDate.isBefore(dateRange[0], 'day') || planDate.isAfter(dateRange[1], 'day')) return false;
      }
      return true;
    });
  }, [furnaceBatches, statusFilter, dateRange]);

  const columns: ColumnsType<FurnaceBatch> = [
    {
      title: '炉次编号',
      dataIndex: 'furnaceNo',
      key: 'furnaceNo',
      render: (v: string) => <span className="font-medium text-slate-800 numbers-font">{v}</span>,
    },
    {
      title: '工艺卡',
      dataIndex: 'processCardNo',
      key: 'processCardNo',
      render: (v: string) => (
        <span className="text-blue-600 font-medium">{v}</span>
      ),
    },
    {
      title: '设备',
      dataIndex: 'equipmentName',
      key: 'equipmentName',
      render: (v: string) => (
        <span className="flex items-center gap-1">
          <Layers size={14} className="text-slate-400" />
          {v}
        </span>
      ),
    },
    {
      title: '计划日期',
      dataIndex: 'planDate',
      key: 'planDate',
      render: (v: string) => (
        <span className="flex items-center gap-1">
          <Calendar size={14} className="text-slate-400" />
          {formatDate(v)}
        </span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: FurnaceBatch['status']) => {
        const s = statusMap[status];
        return (
          <Tag color={s.color as any} className="m-0">
            {s.label}
          </Tag>
        );
      },
    },
    {
      title: '零件数量',
      dataIndex: 'partCount',
      key: 'partCount',
      render: (v: number) => (
        <span className="flex items-center gap-1 numbers-font">
          <Package size={14} className="text-slate-400" />
          {v} 件
        </span>
      ),
    },
    {
      title: '操作人员',
      dataIndex: 'operator',
      key: 'operator',
      render: (v: string) => (
        <span className="flex items-center gap-1">
          <User size={14} className="text-slate-400" />
          {v || '-'}
        </span>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<Eye size={14} />}
            onClick={() => {
              setSelectedBatch(record);
              setDetailModalVisible(true);
            }}
          >
            查看
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
            <CalendarClock size={28} className="text-blue-600" />
            装炉排产管理
          </h1>
          <p className="text-sm text-slate-500 mt-1">管理热处理炉次计划，规划零件装炉布局</p>
        </div>
      </div>

      <Card className="shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-slate-400" />
            <span className="text-sm text-slate-600">计划日期:</span>
            <RangePicker
              value={dateRange}
              onChange={(dates) => setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs] | null)}
              size="middle"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={16} className="text-slate-400" />
            <span className="text-sm text-slate-600">炉次状态:</span>
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: 140 }}
              size="middle"
            >
              <Option value="all">全部状态</Option>
              {Object.entries(statusMap).map(([key, value]) => (
                <Option key={key} value={key}>
                  {value.label}
                </Option>
              ))}
            </Select>
          </div>

          <div className="flex-1" />

          <Button type="primary" size="middle" icon={<Plus size={16} />}>
            新建炉次
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card
          className="lg:col-span-2 shadow-sm"
          title={
            <div className="section-title mb-0">
              <Layers size={18} className="text-blue-600" />
              炉次列表
            </div>
          }
          extra={
            <span className="text-sm text-slate-500">
              共 <span className="font-medium text-blue-600">{filteredData.length}</span> 条记录
            </span>
          }
        >
          <Table
            loading={loading}
            columns={columns}
            dataSource={filteredData}
            rowKey="id"
            pagination={{ pageSize: 6 }}
            onRow={(record) => ({
              onClick: () => setSelectedBatch(record),
              className: selectedBatch?.id === record.id ? 'bg-blue-50' : 'cursor-pointer hover:bg-slate-50',
            })}
          />
        </Card>

        <Card
          className="shadow-sm"
          title={
            <div className="section-title mb-0 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Info size={18} className="text-blue-600" />
                装炉布局
              </div>
              {selectedBatch && (
                <Tooltip title={selectedBatch.furnaceNo}>
                  <Tag color="blue" className="m-0 text-xs">
                    {selectedBatch.furnaceNo}
                  </Tag>
                </Tooltip>
              )}
            </div>
          }
        >
          {selectedBatch ? (
            <div>
              <div className="mb-4 p-3 bg-slate-50 rounded-lg">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-slate-500">设备:</span>
                    <span className="ml-2 font-medium text-slate-800">{selectedBatch.equipmentName}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">工艺卡:</span>
                    <span className="ml-2 font-medium text-blue-600">{selectedBatch.processCardNo}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">零件数:</span>
                    <span className="ml-2 font-medium text-slate-800 numbers-font">{selectedBatch.partCount} 件</span>
                  </div>
                  <div>
                    <span className="text-slate-500">状态:</span>
                    <Tag color={statusMap[selectedBatch.status].color as any} className="m-0 ml-2">
                      {statusMap[selectedBatch.status].label}
                    </Tag>
                  </div>
                </div>
              </div>
              <FurnaceLayout parts={selectedBatch.parts} furnaceNo={selectedBatch.furnaceNo} />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <Layers size={48} className="mb-3 opacity-30" />
              <p className="text-sm">点击左侧炉次查看装炉布局</p>
            </div>
          )}
        </Card>
      </div>

      <Modal
        title={
          <div className="flex items-center gap-2">
            <Info size={18} className="text-blue-600" />
            炉次详情 - {selectedBatch?.furnaceNo}
          </div>
        }
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={800}
      >
        {selectedBatch && (
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-4">
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="text-xs text-slate-500 mb-1">设备</div>
                <div className="font-medium text-slate-800">{selectedBatch.equipmentName}</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="text-xs text-slate-500 mb-1">工艺卡</div>
                <div className="font-medium text-blue-600">{selectedBatch.processCardNo}</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="text-xs text-slate-500 mb-1">零件数量</div>
                <div className="font-medium text-slate-800 numbers-font">{selectedBatch.partCount} 件</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="text-xs text-slate-500 mb-1">操作人员</div>
                <div className="font-medium text-slate-800">{selectedBatch.operator || '-'}</div>
              </div>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
              <div className="text-sm font-medium text-blue-800 mb-2">装炉布局图</div>
              <FurnaceLayout parts={selectedBatch.parts} furnaceNo={selectedBatch.furnaceNo} />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default FurnacePlan;
