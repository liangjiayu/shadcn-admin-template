import * as React from 'react';

import { Checkbox } from '@/components/ui/checkbox';
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldContent,
  FieldDescription,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from '@/components/ui/field';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { ExampleCard } from '../../components/example-card';

function CheckboxBasicExample() {
  return (
    <FieldGroup className="mx-auto w-56">
      <Field orientation="horizontal">
        <Checkbox id="checkbox-basic-terms-checkbox-basic" name="terms-checkbox-basic" />
        <FieldLabel htmlFor="checkbox-basic-terms-checkbox-basic">接受条款和条件</FieldLabel>
      </Field>
    </FieldGroup>
  );
}

function CheckboxDescriptionExample() {
  return (
    <FieldGroup className="mx-auto w-72">
      <Field orientation="horizontal">
        <Checkbox
          id="checkbox-description-terms-checkbox-desc"
          name="terms-checkbox-desc"
          defaultChecked
        />
        <FieldContent>
          <FieldLabel htmlFor="checkbox-description-terms-checkbox-desc">接受条款和条件</FieldLabel>
          <FieldDescription>勾选此项即表示您同意条款和条件。</FieldDescription>
        </FieldContent>
      </Field>
    </FieldGroup>
  );
}

function CheckboxDisabledExample() {
  return (
    <FieldGroup className="mx-auto w-56">
      <Field orientation="horizontal" data-disabled>
        <Checkbox
          id="checkbox-disabled-toggle-checkbox-disabled"
          name="toggle-checkbox-disabled"
          disabled
        />
        <FieldLabel htmlFor="checkbox-disabled-toggle-checkbox-disabled">启用通知</FieldLabel>
      </Field>
    </FieldGroup>
  );
}

function CheckboxGroupExample() {
  return (
    <FieldSet>
      <FieldLegend variant="label">在桌面上显示这些项目：</FieldLegend>
      <FieldDescription>选择要在桌面显示的项目。</FieldDescription>
      <FieldGroup className="gap-3">
        <Field orientation="horizontal">
          <Checkbox
            id="checkbox-group-finder-pref-9k2-hard-disks-ljj-checkbox"
            name="finder-pref-9k2-hard-disks-ljj-checkbox"
            defaultChecked
          />
          <FieldLabel
            htmlFor="checkbox-group-finder-pref-9k2-hard-disks-ljj-checkbox"
            className="font-normal"
          >
            硬盘
          </FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <Checkbox
            id="checkbox-group-finder-pref-9k2-external-disks-1yg-checkbox"
            name="finder-pref-9k2-external-disks-1yg-checkbox"
            defaultChecked
          />
          <FieldLabel
            htmlFor="checkbox-group-finder-pref-9k2-external-disks-1yg-checkbox"
            className="font-normal"
          >
            外置磁盘
          </FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <Checkbox
            id="checkbox-group-finder-pref-9k2-cds-dvds-fzt-checkbox"
            name="finder-pref-9k2-cds-dvds-fzt-checkbox"
          />
          <FieldLabel
            htmlFor="checkbox-group-finder-pref-9k2-cds-dvds-fzt-checkbox"
            className="font-normal"
          >
            CD、DVD 和 iPod
          </FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <Checkbox
            id="checkbox-group-finder-pref-9k2-connected-servers-6l2-checkbox"
            name="finder-pref-9k2-connected-servers-6l2-checkbox"
          />
          <FieldLabel
            htmlFor="checkbox-group-finder-pref-9k2-connected-servers-6l2-checkbox"
            className="font-normal"
          >
            已连接的服务器
          </FieldLabel>
        </Field>
      </FieldGroup>
    </FieldSet>
  );
}

function CheckboxInvalidStateExample() {
  return (
    <FieldGroup className="mx-auto w-56">
      <Field orientation="horizontal" data-invalid>
        <Checkbox
          id="checkbox-invalid-state-terms-checkbox-invalid"
          name="terms-checkbox-invalid"
          aria-invalid
        />
        <FieldLabel htmlFor="checkbox-invalid-state-terms-checkbox-invalid">
          接受条款和条件
        </FieldLabel>
      </Field>
    </FieldGroup>
  );
}

function CheckboxDemoExample() {
  return (
    <FieldGroup className="max-w-sm">
      <Field orientation="horizontal">
        <Checkbox id="checkbox-demo-terms" name="checkbox-demo-terms" />
        <Label htmlFor="checkbox-demo-terms">接受条款和条件</Label>
      </Field>
      <Field orientation="horizontal">
        <Checkbox id="checkbox-demo-terms-desc" name="checkbox-demo-terms-desc" defaultChecked />
        <FieldContent>
          <FieldLabel htmlFor="checkbox-demo-terms-desc">接受条款和条件</FieldLabel>
          <FieldDescription>勾选此复选框即表示您同意服务条款。</FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal" data-disabled>
        <Checkbox id="checkbox-demo-notifications" name="checkbox-demo-notifications" disabled />
        <FieldLabel htmlFor="checkbox-demo-notifications">启用通知</FieldLabel>
      </Field>
      <FieldLabel>
        <Field orientation="horizontal">
          <Checkbox id="checkbox-demo-notifications-card" name="checkbox-demo-notifications-card" />
          <FieldContent>
            <FieldTitle>启用通知</FieldTitle>
            <FieldDescription>您可以随时开启或关闭消息通知。</FieldDescription>
          </FieldContent>
        </Field>
      </FieldLabel>
    </FieldGroup>
  );
}

const checkboxTableData = [
  { id: '1', name: '陈思琪', email: 'siqi.chen@example.com', role: '管理员' },
  { id: '2', name: '李明远', email: 'mingyuan.li@example.com', role: '成员' },
  { id: '3', name: '王梓涵', email: 'zihan.wang@example.com', role: '成员' },
  { id: '4', name: '周浩然', email: 'haoran.zhou@example.com', role: '编辑' },
];

function CheckboxInTableExample() {
  const [selectedRows, setSelectedRows] = React.useState<Set<string>>(new Set(['1']));

  const selectAll = selectedRows.size === checkboxTableData.length;

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows(new Set(checkboxTableData.map((row) => row.id)));
    } else {
      setSelectedRows(new Set());
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    const nextSelected = new Set(selectedRows);
    if (checked) {
      nextSelected.add(id);
    } else {
      nextSelected.delete(id);
    }
    setSelectedRows(nextSelected);
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-8">
            <Checkbox
              id="checkbox-table-select-all"
              name="checkbox-table-select-all"
              checked={selectAll}
              onCheckedChange={handleSelectAll}
            />
          </TableHead>
          <TableHead>姓名</TableHead>
          <TableHead>邮箱</TableHead>
          <TableHead>角色</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {checkboxTableData.map((row) => (
          <TableRow key={row.id} data-state={selectedRows.has(row.id) ? 'selected' : undefined}>
            <TableCell>
              <Checkbox
                id={`checkbox-table-row-${row.id}`}
                name={`checkbox-table-row-${row.id}`}
                checked={selectedRows.has(row.id)}
                onCheckedChange={(checked) => handleSelectRow(row.id, checked === true)}
              />
            </TableCell>
            <TableCell className="font-medium">{row.name}</TableCell>
            <TableCell>{row.email}</TableCell>
            <TableCell>{row.role}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default function CheckboxExamples() {
  return (
    <div className="space-y-6">
      <ExampleCard id="demo" title="总览">
        <CheckboxDemoExample />
      </ExampleCard>
      <ExampleCard id="basic" title="基础用法">
        <CheckboxBasicExample />
      </ExampleCard>
      <ExampleCard id="description" title="说明">
        <CheckboxDescriptionExample />
      </ExampleCard>
      <ExampleCard id="disabled" title="禁用状态">
        <CheckboxDisabledExample />
      </ExampleCard>
      <ExampleCard id="group" title="分组">
        <CheckboxGroupExample />
      </ExampleCard>
      <ExampleCard id="table" title="表格多选">
        <CheckboxInTableExample />
      </ExampleCard>
      <ExampleCard id="invalid-state" title="无效状态">
        <CheckboxInvalidStateExample />
      </ExampleCard>
    </div>
  );
}
