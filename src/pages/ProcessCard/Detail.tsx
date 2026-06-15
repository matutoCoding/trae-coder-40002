import React, { useEffect, useState } from 'react';
import { Breadcrumb, Card, Tag, Button, Space, Row, Col, Timeline, message, Spin, Empty } from 'antd';
import {
  Home,
  FileText,
  Edit2,
  Printer,
  Download,
  ArrowLeft,
  Flame,
  Snowflake,
  ThermometerSun,
  Ruler,
  ShieldCheck,
  Clock,
  User,
  CheckCircle2,
  Send,
  XCircle,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import type { ProcessCard } from '@/types';
import { mockApi } from '@/services/mock';
import { processCardStatusMap, formatDateTime, formatTemp, formatTime } from '@/utils/format';

const ProcessCardDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [card, setCard] = useState<ProcessCard | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      setLoading(true);
      const data = await mockApi.getProcessCardById(id);
      setCard(data);
      setLoading(false);
    };
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spin size="large" tip="加载中..." />
      </div>
    );
  }

  if (!card) {
    return (
      <div className="py-12">
        <Empty description="未找到该工艺卡信息" />
        <div className="text-center mt-4">
          <Button icon={<ArrowLeft size={16} />} onClick={() => navigate('/process-card')}>
            返回列表
          </Button>
        </div>
      </div>
    );
  }

  const statusInfo = processCardStatusMap[card.status];

  const auditRecords = [
    {
      time: card.createTime,
      title: '创建工艺卡',
      description: `${card.creator} 创建了工艺卡 ${card.cardNo}`,
      color: 'blue',
      icon: <FileText size={16} />,
    },
    {
      time: card.updateTime,
      title: '提交审核',
      description: `${card.creator} 提交审核申请`,
      color: 'orange',
      icon: <Send size={16} />,
    },
    {
      time: '2024-01-16 10:00:00',
      title: '审核通过',
      description: '李主任 审核通过，工艺参数符合规范要求',
      color: 'green',
      icon: <CheckCircle2 size={16} />,
    },
    {
      time: '2024-01-16 14:30:00',
      title: '正式发布',
      description: '王经理 发布该工艺卡，可用于生产',
      color: 'success',
      icon: <ShieldCheck size={16} />,
    },
  ];

  if (card.status === 'obsolete') {
    auditRecords.push({
      time: card.updateTime,
      title: '已作废',
      description: card.remark || '工艺卡已作废，不再使用',
      color: 'red',
      icon: <XCircle size={16} />,
    });
  }

  const InfoItem = ({ label, value, span = 8 }: { label: string; value: React.ReactNode; span?: number }) => (
    <Col span={span}>
      <div className="data-label mb-1">{label}</div>
      <div className="data-value">{value}</div>
    </Col>
  );

  const ParamItem = ({ label, value, unit = '' }: { label: string; value: string | number; unit?: string }) => (
    <div className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-base font-medium text-slate-800 numbers-font">
        {value}
        {unit && <span className="text-slate-500 ml-1">{unit}</span>}
      </span>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Breadcrumb
            items={[
              {
                href: '/dashboard',
                title: (
                  <div className="flex items-center gap-1">
                    <Home size={14} />
                    <span>首页</span>
                  </div>
                ),
              },
              {
                href: '/process-card',
                title: (
                  <div className="flex items-center gap-1">
                    <FileText size={14} />
                    <span>工艺卡片管理</span>
                  </div>
                ),
              },
              { title: <span className="text-slate-600">工艺卡详情</span> },
            ]}
          />
          <div className="flex items-center gap-3 mt-3">
            <h1 className="text-2xl font-bold text-slate-800">{card.cardNo}</h1>
            <Tag color={statusInfo.color as any} className="m-0 text-sm px-3 py-0.5">
              {statusInfo.label}
            </Tag>
            <span className="text-sm text-slate-500 numbers-font">{card.version}</span>
          </div>
        </div>
        <Space>
          <Button icon={<Edit2 size={16} />} onClick={() => message.info('编辑功能开发中')}>
            编辑
          </Button>
          <Button icon={<Printer size={16} />} onClick={() => message.success('正在打印...')}>
            打印
          </Button>
          <Button type="primary" icon={<Download size={16} />} onClick={() => message.success('导出成功')}>
            导出
          </Button>
        </Space>
      </div>

      <Card className="border-0 shadow-sm industrial-card">
        <div className="section-title mb-4">
          <FileText size={18} className="text-blue-600" />
          基础信息
        </div>
        <Row gutter={24}>
          <InfoItem label="工艺卡编号" value={<span className="numbers-font">{card.cardNo}</span>} />
          <InfoItem label="版本号" value={<span className="numbers-font">{card.version}</span>} />
          <InfoItem label="状态" value={<Tag color={statusInfo.color as any}>{statusInfo.label}</Tag>} />
          <InfoItem label="零件名称" value={card.partName} />
          <InfoItem label="零件图号" value={<span className="numbers-font">{card.partNo}</span>} />
          <InfoItem label="材料牌号" value={card.material} />
          <InfoItem label="创建人" value={card.creator} />
          <InfoItem label="创建时间" value={formatDateTime(card.createTime)} />
          <InfoItem label="更新时间" value={formatDateTime(card.updateTime)} />
        </Row>
        {card.remark && (
          <div className="mt-4 p-3 bg-slate-50 rounded-lg">
            <span className="text-sm text-slate-500">备注：</span>
            <span className="text-sm text-slate-700 ml-1">{card.remark}</span>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-0 shadow-sm industrial-card">
          <div className="section-title mb-4">
            <Ruler size={18} className="text-emerald-600" />
            技术要求
          </div>
          <div className="space-y-1">
            <ParamItem label="渗碳层深度" value={card.requiredCaseDepth} />
            <ParamItem label="表面硬度" value={card.requiredHardness} />
            <ParamItem label="材料牌号" value={card.material} />
          </div>
        </Card>

        <Card className="border-0 shadow-sm industrial-card">
          <div className="section-title mb-4">
            <ShieldCheck size={18} className="text-indigo-600" />
            审核记录
          </div>
          <Timeline
            items={auditRecords.map((record) => ({
              color: record.color,
              dot: record.icon,
              children: (
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-800">{record.title}</span>
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Clock size={12} />
                      {formatDateTime(record.time)}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 mt-1">{record.description}</p>
                </div>
              ),
            }))}
          />
        </Card>
      </div>

      <Card className="border-0 shadow-sm industrial-card">
        <div className="section-title mb-4">
          <Flame size={18} className="text-orange-600" />
          工艺参数详情
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 bg-gradient-to-br from-orange-50 to-amber-50 rounded-lg border border-orange-100">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                <Flame size={16} className="text-orange-600" />
              </div>
              <span className="font-semibold text-slate-800">渗碳阶段</span>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">渗碳温度</span>
                <span className="text-base font-semibold text-orange-700 numbers-font">{formatTemp(card.carburizingTemp)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">保温时间</span>
                <span className="text-base font-semibold text-orange-700 numbers-font">{formatTime(card.carburizingTime)}</span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg border border-blue-100">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <Snowflake size={16} className="text-blue-600" />
              </div>
              <span className="font-semibold text-slate-800">淬火阶段</span>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">淬火温度</span>
                <span className="text-base font-semibold text-blue-700 numbers-font">{formatTemp(card.quenchingTemp)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">冷却介质</span>
                <span className="text-base font-semibold text-blue-700">{card.quenchingMedium}</span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-gradient-to-br from-amber-50 to-yellow-50 rounded-lg border border-amber-100">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                <ThermometerSun size={16} className="text-amber-600" />
              </div>
              <span className="font-semibold text-slate-800">回火阶段</span>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">回火温度</span>
                <span className="text-base font-semibold text-amber-700 numbers-font">{formatTemp(card.temperingTemp)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">保温时间</span>
                <span className="text-base font-semibold text-amber-700 numbers-font">{formatTime(card.temperingTime)}</span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <Card className="border-0 shadow-sm industrial-card">
        <div className="section-title mb-4">
          <User size={18} className="text-slate-600" />
          工艺参数汇总
        </div>
        <Row gutter={[24, 16]}>
          <InfoItem label="渗碳温度" value={<span className="numbers-font text-orange-600">{formatTemp(card.carburizingTemp)}</span>} />
          <InfoItem label="渗碳时间" value={<span className="numbers-font text-orange-600">{formatTime(card.carburizingTime)}</span>} />
          <InfoItem label="淬火温度" value={<span className="numbers-font text-blue-600">{formatTemp(card.quenchingTemp)}</span>} />
          <InfoItem label="淬火介质" value={card.quenchingMedium} />
          <InfoItem label="回火温度" value={<span className="numbers-font text-amber-600">{formatTemp(card.temperingTemp)}</span>} />
          <InfoItem label="回火时间" value={<span className="numbers-font text-amber-600">{formatTime(card.temperingTime)}</span>} />
          <InfoItem label="渗碳层深度" value={card.requiredCaseDepth} />
          <InfoItem label="硬度要求" value={card.requiredHardness} />
          <InfoItem label="材料牌号" value={card.material} />
        </Row>
      </Card>
    </div>
  );
};

export default ProcessCardDetail;
