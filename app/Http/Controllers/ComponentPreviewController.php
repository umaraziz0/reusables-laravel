<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class ComponentPreviewController extends Controller
{
    public function index(): RedirectResponse
    {
        return to_route('components.buttons');
    }

    public function accordion(): Response
    {
        return Inertia::render('components/Accordion');
    }

    public function alert(): Response
    {
        return Inertia::render('components/Alert');
    }

    public function avatar(): Response
    {
        return Inertia::render('components/Avatar');
    }

    public function badges(): Response
    {
        return Inertia::render('components/Badges');
    }

    public function breadcrumbs(): Response
    {
        return Inertia::render('components/Breadcrumbs');
    }

    public function buttons(): Response
    {
        return Inertia::render('components/Buttons');
    }

    public function card(): Response
    {
        return Inertia::render('components/Card');
    }

    public function collapsible(): Response
    {
        return Inertia::render('components/Collapsible');
    }

    public function dataMutation(): Response
    {
        return Inertia::render('components/DataMutation');
    }

    public function dialog(): Response
    {
        return Inertia::render('components/Dialog');
    }

    public function drawer(): Response
    {
        return Inertia::render('components/Drawer');
    }

    public function errorPage(): Response
    {
        return Inertia::render('components/ErrorPage');
    }

    public function fileInput(): Response
    {
        return Inertia::render('components/FileInput');
    }

    public function image(): Response
    {
        return Inertia::render('components/Image');
    }

    public function menu(): Response
    {
        return Inertia::render('components/Menu');
    }

    public function navigationMenu(): Response
    {
        return Inertia::render('components/NavigationMenu');
    }

    public function numberInput(): Response
    {
        return Inertia::render('components/NumberInput');
    }

    public function otpInput(): Response
    {
        return Inertia::render('components/OtpInput');
    }

    public function pagination(): Response
    {
        return Inertia::render('components/Pagination');
    }

    public function passwordInput(): Response
    {
        return Inertia::render('components/PasswordInput');
    }

    public function popover(): Response
    {
        return Inertia::render('components/Popover');
    }

    public function scorecard(): Response
    {
        return Inertia::render('components/Scorecard');
    }

    public function scrollArea(): Response
    {
        return Inertia::render('components/ScrollArea');
    }

    public function segmentedControl(): Response
    {
        return Inertia::render('components/SegmentedControl');
    }

    public function separator(): Response
    {
        return Inertia::render('components/Separator');
    }

    public function siteFooter(): Response
    {
        return Inertia::render('components/SiteFooter');
    }

    public function siteHeader(): Response
    {
        return Inertia::render('components/SiteHeader');
    }

    public function skeleton(): Response
    {
        return Inertia::render('components/Skeleton');
    }

    public function spinner(): Response
    {
        return Inertia::render('components/Spinner');
    }

    public function table(): Response
    {
        $statuses = ['paid', 'pending', 'unpaid'];
        $methods  = ['Credit Card', 'PayPal', 'Bank Transfer'];

        $invoices = Collection::range(1, 47)->map(fn (int $number): array => [
            'id'     => $number,
            'number' => sprintf('INV-%03d', $number),
            'status' => $statuses[$number % 3],
            'method' => $methods[$number % 3],
            'amount' => 50 + (($number * 17) % 450),
        ]);

        return Inertia::render('components/Table', [
            'invoices' => $invoices->paginate(10),
        ]);
    }

    public function tabs(): Response
    {
        return Inertia::render('components/Tabs');
    }

    public function toast(): Response
    {
        return Inertia::render('components/Toast');
    }

    public function tooltip(): Response
    {
        return Inertia::render('components/Tooltip');
    }

    // --- Form Components --- //

    public function formInputField(): Response
    {
        return Inertia::render('components/Form/InputField');
    }

    public function formInputGroupField(): Response
    {
        return Inertia::render('components/Form/InputGroupField');
    }

    public function formPhoneNumberField(): Response
    {
        return Inertia::render('components/Form/PhoneNumberField');
    }

    public function formSelectField(): Response
    {
        return Inertia::render('components/Form/SelectField');
    }

    public function formSearchSelectField(): Response
    {
        return Inertia::render('components/Form/SearchSelectField');
    }

    public function formNumberField(): Response
    {
        return Inertia::render('components/Form/NumberField');
    }

    public function formPasswordField(): Response
    {
        return Inertia::render('components/Form/PasswordField');
    }

    public function formTextareaField(): Response
    {
        return Inertia::render('components/Form/TextareaField');
    }

    public function formCaptchaField(): Response
    {
        return Inertia::render('components/Form/CaptchaField');
    }

    public function formCheckboxField(): Response
    {
        return Inertia::render('components/Form/CheckboxField');
    }

    public function formRadioField(): Response
    {
        return Inertia::render('components/Form/RadioField');
    }

    public function formSwitchField(): Response
    {
        return Inertia::render('components/Form/SwitchField');
    }

    public function formDatePickerField(): Response
    {
        return Inertia::render('components/Form/DatePickerField');
    }

    public function formDateRangePickerField(): Response
    {
        return Inertia::render('components/Form/DateRangePickerField');
    }

    public function formFileField(): Response
    {
        return Inertia::render('components/Form/FileField');
    }

    public function formFileDropzoneField(): Response
    {
        return Inertia::render('components/Form/FileDropzoneField');
    }

    public function chartsBarChart(): Response
    {
        return Inertia::render('components/Charts/BarChart');
    }

    public function chartsAreaChart(): Response
    {
        return Inertia::render('components/Charts/AreaChart');
    }

    public function chartsLineChart(): Response
    {
        return Inertia::render('components/Charts/LineChart');
    }

    public function chartsPieChart(): Response
    {
        return Inertia::render('components/Charts/PieChart');
    }
}
