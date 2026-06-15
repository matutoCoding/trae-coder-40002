import React, { useEffect, useState } from 'react';
import { Card, Breadcrumb, Tag, Timeline, Descriptions, Table, Spin, Alert, Button, Space } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Home,
  Search,
  FileText,
  CalendarClock,
  Flame,
  ThermometerSun,
  Microscope,
  Gauge,
  Ruler,
  CheckCircle,
  ArrowLeft,
  Clock,
  User,
  Info,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import type {
  TraceabilityData,
  HardnessTest,
  MetallographicTest,
  DeformationRecord,
  HardnessPoint,
} from '@/types';
import { mockApi } from '@/services/mock';
import {
  statusMap,
  judgeMap,
  formatDateTime,
  formatTemp,
  formatTime,
  formatDepth,
  formatHardness,
  formatNumber,
} from '@/utils/format';

const TraceabilityDetail: React.FC = () => {
  const navigate = useNavigate();
  const { furnaceNo } = useParams<{ furnaceNo: string }>();
  const [loading, setLoading] = useState(true);
  const [traceData, setTraceData] = useState<TraceabilityData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!furnaceNo) return;
      setLoading(true);
      setError(null);
      try {
        const data = await mockApi.getTraceabilityData(furnaceNo);
        if (!data) {
          setError(`未找到炉次编号为 "${furnaceNo}" 的追溯数据`);
        } else {
          setTraceData(data);
        }
      } catch (e) {
        setError('获取追溯数据失败');
      }
      setLoading(false);
    };
    fetchData();
  }, [furnaceNo]);

  const getTimelineItems = () => {
    if (!traceData) return [];
    const { furnaceBatch, processCard, carburizingRecord, temperingRecord, hardnessTests } = traceData;

    const items = [
      {
        color: 'blue',
        dot: <FileText size={16} className="text-blue-600" />,
        children: (
          <div className="pb-2">
            <div className="font-semibold text-slate-800 mb-1">工艺制定</div>
            <div className="text-sm text-slate-500">
              工艺卡 <span className="text-blue-600 font-medium">{processCard.cardNo}</span>{' '}
              {processCard.version} 版本已发布
            </div>
            <div className="text-xs text-slate-400 mt-1">{processCard.createTime}</div>
          </div>
        ),
      },
      {
        color: 'cyan',
        dot: <CalendarClock size={16} className="text-cyan-600" />,
        children: (
          <div className="pb-2">
            <div className="font-semibold text-slate-800 mb-1">装炉排产</div>
            <div className="text-sm text-slate-500">
              {furnaceBatch.equipmentName} · {furnaceBatch.partCount} 件零件
            </div>
            <div className="text-xs text-slate-400 mt-1">{furnaceBatch.planDate}</div>
          </div>
        ),
      },
    ];

    if (carburizingRecord) {
      items.push({
        color: 'orange',
        dot: <Flame size={16} className="text-orange-600" />,
        children: (
          <div className="pb-2">
            <div className="font-semibold text-slate-800 mb-1">渗碳淬火</div>
            <div className="text-sm text-slate-500">
              {formatTemp(carburizingRecord.carburizingTemp)} ·{' '}
              {formatTime(carburizingRecord.carburizingTime)} · 层深{' '}
              {formatDepth(carburizingRecord.caseDepth)}
            </div>
            <div className="text-xs text-slate-400 mt-1">{carburizingRecord.recordTime}</div>
          </div>
        ),
      });
    }

    if (temperingRecord) {
      items.push({
        color: 'purple',
        dot: <ThermometerSun size={16} className="text-purple-600" />,
        children: (
          <div className="pb-2">
            <div className="font-semibold text-slate-800 mb-1">回火处理</div>
            <div className="text-sm text-slate-500">
              {formatTemp(temperingRecord.temperingTemp)} ·{' '}
              {formatTime(temperingRecord.temperingTime)}
            </div>
            <div className="text-xs text-slate-400 mt-1">{temperingRecord.recordTime}</div>
          </div>
        ),
      });
    }

    if (hardnessTests.length > 0) {
      items.push({
        color: 'green',
        dot: <Microscope size={16} className="text-green-600" />,
        children: (
          <div className="pb-2">
            <div className="font-semibold text-slate-800 mb-1">质量检测</div>
            <div className="text-sm text-slate-500">
              硬度 · 金相 · 变形 检测完成
            </div>
            <div className="text-xs text-slate-400 mt-1">{hardnessTests[0].testTime}</div>
          </div>
        ),
      });
    }

    if (furnaceBatch.status === 'completed') {
      items.push({
        color: '#10b981',
        dot: <CheckCircle size={16} className="text-emerald-600" />,
        children: (
          <div className="pb-2">
            <div className="font-semibold text-slate-800 mb-1">完成</div>
            <div className="text-sm text-slate-500">
              热处理流程全部完成，质量合格
            </div>
            <div className="text-xs text-slate-400 mt-1">{furnaceBatch.actualEndDate}</div>
          </div>
        ),
      });
    }

    return items;
  };

  const hardnessColumns: ColumnsType<HardnessPoint> = [
    {
      title: '检测位置',
      dataIndex: 'position',
      key: 'position',
      width: 120,
    },
    {
      title: '硬度值(HRC)',
      dataIndex: 'value',
      key: 'value',
      render: (v: number) => (
        <span
          className={`numbers-font font-medium ${
            v >= 58 ? 'text-emerald-600' : v >= 55 ? 'text-amber-600' : 'text-red-600'
          }`}
        >
          {v.toFixed(1)}
        </span>
      ),
    },
  ];

  const tempChartOption = (curve: { time: number; value: number }[], title: string, targetTemp: number) => ({
    title: {
      text: title,
      left: 'center',
      textStyle: { fontSize: 13, fontWeight: 600, color: '#334155' },
    },
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const p = params[0];
        return `<div class="p-1">
          <div class="text-sm font-medium">${p.axisValue}min</div>
          <div class="text-sm">温度: <span class="font-medium text-orange-600">${p.value.toFixed(1)}℃</span></div>
        </div>`;
      },
    },
    grid: { left: '12%', right: '6%', top: '20%', bottom: '12%' },
    xAxis: {
      type: 'category',
      data: curve.map((p) => p.time),
      axisLabel: { fontSize: 10, color: '#64748b' },
      name: '时间(min)',
      nameTextStyle: { fontSize: 10, color: '#64748b' },
    },
    yAxis: {
      type: 'value',
      axisLabel: { fontSize: 10, color: '#64748b', formatter: '{value}℃' },
      min: 0,
    },
    series: [
      {
        type: 'line',
        data: curve.map((p) => p.value),
        smooth: true,
        symbol: 'none',
        lineStyle: { color: '#f59e0b', width: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(245, 158, 11, 0.3)' },
              { offset: 1, color: 'rgba(245, 158, 11, 0.05)' },
            ],
          },
        },
        markLine: {
          silent: true,
          lineStyle: { color: '#2563eb', type: 'dashed', width: 1 },
          data: [{ yAxis: targetTemp, label: { formatter: `目标${targetTemp}℃`, fontSize: 10 } }],
        },
      },
    ],
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Spin size="large" />
      </div>
    );
  }

  if (error || !traceData) {
    return (
      <div className="space-y-6">
        <Breadcrumb
          items={[
            { title: <span className="flex items-center gap-1"><Home size={14} /> 首页</span>, onClick: () => navigate('/dashboard') },
            { title: <span className="flex items-center gap-1"><Search size={14} /> 质量追溯</span>, onClick: () => navigate('/traceability') },
            { title: '追溯详情' },
          ]}
        />
        <Alert
          type="error"
          message={error || '数据加载失败'}
          action={
            <Button size="small" onClick={() => navigate('/traceability')}>
              返回列表
            </Button>
          }
        />
      </div>
    );
  }

  const { furnaceBatch, processCard, carburizingRecord, temperingRecord, hardnessTests, metallographicTests, deformationRecords } = traceData;

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { title: <span className="flex items-center gap-1"><Home size={14} /> 首页</span>, onClick: () => navigate('/dashboard') },
          { title: <span className="flex items-center gap-1"><Search size={14} /> 质量追溯</span>, onClick: () => navigate('/traceability') },
          { title: <span className="font-medium">{furnaceNo}</span> },
        ]}
      />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button
            type="text"
            icon={<ArrowLeft size={18} />}
            onClick={() => navigate('/traceability')}
          />
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
              <Search size={28} className="text-blue-600" />
              炉次质量追溯详情
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              炉次编号: <span className="font-medium numbers-font text-slate-700">{furnaceNo}</span>
            </p>
          </div>
        </div>
        <Tag color={statusMap[furnaceBatch.status].color as any} className="text-base px-4 py-1">
          {statusMap[furnaceBatch.status].label}
        </Tag>
      </div>

      <Card
        className="shadow-sm"
        title={
          <div className="section-title mb-0">
            <Info size={18} className="text-blue-600" />
            炉次基础信息
          </div>
        }
      >
        <Descriptions bordered column={4} size="small">
          <Descriptions.Item label="炉次编号" labelStyle={{ width: 100 }}>
            <span className="numbers-font font-medium text-slate-800">{furnaceBatch.furnaceNo}</span>
          </Descriptions.Item>
          <Descriptions.Item label="工艺卡">
            <span className="text-blue-600 font-medium">{processCard.cardNo}</span>
          </Descriptions.Item>
          <Descriptions.Item label="零件名称">
            {processCard.partName}
          </Descriptions.Item>
          <Descriptions.Item label="零件编号">
            <span className="numbers-font">{processCard.partNo}</span>
          </Descriptions.Item>
          <Descriptions.Item label="设备">
            {furnaceBatch.equipmentName}
          </Descriptions.Item>
          <Descriptions.Item label="零件数量">
            <span className="numbers-font font-medium">{furnaceBatch.partCount} 件</span>
          </Descriptions.Item>
          <Descriptions.Item label="计划日期">
            {furnaceBatch.planDate}
          </Descriptions.Item>
          <Descriptions.Item label="操作人员">
            {furnaceBatch.operator || '-'}
          </Descriptions.Item>
          <Descriptions.Item label="开始时间">
            {furnaceBatch.actualStartDate || '-'}
          </Descriptions.Item>
          <Descriptions.Item label="完成时间">
            {furnaceBatch.actualEndDate || '-'}
          </Descriptions.Item>
          <Descriptions.Item label="材料">
            {processCard.material}
          </Descriptions.Item>
          <Descriptions.Item label="工艺版本">
            {processCard.version}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card
          className="lg:col-span-1 shadow-sm"
          title={
            <div className="section-title mb-0">
              <Clock size={18} className="text-blue-600" />
              全流程时间轴
            </div>
          }
        >
          <Timeline
            mode="left"
            items={getTimelineItems()}
            className="mt-2"
          />
        </Card>

        <Card
          className="lg:col-span-2 shadow-sm"
          title={
            <div className="section-title mb-0">
              <FileText size={18} className="text-blue-600" />
              工艺卡信息
            </div>
          }
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200">
              <div className="text-xs text-blue-600 mb-1">渗碳温度</div>
              <div className="text-2xl font-bold text-blue-700 numbers-font">
                {formatTemp(processCard.carburizingTemp)}
              </div>
              <div className="text-xs text-blue-500 mt-1">
                保温 {formatTime(processCard.carburizingTime)}
              </div>
            </div>
            <div className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg border border-orange-200">
              <div className="text-xs text-orange-600 mb-1">淬火温度</div>
              <div className="text-2xl font-bold text-orange-700 numbers-font">
                {formatTemp(processCard.quenchingTemp)}
              </div>
              <div className="text-xs text-orange-500 mt-1">
                {processCard.quenchingMedium}
              </div>
            </div>
            <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg border border-purple-200">
              <div className="text-xs text-purple-600 mb-1">回火温度</div>
              <div className="text-2xl font-bold text-purple-700 numbers-font">
                {formatTemp(processCard.temperingTemp)}
              </div>
              <div className="text-xs text-purple-500 mt-1">
                保温 {formatTime(processCard.temperingTime)}
              </div>
            </div>
            <div className="p-4 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-lg border border-emerald-200">
              <div className="text-xs text-emerald-600 mb-1">技术要求</div>
              <div className="text-sm font-bold text-emerald-700 numbers-font">
                层深 {processCard.requiredCaseDepth}
              </div>
              <div className="text-xs text-emerald-500 mt-1">
                硬度 {processCard.requiredHardness}
              </div>
            </div>
          </div>
          {processCard.remark && (
            <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-200">
              <div className="text-xs text-slate-500 mb-1">备注</div>
              <div className="text-sm text-slate-700">{processCard.remark}</div>
            </div>
          )}
        </Card>
      </div>

      {carburizingRecord && (
        <Card
          className="shadow-sm"
          title={
            <div className="section-title mb-0">
              <Flame size={18} className="text-orange-600" />
              渗碳淬火记录
            </div>
          }
          extra={
            <Tag color="orange" className="m-0">
              操作人员: {carburizingRecord.operator}
            </Tag>
          }
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-orange-50 rounded-lg">
                  <div className="text-xs text-slate-500">渗碳温度</div>
                  <div className="text-lg font-bold text-orange-600 numbers-font">
                    {formatTemp(carburizingRecord.carburizingTemp)}
                  </div>
                </div>
                <div className="p-3 bg-orange-50 rounded-lg">
                  <div className="text-xs text-slate-500">渗碳时间</div>
                  <div className="text-lg font-bold text-orange-600 numbers-font">
                    {formatTime(carburizingRecord.carburizingTime)}
                  </div>
                </div>
                <div className="p-3 bg-orange-50 rounded-lg">
                  <div className="text-xs text-slate-500">扩散温度</div>
                  <div className="text-lg font-bold text-orange-600 numbers-font">
                    {formatTemp(carburizingRecord.diffusionTemp)}
                  </div>
                </div>
                <div className="p-3 bg-orange-50 rounded-lg">
                  <div className="text-xs text-slate-500">扩散时间</div>
                  <div className="text-lg font-bold text-orange-600 numbers-font">
                    {formatTime(carburizingRecord.diffusionTime)}
                  </div>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="text-xs text-slate-500">淬火温度</div>
                  <div className="text-lg font-bold text-blue-600 numbers-font">
                    {formatTemp(carburizingRecord.quenchingTemp)}
                  </div>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="text-xs text-slate-500">冷却时间</div>
                  <div className="text-lg font-bold text-blue-600 numbers-font">
                    {carburizingRecord.coolingTime}min
                  </div>
                </div>
              </div>
              <div className="p-4 bg-gradient-to-r from-emerald-50 to-emerald-100 rounded-lg border border-emerald-200">
                <div className="text-xs text-emerald-600 mb-1">实际渗碳层深度</div>
                <div className="text-2xl font-bold text-emerald-700 numbers-font flex items-center gap-2">
                  {formatDepth(carburizingRecord.caseDepth)}
                  <Tag color="success" className="m-0">合格</Tag>
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg text-sm">
                <div className="text-xs text-slate-500 mb-1">淬火介质</div>
                <div className="font-medium text-slate-700">{carburizingRecord.quenchingMedium}</div>
              </div>
            </div>
            <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="h-64">
                <ReactECharts
                  option={tempChartOption(
                    carburizingRecord.temperatureCurve,
                    '渗碳温度曲线',
                    carburizingRecord.carburizingTemp
                  )}
                  style={{ height: '100%' }}
                  notMerge
                  lazyUpdate
                />
              </div>
              <div className="h-64">
                <ReactECharts
                  option={tempChartOption(
                    carburizingRecord.coolingCurve,
                    '冷却温度曲线',
                    carburizingRecord.quenchingTemp
                  )}
                  style={{ height: '100%' }}
                  notMerge
                  lazyUpdate
                />
              </div>
            </div>
          </div>
          {carburizingRecord.remark && (
            <div className="mt-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
              <div className="text-xs text-amber-600 mb-1">备注</div>
              <div className="text-sm text-amber-800">{carburizingRecord.remark}</div>
            </div>
          )}
        </Card>
      )}

      {temperingRecord && (
        <Card
          className="shadow-sm"
          title={
            <div className="section-title mb-0">
              <ThermometerSun size={18} className="text-purple-600" />
              回火处理记录
            </div>
          }
          extra={
            <Tag color="purple" className="m-0">
              操作人员: {temperingRecord.operator}
            </Tag>
          }
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="text-xs text-slate-500">回火温度</div>
                  <div className="text-xl font-bold text-purple-600 numbers-font">
                    {formatTemp(temperingRecord.temperingTemp)}
                  </div>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="text-xs text-slate-500">保温时间</div>
                  <div className="text-xl font-bold text-purple-600 numbers-font">
                    {formatTime(temperingRecord.temperingTime)}
                  </div>
                </div>
              </div>
              <div className="mt-3 p-3 bg-slate-50 rounded-lg text-sm">
                <div className="text-xs text-slate-500 mb-1">记录时间</div>
                <div className="font-medium text-slate-700">{temperingRecord.recordTime}</div>
              </div>
            </div>
            <div className="lg:col-span-2 h-48">
              <ReactECharts
                option={tempChartOption(
                  temperingRecord.tempCurve,
                  '回火温度曲线',
                  temperingRecord.temperingTemp
                )}
                style={{ height: '100%' }}
                notMerge
                lazyUpdate
              />
            </div>
          </div>
        </Card>
      )}

      {hardnessTests.length > 0 && (
        <Card
          className="shadow-sm"
          title={
            <div className="section-title mb-0">
              <Gauge size={18} className="text-blue-600" />
              硬度检测
            </div>
          }
          extra={
            <Space>
              <Tag color={judgeMap[hardnessTests[0].judge].color as any} className="m-0">
                {judgeMap[hardnessTests[0].judge].label}
              </Tag>
              <span className="text-sm text-slate-500">
                <User size={12} className="inline mr-1" />
                {hardnessTests[0].inspector}
              </span>
            </Space>
          }
        >
          <div className="space-y-4">
            {hardnessTests.map((test, idx) => (
              <div key={test.id} className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-1 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">零件编号</span>
                    <span className="font-medium numbers-font">{test.partNo}</span>
                  </div>
                  <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border border-blue-200">
                    <div className="text-xs text-blue-600 mb-1">平均硬度</div>
                    <div className="text-3xl font-bold text-blue-700 numbers-font flex items-center gap-2">
                      {formatHardness(test.averageHRC)}
                      <Tag
                        color={
                          test.averageHRC >= 58
                            ? 'success'
                            : test.averageHRC >= 55
                            ? 'warning'
                            : 'error'
                        }
                        className="m-0"
                      >
                        {test.averageHRC >= 58 ? '优' : test.averageHRC >= 55 ? '良' : '不合格'}
                      </Tag>
                    </div>
                  </div>
                  {test.coreHRC && (
                    <div className="p-3 bg-slate-50 rounded-lg">
                      <div className="text-xs text-slate-500 mb-1">心部硬度</div>
                      <div className="text-lg font-bold text-slate-700 numbers-font">
                        {formatHardness(test.coreHRC)}
                      </div>
                    </div>
                  )}
                  <div className="text-xs text-slate-400">
                    检测时间: {test.testTime}
                  </div>
                </div>
                <div className="lg:col-span-2">
                  <Table
                    size="small"
                    columns={hardnessColumns}
                    dataSource={test.testPoints}
                    rowKey="position"
                    pagination={false}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {metallographicTests.length > 0 && (
        <Card
          className="shadow-sm"
          title={
            <div className="section-title mb-0">
              <Microscope size={18} className="text-emerald-600" />
              金相检测
            </div>
          }
          extra={
            <Space>
              {metallographicTests[0] && (
                <Tag color={judgeMap[metallographicTests[0].judge].color as any} className="m-0">
                  {judgeMap[metallographicTests[0].judge].label}
                </Tag>
              )}
              {metallographicTests[0] && (
                <span className="text-sm text-slate-500">
                  <User size={12} className="inline mr-1" />
                  {metallographicTests[0].inspector}
                </span>
              )}
            </Space>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {metallographicTests.map((test) => (
              <div key={test.id} className="space-y-3">
                <div className="text-sm font-medium text-slate-700">
                  零件: <span className="numbers-font">{test.partNo}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <div className="text-xs text-slate-500">金相组织</div>
                  <div className="text-sm font-medium text-slate-700 mt-1">{test.structure}</div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2 bg-emerald-50 rounded-lg">
                    <div className="text-xs text-slate-500">晶粒度</div>
                    <div className="text-sm font-bold text-emerald-700">{test.grainSize}</div>
                  </div>
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <div className="text-xs text-slate-500">碳化物</div>
                    <div className="text-sm font-bold text-blue-700">{test.carbideGrade}</div>
                  </div>
                </div>
                <div className="p-2 bg-purple-50 rounded-lg">
                  <div className="text-xs text-slate-500">残余奥氏体</div>
                  <div className="text-sm font-bold text-purple-700">{test.retainedAustenite}</div>
                </div>
                {test.remark && (
                  <div className="text-xs text-slate-500 italic">"{test.remark}"</div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {deformationRecords.length > 0 && (
        <Card
          className="shadow-sm"
          title={
            <div className="section-title mb-0">
              <Ruler size={18} className="text-amber-600" />
              变形矫正记录
            </div>
          }
          extra={
            <Space>
              {deformationRecords[0] && (
                <Tag color={judgeMap[deformationRecords[0].judge].color as any} className="m-0">
                  {judgeMap[deformationRecords[0].judge].label}
                </Tag>
              )}
              {deformationRecords[0] && (
                <span className="text-sm text-slate-500">
                  <User size={12} className="inline mr-1" />
                  {deformationRecords[0].operator}
                </span>
              )}
            </Space>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {deformationRecords.map((record) => (
              <div key={record.id} className="p-4 border border-slate-200 rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">
                    零件: <span className="numbers-font font-medium">{record.partNo}</span>
                  </span>
                  <span className="text-xs text-slate-400">{record.recordTime}</span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 bg-red-50 rounded-lg text-center">
                    <div className="text-xs text-slate-500">矫正前</div>
                    <div className="text-xl font-bold text-red-600 numbers-font">
                      {formatNumber(record.beforeStraightening, 2)}
                    </div>
                    <div className="text-xs text-slate-400">mm</div>
                  </div>
                  <div className="flex items-center justify-center">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <ArrowLeft size={16} className="text-blue-600" />
                    </div>
                  </div>
                  <div className="p-3 bg-emerald-50 rounded-lg text-center">
                    <div className="text-xs text-slate-500">矫正后</div>
                    <div className="text-xl font-bold text-emerald-600 numbers-font">
                      {formatNumber(record.afterStraightening, 2)}
                    </div>
                    <div className="text-xs text-slate-400">mm</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="p-2 bg-slate-50 rounded">
                    <div className="text-xs text-slate-500">矫正方式</div>
                    <div className="font-medium text-slate-700">{record.straighteningMethod}</div>
                  </div>
                  {record.straighteningPressure && (
                    <div className="p-2 bg-slate-50 rounded">
                      <div className="text-xs text-slate-500">矫正压力</div>
                      <div className="font-medium text-slate-700 numbers-font">
                        {record.straighteningPressure} MPa
                      </div>
                    </div>
                  )}
                </div>
                {record.remark && (
                  <div className="text-xs text-slate-500 italic">"{record.remark}"</div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default TraceabilityDetail;
