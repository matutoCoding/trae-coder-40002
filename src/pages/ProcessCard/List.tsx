import React, { useEffect, useState, useMemo } from 'react';
import { Table, Input, Select, Button, Tag, Space, Card, Row, Col, message, Popconfirm } from 'antd';
import { Search, Plus, Eye, Edit2, Trash2, FileText, Filter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { ProcessCard, ProcessCardStatus } from '@/types';
import { mockApi } from '@/services/mock';
import { processCardStatusMap, formatDateTime, formatTemp, formatTime } from '@/utils/format';

const { Search: SearchInput } = Input;
const { Option } = Select;

const ProcessCardList: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<ProcessCard[]>([]);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProcessCardStatus | undefined>();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const cards = await mockApi.getProcessCards();
      setData(cards);
      setLoading(false);
    };
    fetchData();
  }, []);

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchSearch =
        !searchText ||
        item.cardNo.toLowerCase().includes(searchText.toLowerCase()) ||
        item.partName.toLowerCase().includes(searchText.toLowerCase()) ||
        item.material.toLowerCase().includes(searchText.toLowerCase());
      const matchStatus = !statusFilter || item.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [data, searchText, statusFilter]);

  const handleDelete = (id: string) => {
    setData((prev) => prev.filter((item) => item.id !== id));
    message.success('工艺卡删除成功');
  };

  const handleReset = () => {
    setSearchText('');
    setStatusFilter(undefined);
  };

  const columns = [
    {
      title: '工艺卡编号',
      dataIndex: 'cardNo',
      key: 'cardNo',
      width: 140,
      render: (v: string) => <span className="font-medium text-slate-800 numbers-font">{v}</span>,
    },
    {
      title: '零件名称',
      dataIndex: 'partName',
      key: 'partName',
      width: 120,
    },
    {
      title: '材料牌号',
      dataIndex: 'material',
      key: 'material',
      width: 110,
    },
    {
      title: '渗碳温度',
      dataIndex: 'carburizingTemp',
      key: 'carburizingTemp',
      width: 110,
      render: (v: number) => <span className="numbers-font">{formatTemp(v)}</span>,
    },
    {
      title: '淬火温度',
      dataIndex: 'quenchingTemp',
      key: 'quenchingTemp',
      width: 110,
      render: (v: number) => <span className="numbers-font">{formatTemp(v)}</span>,
    },
    {
      title: '回火温度',
      dataIndex: 'temperingTemp',
      key: 'temperingTemp',
      width: 110,
      render: (v: number) => <span className="numbers-font">{formatTemp(v)}</span>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 90,
      render: (status: ProcessCard['status']) => {
        const s = processCardStatusMap[status];
        return (
          <Tag color={s.color as any} className="m-0">
            {s.label}
          </Tag>
        );
      },
    },
    {
      title: '版本',
      dataIndex: 'version',
      key: 'version',
      width: 80,
      render: (v: string) => <span className="numbers-font">{v}</span>,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 160,
      render: (v: string) => formatDateTime(v),
    },
    {
      title: '操作',
      key: 'action',
      width: 160,
      fixed: 'right' as const,
      render: (_: any, record: ProcessCard) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<Eye size={14} />}
            onClick={() => navigate(`/process-card/${record.id}`)}
          >
            查看
          </Button>
          <Button
            type="link"
            size="small"
            icon={<Edit2 size={14} />}
            onClick={() => message.info('编辑功能开发中')}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除"
            description="确定要删除该工艺卡吗？此操作不可恢复。"
            onConfirm={() => handleDelete(record.id)}
            okText="确认"
            cancelText="取消"
          >
            <Button type="link" size="small" danger icon={<Trash2 size={14} />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">工艺卡片管理</h1>
          <p className="text-sm text-slate-500 mt-1">管理热处理工艺参数卡片，支持新建、编辑、查询和版本管理</p>
        </div>
        <Button
          type="primary"
          size="large"
          icon={<Plus size={18} />}
          onClick={() => message.info('新建工艺卡功能开发中')}
        >
          新建工艺卡
        </Button>
      </div>

      <Card className="border-0 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Filter size={16} className="text-slate-500" />
          <span className="text-sm font-medium text-slate-700">筛选条件</span>
        </div>
        <Row gutter={16} align="middle">
          <Col xs={24} sm={12} md={8} lg={6}>
            <SearchInput
              placeholder="搜索工艺卡编号、零件名称、材料牌号"
              allowClear
              enterButton={<Search size={16} />}
              size="middle"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onSearch={(value) => setSearchText(value)}
            />
          </Col>
          <Col xs={24} sm={12} md={6} lg={4}>
            <Select
              placeholder="状态筛选"
              allowClear
              size="middle"
              className="w-full"
              value={statusFilter}
              onChange={(value) => setStatusFilter(value)}
            >
              <Option value="draft">草稿</Option>
              <Option value="approved">已审核</Option>
              <Option value="released">已发布</Option>
              <Option value="obsolete">已作废</Option>
            </Select>
          </Col>
          <Col xs={24} sm={24} md={10} lg={14}>
            <Space>
              <Button onClick={handleReset}>重置</Button>
              <span className="text-sm text-slate-500">
                共 <span className="font-medium text-slate-700 numbers-font">{filteredData.length}</span> 条记录
              </span>
            </Space>
          </Col>
        </Row>
      </Card>

      <Card className="border-0 shadow-sm" bodyStyle={{ padding: 0 }}>
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText size={18} className="text-blue-600" />
            <span className="font-semibold text-slate-800">工艺卡列表</span>
          </div>
        </div>
        <Table
          loading={loading}
          columns={columns}
          dataSource={filteredData}
          rowKey="id"
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
            pageSize: 10,
          }}
          scroll={{ x: 1200 }}
        />
      </Card>
    </div>
  );
};

export default ProcessCardList;
