export const translations = {
  en: {
    // Nav
    nav_dashboard: 'Dashboard', nav_patients: 'Patients', nav_prescriptions: 'Prescriptions',
    nav_inventory: 'Inventory', nav_orders: 'Orders', nav_reports: 'Reports',
    app_name: 'OptiShop', app_subtitle: 'Optical Management', version: 'OptiShop v1.0',

    // Common
    add: 'Add', edit: 'Edit', delete: 'Delete', save: 'Save', cancel: 'Cancel', close: 'Close',
    search: 'Search', actions: 'Actions', notes: 'Notes', date: 'Date', name: 'Name',
    phone: 'Phone', email: 'Email', status: 'Status', total: 'Total', paid: 'Paid',
    loading: 'Loading...', saving: 'Saving...', creating: 'Creating...', update: 'Update',
    no_data: 'No data', print: 'Print', back: 'Back', apply: 'Apply', from: 'From', to: 'To',

    // Dashboard
    dashboard_title: 'Dashboard', dashboard_subtitle: "Welcome back — here's what's happening today.",
    stat_total_patients: 'Total Patients', stat_todays_orders: "Today's Orders",
    stat_monthly_revenue: 'Monthly Revenue', stat_low_stock: 'Low Stock Items',
    stat_out_of_stock: 'out of stock', revenue_last_14: 'Revenue — Last 14 Days',
    orders_by_status: 'Orders by Status', recent_orders: 'Recent Orders',
    no_revenue_data: 'No revenue data yet', no_orders_yet: 'No orders yet', order_num: 'Order #',

    // Patients
    patients_title: 'Patients', total_patients_sub: 'total patients', add_patient: 'Add Patient',
    edit_patient: 'Edit Patient', full_name: 'Full Name', full_name_ph: 'e.g. John Smith',
    dob: 'Date of Birth', address: 'Address', address_ph: '123 Main St',
    notes_ph: 'Allergies, preferences, reminders...', registered: 'Registered',
    search_patients: 'Search by name, phone, email...', no_patients: 'No patients found',
    name_required: 'Name is required', print_patient_report: 'Print Report',
    patient_name_exists: 'Patient name already registered',
    patient_phone_exists: 'Phone number already registered to',

    // Prescriptions
    prescriptions_title: 'Prescriptions', total_records_sub: 'total records',
    new_prescription: 'New Prescription', save_prescription: 'Save Prescription',
    exam_date: 'Exam Date', right_eye: 'OD — Right Eye', left_eye: 'OS — Left Eye',
    sphere: 'Sphere', cylinder: 'Cylinder', axis: 'Axis', add_power: 'Add', va: 'VA',
    pd_label: 'PD (Pupillary Distance)', search_prescriptions: 'Search by patient or date...',
    no_prescriptions: 'No prescriptions found', rx_required: 'Patient and date are required',
    recommendations: 'Recommendations...',

    // Inventory
    inventory_title: 'Inventory', total_items_sub: 'items', add_item: 'Add Item',
    add_item_title: 'Add Inventory Item', edit_item: 'Edit Item', category: 'Category',
    brand: 'Brand', brand_ph: 'Brand name', sku: 'SKU', quantity: 'Quantity',
    cost_price: 'Cost Price (OMR)', selling_price: 'Selling Price (OMR)', margin: 'Margin',
    description: 'Description', description_ph: 'Item description...', item_name: 'Item Name',
    item_name_ph: 'e.g. Ray-Ban Clubmaster', low_stock_alert: 'item(s) low on stock',
    out_of_stock_alert: 'item(s) out of stock', all_categories: 'All Categories',
    cat_frame: 'Frames', cat_lens: 'Lenses', cat_contact_lens: 'Contact Lenses',
    cat_accessory: 'Accessories', no_items: 'No items found',
    out_of_stock_label: 'Out of stock', low_label: 'Low', stock_col: 'Stock',
    name_cat_required: 'Name and category are required',

    // Orders
    orders_title: 'Orders', total_orders_sub: 'total orders', new_order: 'New Order',
    create_order: 'Create Order', order_col: 'Order', patient_col: 'Patient',
    amount_col: 'Amount', paid_col: 'Paid', date_col: 'Date',
    select_patient: 'Select patient...', amount_paid: 'Amount Paid (OMR)',
    add_items_section: 'Add Items', select_item: 'Select item...', qty: 'Qty',
    no_cart_items: 'No items added yet', special_instructions: 'Special instructions...',
    no_orders: 'No orders found', patient_required: 'Select a patient',
    items_required: 'Add at least one item', mark: 'Mark',
    cancel_delete: 'Cancel and delete Order', view_order: 'Order',
    status_pending: 'Pending', status_processing: 'Processing', status_ready: 'Ready',
    status_delivered: 'Delivered', status_cancelled: 'Cancelled',

    // Reports
    reports_title: 'Reports & Analytics', reports_subtitle: 'Business performance overview',
    total_revenue: 'Total Revenue', total_orders: 'Total Orders', pending_payment: 'Pending Payment',
    revenue_trend: 'Revenue Trend', last_14_days: 'Last 14 Days', last_30_days: 'Last 30 Days',
    last_12_weeks: 'Last 12 Weeks', last_6_months: 'Last 6 Months',
    no_period_data: 'No data for this period', inventory_by_cat: 'Inventory by Category',
    top_products: 'Top Products by Revenue', rank_col: '#', product_col: 'Product',
    units_sold: 'Units Sold', revenue_col: 'Revenue', revenue_share: 'Revenue Share',
    no_sales: 'No sales data yet', inventory_status_title: 'Inventory Status by Category',
    total_stock: 'Total Stock', stock_value: 'Stock Value (Cost)', low_stock_col: 'Low Stock Items',
    all_good: 'All good', no_inventory: 'No inventory data', print_admin_report: 'Print Admin Report',

    // Print reports
    patient_report: 'Patient Report', patient_info: 'Patient Information',
    prescription_history: 'Prescription History', order_history: 'Order History',
    generated_on: 'Generated on', no_rx_recorded: 'No prescriptions recorded',
    no_orders_recorded: 'No orders recorded', admin_report: 'Admin Report',
    date_range: 'Date Range', summary_stats: 'Summary Statistics',
    revenue_by_period: 'Revenue by Period', orders_summary: 'Orders Summary',
    count_col: 'Count', top_10_products: 'Top 10 Products',
    optical_shop: 'Optical Shop', report_for: 'Report for',
    items_col: 'Items',

    // Settings
    nav_settings: 'Settings', settings_title: 'Shop Settings',
    settings_subtitle: 'Manage your shop information used in reports and invoices',
    shop_name: 'Shop Name (English)', shop_arabic_name: 'Shop Name (Arabic)',
    tagline: 'Tagline (English)', tagline_ar: 'Tagline (Arabic)',
    vat_number: 'VAT Number', cr_number: 'Commercial Registration No.',
    website: 'Website', save_settings: 'Save Settings', settings_saved: 'Settings saved successfully',

    // Invoice / Order bill
    invoice: 'INVOICE', invoice_number: 'Invoice No.', invoice_date: 'Date',
    bill_to: 'Bill To', subtotal: 'Subtotal', balance_due: 'Balance Due',
    thank_you: 'Thank you for your business!', print_invoice: 'Print Invoice',

    // Prescription print
    print_prescription: 'Print Prescription', optical_prescription: 'Optical Prescription',
    prescribing_doctor: 'Prescribing Doctor', doctor_signature: 'Signature',
    doctor_stamp: 'Stamp', valid_one_year: 'This prescription is valid for one year from the date of issue.',

    // Backup & Recovery
    nav_backup: 'Backup & Recovery',
    backup_title: 'Backup & Recovery',
    backup_subtitle: 'Export, import, and manage your shop data backups',
    backup_export_title: 'Export Data',
    backup_export_desc: 'Download a complete copy of all shop data as a JSON file',
    backup_download: 'Download Backup',
    backup_save_server: 'Save Backup on Server',
    backup_import_title: 'Restore from File',
    backup_import_desc: 'Upload a previously exported backup file to restore all data',
    backup_choose_file: 'Choose Backup File (.json)',
    backup_import_note: 'Warning: this will overwrite all current data. A safety backup is created automatically before restoring.',
    backup_import_confirm: 'This will replace ALL current data with the contents of the backup file. A safety backup will be saved first. Continue?',
    backup_restore_confirm: 'This will replace ALL current data with this backup. A safety backup will be saved first. Continue?',
    backup_delete_confirm: 'Delete this backup file? This cannot be undone.',
    backup_list_title: 'Saved Backups',
    backup_list_desc: 'Backups saved on this server — click Restore to recover any version',
    backup_no_backups: 'No saved backups yet. Use "Save Backup on Server" to create one.',
    backup_restore: 'Restore',
    backup_save_location_hint: 'Download opens a "Save As" dialog so you can choose where to save the file.',
    backup_refresh: 'Refresh',
    backup_created: 'Backup saved successfully',
    backup_downloaded: 'Backup file downloaded successfully',
    backup_restored: 'Data restored successfully. Reload the page to see changes.',
    backup_deleted: 'Backup deleted',
    backup_error: 'Operation failed. Please try again.',
    backup_invalid_file: 'Invalid backup file. Please select a valid OptiShop JSON backup.',

    // About
    nav_about: 'About',
    about_title: 'About OptiShop',
    about_description: 'OptiShop is a complete optical shop management system designed to help opticians manage their daily operations efficiently. It covers everything from patient records and eye prescriptions to inventory, sales orders, and business reports — all in one place.',
    about_features_title: 'Key Features',
    about_f1: 'Patient Records — store contact info, notes, and visit history',
    about_f2: 'Eye Prescriptions — full OD / OS prescription records with VA and PD',
    about_f3: 'Inventory — frames, lenses, contact lenses, and accessories with stock alerts',
    about_f4: 'Orders & Invoices — create orders, track payments, and print invoices',
    about_f5: 'Reports & Analytics — revenue trends, top products, and inventory status',
    about_f6: 'Arabic & English — full bilingual support with RTL layout',
    about_support_title: 'Technical Support',
    about_support_email: 'Email',
    about_support_mobile: 'Mobile',
    about_built: 'Built for optical shops in the Sultanate of Oman',
  },
  ar: {
    // Nav
    nav_dashboard: 'لوحة التحكم', nav_patients: 'المرضى', nav_prescriptions: 'الوصفات الطبية',
    nav_inventory: 'المخزون', nav_orders: 'الطلبات', nav_reports: 'التقارير',
    app_name: 'أوبتي شوب', app_subtitle: 'إدارة البصريات', version: 'أوبتي شوب v1.0',

    // Common
    add: 'إضافة', edit: 'تعديل', delete: 'حذف', save: 'حفظ', cancel: 'إلغاء', close: 'إغلاق',
    search: 'بحث', actions: 'الإجراءات', notes: 'ملاحظات', date: 'التاريخ', name: 'الاسم',
    phone: 'الهاتف', email: 'البريد الإلكتروني', status: 'الحالة', total: 'الإجمالي',
    paid: 'المدفوع', loading: 'جارٍ التحميل...', saving: 'جارٍ الحفظ...',
    creating: 'جارٍ الإنشاء...', update: 'تحديث', no_data: 'لا توجد بيانات',
    print: 'طباعة', back: 'رجوع', apply: 'تطبيق', from: 'من', to: 'إلى',

    // Dashboard
    dashboard_title: 'لوحة التحكم', dashboard_subtitle: 'مرحباً بعودتك — إليك ما يحدث اليوم.',
    stat_total_patients: 'إجمالي المرضى', stat_todays_orders: 'طلبات اليوم',
    stat_monthly_revenue: 'إيرادات الشهر', stat_low_stock: 'عناصر المخزون المنخفض',
    stat_out_of_stock: 'نفد من المخزون', revenue_last_14: 'الإيرادات — آخر 14 يوم',
    orders_by_status: 'الطلبات حسب الحالة', recent_orders: 'الطلبات الأخيرة',
    no_revenue_data: 'لا توجد بيانات إيرادات بعد', no_orders_yet: 'لا توجد طلبات بعد',
    order_num: 'طلب #',

    // Patients
    patients_title: 'المرضى', total_patients_sub: 'إجمالي المرضى', add_patient: 'إضافة مريض',
    edit_patient: 'تعديل بيانات المريض', full_name: 'الاسم الكامل',
    full_name_ph: 'مثال: أحمد محمد', dob: 'تاريخ الميلاد', address: 'العنوان',
    address_ph: 'العنوان الكامل', notes_ph: 'الحساسية، التفضيلات، التذكيرات...',
    registered: 'تاريخ التسجيل', search_patients: 'بحث بالاسم، الهاتف، البريد...',
    no_patients: 'لا يوجد مرضى', name_required: 'الاسم مطلوب',
    patient_name_exists: 'اسم المريض مسجل بالفعل',
    patient_phone_exists: 'رقم الهاتف مسجل بالفعل لـ',
    print_patient_report: 'طباعة التقرير',

    // Prescriptions
    prescriptions_title: 'الوصفات الطبية', total_records_sub: 'إجمالي السجلات',
    new_prescription: 'وصفة طبية جديدة', save_prescription: 'حفظ الوصفة',
    exam_date: 'تاريخ الفحص', right_eye: 'العين اليمنى (OD)', left_eye: 'العين اليسرى (OS)',
    sphere: 'كروي', cylinder: 'أسطواني', axis: 'المحور', add_power: 'إضافة',
    va: 'حدة البصر', pd_label: 'المسافة الحدقية (PD)',
    search_prescriptions: 'بحث بالمريض أو التاريخ...', no_prescriptions: 'لا توجد وصفات طبية',
    rx_required: 'المريض والتاريخ مطلوبان', recommendations: 'التوصيات...',

    // Inventory
    inventory_title: 'المخزون', total_items_sub: 'عنصر', add_item: 'إضافة عنصر',
    add_item_title: 'إضافة عنصر للمخزون', edit_item: 'تعديل العنصر', category: 'الفئة',
    brand: 'الماركة', brand_ph: 'اسم الماركة', sku: 'رمز المنتج', quantity: 'الكمية',
    cost_price: 'سعر التكلفة (OMR)', selling_price: 'سعر البيع (OMR)', margin: 'هامش الربح',
    description: 'الوصف', description_ph: 'وصف العنصر...', item_name: 'اسم العنصر',
    item_name_ph: 'مثال: ريبان كلوب ماستر', low_stock_alert: 'عنصر بمخزون منخفض',
    out_of_stock_alert: 'عنصر نفد من المخزون', all_categories: 'جميع الفئات',
    cat_frame: 'الإطارات', cat_lens: 'العدسات', cat_contact_lens: 'العدسات اللاصقة',
    cat_accessory: 'الإكسسوارات', no_items: 'لا توجد عناصر',
    out_of_stock_label: 'نفد المخزون', low_label: 'منخفض', stock_col: 'المخزون',
    name_cat_required: 'الاسم والفئة مطلوبان',

    // Orders
    orders_title: 'الطلبات', total_orders_sub: 'إجمالي الطلبات', new_order: 'طلب جديد',
    create_order: 'إنشاء الطلب', order_col: 'الطلب', patient_col: 'المريض',
    amount_col: 'المبلغ', paid_col: 'المدفوع', date_col: 'التاريخ',
    select_patient: 'اختر مريضاً...', amount_paid: 'المبلغ المدفوع (OMR)',
    add_items_section: 'إضافة عناصر', select_item: 'اختر عنصراً...', qty: 'الكمية',
    no_cart_items: 'لم تتم إضافة عناصر بعد', special_instructions: 'تعليمات خاصة...',
    no_orders: 'لا توجد طلبات', patient_required: 'اختر مريضاً',
    items_required: 'أضف عنصراً واحداً على الأقل', mark: 'تحديد',
    cancel_delete: 'إلغاء وحذف الطلب', view_order: 'الطلب',
    status_pending: 'معلق', status_processing: 'قيد المعالجة', status_ready: 'جاهز',
    status_delivered: 'تم التسليم', status_cancelled: 'ملغى',

    // Reports
    reports_title: 'التقارير والتحليلات', reports_subtitle: 'نظرة عامة على أداء الأعمال',
    total_revenue: 'إجمالي الإيرادات', total_orders: 'إجمالي الطلبات',
    pending_payment: 'مدفوعات معلقة', revenue_trend: 'اتجاه الإيرادات',
    last_14_days: 'آخر 14 يوم', last_30_days: 'آخر 30 يوم',
    last_12_weeks: 'آخر 12 أسبوع', last_6_months: 'آخر 6 أشهر',
    no_period_data: 'لا توجد بيانات لهذه الفترة', inventory_by_cat: 'المخزون حسب الفئة',
    top_products: 'أفضل المنتجات من حيث الإيرادات', rank_col: '#', product_col: 'المنتج',
    units_sold: 'الوحدات المباعة', revenue_col: 'الإيرادات', revenue_share: 'حصة الإيرادات',
    no_sales: 'لا توجد بيانات مبيعات بعد',
    inventory_status_title: 'حالة المخزون حسب الفئة', total_stock: 'إجمالي المخزون',
    stock_value: 'قيمة المخزون (التكلفة)', low_stock_col: 'عناصر منخفضة المخزون',
    all_good: 'كل شيء جيد', no_inventory: 'لا توجد بيانات مخزون',
    print_admin_report: 'طباعة تقرير الإدارة',

    // Print reports
    patient_report: 'تقرير المريض', patient_info: 'معلومات المريض',
    prescription_history: 'سجل الوصفات الطبية', order_history: 'سجل الطلبات',
    generated_on: 'تم إنشاؤه في', no_rx_recorded: 'لا توجد وصفات طبية مسجلة',
    no_orders_recorded: 'لا توجد طلبات مسجلة', admin_report: 'تقرير الإدارة',
    date_range: 'نطاق التاريخ', summary_stats: 'الإحصاءات الملخصة',
    revenue_by_period: 'الإيرادات حسب الفترة', orders_summary: 'ملخص الطلبات',
    count_col: 'العدد', top_10_products: 'أفضل 10 منتجات',
    optical_shop: 'محل البصريات', report_for: 'تقرير عن',
    items_col: 'العناصر',

    // Settings
    nav_settings: 'الإعدادات', settings_title: 'إعدادات المحل',
    settings_subtitle: 'إدارة معلومات محلك المستخدمة في التقارير والفواتير',
    shop_name: 'اسم المحل (إنجليزي)', shop_arabic_name: 'اسم المحل (عربي)',
    tagline: 'الشعار (إنجليزي)', tagline_ar: 'الشعار (عربي)',
    vat_number: 'رقم ضريبة القيمة المضافة', cr_number: 'رقم السجل التجاري',
    website: 'الموقع الإلكتروني', save_settings: 'حفظ الإعدادات', settings_saved: 'تم حفظ الإعدادات بنجاح',

    // Invoice
    invoice: 'فاتورة', invoice_number: 'رقم الفاتورة', invoice_date: 'التاريخ',
    bill_to: 'فاتورة إلى', subtotal: 'المجموع الفرعي', balance_due: 'الرصيد المستحق',
    thank_you: 'شكراً لثقتكم بنا!', print_invoice: 'طباعة الفاتورة',

    // Prescription print
    print_prescription: 'طباعة الوصفة', optical_prescription: 'وصفة طبية بصرية',
    prescribing_doctor: 'الطبيب المعالج', doctor_signature: 'التوقيع',
    doctor_stamp: 'الختم', valid_one_year: 'هذه الوصفة صالحة لمدة سنة واحدة من تاريخ الإصدار.',

    // Backup & Recovery
    nav_backup: 'النسخ الاحتياطي',
    backup_title: 'النسخ الاحتياطي والاسترداد',
    backup_subtitle: 'تصدير واستيراد وإدارة نسخ البيانات الاحتياطية',
    backup_export_title: 'تصدير البيانات',
    backup_export_desc: 'تنزيل نسخة كاملة من جميع بيانات المحل كملف JSON',
    backup_download: 'تنزيل النسخة الاحتياطية',
    backup_save_server: 'حفظ النسخة على الخادم',
    backup_import_title: 'استعادة من ملف',
    backup_import_desc: 'رفع ملف نسخة احتياطية سابقة لاستعادة جميع البيانات',
    backup_choose_file: 'اختر ملف النسخة الاحتياطية (.json)',
    backup_import_note: 'تحذير: سيؤدي هذا إلى استبدال جميع البيانات الحالية. يتم إنشاء نسخة احتياطية آمنة تلقائياً قبل الاستعادة.',
    backup_import_confirm: 'سيتم استبدال جميع البيانات الحالية بمحتوى ملف النسخة الاحتياطية. ستُحفظ نسخة احتياطية آمنة أولاً. هل تريد المتابعة؟',
    backup_restore_confirm: 'سيتم استبدال جميع البيانات الحالية بهذه النسخة الاحتياطية. ستُحفظ نسخة احتياطية آمنة أولاً. هل تريد المتابعة؟',
    backup_delete_confirm: 'حذف ملف النسخة الاحتياطية هذا؟ لا يمكن التراجع عن هذا.',
    backup_list_title: 'النسخ الاحتياطية المحفوظة',
    backup_list_desc: 'النسخ المحفوظة على الخادم — انقر استعادة لاسترداد أي إصدار',
    backup_no_backups: 'لا توجد نسخ احتياطية محفوظة بعد. استخدم "حفظ النسخة على الخادم" لإنشاء واحدة.',
    backup_restore: 'استعادة',
    backup_save_location_hint: 'التنزيل يفتح نافذة "حفظ باسم" لتختار مكان حفظ الملف.',
    backup_refresh: 'تحديث',
    backup_created: 'تم حفظ النسخة الاحتياطية بنجاح',
    backup_downloaded: 'تم تنزيل ملف النسخة الاحتياطية بنجاح',
    backup_restored: 'تمت استعادة البيانات بنجاح. أعد تحميل الصفحة لرؤية التغييرات.',
    backup_deleted: 'تم حذف النسخة الاحتياطية',
    backup_error: 'فشلت العملية. يرجى المحاولة مرة أخرى.',
    backup_invalid_file: 'ملف النسخة الاحتياطية غير صالح. يرجى اختيار ملف JSON صالح من OptiShop.',

    // About
    nav_about: 'حول التطبيق',
    about_title: 'حول أوبتي شوب',
    about_description: 'أوبتي شوب هو نظام متكامل لإدارة محلات البصريات، مصمم لمساعدة أصحاب المحلات على إدارة عملياتهم اليومية بكفاءة. يشمل النظام إدارة سجلات المرضى، والوصفات الطبية، والمخزون، وطلبات البيع، والفواتير، والتقارير — كل ذلك في مكان واحد.',
    about_features_title: 'المميزات الرئيسية',
    about_f1: 'سجلات المرضى — معلومات التواصل والملاحظات وسجل الزيارات',
    about_f2: 'الوصفات الطبية — سجلات OD / OS كاملة مع حدة البصر والمسافة الحدقية',
    about_f3: 'المخزون — إطارات وعدسات وعدسات لاصقة وإكسسوارات مع تنبيهات المخزون',
    about_f4: 'الطلبات والفواتير — إنشاء الطلبات وتتبع المدفوعات وطباعة الفواتير',
    about_f5: 'التقارير والتحليلات — اتجاهات الإيرادات وأفضل المنتجات وحالة المخزون',
    about_f6: 'عربي وإنجليزي — دعم كامل للغتين مع تخطيط RTL',
    about_support_title: 'الدعم الفني',
    about_support_email: 'البريد الإلكتروني',
    about_support_mobile: 'الجوال',
    about_built: 'مصمم لمحلات البصريات في سلطنة عُمان',
  }
};

export type Lang = 'en' | 'ar';
export type TKey = keyof typeof translations.en;
