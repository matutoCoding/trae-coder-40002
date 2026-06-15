import React, { useEffect, useState } from 'react';
import { Card, Tag, Table, Button, Progress, List, Avatar, Badge } from 'antd';
import {
  Flame,
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingUp,
  FileText,
  Calendar,
  Thermometer,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  AlertTriangle,
  Settings,
} from 'lucide-react';
import ReactECharts from 'echarts-for-react';
import type { DashboardStats, FurnaceBatch } from '@/types';
import { mockApi } from '@/services/mock';
import { statusMap, formatDateTime, formatNumber } from '@/utils/format';

const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const data = await mockApi.getDashboardStats();
      setStats(data);
      setLoading(false);
    };
    fetchData();
  }, []);

  const kpiCards = stats
    ? [
        {
          title: '今日炉次',
          value: stats.todayFurnaceCount,
          unit: '炉',
          icon: <Flame size={24} />,
          trend: '+12%',
          trendUp: true,
          color: 'from-orange-500 to-red-500',
          bgColor: 'bg-orange-50',
          iconColor: 'text-orange-600',
        },
        {
          title: '质量合格率',
          value: stats.qualifiedRate,
          unit: '%',
          icon: <CheckCircle2 size={24} />,
          trend: '+2.3%',
          trendUp: true,
          color: 'from-emerald-500 to-green-600',
          bgColor: 'bg-emerald-50',
          iconColor: 'text-emerald-600',
        },
        {
          title: '在制炉次',
          value: stats.inProgressCount,
          unit: '炉',
          icon: <Clock size={24} />,
          trend: '-1',
          trendUp: false,
          color: 'from-blue-500 to-indigo-600',
          bgColor: 'bg-blue-50',
          iconColor: 'text-blue-600',
        },
        {
          title: '待检测',
          value: stats.pendingTestCount,
          unit: '批',
          icon: <AlertCircle size={24} />,
          trend: '0',
          trendUp: true,
          color: 'from-amber-500 to-orange-500',
          bgColor: 'bg-amber-50',
          iconColor: 'text-amber-600',
        },
      ]
    : [];

  const trendChartOption = stats
    ? {
        tooltip: {
          trigger: 'axis',
          backgroundColor: 'rgba(255,255,255,0.95)',
          borderColor: '#e2e8f0',
          textStyle: { color: '#334155' },
          formatter: (params: any) => {
            const date = params[0].axisValue;
            const total = params[1]?.value || 0;
            const qualified = params[0]?.value || 0;
            const rate = total > 0 ? ((qualified / total) * 100).toFixed(1) : 0;
            return `<div class="p-1">
              <div class="font-medium mb-1">${date}</div>
              <div class="text-sm">合格: <span class="text-emerald-600 font-medium">${qualified}</span> 炉</div>
              <div class="text-sm">总计: <span class="font-medium">${total}</span> 炉</div>
              <div class="text-sm">合格率: <span class="font-medium">${rate}%</span></div>
            </div>`;
          },
        },
        legend: {
          data: ['合格炉次', '总炉次'],
          bottom: 0,
          itemWidth: 12,
          itemHeight: 12,
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '15%',
          top: '10%',
          containLabel: true,
        },
        xAxis: {
          type: 'category',
          data: stats.monthlyTrend.map((d) => d.date),
          axisLine: { lineStyle: { color: '#e2e8f0' } },
          axisLabel: { color: '#64748b', fontSize: 11 },
        },
        yAxis: [
          {
            type: 'value',
            name: '炉次',
            min: 0,
            axisLine: { show: false },
            axisTick: { show: false },
            splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } },
            axisLabel: { color: '#64748b', fontSize: 11 },
          },
          {
            type: 'value',
            name: '合格率%',
            min: 80,
            max: 100,
            axisLine: { show: false },
            axisTick: { show: false },
            splitLine: { show: false },
            axisLabel: { color: '#64748b', fontSize: 11, formatter: '{value}%' },
          },
        ],
        series: [
          {
            name: '合格炉次',
            type: 'bar',
            data: stats.monthlyTrend.map((d) => d.qualified),
            itemStyle: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  { offset: 0, color: '#2563eb' },
                  { offset: 1, color: '#3b82f6' },
                ],
              },
              borderRadius: [4, 4, 0, 0],
            },
            barWidth: 16,
          },
          {
            name: '总炉次',
            type: 'bar',
            data: stats.monthlyTrend.map((d) => d.total),
            itemStyle: {
              color: '#e2e8f0',
              borderRadius: [4, 4, 0, 0],
            },
            barWidth: 16,
            barGap: '-100%',
          },
          {
            name: '合格率',
            type: 'line',
            yAxisIndex: 1,
            data: stats.monthlyTrend.map((d) =>
              d.total > 0 ? ((d.qualified / d.total) * 100).toFixed(1) : 0
            ),
            smooth: true,
            symbol: 'circle',
            symbolSize: 6,
            lineStyle: { color: '#10b981', width: 2 },
            itemStyle: { color: '#10b981', borderWidth: 2, borderColor: '#fff' },
          },
        ],
      }
    : {};

  const furnaceColumns = [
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
    },
    {
      title: '设备',
      dataIndex: 'equipmentName',
      key: 'equipmentName',
    },
    {
      title: '零件数量',
      dataIndex: 'partCount',
      key: 'partCount',
      render: (v: number) => <span className="numbers-font">{v} 件</span>,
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
      title: '进度',
      key: 'progress',
      render: (_: any, record: FurnaceBatch) => {
        const statusOrder = ['pending', 'carburizing', 'quenching', 'tempering', 'testing', 'completed'];
        const currentIndex = statusOrder.indexOf(record.status);
        const progress = ((currentIndex + 1) / statusOrder.length) * 100;
        return (
          <div className="w-32">
            <Progress
              percent={Math.round(progress)}
              size="small"
              showInfo={false}
              strokeColor={{
                '0%': '#2563eb',
                '100%': '#10b981',
              }}
            />
          </div>
        );
      },
    },
    {
      title: '操作人员',
      dataIndex: 'operator',
      key: 'operator',
    },
  ];

  const todoIconMap: Record<string, React.ReactNode> = {
    process: <FileText size={16} className="text-blue-600" />,
    test: <Thermometer size={16} className="text-amber-600" />,
    plan: <Calendar size={16} className="text-emerald-600" />,
    equip: <Settings size={16} className="text-slate-600" />,
  };

  const priorityColorMap: Record<string, string> = {
    high: 'bg-red-100 text-red-700',
    medium: 'bg-amber-100 text-amber-700',
    low: 'bg-slate-100 text-slate-600',
  };

  const priorityTextMap: Record<string, string> = {
    high: '紧急',
    medium: '一般',
    low: '低',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">热处理车间监控中心</h1>
          <p className="text-sm text-slate-500 mt-1">实时监控渗碳淬火生产线运行状态和质量数据</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge status="processing" text="系统运行正常" className="text-sm" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {kpiCards.map((card, index) => (
          <Card key={index} className="kpi-card border-0 shadow-sm" styles={{ body: { padding: 0 } }}>
            <div className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-500 font-medium">{card.title}</p>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-3xl font-bold text-slate-800 numbers-font">{card.value}</span>
                    <span className="text-lg text-slate-500">{card.unit}</span>
                  </div>
                  <div className="flex items-center gap-1 mt-2">
                    <span
                      className={`flex items-center text-sm font-medium ${
                        card.trendUp ? 'text-emerald-600' : 'text-red-600'
                      }`}
                    >
                      {card.trendUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                      {card.trend}
                    </span>
                    <span className="text-xs text-slate-400">较昨日</span>
                  </div>
                </div>
                <div className={`w-12 h-12 ${card.bgColor} rounded-xl flex items-center justify-center ${card.iconColor}`}>
                  {card.icon}
                </div>
              </div>
              <div className="mt-4 h-1 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r ${card.color} rounded-full`}
                  style={{ width: `${60 + Math.random() * 35}%` }}
                />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card
          title={
            <div className="flex items-center justify-between">
              <div className="section-title mb-0">
                <TrendingUp size={18} className="text-blue-600" />
                质量合格率趋势
              </div>
              <Button type="text" size="small" icon={<MoreHorizontal size={16} />} />
            </div>
          }
          className="lg:col-span-2"
        >
          {stats && <ReactECharts option={trendChartOption} style={{ height: 320 }} notMerge lazyUpdate />}
        </Card>

        <Card
          title={
            <div className="flex items-center justify-between">
              <div className="section-title mb-0">
                <AlertCircle size={18} className="text-amber-600" />
                待办事项
              </div>
              <Tag color="blue" className="m-0">
                {stats?.todoList.length || 0} 项
              </Tag>
            </div>
          }
        >
          <List
            dataSource={stats?.todoList || []}
            renderItem={(item) => (
              <List.Item className="px-0 py-3 border-b border-slate-100 last:border-0">
                <div className="flex items-start gap-3 w-full">
                  <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    {todoIconMap[item.type] || <AlertTriangle size={16} className="text-slate-500" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700 font-medium truncate">{item.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`text-xs px-2 py-0.5 rounded ${priorityColorMap[item.priority]}`}
                      >
                        {priorityTextMap[item.priority]}
                      </span>
                    </div>
                  </div>
                </div>
              </List.Item>
            )}
          />
        </Card>
      </div>

      <Card
        title={
          <div className="flex items-center justify-between">
            <div className="section-title mb-0">
              <Flame size={18} className="text-orange-600" />
              在制炉次状态
            </div>
            <Button type="primary" size="small">
              查看全部
            </Button>
          </div>
        }
      >
        <Table
          loading={loading}
          columns={furnaceColumns}
          dataSource={stats?.furnaceStatusList}
          pagination={false}
          rowKey="id"
        />
      </Card>
    </div>
  );
};

export default Dashboard;
