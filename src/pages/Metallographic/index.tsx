import React, { useEffect, useState } from 'react';
import { Card, Table, Button, Tag, Input, Select, Modal, Form, Row, Col, Descriptions, message } from 'antd';
import { Search, Plus, Eye, Microscope } from 'lucide-react';
import type { ColumnsType } from 'antd/es/table';
import type { MetallographicTest, JudgeResult } from '@/types';
import { mockApi } from '@/services/mock';
import { judgeMap, formatDateTime } from '@/utils/format';

const { Option } = Select;

const Metallographic: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<MetallographicTest[]>([]);
  const [filteredData, setFilteredData] = useState<MetallographicTest[]>([]);
  const [detailVisible, setDetailVisible] = useState(false);
  const [createVisible, setCreateVisible] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<MetallographicTest | null>(null);
  const [searchForm] = Form.useForm();
  const [createForm] = Form.useForm();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const result = await mockApi.getMetallographicTests();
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

  const handleViewDetail = (record: MetallographicTest) => {
    setCurrentRecord(record);
    setDetailVisible(true);
  };

  const handleCreate = () => {
    createForm.resetFields();
    setCreateVisible(true);
  };

  const handleCreateSubmit = async () => {
    try {
      const values = await createForm.validateFields();
      const newRecord: MetallographicTest = {
        id: `MT${Date.now()}`,
        furnaceBatchId: '',
        ...values,
        judge: 'qualified' as JudgeResult,
        testTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
      };
      const updatedData = [...data, newRecord];
      setData(updatedData);
      setFilteredData(updatedData);
      setCreateVisible(false);
      message.success('创建成功');
    } catch {
      message.error('请填写完整信息');
    }
  };

  const rowClassName = (record: MetallographicTest) => {
    if (record.judge === 'unqualified') {
      return 'bg-red-50';
    }
    if (record.judge === 'rework') {
      return 'bg-amber-50';
    }
    return '';
  };

  const columns: ColumnsType<MetallographicTest> = [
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
      title: '金相组织',
      dataIndex: 'structure',
      key: 'structure',
      ellipsis: true,
    },
    {
      title: '晶粒度',
      dataIndex: 'grainSize',
      key: 'grainSize',
      width: 100,
    },
    {
      title: '碳化物级别',
      dataIndex: 'carbideGrade',
      key: 'carbideGrade',
      width: 100,
    },
    {
      title: '残余奥氏体',
      dataIndex: 'retainedAustenite',
      key: 'retainedAustenite',
      width: 120,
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
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Button type="link" size="small" icon={<Eye size={14} />} onClick={() => handleViewDetail(record)}>
          查看详情
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Microscope size={24} className="text-blue-600" />
            金相检测
          </h1>
          <p className="text-sm text-slate-500 mt-1">热处理后金相组织分析与检验记录管理</p>
        </div>
        <Button type="primary" icon={<Plus size={16} />} onClick={handleCreate}>
          新建检测记录
        </Button>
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
        title="金相检测详情"
        open={detailVisible}
        width={900}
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
              <Descriptions.Item label="金相组织">{currentRecord.structure}</Descriptions.Item>
              <Descriptions.Item label="晶粒度">{currentRecord.grainSize}</Descriptions.Item>
              <Descriptions.Item label="碳化物级别">{currentRecord.carbideGrade}</Descriptions.Item>
              <Descriptions.Item label="残余奥氏体">{currentRecord.retainedAustenite}</Descriptions.Item>
              <Descriptions.Item label="判定结果">
                <Tag color={judgeMap[currentRecord.judge].color} className="m-0">
                  {judgeMap[currentRecord.judge].label}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="检验员">{currentRecord.inspector}</Descriptions.Item>
              <Descriptions.Item label="检验时间" span={2}>{formatDateTime(currentRecord.testTime)}</Descriptions.Item>
              {currentRecord.remark && (
                <Descriptions.Item label="备注" span={2}>{currentRecord.remark}</Descriptions.Item>
              )}
            </Descriptions>

            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-3">金相图谱对比</h4>
              <Row gutter={16}>
                <Col span={12}>
                  <div className="border border-slate-200 rounded-lg p-4">
                    <div className="text-center text-sm text-slate-500 mb-2">标准图谱</div>
                    <div className="aspect-square bg-slate-100 rounded flex items-center justify-center border-2 border-dashed border-slate-300">
                      <div className="text-center">
                        <Microscope size={48} className="text-slate-400 mx-auto mb-2" />
                        <p className="text-sm text-slate-500">标准金相组织图谱</p>
                        <p className="text-xs text-slate-400 mt-1">回火马氏体 500×</p>
                      </div>
                    </div>
                  </div>
                </Col>
                <Col span={12}>
                  <div className="border border-slate-200 rounded-lg p-4">
                    <div className="text-center text-sm text-slate-500 mb-2">检测结果</div>
                    <div className="aspect-square bg-slate-100 rounded flex items-center justify-center border-2 border-dashed border-slate-300">
                      <div className="text-center">
                        <Microscope size={48} className="text-blue-400 mx-auto mb-2" />
                        <p className="text-sm text-slate-500">本次检测金相图片</p>
                        <p className="text-xs text-slate-400 mt-1">500× 放大倍率</p>
                      </div>
                    </div>
                  </div>
                </Col>
              </Row>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        title="新建金相检测记录"
        open={createVisible}
        width={600}
        onCancel={() => setCreateVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setCreateVisible(false)}>取消</Button>,
          <Button key="submit" type="primary" onClick={handleCreateSubmit}>保存</Button>,
        ]}
      >
        <Form form={createForm} layout="vertical">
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
          <Form.Item name="structure" label="金相组织" rules={[{ required: true, message: '请输入金相组织' }]}>
            <Input placeholder="例如：回火马氏体+残余奥氏体" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="grainSize" label="晶粒度" rules={[{ required: true, message: '请输入晶粒度' }]}>
                <Input placeholder="例如：7-8级" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="carbideGrade" label="碳化物级别" rules={[{ required: true, message: '请输入碳化物级别' }]}>
                <Input placeholder="例如：2级" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="retainedAustenite" label="残余奥氏体" rules={[{ required: true, message: '请输入残余奥氏体' }]}>
                <Input placeholder="例如：≤5%" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="inspector" label="检验员" rules={[{ required: true, message: '请输入检验员' }]}>
            <Input placeholder="请输入检验员姓名" />
          </Form.Item>
          <Form.Item name="remark" label="备注">
            <Input.TextArea rows={3} placeholder="请输入备注信息" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Metallographic;
