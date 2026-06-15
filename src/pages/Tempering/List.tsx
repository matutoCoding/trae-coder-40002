import React, { useEffect, useState } from 'react';
import { Card, Table, Button, Input, DatePicker, Space } from 'antd';
import { Search, Eye, Flame, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { TemperingRecord } from '@/types';
import { mockApi } from '@/services/mock';
import { formatDateTime, formatTemp, formatTime } from '@/utils/format';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

const TemperingList: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<TemperingRecord[]>([]);
  const [filteredData, setFilteredData] = useState<TemperingRecord[]>([]);
  const [searchFurnaceNo, setSearchFurnaceNo] = useState('');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);

  const fetchData = async () => {
    setLoading(true);
    const records = await mockApi.getTemperingRecords();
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

    setFilteredData(result);
  }, [searchFurnaceNo, dateRange, data]);

  const handleReset = () => {
    setSearchFurnaceNo('');
    setDateRange(null);
  };

  const columns: ColumnsType<TemperingRecord> = [
    {
      title: '炉次编号',
      dataIndex: 'furnaceNo',
      key: 'furnaceNo',
      width: 160,
      render: (v: string) => <span className="font-medium text-slate-800 numbers-font">{v}</span>,
    },
    {
      title: '回火温度(℃)',
      dataIndex: 'temperingTemp',
      key: 'temperingTemp',
      width: 140,
      render: (v: number) => <span className="numbers-font">{formatTemp(v)}</span>,
    },
    {
      title: '回火时间(h)',
      dataIndex: 'temperingTime',
      key: 'temperingTime',
      width: 140,
      render: (v: number) => <span className="numbers-font">{formatTime(v)}</span>,
    },
    {
      title: '操作人员',
      dataIndex: 'operator',
      key: 'operator',
      width: 120,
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
      render: (_: unknown, record: TemperingRecord) => (
        <Button
          type="link"
          size="small"
          icon={<Eye size={14} />}
          onClick={() => navigate(`/tempering/${record.furnaceBatchId}`)}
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
            <Flame size={24} className="text-amber-500" />
            回火处理记录
          </h1>
          <p className="text-sm text-slate-500 mt-1">查看和管理回火工艺记录与参数</p>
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
          scroll={{ x: 800 }}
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

export default TemperingList;
