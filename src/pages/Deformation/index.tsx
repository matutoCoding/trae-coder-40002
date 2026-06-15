import React, { useEffect, useState, useMemo } from 'react';
import { Card, Table, Button, Tag, Input, Select, Modal, Form, Row, Col, Descriptions, message } from 'antd';
import { Search, Eye, Edit2, RefreshCw, CheckCircle2, AlertTriangle, Minus } from 'lucide-react';
import ReactECharts from 'echarts-for-react';
import type { ColumnsType } from 'antd/es/table';
import type { DeformationRecord, JudgeResult } from '@/types';
import { mockApi } from '@/services/mock';
import { judgeMap, formatDateTime, formatNumber } from '@/utils/format';

const { Option } = Select;

const Deformation: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DeformationRecord[]>([]);
  const [filteredData, setFilteredData] = useState<DeformationRecord[]>([]);
  const [detailVisible, setDetailVisible] = useState(false);
  const [editVisible, setEditVisible] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<DeformationRecord | null>(null);
  const [searchForm] = Form.useForm();
  const [editForm] = Form.useForm();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const result = await mockApi.getDeformationRecords();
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

  const handleViewDetail = (record: DeformationRecord) => {
    setCurrentRecord(record);
    setDetailVisible(true);
  };

  const handleEdit = (record: DeformationRecord) => {
    setCurrentRecord(record);
    editForm.setFieldsValue(record);
    setEditVisible(true);
  };

  const handleEditSubmit = async () => {
    try {
      const values = await editForm.validateFields();
      const updatedData = data.map((item) =>
        item.id === currentRecord?.id ? { ...item, ...values } : item
      );
      setData(updatedData);
      setFilteredData(updatedData);
      setEditVisible(false);
      message.success('修改成功');
    } catch {
      message.error('请填写完整信息');
    }
  };

  const statistics = useMemo(() => {
    if (filteredData.length === 0) {
      return { avgCorrection: 0, passRate: 0, reworkRate: 0 };
    }
    const corrections = filteredData.map((item) => item.beforeStraightening - item.afterStraightening);
    const avgCorrection = corrections.reduce((a, b) => a + b, 0) / corrections.length;
    const qualifiedCount = filteredData.filter((item) => item.judge === 'qualified').length;
    const reworkCount = filteredData.filter((item) => item.judge === 'rework').length;
    const passRate = (qualifiedCount / filteredData.length) * 100;
    const reworkRate = (reworkCount / filteredData.length) * 100;
    return { avgCorrection, passRate, reworkRate };
  }, [filteredData]);

  const getMiniChartOption = (before: number, after: number) => {
    return {
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderColor: '#e2e8f0',
        textStyle: { color: '#334155' },
        axisPointer: { type: 'shadow' },
        formatter: () => {
          return `<div class="p-1">
            <div class="font-medium mb-1">变形量对比</div>
            <div class="text-sm">矫正前: <span class="text-amber-600 font-medium">${before} mm</span></div>
            <div class="text-sm">矫正后: <span class="text-emerald-600 font-medium">${after} mm</span></div>
            <div class="text-sm">矫正量: <span class="text-blue-600 font-medium">${(before - after).toFixed(3)} mm</span></div>
          </div>`;
        },
      },
      grid: {
        left: '5%',
        right: '5%',
        bottom: '5%',
        top: '10%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: ['矫正前', '矫正后'],
        axisLine: { lineStyle: { color: '#e2e8f0' } },
        axisLabel: { color: '#64748b', fontSize: 10 },
      },
      yAxis: {
        type: 'value',
        name: 'mm',
        min: 0,
        max: 0.3,
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } },
        axisLabel: { color: '#64748b', fontSize: 9, formatter: '{value}' },
      },
      series: [
        {
          name: '变形量',
          type: 'bar',
          data: [
            {
              value: before,
              itemStyle: {
                color: {
                  type: 'linear',
                  x: 0, y: 0, x2: 0, y2: 1,
                  colorStops: [
                    { offset: 0, color: '#f59e0b' },
                    { offset: 1, color: '#d97706' },
                  ],
                },
                borderRadius: [3, 3, 0, 0],
              },
            },
            {
              value: after,
              itemStyle: {
                color: {
                  type: 'linear',
                  x: 0, y: 0, x2: 0, y2: 1,
                  colorStops: [
                    { offset: 0, color: '#10b981' },
                    { offset: 1, color: '#059669' },
                  ],
                },
                borderRadius: [3, 3, 0, 0],
              },
            },
          ],
          barWidth: 20,
        },
      ],
    };
  };

  const rowClassName = (record: DeformationRecord) => {
    if (record.judge === 'unqualified') {
      return 'bg-red-50';
    }
    if (record.judge === 'rework') {
      return 'bg-amber-50';
    }
    return '';
  };

  const columns: ColumnsType<DeformationRecord> = [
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
      title: '变形量对比',
      key: 'deformationChart',
      width: 200,
      render: (_, record) => (
        <div className="h-16">
          <ReactECharts option={getMiniChartOption(record.beforeStraightening, record.afterStraightening)} style={{ height: '100%', width: '100%' }} notMerge lazyUpdate />
        </div>
      ),
    },
    {
      title: '矫正前(mm)',
      dataIndex: 'beforeStraightening',
      key: 'beforeStraightening',
      width: 120,
      sorter: (a, b) => a.beforeStraightening - b.beforeStraightening,
      render: (v: number) => <span className="numbers-font text-amber-600 font-medium">{formatNumber(v, 3)}</span>,
    },
    {
      title: '矫正后(mm)',
      dataIndex: 'afterStraightening',
      key: 'afterStraightening',
      width: 120,
      sorter: (a, b) => a.afterStraightening - b.afterStraightening,
      render: (v: number) => {
        const isNormal = v <= 0.05;
        return (
          <span className={`numbers-font font-medium ${isNormal ? 'text-emerald-600' : 'text-red-600'}`}>
            {formatNumber(v, 3)}
          </span>
        );
      },
    },
    {
      title: '校直方法',
      dataIndex: 'straighteningMethod',
      key: 'straighteningMethod',
      width: 120,
    },
    {
      title: '压力(MPa)',
      dataIndex: 'straighteningPressure',
      key: 'straighteningPressure',
      width: 100,
      render: (v?: number) => v ? <span className="numbers-font">{v}</span> : '-',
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
      title: '操作人员',
      dataIndex: 'operator',
      key: 'operator',
      width: 100,
    },
    {
      title: '记录时间',
      dataIndex: 'recordTime',
      key: 'recordTime',
      width: 180,
      render: (v: string) => formatDateTime(v),
    },
    {
      title: '操作',
      key: 'action',
      width: 140,
      render: (_, record) => (
        <div className="flex gap-1">
          <Button type="link" size="small" icon={<Eye size={14} />} onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          <Button type="link" size="small" icon={<Edit2 size={14} />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
        </div>
      ),
    },
  ];

  const statCards = [
    {
      title: '平均矫正量',
      value: formatNumber(statistics.avgCorrection, 3),
      unit: 'mm',
      icon: <RefreshCw size={20} />,
      color: 'from-blue-500 to-indigo-600',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      title: '合格率',
      value: formatNumber(statistics.passRate, 1),
      unit: '%',
      icon: <CheckCircle2 size={20} />,
      color: 'from-emerald-500 to-green-600',
      bgColor: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
    },
    {
      title: '返工率',
      value: formatNumber(statistics.reworkRate, 1),
      unit: '%',
      icon: <AlertTriangle size={20} />,
      color: 'from-amber-500 to-orange-500',
      bgColor: 'bg-amber-50',
      iconColor: 'text-amber-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Minus size={24} className="text-blue-600" />
            变形矫正
          </h1>
          <p className="text-sm text-slate-500 mt-1">热处理变形校直工艺记录与质量跟踪</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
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
                  style={{ width: `${Math.min(100, parseFloat(card.value) * (card.unit === '%' ? 1 : 300))}%` }}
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
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
            defaultPageSize: 10,
          }}
        />
      </Card>

      <Modal
        title="变形矫正详情"
        open={detailVisible}
        width={700}
        onCancel={() => setDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailVisible(false)}>关闭</Button>,
        ]}
      >
        {currentRecord && (
          <div className="space-y-6">
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="炉次编号">{currentRecord.furnaceNo}</Descriptions.Item>
              <Descriptions.Item label="零件编号">{currentRecord.partNo}</Descriptions.Item>
              <Descriptions.Item label="矫正前变形量">
                <span className="numbers-font text-amber-600 font-medium">{formatNumber(currentRecord.beforeStraightening, 3)} mm</span>
              </Descriptions.Item>
              <Descriptions.Item label="矫正后变形量">
                <span className={`numbers-font font-medium ${currentRecord.afterStraightening <= 0.05 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {formatNumber(currentRecord.afterStraightening, 3)} mm
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="矫正量">
                <span className="numbers-font text-blue-600 font-medium">
                  {formatNumber(currentRecord.beforeStraightening - currentRecord.afterStraightening, 3)} mm
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="校直方法">{currentRecord.straighteningMethod}</Descriptions.Item>
              <Descriptions.Item label="校直压力">
                {currentRecord.straighteningPressure ? `${currentRecord.straighteningPressure} MPa` : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="判定结果">
                <Tag color={judgeMap[currentRecord.judge].color} className="m-0">
                  {judgeMap[currentRecord.judge].label}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="操作人员">{currentRecord.operator}</Descriptions.Item>
              <Descriptions.Item label="记录时间">{formatDateTime(currentRecord.recordTime)}</Descriptions.Item>
              {currentRecord.remark && (
                <Descriptions.Item label="备注" span={2}>{currentRecord.remark}</Descriptions.Item>
              )}
            </Descriptions>

            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-3">变形量对比图</h4>
              <div className="h-64 bg-slate-50 rounded-lg p-4">
                <ReactECharts
                  option={getMiniChartOption(currentRecord.beforeStraightening, currentRecord.afterStraightening)}
                  style={{ height: '100%', width: '100%' }}
                  notMerge
                  lazyUpdate
                />
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        title="编辑变形矫正记录"
        open={editVisible}
        width={600}
        onCancel={() => setEditVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setEditVisible(false)}>取消</Button>,
          <Button key="submit" type="primary" onClick={handleEditSubmit}>保存</Button>,
        ]}
      >
        <Form form={editForm} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="furnaceNo" label="炉次编号" rules={[{ required: true, message: '请输入炉次编号' }]}>
                <Input placeholder="请输入炉次编号" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="partNo" label="零件编号" rules={[{ required: true, message: '请输入零件编号' }]}>
                <Input placeholder="请输入零件编号" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="beforeStraightening" label="矫正前变形量(mm)" rules={[{ required: true, message: '请输入矫正前变形量' }]}>
                <Input type="number" step="0.001" placeholder="例如：0.15" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="afterStraightening" label="矫正后变形量(mm)" rules={[{ required: true, message: '请输入矫正后变形量' }]}>
                <Input type="number" step="0.001" placeholder="例如：0.03" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="straighteningMethod" label="校直方法" rules={[{ required: true, message: '请选择校直方法' }]}>
                <Select placeholder="请选择校直方法">
                  <Option value="压力机校直">压力机校直</Option>
                  <Option value="热处理校直">热处理校直</Option>
                  <Option value="手工校直">手工校直</Option>
                  <Option value="其他">其他</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="straighteningPressure" label="校直压力(MPa)">
                <Input type="number" placeholder="例如：25" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="judge" label="判定结果" rules={[{ required: true, message: '请选择判定结果' }]}>
            <Select placeholder="请选择判定结果">
              <Option value="qualified">合格</Option>
              <Option value="unqualified">不合格</Option>
              <Option value="rework">返工</Option>
            </Select>
          </Form.Item>
          <Form.Item name="operator" label="操作人员" rules={[{ required: true, message: '请输入操作人员' }]}>
            <Input placeholder="请输入操作人员姓名" />
          </Form.Item>
          <Form.Item name="remark" label="备注">
            <Input.TextArea rows={3} placeholder="请输入备注信息" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Deformation;
