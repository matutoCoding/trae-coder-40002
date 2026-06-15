import React, { useState } from 'react';
import { Layout, Menu, Avatar, Dropdown, Badge, Button } from 'antd';
import type { MenuProps } from 'antd';
import {
  LayoutDashboard,
  FileText,
  CalendarClock,
  Flame,
  ThermometerSun,
  Microscope,
  Gauge,
  Ruler,
  Search,
  Bell,
  PanelLeftClose,
  PanelLeftOpen,
  User,
  Settings,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppStore } from '@/store';

const { Header, Sider, Content } = Layout;

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { collapsed, setCollapsed, currentUser } = useAppStore();

  const menuItems: MenuProps['items'] = [
    {
      key: '/dashboard',
      icon: <LayoutDashboard size={18} />,
      label: '首页仪表板',
      onClick: () => navigate('/dashboard'),
    },
    {
      key: '/process-card',
      icon: <FileText size={18} />,
      label: '工艺卡片管理',
      onClick: () => navigate('/process-card'),
    },
    {
      key: '/furnace-plan',
      icon: <CalendarClock size={18} />,
      label: '装炉排产管理',
      onClick: () => navigate('/furnace-plan'),
    },
    {
      key: '/carburizing',
      icon: <Flame size={18} />,
      label: '渗碳淬火记录',
      onClick: () => navigate('/carburizing'),
    },
    {
      key: '/tempering',
      icon: <ThermometerSun size={18} />,
      label: '回火处理记录',
      onClick: () => navigate('/tempering'),
    },
    {
      key: '/metallographic',
      icon: <Microscope size={18} />,
      label: '金相检测管理',
      onClick: () => navigate('/metallographic'),
    },
    {
      key: '/hardness',
      icon: <Gauge size={18} />,
      label: '硬度检验管理',
      onClick: () => navigate('/hardness'),
    },
    {
      key: '/deformation',
      icon: <Ruler size={18} />,
      label: '变形矫正管理',
      onClick: () => navigate('/deformation'),
    },
    {
      key: '/traceability',
      icon: <Search size={18} />,
      label: '炉次质量追溯',
      onClick: () => navigate('/traceability'),
    },
  ];

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <User size={16} />,
      label: '个人中心',
    },
    {
      key: 'settings',
      icon: <Settings size={16} />,
      label: '系统设置',
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogOut size={16} />,
      label: '退出登录',
    },
  ];

  const selectedKey = location.pathname.startsWith('/process-card')
    ? '/process-card'
    : location.pathname.startsWith('/carburizing')
      ? '/carburizing'
      : location.pathname.startsWith('/tempering')
        ? '/tempering'
        : location.pathname.startsWith('/metallographic')
          ? '/metallographic'
          : location.pathname.startsWith('/hardness')
            ? '/hardness'
            : location.pathname.startsWith('/deformation')
              ? '/deformation'
              : location.pathname.startsWith('/traceability')
                ? '/traceability'
                : location.pathname;

  return (
    <Layout className="h-screen">
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={240}
        className="border-r border-slate-800"
      >
        <div className="h-16 flex items-center justify-center border-b border-slate-700/50">
          {collapsed ? (
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
              <Flame size={20} className="text-white" />
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                <Flame size={20} className="text-white" />
              </div>
              <div>
                <div className="text-white font-bold text-sm">热处理管理系统</div>
                <div className="text-slate-400 text-xs">渗碳淬火业务平台</div>
              </div>
            </div>
          )}
        </div>

        <div className="py-3">
          {!collapsed && (
            <div className="px-4 py-2 mb-2">
              <span className="text-xs text-slate-500 uppercase tracking-wider">功能模块</span>
            </div>
          )}
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[selectedKey]}
            items={menuItems}
            className="border-none"
          />
        </div>
      </Sider>

      <Layout>
        <Header className="bg-white border-b border-slate-200 px-6 flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <Button
              type="text"
              icon={collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
              onClick={() => setCollapsed(!collapsed)}
              className="w-10 h-10 flex items-center justify-center"
            />
            <div className="h-6 w-px bg-slate-200" />
            <div className="text-sm text-slate-500">
              今天是 <span className="text-slate-700 font-medium">2024年6月15日 星期六</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Badge count={3} size="small" offset={[-2, 2]}>
              <Button type="text" className="relative w-10 h-10 flex items-center justify-center">
                <Bell size={18} className="text-slate-600" />
              </Button>
            </Badge>

            <div className="h-6 w-px bg-slate-200" />

            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <div className="flex items-center gap-3 cursor-pointer hover:bg-slate-50 px-3 py-1.5 rounded-lg transition-colors">
                <Avatar
                  size={32}
                  className="bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center"
                >
                  <span className="text-sm font-medium">{currentUser.name.charAt(0)}</span>
                </Avatar>
                <div className="hidden md:block">
                  <div className="text-sm font-medium text-slate-700">{currentUser.name}</div>
                  <div className="text-xs text-slate-500">{currentUser.role}</div>
                </div>
                <ChevronDown size={14} className="text-slate-400 hidden md:block" />
              </div>
            </Dropdown>
          </div>
        </Header>

        <Content className="m-0 overflow-auto">
          <div className="p-6 min-h-full">{children}</div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
