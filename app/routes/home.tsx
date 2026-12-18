import { cn } from 'cn';
import {
  ActivityIcon,
  ArrowDownRightIcon,
  ArrowUpRightIcon,
  CreditCardIcon,
  DollarSignIcon,
  TrendingUpIcon,
  UsersIcon,
} from 'lucide-react';
import { useId, useMemo, useState } from 'react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export const handle = { name: '首页' };

type Trend = 'up' | 'down';
type TimeRange = 'week' | 'month' | 'year';
type ProductSortKey = 'revenue' | 'progress';

type StatItem = {
  title: string;
  value: string;
  change: string;
  trend: Trend;
  icon: typeof DollarSignIcon;
  spark: number[];
};

type RevenuePoint = {
  label: string;
  value: number;
};

type ChannelItem = {
  label: string;
  value: number;
  color: string;
};

type RangeDataset = {
  label: string;
  subtitle: string;
  compareLabel: string;
  trendDescription: string;
  stats: StatItem[];
  revenue: RevenuePoint[];
  channels: ChannelItem[];
};

const TIME_RANGE_OPTIONS: { value: TimeRange; label: string }[] = [
  { value: 'week', label: '本周' },
  { value: 'month', label: '本月' },
  { value: 'year', label: '本年' },
];

const PRODUCT_SORT_OPTIONS: { value: ProductSortKey; label: string }[] = [
  { value: 'revenue', label: '按营收' },
  { value: 'progress', label: '按进度' },
];

/** 按统计周期组织的仪表盘演示数据 */
const DASHBOARD_DATA: Record<TimeRange, RangeDataset> = {
  week: {
    label: '本周',
    subtitle: '欢迎回来，这里是本周业务概览。',
    compareLabel: '较上周',
    trendDescription: '本周每日收入明细（单位：元）',
    stats: [
      {
        title: '总收入',
        value: '¥11,840.50',
        change: '+12.4%',
        trend: 'up',
        icon: DollarSignIcon,
        spark: [1100, 1420, 1280, 1690, 1850, 2120, 2380],
      },
      {
        title: '订阅数',
        value: '+612',
        change: '+18.6%',
        trend: 'up',
        icon: UsersIcon,
        spark: [64, 72, 78, 86, 94, 102, 116],
      },
      {
        title: '销量',
        value: '+3,184',
        change: '+9.2%',
        trend: 'up',
        icon: CreditCardIcon,
        spark: [390, 420, 410, 460, 480, 504, 520],
      },
      {
        title: '活跃用户',
        value: '+648',
        change: '+6.1%',
        trend: 'up',
        icon: ActivityIcon,
        spark: [82, 86, 84, 92, 96, 101, 107],
      },
    ],
    revenue: [
      { label: '周一', value: 1240 },
      { label: '周二', value: 1580 },
      { label: '周三', value: 1410 },
      { label: '周四', value: 1890 },
      { label: '周五', value: 2150 },
      { label: '周六', value: 1960 },
      { label: '周日', value: 1610 },
    ],
    channels: [
      { label: '自然搜索', value: 34, color: '#3b82f6' },
      { label: '社交媒体', value: 31, color: '#10b981' },
      { label: '直接访问', value: 20, color: '#f59e0b' },
      { label: '邮件', value: 9, color: '#ef4444' },
      { label: '其他', value: 6, color: '#64748b' },
    ],
  },
  month: {
    label: '本月',
    subtitle: '欢迎回来，这里是本月业务概览。',
    compareLabel: '较上月',
    trendDescription: '本月各时段收入明细（单位：元）',
    stats: [
      {
        title: '总收入',
        value: '¥45,231.89',
        change: '+20.1%',
        trend: 'up',
        icon: DollarSignIcon,
        spark: [12, 18, 14, 22, 19, 28, 26, 32, 30, 38, 34, 42],
      },
      {
        title: '订阅数',
        value: '+2,350',
        change: '+180.1%',
        trend: 'up',
        icon: UsersIcon,
        spark: [8, 10, 9, 14, 18, 16, 22, 20, 26, 24, 30, 34],
      },
      {
        title: '销量',
        value: '+12,234',
        change: '+19%',
        trend: 'up',
        icon: CreditCardIcon,
        spark: [20, 22, 18, 24, 21, 26, 23, 28, 25, 30, 27, 32],
      },
      {
        title: '活跃用户',
        value: '+573',
        change: '-4.3%',
        trend: 'down',
        icon: ActivityIcon,
        spark: [30, 28, 32, 26, 29, 24, 27, 22, 25, 20, 23, 18],
      },
    ],
    revenue: [
      { label: '1-3日', value: 3120 },
      { label: '4-6日', value: 3890 },
      { label: '7-9日', value: 4520 },
      { label: '10-12日', value: 3480 },
      { label: '13-15日', value: 4960 },
      { label: '16-18日', value: 4210 },
      { label: '19-21日', value: 5340 },
      { label: '22-24日', value: 4860 },
      { label: '25-27日', value: 5720 },
      { label: '28-30日', value: 5130 },
    ],
    channels: [
      { label: '自然搜索', value: 38, color: '#3b82f6' },
      { label: '社交媒体', value: 27, color: '#10b981' },
      { label: '直接访问', value: 18, color: '#f59e0b' },
      { label: '邮件', value: 11, color: '#ef4444' },
      { label: '其他', value: 6, color: '#64748b' },
    ],
  },
  year: {
    label: '本年',
    subtitle: '欢迎回来，这里是本年业务概览。',
    compareLabel: '较去年',
    trendDescription: '过去 12 个月的月度收入（单位：元）',
    stats: [
      {
        title: '总收入',
        value: '¥528,640.00',
        change: '+34.8%',
        trend: 'up',
        icon: DollarSignIcon,
        spark: [24, 28, 35, 31, 38, 34, 46, 42, 54, 51, 62, 58],
      },
      {
        title: '订阅数',
        value: '+26,480',
        change: '+62.5%',
        trend: 'up',
        icon: UsersIcon,
        spark: [15, 19, 22, 24, 29, 32, 36, 40, 45, 49, 55, 61],
      },
      {
        title: '销量',
        value: '+148,920',
        change: '+28.3%',
        trend: 'up',
        icon: CreditCardIcon,
        spark: [30, 34, 32, 38, 42, 40, 48, 52, 50, 56, 61, 64],
      },
      {
        title: '活跃用户',
        value: '+6,842',
        change: '+14.2%',
        trend: 'up',
        icon: ActivityIcon,
        spark: [42, 44, 43, 46, 49, 51, 50, 54, 57, 59, 62, 65],
      },
    ],
    revenue: [
      { label: '1月', value: 28900 },
      { label: '2月', value: 33900 },
      { label: '3月', value: 44900 },
      { label: '4月', value: 31200 },
      { label: '5月', value: 39800 },
      { label: '6月', value: 36400 },
      { label: '7月', value: 49300 },
      { label: '8月', value: 45200 },
      { label: '9月', value: 54800 },
      { label: '10月', value: 51600 },
      { label: '11月', value: 62400 },
      { label: '12月', value: 50240 },
    ],
    channels: [
      { label: '自然搜索', value: 42, color: '#3b82f6' },
      { label: '社交媒体', value: 24, color: '#10b981' },
      { label: '直接访问', value: 19, color: '#f59e0b' },
      { label: '邮件', value: 10, color: '#ef4444' },
      { label: '其他', value: 5, color: '#64748b' },
    ],
  },
};

const recentSales = [
  { id: 's1', name: '张三', email: 'zhangsan@example.com', amount: '+¥1,999.00' },
  { id: 's2', name: '李四', email: 'lisi@example.com', amount: '+¥39.00' },
  { id: 's3', name: '王五', email: 'wangwu@example.com', amount: '+¥299.00' },
  { id: 's4', name: '赵六', email: 'zhaoliu@example.com', amount: '+¥99.00' },
  { id: 's5', name: '孙七', email: 'sunqi@example.com', amount: '+¥39.00' },
];

const topProducts = [
  { name: 'Pro 年度套餐', sold: 1284, total: 1500, revenue: 256800 },
  { name: '团队版（10 席）', sold: 932, total: 1200, revenue: 186400 },
  { name: '基础订阅', sold: 2176, total: 2500, revenue: 108800 },
  { name: '企业版定制', sold: 48, total: 60, revenue: 480000 },
  { name: '增值服务包', sold: 684, total: 1000, revenue: 68400 },
];

const teamGoals = [
  { label: '新签客户', current: 128, target: 200, unit: '家' },
  { label: 'GMV', current: 90, target: 120, unit: '万' },
  { label: 'NPS 分数', current: 80, target: 80, unit: '' },
];

const currencyFormatter = new Intl.NumberFormat('zh-CN');

function formatCurrency(value: number) {
  return `¥${currencyFormatter.format(value)}`;
}

function isTimeRange(value: unknown): value is TimeRange {
  return value === 'week' || value === 'month' || value === 'year';
}

function isProductSortKey(value: unknown): value is ProductSortKey {
  return value === 'revenue' || value === 'progress';
}

function progressColor(pct: number) {
  if (pct >= 85) return 'bg-emerald-500';
  if (pct >= 70) return 'bg-blue-500';
  if (pct >= 55) return 'bg-amber-500';
  return 'bg-rose-500';
}

function Sparkline({ data, trend }: { data: number[]; trend: Trend }) {
  const areaId = useId();
  const w = 120;
  const h = 36;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const step = w / (data.length - 1);
  const points = data
    .map((v, i) => `${i * step},${h - ((v - min) / range) * (h - 4) - 2}`)
    .join(' ');
  const lastY = h - ((data[data.length - 1] - min) / range) * (h - 4) - 2;
  const color = trend === 'up' ? 'text-emerald-500' : 'text-rose-500';

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className={color} aria-hidden="true">
      <defs>
        <linearGradient id={areaId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.3" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${h} ${points} ${w},${h}`} fill={`url(#${areaId})`} />
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={w} cy={lastY} r="2" fill="currentColor" />
    </svg>
  );
}

function BarChart({ data }: { data: RevenuePoint[] }) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="flex h-65 w-full items-end gap-2 pt-4">
      {data.map((d) => {
        const h = (d.value / max) * 100;
        return (
          <div key={d.label} className="group flex h-full flex-1 flex-col items-center gap-2">
            <div className="flex w-full flex-1 items-end">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <div
                      tabIndex={0}
                      aria-label={`${d.label} 收入 ${formatCurrency(d.value)}`}
                      className="w-full cursor-default rounded-t-sm bg-blue-400 transition-[height,background-color] duration-300 outline-none hover:bg-blue-500 focus-visible:bg-blue-500 focus-visible:ring-2 focus-visible:ring-ring"
                      style={{ height: `${h}%` }}
                    />
                  }
                />
                <TooltipContent>
                  <span className="tabular-nums">
                    {d.label}：{formatCurrency(d.value)}
                  </span>
                </TooltipContent>
              </Tooltip>
            </div>
            <span className="text-xs text-muted-foreground">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}

function DonutChart({ data }: { data: ChannelItem[] }) {
  const [activeLabel, setActiveLabel] = useState<string | null>(null);
  const total = data.reduce((s, d) => s + d.value, 0);
  const activeItem = data.find((d) => d.label === activeLabel) ?? null;

  const size = 160;
  const r = 64;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative size-40 shrink-0">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          onMouseLeave={() => setActiveLabel(null)}
        >
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--muted)" strokeWidth="16" />
          {data.map((d, index) => {
            const len = (d.value / total) * circumference;
            const offset =
              (data.slice(0, index).reduce((sum, item) => sum + item.value, 0) / total) *
              circumference;
            const isActive = activeItem?.label === d.label;
            const isDimmed = activeItem !== null && !isActive;

            return (
              <circle
                key={d.label}
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke={d.color}
                strokeWidth={isActive ? 19 : 16}
                strokeDasharray={`${len} ${circumference - len}`}
                strokeDashoffset={-offset}
                className={cn(
                  'cursor-pointer transition-[opacity,stroke-width] duration-200',
                  isDimmed && 'opacity-30',
                )}
                onMouseEnter={() => setActiveLabel(d.label)}
              />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-semibold tabular-nums">
            {activeItem ? `${activeItem.value}%` : `${total}%`}
          </span>
          <span className="max-w-22 truncate text-xs text-muted-foreground">
            {activeItem ? activeItem.label : '总占比'}
          </span>
        </div>
      </div>

      <div className="flex w-full flex-1 flex-col gap-1" onMouseLeave={() => setActiveLabel(null)}>
        {data.map((d) => {
          const isActive = activeItem?.label === d.label;
          return (
            <div
              key={d.label}
              onMouseEnter={() => setActiveLabel(d.label)}
              className={cn(
                'flex cursor-default items-center justify-between gap-3 rounded-md px-2 py-1.5 text-sm transition-colors',
                isActive && 'bg-muted/70',
              )}
            >
              <div className="flex items-center gap-2">
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: d.color }} />
                <span className={cn('text-muted-foreground', isActive && 'text-foreground')}>
                  {d.label}
                </span>
              </div>
              <span className="font-medium tabular-nums">{d.value}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Home() {
  const [range, setRange] = useState<TimeRange>('month');
  const [productSort, setProductSort] = useState<ProductSortKey>('revenue');

  const dataset = DASHBOARD_DATA[range];

  const sortedProducts = useMemo(() => {
    return topProducts.toSorted((a, b) => {
      if (productSort === 'revenue') {
        return b.revenue - a.revenue;
      }
      return b.sold / b.total - a.sold / a.total;
    });
  }, [productSort]);

  return (
    <div className="flex flex-col gap-4 p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-2xl font-bold tracking-tight">仪表盘</div>
          <div className="text-sm text-muted-foreground">{dataset.subtitle}</div>
        </div>
        <Tabs
          value={range}
          onValueChange={(value) => {
            if (isTimeRange(value)) setRange(value);
          }}
        >
          <TabsList aria-label="统计周期">
            {TIME_RANGE_OPTIONS.map((option) => (
              <TabsTrigger key={option.value} value={option.value} className="px-3">
                {option.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {dataset.stats.map((item) => {
          const Icon = item.icon;
          const TrendIcon = item.trend === 'up' ? ArrowUpRightIcon : ArrowDownRightIcon;
          return (
            <Card key={item.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{item.title}</CardTitle>
                <Icon className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between gap-2">
                  <div className="flex flex-col gap-1">
                    <div className="text-2xl font-bold tabular-nums">{item.value}</div>
                    <div className="flex items-center gap-1">
                      <Badge
                        variant={item.trend === 'up' ? 'secondary' : 'destructive'}
                        className="gap-0.5 tabular-nums"
                      >
                        <TrendIcon className="size-3" />
                        {item.change}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{dataset.compareLabel}</span>
                    </div>
                  </div>
                  <Sparkline data={item.spark} trend={item.trend} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>收入趋势</CardTitle>
            <CardDescription>{dataset.trendDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <BarChart data={dataset.revenue} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>最近成交</CardTitle>
            <CardDescription>本月新增了 265 笔订单</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4">
              {recentSales.map((s) => (
                <div key={s.id} className="flex items-center gap-4">
                  <Avatar>
                    <AvatarFallback>{s.name.slice(0, 1)}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-1 flex-col gap-0.5">
                    <span className="text-sm font-medium">{s.name}</span>
                    <span className="text-xs text-muted-foreground">{s.email}</span>
                  </div>
                  <span className="text-sm font-medium tabular-nums">{s.amount}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-7">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>流量来源</CardTitle>
            <CardDescription>{dataset.label}各渠道访问占比</CardDescription>
          </CardHeader>
          <CardContent>
            <DonutChart data={dataset.channels} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div className="flex flex-col gap-1.5">
              <CardTitle className="flex items-center gap-2">
                <TrendingUpIcon className="size-4" />
                热销商品
              </CardTitle>
              <CardDescription>本月 Top 5 商品销售情况</CardDescription>
            </div>
            <Tabs
              value={productSort}
              onValueChange={(value) => {
                if (isProductSortKey(value)) setProductSort(value);
              }}
            >
              <TabsList aria-label="热销商品排序">
                {PRODUCT_SORT_OPTIONS.map((option) => (
                  <TabsTrigger key={option.value} value={option.value} className="px-2.5 text-xs">
                    {option.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>商品名称</TableHead>
                  <TableHead>销售进度</TableHead>
                  <TableHead className="text-right">营收</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedProducts.map((p) => {
                  const pct = Math.round((p.sold / p.total) * 100);
                  return (
                    <TableRow key={p.name}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-28 overflow-hidden rounded-full bg-muted">
                            <div
                              className={cn(
                                'h-full rounded-full transition-all',
                                progressColor(pct),
                              )}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground tabular-nums">
                            {p.sold}/{p.total}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {formatCurrency(p.revenue)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>团队目标</CardTitle>
          <CardDescription>本季度关键指标进度</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            {teamGoals.map((g) => {
              const pct = Math.round((g.current / g.target) * 100);
              return (
                <div key={g.label} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">{g.label}</span>
                    <span className="text-sm font-medium tabular-nums">{pct}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn('h-full rounded-full', progressColor(pct))}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
                    <span className="font-medium text-foreground">
                      {g.current}
                      {g.unit}
                    </span>
                    <Separator orientation="vertical" className="h-3" />
                    <span>
                      目标 {g.target}
                      {g.unit}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
