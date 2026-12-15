<script setup lang="ts">
import type { NavItem } from '@/types';

import {
  AlertCircle,
  AppWindow,
  CalendarDays,
  CalendarRange,
  ChartArea,
  ChartColumn,
  ChartLine,
  ChartPie,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronsRight,
  ChevronsUpDown,
  CircleDot,
  CircleUserRound,
  CloudDownload,
  CloudUpload,
  Columns3,
  CreditCard,
  Ellipsis,
  Eye,
  FileUp,
  FormInput,
  Gauge,
  KeyRound,
  LetterText,
  LockKeyhole,
  ListChevronsUpDown,
  ListCollapse,
  LoaderCircle,
  Menu,
  MessageSquare,
  MessageSquareMore,
  MessageSquareText,
  Navigation,
  Calculator,
  Hash,
  Image,
  PanelBottom,
  PanelRight,
  PanelsTopLeft,
  PanelTop,
  Paperclip,
  Phone,
  RectangleEllipsis,
  ScrollText,
  SeparatorHorizontal,
  ShieldCheck,
  SquareCheckBig,
  SquarePower,
  Table,
  Tag,
  TextCursorInput,
  TextSearch,
  ToggleRight,
  TriangleAlert,
  Upload,
} from '@lucide/vue';
// --- Types --- //
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from '@ui-sdk/vue/collapsible';

import {
  chartsAreaChart,
  chartsBarChart,
  chartsLineChart,
  chartsPieChart,
  formCaptchaField,
  formCheckboxField,
  formDatePickerField,
  formDateRangePickerField,
  formFileDropzoneField,
  formFileField,
  formInputField,
  formInputGroupField,
  formNumberField,
  formPasswordField,
  formPhoneNumberField,
  formRadioField,
  formSearchSelectField,
  formSelectField,
  formSwitchField,
  formTextareaField,
} from '@/actions/App/Http/Controllers/ComponentPreviewController';
// --- Components --- //
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/composables/useCurrentUrl';
import {
  accordion,
  alert,
  avatar,
  badges,
  breadcrumbs,
  buttons,
  card,
  collapsible,
  dataFetching,
  dataMutation,
  dialog,
  drawer,
  errorPage,
  fileInput,
  image,
  menu,
  navigationMenu,
  numberInput,
  otpInput,
  pagination,
  passwordInput,
  popover,
  scorecard,
  scrollArea,
  segmentedControl,
  separator,
  siteFooter,
  siteHeader,
  skeleton,
  spinner,
  table,
  tabs,
  toast,
  tooltip,
} from '@/routes/components';

// --- Constants --- //

const componentNavItems: Array<NavItem> = [
  {
    title: 'Accordion',
    href: accordion(),
    icon: ListCollapse,
  },
  {
    title: 'Alert',
    href: alert(),
    icon: AlertCircle,
  },
  {
    title: 'Avatar',
    href: avatar(),
    icon: CircleUserRound,
  },
  {
    title: 'Badges',
    href: badges(),
    icon: Tag,
  },
  {
    title: 'Breadcrumbs',
    href: breadcrumbs(),
    icon: ChevronsRight,
  },
  {
    title: 'Buttons',
    href: buttons(),
    icon: SquarePower,
  },
  {
    title: 'Card',
    href: card(),
    icon: CreditCard,
  },
  {
    title: 'Charts',
    href: chartsBarChart(),
    icon: ChartNoAxesCombined,
    isFolder: true,
    subItems: [
      {
        title: 'Area Chart',
        href: chartsAreaChart(),
        icon: ChartArea,
      },
      {
        title: 'Bar Chart',
        href: chartsBarChart(),
        icon: ChartColumn,
      },
      {
        title: 'Line Chart',
        href: chartsLineChart(),
        icon: ChartLine,
      },
      {
        title: 'Pie Chart',
        href: chartsPieChart(),
        icon: ChartPie,
      },
    ],
  },
  {
    title: 'Collapsible',
    href: collapsible(),
    icon: ChevronsUpDown,
  },
  {
    title: 'Data Fetching',
    href: dataFetching(),
    icon: CloudDownload,
  },
  {
    title: 'Data Mutation',
    href: dataMutation(),
    icon: CloudUpload,
  },
  {
    title: 'Dialog',
    href: dialog(),
    icon: AppWindow,
  },
  {
    title: 'Drawer',
    href: drawer(),
    icon: PanelRight,
  },
  {
    title: 'Error Page',
    href: errorPage(),
    icon: TriangleAlert,
  },
  {
    title: 'File Input',
    href: fileInput(),
    icon: FileUp,
  },
  {
    title: 'Form',
    href: formInputField(),
    icon: FormInput,
    isFolder: true,
    subItems: [
      {
        title: 'Captcha Field',
        href: formCaptchaField(),
        icon: ShieldCheck,
      },
      {
        title: 'Checkbox Field',
        href: formCheckboxField(),
        icon: SquareCheckBig,
      },
      {
        title: 'Date Picker Field',
        href: formDatePickerField(),
        icon: CalendarDays,
      },
      {
        title: 'Date Range Picker Field',
        href: formDateRangePickerField(),
        icon: CalendarRange,
      },
      {
        title: 'File Dropzone Field',
        href: formFileDropzoneField(),
        icon: Upload,
      },
      {
        title: 'File Field',
        href: formFileField(),
        icon: Paperclip,
      },
      {
        title: 'Input Field',
        href: formInputField(),
        icon: FormInput,
      },
      {
        title: 'Input Group Field',
        href: formInputGroupField(),
        icon: TextCursorInput,
      },
      {
        title: 'Number Field',
        href: formNumberField(),
        icon: Calculator,
      },
      {
        title: 'Password Field',
        href: formPasswordField(),
        icon: LockKeyhole,
      },
      {
        title: 'Phone Number Field',
        href: formPhoneNumberField(),
        icon: Phone,
      },
      {
        title: 'Radio Field',
        href: formRadioField(),
        icon: CircleDot,
      },
      {
        title: 'Search Select Field',
        href: formSearchSelectField(),
        icon: TextSearch,
      },
      {
        title: 'Select Field',
        href: formSelectField(),
        icon: ListChevronsUpDown,
      },
      {
        title: 'Switch Field',
        href: formSwitchField(),
        icon: ToggleRight,
      },
      {
        title: 'Textarea Field',
        href: formTextareaField(),
        icon: LetterText,
      },
    ],
  },
  {
    title: 'Image',
    href: image(),
    icon: Image,
  },
  {
    title: 'Menu',
    href: menu(),
    icon: Menu,
  },
  {
    title: 'Navigation Menu',
    href: navigationMenu(),
    icon: Navigation,
  },
  {
    title: 'Number Input',
    href: numberInput(),
    icon: Hash,
  },
  {
    title: 'OTP Input',
    href: otpInput(),
    icon: KeyRound,
  },
  {
    title: 'Pagination',
    href: pagination(),
    icon: Ellipsis,
  },
  {
    title: 'Password Input',
    href: passwordInput(),
    icon: Eye,
  },
  {
    title: 'Popover',
    href: popover(),
    icon: MessageSquareMore,
  },
  {
    title: 'Scorecard',
    href: scorecard(),
    icon: Gauge,
  },
  {
    title: 'Scroll Area',
    href: scrollArea(),
    icon: ScrollText,
  },
  {
    title: 'Segmented Control',
    href: segmentedControl(),
    icon: Columns3,
  },
  {
    title: 'Separator',
    href: separator(),
    icon: SeparatorHorizontal,
  },
  {
    title: 'Site Footer',
    href: siteFooter(),
    icon: PanelBottom,
  },
  {
    title: 'Site Header',
    href: siteHeader(),
    icon: PanelsTopLeft,
  },
  {
    title: 'Skeleton',
    href: skeleton(),
    icon: RectangleEllipsis,
  },
  {
    title: 'Spinner',
    href: spinner(),
    icon: LoaderCircle,
  },
  {
    title: 'Table',
    href: table(),
    icon: Table,
  },
  {
    title: 'Tabs',
    href: tabs(),
    icon: PanelTop,
  },
  {
    title: 'Toast',
    href: toast(),
    icon: MessageSquare,
  },
  {
    title: 'Tooltip',
    href: tooltip(),
    icon: MessageSquareText,
  },
];

// --- Hooks --- //

const { isCurrentUrl } = useCurrentUrl();

// --- Methods --- //

const hasActiveSubItem = (item: NavItem): boolean => {
  return item.subItems?.some((subItem) => isCurrentUrl(subItem.href)) ?? false;
};
</script>

<template>
  <Sidebar collapsible="icon" variant="inset">
    <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg" :href="buttons()">
            <span class="ml-1 truncate text-sm font-semibold">Components</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>

    <SidebarContent>
      <SidebarGroup class="px-2 py-0">
        <SidebarGroupLabel>Preview</SidebarGroupLabel>
        <SidebarMenu>
          <SidebarMenuItem v-for="item in componentNavItems" :key="item.title">
            <!-- Menu Folder -->
            <Collapsible
              v-if="item.isFolder"
              :default-open="hasActiveSubItem(item)"
              class="group/collapsible"
            >
              <SidebarMenuButton class="cursor-pointer" :tooltip="item.title">
                <template #render="{ props }">
                  <CollapsibleTrigger v-bind="props">
                    <component :is="item.icon" />
                    <span>{{ item.title }}</span>
                    <ChevronDown
                      class="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-180"
                    />
                  </CollapsibleTrigger>
                </template>
              </SidebarMenuButton>

              <CollapsiblePanel
                class="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
              >
                <div
                  class="flex flex-col gap-1 py-1 pl-4 group-data-[collapsible=icon]:pl-0"
                >
                  <SidebarMenuButton
                    v-for="subItem in item.subItems"
                    :is-active="isCurrentUrl(subItem.href)"
                    :key="subItem.title"
                    :href="subItem.href"
                  >
                    <component :is="subItem.icon" />
                    <span>{{ subItem.title }}</span>
                  </SidebarMenuButton>
                </div>
              </CollapsiblePanel>
            </Collapsible>

            <!-- Menu Item -->
            <SidebarMenuButton
              v-else
              :is-active="isCurrentUrl(item.href)"
              :tooltip="item.title"
              :href="item.href"
            >
              <component :is="item.icon" />
              <span>{{ item.title }}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>
  </Sidebar>
  <slot />
</template>
