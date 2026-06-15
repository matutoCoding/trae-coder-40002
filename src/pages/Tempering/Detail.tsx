import React, { useEffect, useState, useMemo } from 'react';
import { Card, Breadcrumb, Spin, Tag } from 'antd';
import { Home, Flame, ArrowLeft } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import type { TemperingRecord, TimePoint } from '@/types';
import { mockApi } from '@/services/mock';
import { formatDateTime, formatTemp, formatTime } from '@/utils/format';

const TemperingDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [record, setRecord] = useState<TemperingRecord | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      setLoading(true);
      const data = await mockApi.getTemperingRecordByBatchId(id);
      setRecord(data);
      setLoading(false);
    };
    fetchData();
  }, [id]);

  const tempChartOption = useMemo(() => {
    if (!record) return {};

    const curveData = record.tempCurve.map((p: TimePoint) => [p.time, p.value]);
    const maxTime = Math.max(...record.tempCurve.map((p) => p.time));

    return {
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderColor: '#e2e8f0',
        textStyle: { color: '#334155' },
        formatter: (params: unknown) => {
          const data = (params as { value: number[] }[])[0];
          return `<div class="p-1">
            <div class="font-medium mb-1">时间: ${data.value[0]} 分钟</div>
            <div class="text-sm">温度: <span class="text-amber-600 font-medium">${data.value[1].toFixed(1)}℃</span></div>
          </div>`;
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: '12%',
        containLabel: true,
      },
      legend: {
        data: ['实际温度', '设定温度'],
        top: 0,
        itemWidth: 12,
        itemHeight: 12,
      },
      xAxis: {
        type: 'value',
        name: '时间(分钟)',
        nameTextStyle: { color: '#64748b', fontSize: 12 },
        max: maxTime,
        axisLine: { lineStyle: { color: '#e2e8f0' } },
        axisLabel: { color: '#64748b', fontSize: 11 },
        splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } },
      },
      yAxis: {
        type: 'value',
        name: '温度(℃)',
        nameTextStyle: { color: '#64748b', fontSize: 12 },
        min: 0,
        max: 300,
        axisLine: { lineStyle: { color: '#e2e8f0' } },
        axisLabel: { color: '#64748b', fontSize: 11 },
        splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } },
      },
      series: [
        {
          name: '实际温度',
          type: 'line',
          data: curveData,
          smooth: true,
          symbol: 'none',
          lineStyle: {
            color: '#f59e0b',
            width: 2,
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(245, 158, 11, 0.35)' },
                { offset: 1, color: 'rgba(245, 158, 11, 0.02)' },
              ],
            },
          },
        },
        {
          name: '设定温度',
          type: 'line',
          data: [
            [0, record.temperingTemp],
            [maxTime, record.temperingTemp],
          ],
          symbol: 'none',
          lineStyle: {
            color: '#3b82f6',
            width: 1,
            type: 'dashed',
          },
        },
      ],
    };
  }, [record]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spin size="large" />
      </div>
    );
  }

  if (!record) {
    return <div className="text-center py-16 text-slate-500">未找到该记录</div>;
  }

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          {
            title: (
              <span className="flex items-center gap-1 cursor-pointer" onClick={() => navigate('/dashboard')}>
                <Home size={14} />
                首页
              </span>
            ),
          },
          {
            title: (
              <span className="flex items-center gap-1 cursor-pointer" onClick={() => navigate('/tempering')}>
                <Flame size={14} />
                回火处理记录
              </span>
            ),
          },
          { title: <span className="text-slate-600">详情 - {record.furnaceNo}</span> },
        ]}
      />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/tempering')}
            className="w-9 h-9 flex items-center justify-center rounded-lg bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft size={18} className="text-slate-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <Flame size={24} className="text-amber-500" />
              回火处理详情
            </h1>
            <p className="text-sm text-slate-500 mt-1">炉次编号：{record.furnaceNo}</p>
          </div>
        </div>
      </div>

      <Card className="shadow-sm">
        <div className="section-title mb-4">基础信息</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-4">
            <div>
              <div className="data-label">炉次编号</div>
              <div className="data-value mt-1 numbers-font">{record.furnaceNo}</div>
            </div>
            <div>
              <div className="data-label">操作人员</div>
              <div className="data-value mt-1">{record.operator}</div>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <div className="data-label">记录时间</div>
              <div className="data-value mt-1">{formatDateTime(record.recordTime)}</div>
            </div>
            <div>
              <div className="data-label">状态</div>
              <div className="mt-1">
                <Tag color="success">正常</Tag>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            {record.remark && (
              <div>
                <div className="data-label">备注</div>
                <div className="text-sm text-slate-700 mt-1">{record.remark}</div>
              </div>
            )}
          </div>
        </div>
      </Card>

      <Card className="shadow-sm">
        <div className="section-title mb-4">回火参数</div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-5">
          <div className="border-b border-slate-100 pb-4">
            <div className="data-label">回火温度</div>
            <div className="data-value mt-1.5 numbers-font">{formatTemp(record.temperingTemp)}</div>
          </div>
          <div className="border-b border-slate-100 pb-4">
            <div className="data-label">回火时间</div>
            <div className="data-value mt-1.5 numbers-font">{formatTime(record.temperingTime)}</div>
          </div>
          <div className="border-b border-slate-100 pb-4">
            <div className="data-label">操作人员</div>
            <div className="data-value mt-1.5">{record.operator}</div>
          </div>
          <div className="border-b border-slate-100 pb-4">
            <div className="data-label">记录时间</div>
            <div className="data-value mt-1.5">{formatDateTime(record.recordTime)}</div>
          </div>
        </div>
      </Card>

      <Card
        title={
          <div className="section-title mb-0">
            <Flame size={18} className="text-amber-600" />
            回火炉温曲线图
          </div>
        }
        className="shadow-sm"
      >
        <ReactECharts option={tempChartOption} style={{ height: 360 }} notMerge lazyUpdate />
      </Card>
    </div>
  );
};

export default TemperingDetail;
