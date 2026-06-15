import React, { useEffect, useState, useMemo } from 'react';
import { Card, Table, Button, Input, DatePicker, Tag, Space } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Search,
  Calendar,
  Package,
  FileText,
  PlayCircle,
  CheckCircle,
  Search as SearchIcon,
  RotateCcw,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import type { FurnaceBatch } from '@/types';
import { mockApi } from '@/services/mock';
import { statusMap, formatDateTime, formatDate } from '@/utils/format';

const { RangePicker } = DatePicker;

const Traceability: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [furnaceBatches, setFurnaceBatches] = useState<FurnaceBatch[]>([]);
  const [searchFurnaceNo, setSearchFurnaceNo] = useState('');
  const [searchPartNo, setSearchPartNo] = useState('');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const data = await mockApi.getFurnaceBatches();
      setFurnaceBatches(data);
      setLoading(false);
    };
    fetchData();
  }, []);

  const getOverallQualityStatus = (batch: FurnaceBatch) => {
    if (batch.status !== 'completed') {
      return { label: '进行中', color: 'processing' };
    }
    return { label: '已完成', color: 'success' };
  };

  const filteredData = useMemo(() => {
    return furnaceBatches.filter((batch) => {
      if (searchFurnaceNo && !batch.furnaceNo.toLowerCase().includes(searchFurnaceNo.toLowerCase())) {
        return false;
      }
      if (searchPartNo) {
        const hasPart = batch.parts.some((p) =>
          p.partNo.toLowerCase().includes(searchPartNo.toLowerCase())
        );
        if (!hasPart) return false;
      }
      if (dateRange) {
        const planDate = dayjs(batch.planDate);
        if (planDate.isBefore(dateRange[0], 'day') || planDate.isAfter(dateRange[1], 'day')) {
          return false;
        }
      }
      return true;
    });
  }, [furnaceBatches, searchFurnaceNo, searchPartNo, dateRange]);

  const handleReset = () => {
    setSearchFurnaceNo('');
    setSearchPartNo('');
    setDateRange(null);
  };

  const columns: ColumnsType<FurnaceBatch> = [
    {
      title: '炉次编号',
      dataIndex: 'furnaceNo',
      key: 'furnaceNo',
      width: 180,
      render: (v: string) => (
        <span className="font-medium text-slate-800 numbers-font">{v}</span>
      ),
    },
    {
      title: '工艺卡',
      dataIndex: 'processCardNo',
      key: 'processCardNo',
      width: 140,
      render: (v: string) => (
        <span className="flex items-center gap-1">
          <FileText size={14} className="text-blue-500" />
          <span className="text-blue-600 font-medium">{v}</span>
        </span>
      ),
    },
    {
      title: '零件数量',
      dataIndex: 'partCount',
      key: 'partCount',
      width: 100,
      render: (v: number) => (
        <span className="flex items-center gap-1 numbers-font">
          <Package size={14} className="text-slate-400" />
          {v} 件
        </span>
      ),
    },
    {
      title: '开始时间',
      dataIndex: 'actualStartDate',
      key: 'actualStartDate',
      width: 160,
      render: (v: string) => (
        <span className="flex items-center gap-1 text-sm">
          <PlayCircle size={14} className="text-emerald-500" />
          {v ? formatDateTime(v) : '-'}
        </span>
      ),
    },
    {
      title: '完成时间',
      dataIndex: 'actualEndDate',
      key: 'actualEndDate',
      width: 160,
      render: (v: string) => (
        <span className="flex items-center gap-1 text-sm">
          <CheckCircle size={14} className="text-blue-500" />
          {v ? formatDateTime(v) : '-'}
        </span>
      ),
    },
    {
      title: '处理状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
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
      title: '质量状态',
      key: 'qualityStatus',
      width: 100,
      render: (_, record) => {
        const quality = getOverallQualityStatus(record);
        return (
          <Tag color={quality.color as any} className="m-0">
            {quality.label}
          </Tag>
        );
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<SearchIcon size={14} />}
            onClick={() => navigate(`/traceability/${record.furnaceNo}`)}
          >
            追溯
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
            <Search size={28} className="text-blue-600" />
            炉次质量追溯
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            查询热处理炉次全流程数据，实现质量可追溯管理
          </p>
        </div>
      </div>

      <Card className="shadow-sm">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm text-slate-600 flex items-center gap-1">
              <Search size={14} className="text-slate-400" />
              炉次编号
            </label>
            <Input
              placeholder="请输入炉次编号"
              value={searchFurnaceNo}
              onChange={(e) => setSearchFurnaceNo(e.target.value)}
              style={{ width: 200 }}
              allowClear
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm text-slate-600 flex items-center gap-1">
              <Package size={14} className="text-slate-400" />
              零件编号
            </label>
            <Input
              placeholder="请输入零件编号"
              value={searchPartNo}
              onChange={(e) => setSearchPartNo(e.target.value)}
              style={{ width: 200 }}
              allowClear
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm text-slate-600 flex items-center gap-1">
              <Calendar size={14} className="text-slate-400" />
              日期范围
            </label>
            <RangePicker
              value={dateRange}
              onChange={(dates) => setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs] | null)}
              style={{ width: 280 }}
            />
          </div>

          <div className="flex gap-2">
            <Button
              type="primary"
              icon={<SearchIcon size={16} />}
            >
              搜索
            </Button>
            <Button
              icon={<RotateCcw size={16} />}
              onClick={handleReset}
            >
              重置
            </Button>
          </div>
        </div>
      </Card>

      <Card
        className="shadow-sm"
        title={
          <div className="section-title mb-0">
            <FileText size={18} className="text-blue-600" />
            追溯列表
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
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
          scroll={{ x: 1100 }}
        />
      </Card>
    </div>
  );
};

export default Traceability;
