import { addDays } from 'date-fns';
import { Clock2Icon } from 'lucide-react';
import * as React from 'react';
import { type DateRange } from 'react-day-picker';
import { zhCN } from 'react-day-picker/locale';

import { Button } from '@/components/ui/button';
import { Calendar, CalendarDayButton } from '@/components/ui/calendar';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';

import { ExampleCard } from '../../components/example-card';

const calendarToday = new Date();

function CalendarDemoExample() {
  const [date, setDate] = React.useState<Date | undefined>(calendarToday);
  return (
    <Calendar
      locale={zhCN}
      mode="single"
      selected={date}
      onSelect={setDate}
      className="rounded-lg border"
      captionLayout="dropdown"
    />
  );
}

function CalendarBasicExample() {
  return <Calendar locale={zhCN} mode="single" className="rounded-lg border" />;
}

function CalendarRangeCalendarExample() {
  const [dateRange, setDateRange] = React.useState<DateRange | undefined>({
    from: new Date(calendarToday.getFullYear(), 0, 12),
    to: addDays(new Date(calendarToday.getFullYear(), 0, 12), 30),
  });
  return (
    <Calendar
      locale={zhCN}
      mode="range"
      defaultMonth={dateRange?.from}
      selected={dateRange}
      onSelect={setDateRange}
      numberOfMonths={2}
      className="rounded-lg border"
    />
  );
}

function CalendarMonthAndYearSelectorExample() {
  return (
    <Calendar locale={zhCN} mode="single" captionLayout="dropdown" className="rounded-lg border" />
  );
}

function CalendarBookedDatesExample() {
  const [date, setDate] = React.useState<Date | undefined>(
    new Date(calendarToday.getFullYear(), 0, 6),
  );
  const bookedDates = Array.from(
    { length: 15 },
    (_, i) => new Date(calendarToday.getFullYear(), 0, 12 + i),
  );
  return (
    <Card className="mx-auto w-fit p-0">
      <CardContent className="p-0">
        <Calendar
          locale={zhCN}
          mode="single"
          defaultMonth={date}
          selected={date}
          onSelect={setDate}
          disabled={bookedDates}
          modifiers={{
            booked: bookedDates,
          }}
          modifiersClassNames={{
            booked: '[&>button]:line-through opacity-100',
          }}
        />
      </CardContent>
    </Card>
  );
}

function CalendarPriceDayButton({
  children,
  modifiers,
  day,
  ...props
}: React.ComponentProps<typeof CalendarDayButton>) {
  const isWeekend = day.date.getDay() === 0 || day.date.getDay() === 6;
  return (
    <CalendarDayButton day={day} modifiers={modifiers} {...props}>
      {children}
      {!modifiers.outside && <span>{isWeekend ? '$120' : '$100'}</span>}
    </CalendarDayButton>
  );
}

function CalendarCustomCellSizeExample() {
  const [range, setRange] = React.useState<DateRange | undefined>({
    from: new Date(calendarToday.getFullYear(), 11, 8),
    to: addDays(new Date(calendarToday.getFullYear(), 11, 8), 10),
  });
  return (
    <Card className="mx-auto w-fit p-0">
      <CardContent className="p-0">
        <Calendar
          locale={zhCN}
          mode="range"
          defaultMonth={range?.from}
          selected={range}
          onSelect={setRange}
          numberOfMonths={1}
          captionLayout="dropdown"
          className="[--cell-size:--spacing(12)]"
          formatters={{
            formatMonthDropdown: (date) => {
              return date.toLocaleString('zh-CN', { month: 'long' });
            },
          }}
          components={{
            DayButton: CalendarPriceDayButton,
          }}
        />
      </CardContent>
    </Card>
  );
}

function CalendarWeekNumbersExample() {
  const [date, setDate] = React.useState<Date | undefined>(
    new Date(calendarToday.getFullYear(), 0, 12),
  );
  return (
    <Card className="mx-auto w-fit p-0">
      <CardContent className="p-0">
        <Calendar
          locale={zhCN}
          mode="single"
          defaultMonth={date}
          selected={date}
          onSelect={setDate}
          showWeekNumber
        />
      </CardContent>
    </Card>
  );
}

function CalendarWithPresetsExample() {
  const [date, setDate] = React.useState<Date | undefined>(
    new Date(calendarToday.getFullYear(), 1, 12),
  );
  const [currentMonth, setCurrentMonth] = React.useState<Date>(
    new Date(calendarToday.getFullYear(), calendarToday.getMonth(), 1),
  );

  return (
    <Card className="mx-auto w-fit max-w-75" size="sm">
      <CardContent>
        <Calendar
          locale={zhCN}
          mode="single"
          selected={date}
          onSelect={setDate}
          month={currentMonth}
          onMonthChange={setCurrentMonth}
          fixedWeeks
          className="p-0 [--cell-size:--spacing(9.5)]"
        />
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2 border-t">
        {[
          { label: '今天', value: 0 },
          { label: '明天', value: 1 },
          { label: '3 天后', value: 3 },
          { label: '1 周后', value: 7 },
          { label: '2 周后', value: 14 },
        ].map((preset) => (
          <Button
            key={preset.value}
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => {
              const newDate = addDays(new Date(), preset.value);
              setDate(newDate);
              setCurrentMonth(new Date(newDate.getFullYear(), newDate.getMonth(), 1));
            }}
          >
            {preset.label}
          </Button>
        ))}
      </CardFooter>
    </Card>
  );
}

function CalendarWithTimeExample() {
  const [date, setDate] = React.useState<Date | undefined>(
    new Date(calendarToday.getFullYear(), calendarToday.getMonth(), 12),
  );

  return (
    <Card size="sm" className="mx-auto w-fit">
      <CardContent>
        <Calendar locale={zhCN} mode="single" selected={date} onSelect={setDate} className="p-0" />
      </CardContent>
      <CardFooter className="border-t bg-card">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="calendar-time-from">开始时间</FieldLabel>
            <InputGroup>
              <InputGroupInput
                id="calendar-time-from"
                type="time"
                step="1"
                defaultValue="10:30:00"
                className="appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
              />
              <InputGroupAddon>
                <Clock2Icon className="text-muted-foreground" />
              </InputGroupAddon>
            </InputGroup>
          </Field>
          <Field>
            <FieldLabel htmlFor="calendar-time-to">结束时间</FieldLabel>
            <InputGroup>
              <InputGroupInput
                id="calendar-time-to"
                type="time"
                step="1"
                defaultValue="12:30:00"
                className="appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
              />
              <InputGroupAddon>
                <Clock2Icon className="text-muted-foreground" />
              </InputGroupAddon>
            </InputGroup>
          </Field>
        </FieldGroup>
      </CardFooter>
    </Card>
  );
}

function CalendarWithTimezoneExample() {
  const [date, setDate] = React.useState<Date | undefined>(undefined);
  const [timeZone] = React.useState<string>(() => Intl.DateTimeFormat().resolvedOptions().timeZone);

  return (
    <Calendar
      locale={zhCN}
      mode="single"
      selected={date}
      onSelect={setDate}
      timeZone={timeZone}
      className="rounded-lg border"
    />
  );
}

export default function CalendarExamples() {
  return (
    <div className="space-y-6">
      <ExampleCard id="demo" title="总览">
        <CalendarDemoExample />
      </ExampleCard>
      <ExampleCard id="basic" title="基础用法">
        <CalendarBasicExample />
      </ExampleCard>
      <ExampleCard id="range-calendar" title="日期范围">
        <CalendarRangeCalendarExample />
      </ExampleCard>
      <ExampleCard id="month-and-year-selector" title="月份与年份选择">
        <CalendarMonthAndYearSelectorExample />
      </ExampleCard>
      <ExampleCard id="presets" title="快捷预设">
        <CalendarWithPresetsExample />
      </ExampleCard>
      <ExampleCard id="date-and-time" title="日期与时间选择">
        <CalendarWithTimeExample />
      </ExampleCard>
      <ExampleCard id="timezone" title="时区支持">
        <CalendarWithTimezoneExample />
      </ExampleCard>
      <ExampleCard id="booked-dates" title="已预订日期">
        <CalendarBookedDatesExample />
      </ExampleCard>
      <ExampleCard id="custom-cell-size" title="自定义单元格">
        <CalendarCustomCellSizeExample />
      </ExampleCard>
      <ExampleCard id="week-numbers" title="周数">
        <CalendarWeekNumbersExample />
      </ExampleCard>
    </div>
  );
}
