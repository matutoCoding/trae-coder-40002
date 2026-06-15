import React, { useEffect, useState, useMemo } from 'react';
import { Card, Table, Button, Tag, Input, Select, Form } from 'antd';
import { Search, Gauge, ArrowUpRight, ArrowDownRight, CheckCircle2 } from 'lucide-react';
import ReactECharts from 'echarts-for-react';
import type { ColumnsType } from 'antd/es/table';
import type { HardnessTest, JudgeResult, HardnessPoint } from '@/types';
import { mockApi } from '@/services/mock';
import { judgeMap, formatDateTime, formatNumber } from '@/utils/format';

const { Option } = Select;

const Hardness: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<HardnessTest[]>([]);
  const [filteredData, setFilteredData] = useState<HardnessTest[]>([]);
  const [searchForm] = Form.useForm();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const result = await mockApi.getHardnessTests();
    setData(result);
    setFilteredData(result);
    setLoading(false);
  };

  const handleSearch = () => {
    const values = searchForm.getFieldsValue();
    let filtered = [...data];
    if (values.furnaceNo) {
      filtered = filtered.filter((item) =>
        item.furnaceNo.toLowerCase().includes(values.furnaceNo.toLowerCase())
      );
    }
    if (values.partNo) {
      filtered = filtered.filter((item) =>
        item.partNo.toLowerCase().includes(values.partNo.toLowerCase())
      );
    }
    if (values.judge) {
      filtered = filtered.filter((item) => item.judge === values.judge);
    }
    setFilteredData(filtered);
  };

  const handleReset = () => {
    searchForm.resetFields();
    setFilteredData(data);
  };

  const statistics = useMemo(() => {
    if (filteredData.length === 0) {
      return { avgHardness: 0, maxHardness: 0, minHardness: 0, passRate: 0 };
    }
    const allValues = filteredData.flatMap((item) => item.testPoints.map((p) => p.value));
    const avgHardness = allValues.reduce((a, b) => a + b, 0) / allValues.length;
    const maxHardness = Math.max(...allValues);
    const minHardness = Math.min(...allValues);
    const qualifiedCount = filteredData.filter((item) => item.judge === 'qualified').length;
    const passRate = (qualifiedCount / filteredData.length) * 100;
    return { avgHardness, maxHardness, minHardness, passRate };
  }, [filteredData]);

  const getChartOption = (testPoints: HardnessPoint[]) => {
    return {
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderColor: '#e2e8f0',
        textStyle: { color: '#334155' },
        formatter: (params: unknown) => {
          const point = (params as { name: string; value: number }[])[0];
          return `<div class="p-1">
            <div class="font-medium mb-1">${point.name}</div>
            <div class="text-sm">硬度值: <span class="text-blue-600 font-medium">${point.value} HRC</span></div>
            <div class="text-sm text-slate-500">合格范围: 58-62 HRC</div>
          </div>`;
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: '10%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: testPoints.map((p) => p.position),
        axisLine: { lineStyle: { color: '#e2e8f0' } },
        axisLabel: { color: '#64748b', fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        name: 'HRC',
        min: 50,
        max: 70,
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } },
        axisLabel: { color: '#64748b', fontSize: 11 },
      },
      series: [
        {
          name: '硬度值',
          type: 'bar',
          data: testPoints.map((p) => ({
            value: p.value,
            itemStyle: {
              color: p.value >= 58 && p.value <= 62
                ? {
                    type: 'linear',
                    x: 0, y: 0, x2: 0, y2: 1,
                    colorStops: [
                      { offset: 0, color: '#2563eb' },
                      { offset: 1, color: '#3b82f6' },
                    ],
                  }
                : '#ef4444',
              borderRadius: [4, 4, 0, 0],
            },
          })),
          barWidth: 30,
          markLine: {
            symbol: 'none',
            lineStyle: { type: 'dashed', width: 2 },
            data: [
              { yAxis: 58, lineStyle: { color: '#10b981' }, label: { formatter: '下限 58', color: '#10b981', fontSize: 10 } },
              { yAxis: 62, lineStyle: { color: '#10b981' }, label: { formatter: '上限 62', color: '#10b981', fontSize: 10 } },
            ],
          },
        },
      ],
    };
  };

  const rowClassName = (record: HardnessTest) => {
    if (record.judge === 'unqualified') {
      return 'bg-red-50';
    }
    if (record.judge === 'rework') {
      return 'bg-amber-50';
    }
    return '';
  };

  const expandedRowRender = (record: HardnessTest) => {
    return (
      <div className="p-4 bg-slate-50 rounded-lg">
        <div className="text-sm font-medium text-slate-700 mb-3">多点检测数据分布图</div>
        <ReactECharts option={getChartOption(record.testPoints)} style={{ height: 280 }} notMerge lazyUpdate />
      </div>
    );
  };

  const columns: ColumnsType<HardnessTest> = [
    {
      title: '炉次编号',
      dataIndex: 'furnaceNo',
      key: 'furnaceNo',
      sorter: (a, b) => a.furnaceNo.localeCompare(b.furnaceNo),
      render: (v: string) => <span className="font-medium text-slate-800 numbers-font">{v}</span>,
    },
    {
      title: '零件编号',
      dataIndex: 'partNo',
      key: 'partNo',
      sorter: (a, b) => a.partNo.localeCompare(b.partNo),
      render: (v: string) => <span className="numbers-font">{v}</span>,
    },
    {
      title: '平均硬度(HRC)',
      dataIndex: 'averageHRC',
      key: 'averageHRC',
      width: 140,
      sorter: (a, b) => a.averageHRC - b.averageHRC,
      render: (v: number) => {
        const isNormal = v >= 58 && v <= 62;
        return (
          <span className={`numbers-font font-semibold ${isNormal ? 'text-slate-800' : 'text-red-600'}`}>
            {formatNumber(v, 1)}
          </span>
        );
      },
    },
    {
      title: '心部硬度(HRC)',
      dataIndex: 'coreHRC',
      key: 'coreHRC',
      width: 140,
      render: (v?: number) => v ? <span className="numbers-font">{formatNumber(v, 1)}</span> : '-',
    },
    {
      title: '判定结果',
      dataIndex: 'judge',
      key: 'judge',
      width: 100,
      render: (judge: JudgeResult) => {
        const j = judgeMap[judge];
        return <Tag color={j.color} className="m-0">{j.label}</Tag>;
      },
    },
    {
      title: '检验员',
      dataIndex: 'inspector',
      key: 'inspector',
      width: 100,
    },
    {
      title: '检验时间',
      dataIndex: 'testTime',
      key: 'testTime',
      width: 180,
      render: (v: string) => formatDateTime(v),
    },
  ];

  const statCards = [
    {
      title: '平均硬度',
      value: formatNumber(statistics.avgHardness, 1),
      unit: 'HRC',
      icon: <Gauge size={20} />,
      color: 'from-blue-500 to-indigo-600',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      title: '最大值',
      value: formatNumber(statistics.maxHardness, 1),
      unit: 'HRC',
      icon: <ArrowUpRight size={20} />,
      color: 'from-emerald-500 to-green-600',
      bgColor: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
    },
    {
      title: '最小值',
      value: formatNumber(statistics.minHardness, 1),
      unit: 'HRC',
      icon: <ArrowDownRight size={20} />,
      color: 'from-amber-500 to-orange-500',
      bgColor: 'bg-amber-50',
      iconColor: 'text-amber-600',
    },
    {
      title: '合格率',
      value: formatNumber(statistics.passRate, 1),
      unit: '%',
      icon: <CheckCircle2 size={20} />,
      color: 'from-purple-500 to-pink-600',
      bgColor: 'bg-purple-50',
      iconColor: 'text-purple-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Gauge size={24} className="text-blue-600" />
            硬度检验
          </h1>
          <p className="text-sm text-slate-500 mt-1">洛氏硬度检测数据管理与质量分析</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card, index) => (
          <Card key={index} className="kpi-card border-0 shadow-sm" bodyStyle={{ padding: 0 }}>
            <div className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-500 font-medium">{card.title}</p>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-3xl font-bold text-slate-800 numbers-font">{card.value}</span>
                    <span className="text-lg text-slate-500">{card.unit}</span>
                  </div>
                </div>
                <div className={`w-10 h-10 ${card.bgColor} rounded-xl flex items-center justify-center ${card.iconColor}`}>
                  {card.icon}
                </div>
              </div>
              <div className="mt-4 h-1 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r ${card.color} rounded-full`}
                  style={{ width: `${Math.min(100, ((parseFloat(card.value) - 50) / 20) * 100)}%` }}
                />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="shadow-sm">
        <Form form={searchForm} layout="inline" onFinish={handleSearch} className="flex flex-wrap gap-4">
          <Form.Item name="furnaceNo" label="炉次编号">
            <Input placeholder="请输入炉次编号" prefix={<Search size={14} />} allowClear style={{ width: 200 }} />
          </Form.Item>
          <Form.Item name="partNo" label="零件编号">
            <Input placeholder="请输入零件编号" prefix={<Search size={14} />} allowClear style={{ width: 200 }} />
          </Form.Item>
          <Form.Item name="judge" label="判定结果">
            <Select placeholder="全部" allowClear style={{ width: 150 }}>
              <Option value="qualified">合格</Option>
              <Option value="unqualified">不合格</Option>
              <Option value="rework">返工</Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <div className="flex gap-2">
              <Button type="primary" htmlType="submit">查询</Button>
              <Button onClick={handleReset}>重置</Button>
            </div>
          </Form.Item>
        </Form>
      </Card>

      <Card className="shadow-sm">
        <Table
          loading={loading}
          columns={columns}
          dataSource={filteredData}
          rowKey="id"
          rowClassName={rowClassName}
          expandable={{ expandedRowRender }}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
            defaultPageSize: 10,
          }}
        />
      </Card>
    </div>
  );
};

export default Hardness;
