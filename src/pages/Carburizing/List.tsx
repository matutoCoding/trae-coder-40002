import React, { useEffect, useState } from 'react';
import { Card, Table, Button, Input, DatePicker, Select, Tag, Space } from 'antd';
import { Search, Eye, Flame, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { CarburizingRecord } from '@/types';
import { mockApi } from '@/services/mock';
import { formatDateTime, formatTemp, formatTime, formatDepth } from '@/utils/format';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;
const { Option } = Select;

const CarburizingList: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<CarburizingRecord[]>([]);
  const [filteredData, setFilteredData] = useState<CarburizingRecord[]>([]);
  const [searchFurnaceNo, setSearchFurnaceNo] = useState('');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('');

  const fetchData = async () => {
    setLoading(true);
    const records = await mockApi.getCarburizingRecords();
    setData(records);
    setFilteredData(records);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    let result = [...data];

    if (searchFurnaceNo) {
      result = result.filter((item) =>
        item.furnaceNo.toLowerCase().includes(searchFurnaceNo.toLowerCase())
      );
    }

    if (dateRange && dateRange[0] && dateRange[1]) {
      const start = dateRange[0].startOf('day');
      const end = dateRange[1].endOf('day');
      result = result.filter((item) => {
        const recordTime = dayjs(item.recordTime);
        return recordTime.isAfter(start) && recordTime.isBefore(end);
      });
    }

    if (statusFilter) {
      result = result.filter((item) => {
        if (statusFilter === 'normal') {
          return item.remark?.includes('正常') || !item.remark;
        } else if (statusFilter === 'abnormal') {
          return item.remark && !item.remark.includes('正常');
        }
        return true;
      });
    }

    setFilteredData(result);
  }, [searchFurnaceNo, dateRange, statusFilter, data]);

  const handleReset = () => {
    setSearchFurnaceNo('');
    setDateRange(null);
    setStatusFilter('');
  };

  const columns: ColumnsType<CarburizingRecord> = [
    {
      title: '炉次编号',
      dataIndex: 'furnaceNo',
      key: 'furnaceNo',
      width: 160,
      render: (v: string) => <span className="font-medium text-slate-800 numbers-font">{v}</span>,
    },
    {
      title: '渗碳温度(℃)',
      dataIndex: 'carburizingTemp',
      key: 'carburizingTemp',
      width: 120,
      render: (v: number) => <span className="numbers-font">{formatTemp(v)}</span>,
    },
    {
      title: '渗碳时间(h)',
      dataIndex: 'carburizingTime',
      key: 'carburizingTime',
      width: 120,
      render: (v: number) => <span className="numbers-font">{formatTime(v)}</span>,
    },
    {
      title: '淬火温度(℃)',
      dataIndex: 'quenchingTemp',
      key: 'quenchingTemp',
      width: 120,
      render: (v: number) => <span className="numbers-font">{formatTemp(v)}</span>,
    },
    {
      title: '油温(℃)',
      dataIndex: 'oilMaxTemp',
      key: 'oilMaxTemp',
      width: 100,
      render: (v: number) => {
        const isAbnormal = v > 130;
        return (
          <span className={`numbers-font ${isAbnormal ? 'text-red-600 font-medium' : ''}`}>
            {formatTemp(v)}
            {isAbnormal && <span className="ml-1 text-xs">(偏高)</span>}
          </span>
        );
      },
    },
    {
      title: '渗碳层深度(mm)',
      dataIndex: 'caseDepth',
      key: 'caseDepth',
      width: 140,
      render: (v: number) => <span className="numbers-font">{formatDepth(v)}</span>,
    },
    {
      title: '状态',
      key: 'status',
      width: 100,
      render: (_: unknown, record: CarburizingRecord) => {
        const isAbnormal = record.oilMaxTemp > 130;
        return isAbnormal ? (
          <Tag color="warning" className="m-0">存在异常</Tag>
        ) : (
          <Tag color="success" className="m-0">正常</Tag>
        );
      },
    },
    {
      title: '记录时间',
      dataIndex: 'recordTime',
      key: 'recordTime',
      width: 170,
      render: (v: string) => formatDateTime(v),
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      fixed: 'right',
      render: (_: unknown, record: CarburizingRecord) => (
        <Button
          type="link"
          size="small"
          icon={<Eye size={14} />}
          onClick={() => navigate(`/carburizing/${record.furnaceBatchId}`)}
        >
          详情
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Flame size={24} className="text-orange-500" />
            渗碳淬火记录
          </h1>
          <p className="text-sm text-slate-500 mt-1">查看和管理渗碳淬火工艺记录与参数</p>
        </div>
      </div>

      <Card className="shadow-sm">
        <Space wrap className="w-full">
          <Input
            placeholder="炉次编号"
            prefix={<Search size={16} className="text-slate-400" />}
            value={searchFurnaceNo}
            onChange={(e) => setSearchFurnaceNo(e.target.value)}
            style={{ width: 200 }}
            allowClear
          />
          <RangePicker
            value={dateRange}
            onChange={(dates) => setDateRange(dates)}
            style={{ width: 280 }}
          />
          <Select
            placeholder="状态筛选"
            value={statusFilter || undefined}
            onChange={setStatusFilter}
            style={{ width: 150 }}
            allowClear
          >
            <Option value="normal">正常</Option>
            <Option value="abnormal">存在异常</Option>
          </Select>
          <Button type="primary" icon={<Search size={16} />}>
            搜索
          </Button>
          <Button icon={<RefreshCw size={16} />} onClick={handleReset}>
            重置
          </Button>
        </Space>
      </Card>

      <Card className="shadow-sm">
        <Table
          loading={loading}
          columns={columns}
          dataSource={filteredData}
          rowKey="id"
          scroll={{ x: 1100 }}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
            pageSize: 10,
          }}
        />
      </Card>
    </div>
  );
};

export default CarburizingList;
