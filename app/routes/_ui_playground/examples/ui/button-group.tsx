import {
  AlertTriangleIcon,
  ArchiveIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  AudioLinesIcon,
  BotIcon,
  CalendarPlusIcon,
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  CopyIcon,
  ListFilterIcon,
  MailCheckIcon,
  MinusIcon,
  MoreHorizontalIcon,
  PlusIcon,
  SearchIcon,
  ShareIcon,
  TagIcon,
  Trash2Icon,
  TrashIcon,
  UserRoundXIcon,
  VolumeOffIcon,
} from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from '@/components/ui/button-group';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import { ExampleCard } from '../../components/example-card';

function ButtonGroupOrientationExample() {
  return (
    <ButtonGroup orientation="vertical" aria-label="媒体控制" className="h-fit">
      <Button variant="outline" size="icon">
        <PlusIcon />
      </Button>
      <Button variant="outline" size="icon">
        <MinusIcon />
      </Button>
    </ButtonGroup>
  );
}

function ButtonGroupSizeExample() {
  return (
    <div className="flex flex-col items-start gap-8">
      <ButtonGroup>
        <Button variant="outline" size="sm">
          小
        </Button>
        <Button variant="outline" size="sm">
          按钮
        </Button>
        <Button variant="outline" size="sm">
          分组
        </Button>
        <Button variant="outline" size="icon-sm">
          <PlusIcon />
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="outline">默认</Button>
        <Button variant="outline">按钮</Button>
        <Button variant="outline">分组</Button>
        <Button variant="outline" size="icon">
          <PlusIcon />
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="outline" size="lg">
          大
        </Button>
        <Button variant="outline" size="lg">
          按钮
        </Button>
        <Button variant="outline" size="lg">
          分组
        </Button>
        <Button variant="outline" size="icon-lg">
          <PlusIcon />
        </Button>
      </ButtonGroup>
    </div>
  );
}

function ButtonGroupNestedExample() {
  return (
    <ButtonGroup>
      <ButtonGroup>
        <Button variant="outline" size="icon">
          <PlusIcon />
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <InputGroup>
          <InputGroupInput placeholder="发送消息…" />
          <Tooltip>
            <TooltipTrigger render={<InputGroupAddon align="inline-end" />}>
              <AudioLinesIcon />
            </TooltipTrigger>
            <TooltipContent>语音模式</TooltipContent>
          </Tooltip>
        </InputGroup>
      </ButtonGroup>
    </ButtonGroup>
  );
}

function ButtonGroupSeparatorExample() {
  return (
    <ButtonGroup>
      <Button variant="secondary" size="sm">
        复制
      </Button>
      <ButtonGroupSeparator />
      <Button variant="secondary" size="sm">
        粘贴
      </Button>
    </ButtonGroup>
  );
}

function ButtonGroupInputExample() {
  return (
    <ButtonGroup>
      <Input placeholder="搜索…" />
      <Button variant="outline" aria-label="搜索">
        <SearchIcon />
      </Button>
    </ButtonGroup>
  );
}

function ButtonGroupButtonGroupTextExample() {
  return (
    <ButtonGroup>
      <ButtonGroupText render={<Label htmlFor="button-group-buttongrouptext-name" />}>
        文本
      </ButtonGroupText>
      <Input placeholder="在此输入内容…" id="button-group-buttongrouptext-name" />
    </ButtonGroup>
  );
}

function ButtonGroupDemoExample() {
  const [label, setLabel] = React.useState('personal');

  return (
    <ButtonGroup>
      <ButtonGroup className="hidden sm:flex">
        <Button variant="outline" size="icon" aria-label="返回">
          <ArrowLeftIcon />
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="outline">归档</Button>
        <Button variant="outline">举报</Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="outline">延后</Button>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="outline" size="icon" aria-label="更多操作" />}
          >
            <MoreHorizontalIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <MailCheckIcon />
                标记为已读
              </DropdownMenuItem>
              <DropdownMenuItem>
                <ArchiveIcon />
                归档
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <ClockIcon />
                延后提醒
              </DropdownMenuItem>
              <DropdownMenuItem>
                <CalendarPlusIcon />
                添加到日历
              </DropdownMenuItem>
              <DropdownMenuItem>
                <ListFilterIcon />
                添加到列表
              </DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <TagIcon />
                  添加标签…
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuRadioGroup value={label} onValueChange={setLabel}>
                    <DropdownMenuRadioItem value="personal">个人</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="work">工作</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="other">其他</DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem variant="destructive">
                <Trash2Icon />
                移至回收站
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </ButtonGroup>
    </ButtonGroup>
  );
}

function ButtonGroupSplitExample() {
  return (
    <ButtonGroup>
      <Button variant="secondary">按钮</Button>
      <ButtonGroupSeparator />
      <Button size="icon" variant="secondary" aria-label="新增">
        <PlusIcon />
      </Button>
    </ButtonGroup>
  );
}

function ButtonGroupInputGroupExample() {
  const [voiceEnabled, setVoiceEnabled] = React.useState(false);

  return (
    <ButtonGroup className="[--radius:9999rem]">
      <ButtonGroup>
        <Button variant="outline" size="icon" aria-label="添加附件">
          <PlusIcon />
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <InputGroup>
          <InputGroupInput
            placeholder={voiceEnabled ? '录制并发送语音…' : '发送消息…'}
            disabled={voiceEnabled}
          />
          <InputGroupAddon align="inline-end">
            <Tooltip>
              <TooltipTrigger
                render={
                  <InputGroupButton
                    onClick={() => setVoiceEnabled(!voiceEnabled)}
                    size="icon-xs"
                    data-active={voiceEnabled}
                    className="data-[active=true]:bg-orange-100 data-[active=true]:text-orange-700 dark:data-[active=true]:bg-orange-800 dark:data-[active=true]:text-orange-100"
                    aria-pressed={voiceEnabled}
                  />
                }
              >
                <AudioLinesIcon />
              </TooltipTrigger>
              <TooltipContent>语音模式</TooltipContent>
            </Tooltip>
          </InputGroupAddon>
        </InputGroup>
      </ButtonGroup>
    </ButtonGroup>
  );
}

function ButtonGroupDropdownExample() {
  return (
    <ButtonGroup>
      <Button variant="outline">关注</Button>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="outline" className="pl-2!" aria-label="展开菜单" />}
        >
          <ChevronDownIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuGroup>
            <DropdownMenuItem>
              <VolumeOffIcon />
              免打扰会话
            </DropdownMenuItem>
            <DropdownMenuItem>
              <CheckIcon />
              标记为已读
            </DropdownMenuItem>
            <DropdownMenuItem>
              <AlertTriangleIcon />
              举报会话
            </DropdownMenuItem>
            <DropdownMenuItem>
              <UserRoundXIcon />
              屏蔽用户
            </DropdownMenuItem>
            <DropdownMenuItem>
              <ShareIcon />
              分享会话
            </DropdownMenuItem>
            <DropdownMenuItem>
              <CopyIcon />
              复制会话
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem variant="destructive">
              <TrashIcon />
              删除会话
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  );
}

const CURRENCIES = [
  { label: '人民币', value: '¥' },
  { label: '美元', value: '$' },
  { label: '欧元', value: '€' },
  { label: '英镑', value: '£' },
];

function ButtonGroupSelectExample() {
  const [currency, setCurrency] = React.useState('¥');

  return (
    <ButtonGroup>
      <ButtonGroup>
        <Select
          items={CURRENCIES}
          value={currency}
          onValueChange={(value) => {
            if (value) {
              setCurrency(value);
            }
          }}
        >
          <SelectTrigger className="font-mono">{currency}</SelectTrigger>
          <SelectContent alignItemWithTrigger={false} align="start">
            <SelectGroup>
              {CURRENCIES.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.value} <span className="text-muted-foreground">{item.label}</span>
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Input placeholder="10.00" pattern="[0-9]*" />
      </ButtonGroup>
      <ButtonGroup>
        <Button aria-label="发送" size="icon" variant="outline">
          <ArrowRightIcon />
        </Button>
      </ButtonGroup>
    </ButtonGroup>
  );
}

function ButtonGroupPopoverExample() {
  return (
    <ButtonGroup>
      <Button variant="outline">
        <BotIcon />
        智能助手
      </Button>
      <Popover>
        <PopoverTrigger render={<Button variant="outline" size="icon" aria-label="打开气泡面板" />}>
          <ChevronDownIcon />
        </PopoverTrigger>
        <PopoverContent align="end" className="rounded-xl text-sm">
          <PopoverHeader>
            <PopoverTitle>使用智能助手发起新任务</PopoverTitle>
            <PopoverDescription>用自然语言描述您需要处理的任务。</PopoverDescription>
          </PopoverHeader>
          <Field>
            <FieldLabel htmlFor="button-group-popover-task" className="sr-only">
              任务描述
            </FieldLabel>
            <Textarea
              id="button-group-popover-task"
              placeholder="我需要处理…"
              className="resize-none"
            />
            <FieldDescription>智能助手将创建一条待审核的变更请求。</FieldDescription>
          </Field>
        </PopoverContent>
      </Popover>
    </ButtonGroup>
  );
}

export default function ButtonGroupExamples() {
  return (
    <div className="space-y-6">
      <ExampleCard id="demo" title="总览">
        <ButtonGroupDemoExample />
      </ExampleCard>
      <ExampleCard id="orientation" title="方向">
        <ButtonGroupOrientationExample />
      </ExampleCard>
      <ExampleCard id="size" title="尺寸">
        <ButtonGroupSizeExample />
      </ExampleCard>
      <ExampleCard id="nested" title="嵌套分组">
        <ButtonGroupNestedExample />
      </ExampleCard>
      <ExampleCard id="separator" title="分隔符">
        <ButtonGroupSeparatorExample />
      </ExampleCard>
      <ExampleCard id="split" title="拆分按钮">
        <ButtonGroupSplitExample />
      </ExampleCard>
      <ExampleCard id="input" title="输入框">
        <ButtonGroupInputExample />
      </ExampleCard>
      <ExampleCard id="input-group" title="输入框组合">
        <ButtonGroupInputGroupExample />
      </ExampleCard>
      <ExampleCard id="dropdown" title="下拉菜单">
        <ButtonGroupDropdownExample />
      </ExampleCard>
      <ExampleCard id="select" title="选择器">
        <ButtonGroupSelectExample />
      </ExampleCard>
      <ExampleCard id="popover" title="气泡面板">
        <ButtonGroupPopoverExample />
      </ExampleCard>
      <ExampleCard id="buttongrouptext" title="文本">
        <ButtonGroupButtonGroupTextExample />
      </ExampleCard>
    </div>
  );
}
