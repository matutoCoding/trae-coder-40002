import type { FurnaceBatchStatus, ProcessCardStatus, JudgeResult } from '@/types';

export const statusMap: Record<FurnaceBatchStatus, { label: string; color: string }> = {
  pending: { label: '待排产', color: 'default' },
  carburizing: { label: '渗碳中', color: 'processing' },
  quenching: { label: '淬火中', color: 'warning' },
  tempering: { label: '回火中', color: 'processing' },
  testing: { label: '检测中', color: 'warning' },
  completed: { label: '已完成', color: 'success' },
};

export const processCardStatusMap: Record<ProcessCardStatus, { label: string; color: string }> = {
  draft: { label: '草稿', color: 'default' },
  approved: { label: '已审核', color: 'processing' },
  released: { label: '已发布', color: 'success' },
  obsolete: { label: '已作废', color: 'error' },
};

export const judgeMap: Record<JudgeResult, { label: string; color: string }> = {
  qualified: { label: '合格', color: 'success' },
  unqualified: { label: '不合格', color: 'error' },
  rework: { label: '返工', color: 'warning' },
};

export const formatDateTime = (date: string): string => {
  if (!date) return '-';
  return date;
};

export const formatDate = (date: string): string => {
  if (!date) return '-';
  return date.split(' ')[0];
};

export const formatNumber = (num: number, decimals: number = 2): string => {
  return num.toFixed(decimals);
};

export const formatTemp = (temp: number): string => {
  return `${temp}℃`;
};

export const formatTime = (hours: number): string => {
  return `${hours}h`;
};

export const formatDepth = (depth: number): string => {
  return `${depth.toFixed(2)}mm`;
};

export const formatHardness = (hrc: number): string => {
  return `HRC ${hrc.toFixed(1)}`;
};
