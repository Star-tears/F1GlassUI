import { useId, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  ChevronDown,
  Eye,
  Gauge,
  Headphones,
  FullScreen,
  Minus,
  Moon,
  Plus,
  Adjustments,
  Sun,
  Sunset,
  Trash,
  Volume,
  Pencil,
  Compass,
  Inbox,
} from 'f1glass-ui/icons'
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  Form,
  Field,
  FieldLabel,
  DateRangePicker,
  Navbar,
  Chip,
  Listbox,
  Image,
  ScrollShadow,
  CircularProgress,
  Alert,
  AlertTitle,
  AlertDescription,
  Avatar,
  AvatarFallback,
  AvatarGroup,
  Badge,
  Breadcrumbs,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
  Button,
  ButtonGroup,
  Calendar,
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  CardAction,
  Checkbox,
  CheckboxGroup,
  CheckboxGroupItem,
  ColorPicker,
  Combobox,
  CommandPalette,
  CopyButton,
  DatePicker,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
  DialogClose,
  Divider,
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerBody,
  DrawerFooter,
  DrawerClose,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  EmptyState,
  EmptyStateTitle,
  EmptyStateAction,
  FileUpload,
  IconButton,
  Input,
  Kbd,
  Link,
  MultiSelect,
  NumberInput,
  OTPInput,
  Pagination,
  Panel,
  PanelHeader,
  PanelTitle,
  PanelCode,
  PasswordInput,
  Popover,
  PopoverTrigger,
  PopoverContent,
  Preference,
  PreferenceIcon,
  PreferenceLabel,
  PreferenceControl,
  PreferenceDescription,
  Progress,
  ProgressTrack,
  ProgressIndicator,
  ProgressValue,
  RadioGroup,
  RadioGroupItem,
  Rating,
  SceneIndex,
  SceneSelector,
  SearchInput,
  SegmentedControl,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  Skeleton,
  Slider,
  Spinner,
  Steps,
  Switch,
  Table,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Textarea,
  TimePicker,
  Timeline,
  TimelineTitle,
  TimelineTime,
  TimelineItem,
  ToastProvider,
  Toggle,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  useToast,
} from 'f1glass-ui'
import { useText } from '../i18n'
import type { DemoProps, ButtonDemoProps } from './index'

export { ButtonDemo } from './button'

export function IconButtonDemo({ shape }: ButtonDemoProps = {}) {
  const t = useText()
  const [on, set] = useState(true)
  return (
    <IconButton
      shape={shape}
      size="lg"
      label={t('提示音', 'Sound alerts')}
      aria-pressed={on}
      onClick={() => set(!on)}
    >
      <Volume />
    </IconButton>
  )
}
export function ButtonGroupDemo({ shape }: DemoProps = {}) {
  const t = useText()
  const [active, set] = useState(0)
  return (
    <ButtonGroup shape={shape} label={t('工具栏', 'Tools')}>
      {[
        [t('相机', 'Camera'), Camera],
        [t('视图', 'View'), Eye],
        [t('全屏视图', 'Full view'), FullScreen],
        [t('设置', 'Settings'), Adjustments],
      ].map(([label, Icon], i) => (
        <IconButton
          size="lg"
          key={i}
          label={String(label)}
          aria-pressed={i === active}
          onClick={() => set(i)}
        >
          <Icon />
        </IconButton>
      ))}
    </ButtonGroup>
  )
}
export function ToggleDemo({ shape }: ButtonDemoProps = {}) {
  const t = useText()
  return (
    <Toggle shape={shape} size="lg" defaultPressed>
      <Gauge />
      {t('实时更新', 'Live updates')}
    </Toggle>
  )
}
export function CopyButtonDemo({ shape }: ButtonDemoProps = {}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <code>#ed2423</code>
      <CopyButton shape={shape} variant="glass" text="#ed2423" />
    </div>
  )
}
export function LinkDemo() {
  const t = useText()
  return (
    <Link href="https://react.dev" target="_blank" rel="noreferrer">
      {t('查看 React 文档', 'Read the React docs')} <ArrowUpRight size={15} />
    </Link>
  )
}
export function InputDemo({ shape }: DemoProps = {}) {
  const t = useText()
  const [code, set] = useState('')
  return (
    <Input
      shape={shape}
      label={t('项目代号', 'Project code')}
      placeholder="SKY"
      prefix={<Gauge />}
      value={code}
      onValueChange={set}
      maxLength={3}
      hint={t('输入三位英文字母', 'Enter three letters')}
      error={
        code && !/^[a-z]{3}$/i.test(code) ? t('需要三位字母', 'Use exactly three letters') : undefined
      }
    />
  )
}
export function SearchInputDemo({ shape }: DemoProps = {}) {
  const t = useText()
  const [query, set] = useState('')
  const matches = ['Button', 'ButtonGroup', 'Badge', 'Input', 'Select'].filter((item) =>
    item.toLowerCase().includes(query.toLowerCase()),
  )
  return (
    <SearchInput
      shape={shape}
      label={t('搜索组件', 'Search components')}
      value={query}
      onValueChange={set}
      placeholder="Button"
      hint={matches.join(' · ') || t('未找到组件', 'No components found')}
    />
  )
}
export function PasswordInputDemo({ shape }: DemoProps = {}) {
  const t = useText()
  return (
    <PasswordInput
      shape={shape}
      label={t('访问密码', 'Access password')}
      placeholder="••••••••"
      autoComplete="new-password"
    />
  )
}
export function NumberInputDemo({ shape }: DemoProps = {}) {
  const t = useText()
  return (
    <NumberInput
      shape={shape}
      label={t('每页条数', 'Items per page')}
      min={1}
      max={99}
      defaultValue={12}
    />
  )
}
export function TextareaDemo() {
  const t = useText()
  return (
    <Textarea
      label={t('项目简介', 'Project summary')}
      placeholder={t('简要描述这个项目…', 'Describe your project…')}
      rows={3}
      maxLength={280}
    />
  )
}
export function OTPInputDemo() {
  const t = useText()
  const [code, set] = useState('')
  return (
    <div style={{ maxWidth: '100%', minWidth: 0, display: 'grid', gap: 9 }}>
      <OTPInput label={t('六位验证码', 'Six-digit code')} value={code} onValueChange={set} />
      <small role="status">
        {code.length === 6
          ? t('已输入六位数字', 'Six digits entered')
          : t('输入或粘贴 6 位数字', 'Type or paste 6 digits')}
      </small>
    </div>
  )
}
export function FileUploadDemo() {
  const t = useText()
  return (
    <FileUpload
      multiple
      label={t('选择文件或拖到此处', 'Choose or drop files')}
      hint={t('仅在本地选择', 'Local selection only')}
    />
  )
}
export function DatePickerDemo({ shape }: DemoProps = {}) {
  const t = useText()
  return <DatePicker shape={shape} label={t('截止日期', 'Due date')} defaultValue="2026-09-06" />
}
export function TimePickerDemo({ shape }: DemoProps = {}) {
  const t = useText()
  return <TimePicker shape={shape} label={t('开始时间', 'Start time')} defaultValue="14:30" />
}
export function ColorPickerDemo({ shape }: DemoProps = {}) {
  const t = useText()
  const [color, set] = useState('#ed2423')
  return (
    <ColorPicker
      shape={shape}
      label={t('强调色', 'Accent')}
      hint={color}
      value={color}
      onValueChange={set}
    />
  )
}
export function CheckboxDemo() {
  const t = useText()
  return <Checkbox label={t('记住我的选择', 'Remember my choice')} defaultChecked />
}
export function CheckboxGroupDemo() {
  const t = useText()
  return (
    <CheckboxGroup aria-label={t('通知类型', 'Notifications')} defaultValue={['review', 'mention']}>
      <CheckboxGroupItem value="review">{t('审核', 'Reviews')}</CheckboxGroupItem>
      <CheckboxGroupItem value="mention">{t('提及', 'Mentions')}</CheckboxGroupItem>
      <CheckboxGroupItem value="digest">{t('摘要', 'Digest')}</CheckboxGroupItem>
    </CheckboxGroup>
  )
}
export function RadioGroupDemo() {
  const t = useText()
  return (
    <RadioGroup aria-label={t('显示密度', 'Density')} defaultValue="standard">
      <RadioGroupItem value="compact">{t('紧凑', 'Compact')}</RadioGroupItem>
      <RadioGroupItem value="standard">{t('标准', 'Default')}</RadioGroupItem>
      <RadioGroupItem value="roomy">{t('宽松', 'Roomy')}</RadioGroupItem>
    </RadioGroup>
  )
}
export function SwitchDemo() {
  const t = useText()
  return <Switch label={t('自动保存', 'Autosave')} labelSide="left" defaultChecked />
}
export function SliderDemo() {
  const t = useText()
  return (
    <Slider
      label={t('通知音量', 'Notification volume')}
      defaultValue={68}
      formatValue={(v) => v + '%'}
    />
  )
}
export function RatingDemo() {
  const t = useText()
  return <Rating label={t('使用体验', 'Rate your experience')} defaultValue={4} />
}
export function SelectDemo({ animated = true, shape }: DemoProps = {}) {
  const t = useText()
  const id = useId()
  return (
    <Field>
      <FieldLabel htmlFor={id}>{t('渲染质量', 'Quality')}</FieldLabel>
      <Select animated={animated} defaultValue="balanced">
        <SelectTrigger shape={shape} id={id}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="fast">{t('流畅', 'Fast')}</SelectItem>
          <SelectItem value="balanced">{t('清晰', 'Balanced')}</SelectItem>
          <SelectItem value="high">{t('超清', 'Ultra')}</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  )
}
export function ComboboxDemo({ animated = true, shape }: DemoProps = {}) {
  const t = useText()
  return (
    <Combobox
      shape={shape}
      animated={animated}
      label={t('选择城市', 'City')}
      defaultValue="hangzhou"
      options={[
        { value: 'hangzhou', label: t('杭州', 'Hangzhou'), keywords: '杭州 Hangzhou hz' },
        { value: 'shanghai', label: t('上海', 'Shanghai'), keywords: '上海 Shanghai sh' },
        { value: 'tokyo', label: t('东京', 'Tokyo'), keywords: '东京 Tokyo' },
      ]}
    />
  )
}
export function MultiSelectDemo({ animated = true, shape }: DemoProps = {}) {
  const t = useText()
  return (
    <MultiSelect
      shape={shape}
      animated={animated}
      label={t('项目成员', 'Team members')}
      defaultValue={['chen', 'lin']}
      options={[
        { value: 'chen', label: 'Sky Chen' },
        { value: 'lin', label: 'Ari Lin' },
        { value: 'zhou', label: 'Kai Zhou' },
      ]}
    />
  )
}
export function SegmentedControlDemo({ shape }: DemoProps = {}) {
  const t = useText()
  return (
    <SegmentedControl
      shape={shape}
      size="lg"
      label={t('光照', 'Lighting')}
      defaultValue="day"
      options={[
        { value: 'day', label: t('晴昼', 'Day'), icon: <Sun /> },
        { value: 'set', label: t('日落', 'Dusk'), icon: <Sunset /> },
        { value: 'night', label: t('夜晚', 'Night'), icon: <Moon /> },
      ]}
    />
  )
}
export function SceneSelectorDemo({ shape }: DemoProps = {}) {
  const t = useText()
  return (
    <SceneSelector
      shape={shape}
      label={t('选择背景', 'Backdrop')}
      defaultValue="mist"
      options={[
        { value: 'mist', label: t('薄雾', 'Mist'), image: '/images/mist.svg' },
        { value: 'ember', label: t('绯红', 'Ember'), image: '/images/ember.svg' },
        { value: 'ocean', label: t('深海', 'Ocean'), image: '/images/ocean.svg' },
      ]}
    />
  )
}
export function BadgeDemo({ shape }: DemoProps = {}) {
  const t = useText()
  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
      <Badge shape={shape} tone="accent" solid>
        LIVE
      </Badge>
      <Badge shape={shape} tone="positive" dot>
        {t('已连接', 'Connected')}
      </Badge>
      <Badge shape={shape} tone="warning">
        {t('待审核', 'In review')}
      </Badge>
    </div>
  )
}
export function AvatarDemo() {
  return (
    <Avatar size="lg" name="Sky Chen">
      <AvatarFallback>SC</AvatarFallback>
    </Avatar>
  )
}
export function AvatarGroupDemo() {
  return (
    <AvatarGroup limit={3}>
      {['Sky Chen', 'Yun Gu', 'Akira Mori', 'Leo Wu', 'Ai Ling'].map((name) => (
        <Avatar name={name} key={name} />
      ))}
    </AvatarGroup>
  )
}
export function CardDemo() {
  const t = useText()
  return (
    <Card style={{ width: '100%' }}>
      <CardHeader>
        <CardTitle>{t('云端存储用量', 'Cloud storage used')}</CardTitle>
        <CardAction>
          <Badge shape="rect" solid tone="accent">
            PRO
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <strong style={{ fontSize: 30, fontFamily: 'var(--f1-timing)', fontStyle: 'italic' }}>
          24.38 GB
        </strong>
      </CardContent>
    </Card>
  )
}
export function PanelDemo() {
  const t = useText()
  return (
    <Panel style={{ width: '100%' }}>
      <PanelHeader>
        <div>
          <PanelCode>Settings</PanelCode>
          <PanelTitle>{t('视听设置', 'Audio & video')}</PanelTitle>
        </div>
      </PanelHeader>
      <Preference shape="rect" icon={<Headphones />} label={t('提示音', 'Sound alerts')}>
        <Switch aria-label={t('提示音', 'Sound alerts')} defaultChecked />
      </Preference>
    </Panel>
  )
}
export function PreferenceDemo({ shape }: DemoProps = {}) {
  const t = useText()
  const id = useId()
  return (
    <Preference shape={shape} style={{ width: '100%' }}>
      <PreferenceIcon aria-hidden>
        <Gauge />
      </PreferenceIcon>
      <PreferenceLabel asChild>
        <label htmlFor={id}>{t('桌面通知', 'Notifications')}</label>
      </PreferenceLabel>
      <PreferenceControl>
        <Switch id={id} defaultChecked aria-describedby={id + '-hint'} />
      </PreferenceControl>
      <PreferenceDescription id={id + '-hint'}>
        {t('有新评论时通知我', 'Notify me about new comments')}
      </PreferenceDescription>
    </Preference>
  )
}
export function DividerDemo() {
  const t = useText()
  return <Divider style={{ width: '100%' }}>{t('快捷操作', 'Quick actions')}</Divider>
}
export function KbdDemo() {
  return (
    <div>
      <Kbd>⌘</Kbd> + <Kbd>K</Kbd>
    </div>
  )
}
export function TableDemo() {
  const t = useText()
  return (
    <Table
      label={t('项目统计', 'Project stats')}
      rows={[
        { name: 'Studio', members: 12 },
        { name: 'Design', members: 8 },
        { name: 'Product', members: 16 },
      ]}
      rowKey={(row) => row.name}
      columns={[
        {
          key: 'name',
          header: t('项目', 'Project'),
          cell: (row) => row.name,
          sortBy: (row) => row.name,
        },
        {
          key: 'members',
          header: t('成员数', 'Members'),
          cell: (row) => row.members,
          sortBy: (row) => row.members,
          align: 'right',
        },
      ]}
    />
  )
}
export function CalendarDemo() {
  return <Calendar defaultValue="2026-09-06" today="2026-09-05" />
}
export function TabsDemo({ shape }: DemoProps = {}) {
  const t = useText()
  return (
    <Tabs shape={shape} defaultValue="view">
      <TabsList aria-label={t('设置', 'Settings')}>
        <TabsTrigger value="view">
          <Eye />
          {t('画面', 'View')}
        </TabsTrigger>
        <TabsTrigger value="audio">
          <Headphones />
          {t('声音', 'Sound')}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="view">
        <Switch label={t('动态模糊', 'Motion blur')} defaultChecked />
      </TabsContent>
      <TabsContent value="audio">
        <Slider label={t('音量', 'Volume')} defaultValue={65} />
      </TabsContent>
    </Tabs>
  )
}
export function AccordionDemo() {
  const t = useText()
  return (
    <Accordion type="single" collapsible defaultValue="keys">
      <AccordionItem value="keys">
        <AccordionTrigger>{t('怎样打开搜索？', 'How do I search?')}</AccordionTrigger>
        <AccordionContent>{t('按 ⌘K 或 Ctrl+K。', 'Press ⌘K or Ctrl+K.')}</AccordionContent>
      </AccordionItem>
      <AccordionItem value="style">
        <AccordionTrigger>{t('需要 Tailwind 吗？', 'Do I need Tailwind?')}</AccordionTrigger>
        <AccordionContent>{t('直接导入样式表即可。', 'Just import the stylesheet.')}</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
export function BreadcrumbsDemo() {
  const t = useText()
  return (
    <Breadcrumbs>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href={t('/zh/', '/')}>{t('首页', 'Home')}</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href={t('/zh/components/', '/components/')}>
            {t('组件', 'Components')}
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{t('面包屑', 'Breadcrumbs')}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumbs>
  )
}
export function PaginationDemo() {
  return <Pagination total={8} defaultValue={2} />
}
export function StepsDemo() {
  const t = useText()
  const [index, set] = useState(1)
  return (
    <Steps
      current={index}
      onStepChange={set}
      items={[t('准备', 'Ready'), t('编辑', 'Edit'), t('完成', 'Done')]}
    />
  )
}
export function SceneIndexDemo({ shape }: DemoProps = {}) {
  const t = useText()
  const [index, set] = useState(1)
  const names = [t('概览', 'Overview'), t('分析', 'Insights'), t('报告', 'Reports')]
  return (
    <SceneIndex
      shape={shape}
      index={index}
      total={names.length}
      title={names[index - 1]}
      subtitle="WORKSPACE"
      onIndexChange={set}
    />
  )
}
export function TimelineDemo() {
  const t = useText()
  return (
    <Timeline>
      <TimelineItem>
        <TimelineTime>14:00</TimelineTime>
        <TimelineTitle>{t('创建项目', 'Project created')}</TimelineTitle>
      </TimelineItem>
      <TimelineItem>
        <TimelineTime>15:15</TimelineTime>
        <TimelineTitle>{t('提交审核', 'Submitted for review')}</TimelineTitle>
      </TimelineItem>
      <TimelineItem>
        <TimelineTime>16:30</TimelineTime>
        <TimelineTitle>{t('发布版本', 'Release published')}</TimelineTitle>
      </TimelineItem>
    </Timeline>
  )
}
export function AlertDemo() {
  const t = useText()
  const [show, set] = useState(true)
  return show ? (
    <Alert tone="positive" onDismiss={() => set(false)}>
      <AlertTitle>{t('设置已保存', 'Settings saved')}</AlertTitle>
      <AlertDescription>
        {t('下次启动将使用此配置。', 'These settings will apply on restart.')}
      </AlertDescription>
    </Alert>
  ) : (
    <Button shape="rect" onClick={() => set(true)}>
      {t('再次显示', 'Show again')}
    </Button>
  )
}
export function ToastDemo() {
  const t = useText()
  function Notify() {
    const toast = useToast()
    return (
      <Button
        shape="rect"
        onClick={() => toast({ title: t('已保存画面', 'Snapshot saved'), tone: 'positive' })}
      >
        <Camera />
        {t('保存画面', 'Save frame')}
      </Button>
    )
  }
  return (
    <ToastProvider>
      <Notify />
    </ToastProvider>
  )
}
export function ProgressDemo() {
  const t = useText()
  const [v, set] = useState(72)
  return (
    <div style={{ width: '100%', display: 'grid', gap: 18 }}>
      <Progress label={t('资源加载', 'Assets')} value={v}>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
        <ProgressValue />
      </Progress>
      <div>
        <IconButton size="sm" label={t('减少', 'Decrease')} onClick={() => set(Math.max(0, v - 10))}>
          <Minus />
        </IconButton>
        <IconButton size="sm" label={t('增加', 'Increase')} onClick={() => set(Math.min(100, v + 10))}>
          <Plus />
        </IconButton>
      </div>
    </div>
  )
}
export function SpinnerDemo() {
  const t = useText()
  return <Spinner label={t('正在同步', 'Syncing')} style={{ fontSize: 28 }} />
}
export function SkeletonDemo() {
  return (
    <div style={{ width: '100%', display: 'grid', gap: 12 }}>
      <Skeleton height={48} />
      <Skeleton width="80%" />
      <Skeleton width="50%" />
    </div>
  )
}
export function EmptyStateDemo() {
  const t = useText()
  const [found, set] = useState(false)
  return found ? (
    <div>
      <p>{t('设计文档', 'Design notes')} · 1.2 MB</p>
      <Button shape="rect" variant="glass" size="sm" onClick={() => set(false)}>
        {t('清空列表', 'Clear list')}
      </Button>
    </div>
  ) : (
    <EmptyState>
      <Inbox aria-hidden />
      <EmptyStateTitle>{t('暂无文件', 'No files yet')}</EmptyStateTitle>
      <EmptyStateAction asChild>
        <Button shape="rect" size="sm" onClick={() => set(true)}>
          {t('载入样本', 'Load sample')}
        </Button>
      </EmptyStateAction>
    </EmptyState>
  )
}
export function DialogDemo({ animated = true } = {}) {
  const t = useText()
  return (
    <Dialog animated={animated}>
      <DialogTrigger asChild>
        <Button shape="rect">{t('打开对话框', 'Open dialog')}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('保存预设', 'Save preset')}</DialogTitle>
          <DialogDescription>
            {t('为当前配置命名。', 'Name your current configuration.')}
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <Input shape="rect" label={t('预设名称', 'Preset name')} defaultValue="Studio" />
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button shape="rect">{t('完成', 'Done')}</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
export function DrawerDemo({ animated = true } = {}) {
  const t = useText()
  return (
    <Drawer animated={animated}>
      <DrawerTrigger asChild>
        <Button shape="rect">
          <Adjustments />
          {t('打开设置', 'Open settings')}
        </Button>
      </DrawerTrigger>
      <DrawerContent aria-describedby={undefined}>
        <DrawerHeader>
          <DrawerTitle>{t('工作区设置', 'Workspace settings')}</DrawerTitle>
        </DrawerHeader>
        <DrawerBody>
          <Tabs shape="rect" defaultValue="view">
            <TabsList aria-label={t('设置分类', 'Section')}>
              <TabsTrigger value="view">
                <Eye />
                {t('视听', 'Display')}
              </TabsTrigger>
              <TabsTrigger value="guide">
                <Compass />
                {t('操作', 'Controls')}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="view">
              <div style={{ display: 'grid', gap: 8 }}>
                <Preference shape="rect" icon={<Gauge />} label={t('画质', 'Quality')}>
                  <SegmentedControl
                    label={t('画质', 'Quality')}
                    size="sm"
                    variant="accent"
                    defaultValue="2"
                    options={[
                      { value: '1', label: t('流畅', 'Low') },
                      { value: '2', label: t('清晰', 'Mid') },
                      { value: '3', label: t('超清', 'High') },
                    ]}
                  />
                </Preference>
                <Preference shape="rect" icon={<Sun />} label={t('自动保存', 'Autosave')}>
                  <Switch aria-label={t('自动保存', 'Autosave')} />
                </Preference>
                <Preference shape="rect" icon={<Headphones />} label={t('提示音', 'Sound alerts')}>
                  <Switch aria-label={t('提示音', 'Sound alerts')} defaultChecked />
                </Preference>
              </div>
            </TabsContent>
            <TabsContent value="guide">
              <Kbd>Esc</Kbd> {t('关闭面板', 'Close this panel')}
            </TabsContent>
          </Tabs>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button shape="rect">
              {t('返回', 'Back')}
              <ArrowRight />
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
export function PopoverDemo({ animated = true } = {}) {
  const t = useText()
  const [volume, setVolume] = useState(60)
  return (
    <Popover animated={animated}>
      <PopoverTrigger asChild>
        <Button shape="rect" variant="glass">
          <Headphones />
          {t('声音', 'Audio')}
        </Button>
      </PopoverTrigger>
      <PopoverContent aria-label={t('音量', 'Volume')}>
        <Slider
          label={t('音量', 'Volume')}
          value={volume}
          onValueChange={setVolume}
          style={{ width: 'min(260px, 76vw)' }}
        />
      </PopoverContent>
    </Popover>
  )
}
export function TooltipDemo({ animated = true } = {}) {
  const t = useText()
  return (
    <Tooltip animated={animated}>
      <TooltipTrigger asChild>
        <IconButton label={t('设置', 'Settings')}>
          <Adjustments />
        </IconButton>
      </TooltipTrigger>
      <TooltipContent>{t('打开设置', 'Settings')}</TooltipContent>
    </Tooltip>
  )
}
export function DropdownMenuDemo({ animated = true } = {}) {
  const t = useText()
  const [status, set] = useState('')
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 10 }}>
      <DropdownMenu animated={animated}>
        <DropdownMenuTrigger asChild>
          <Button shape="rect" variant="glass">
            {t('操作', 'Actions')}
            <ChevronDown />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent aria-label={t('更多操作', 'Actions')}>
          <DropdownMenuItem onSelect={() => set('edit')}>
            <Pencil />
            {t('编辑', 'Edit')}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem danger onSelect={() => set('remove')}>
            <Trash />
            {t('移除', 'Remove')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <span
        role="status"
        style={{ minHeight: '1.5em', lineHeight: 1.5, fontSize: 13, color: 'var(--f1-muted)' }}
      >
        {status === 'edit'
          ? t('已选编辑', 'Edit selected')
          : status
            ? t('已选移除', 'Remove selected')
            : ''}
      </span>
    </div>
  )
}
export function CommandPaletteDemo({ animated = true } = {}) {
  const t = useText()
  const [mode, set] = useState('day')
  return (
    <CommandPalette
      animated={animated}
      trigger={
        <Button shape="rect" variant="glass">
          {mode === 'day' ? <Sun /> : <Moon />}
          {t('切换光照', 'Change lighting')}
        </Button>
      }
      onSelect={set}
      items={[
        { value: 'day', label: t('日间模式', 'Day mode'), icon: <Sun /> },
        { value: 'night', label: t('夜间模式', 'Night mode'), icon: <Moon /> },
      ]}
    />
  )
}

export function FormDemo() {
  const t = useText()
  const [title, set] = useState('')
  return (
    <Form onValues={(values) => set(String(values.get('project')))}>
      <Input
        shape="rect"
        label={t('项目名称', 'Project name')}
        name="project"
        required
        maxLength={36}
        placeholder="Studio"
      />
      <Button shape="rect" type="submit" size="sm">
        {t('确认', 'Confirm')}
      </Button>
      {title && (
        <div role="status">
          {t('已提交', 'Submitted')} · {title}
        </div>
      )}
    </Form>
  )
}
export function DateRangePickerDemo({ shape }: DemoProps = {}) {
  const t = useText()
  return (
    <DateRangePicker
      shape={shape}
      label={t('统计区间', 'Report period')}
      name="period"
      defaultValue={{ start: '2026-09-01', end: '2026-09-30' }}
    />
  )
}
export function ListboxDemo() {
  const t = useText()
  return (
    <Listbox
      label={t('访问权限', 'Access')}
      defaultValue="view"
      options={[
        { value: 'view', label: t('可查看', 'Viewer') },
        { value: 'comment', label: t('可评论', 'Commenter') },
        { value: 'edit', label: t('可编辑', 'Editor') },
      ]}
    />
  )
}
export function ChipDemo({ shape }: DemoProps = {}) {
  const t = useText()
  const initial = ['React', 'TypeScript', 'CSS']
  const [tags, update] = useState(initial)
  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
      {tags.map((tag) => (
        <Chip
          shape={shape}
          key={tag}
          label={tag}
          onRemove={() => update(tags.filter((v) => v !== tag))}
        />
      ))}
      {!tags.length && (
        <Button shape={shape} size="sm" onClick={() => update(initial)}>
          {t('恢复标签', 'Restore tags')}
        </Button>
      )}
    </div>
  )
}
export function ImageDemo() {
  const t = useText()
  return (
    <Image
      src="/images/ember.svg"
      width={296}
      height={155}
      alt={t('红色渐变背景', 'Red gradient background')}
    />
  )
}
export function ScrollShadowDemo() {
  const t = useText()
  return (
    <ScrollShadow label={t('活动列表', 'Activity')} maxHeight={150}>
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} style={{ padding: 12, borderBottom: '1px solid var(--f1-line)' }}>
          {t('设计稿修订', 'Design revision')} · v{10 - i}
        </div>
      ))}
    </ScrollShadow>
  )
}
export function CircularProgressDemo() {
  const t = useText()
  const [progress, set] = useState(64)
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
      <CircularProgress label={t('完成比例', 'Completion')} showValue value={progress} />
      <Button
        shape="rect"
        variant="glass"
        size="sm"
        onClick={() => set(progress >= 100 ? 0 : Math.min(progress + 12, 100))}
      >
        {progress >= 100 ? t('重置', 'Reset') : t('继续', 'Advance')}
      </Button>
    </div>
  )
}
export function NavbarDemo() {
  const t = useText()
  return (
    <Navbar
      label={t('站点导航', 'Site navigation')}
      brand="Studio"
      current={t('/zh/docs/', '/docs/')}
      links={[
        { label: t('文档', 'Docs'), href: t('/zh/docs/', '/docs/') },
        { label: t('组件', 'Components'), href: t('/zh/components/', '/components/') },
        { label: t('主题', 'Themes'), href: t('/zh/themes/', '/themes/') },
      ]}
    />
  )
}
