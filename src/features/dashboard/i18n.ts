import { defineBi } from '@/i18n'

export const dictionary = defineBi({
  'dash.morning': ['صباح الخير، {name}', 'Good morning, {name}'],
  'dash.afternoon': ['مساء الخير، {name}', 'Good afternoon, {name}'],
  'dash.evening': ['مساء الخير، {name}', 'Good evening, {name}'],
  'dash.eyebrow': ['{weekday}، {date}', '{weekday}, {date}'],

  'dash.summaryHr': [
    'لديك {pending} طلبات تنتظر قرارك و{interviews} مقابلات اليوم.',
    '{pending} requests are waiting for your decision and {interviews} interviews are scheduled today.',
  ],
  'dash.allClear': ['لا شيء ينتظر قرارك الآن.', 'Nothing is waiting for your decision right now.'],
  'dash.summaryManager': [
    'لديك {pending} طلبات تنتظر قرارك، وحضر {present} من {total} من فريقك اليوم.',
    'You have {pending} requests waiting and {present} of {total} team members are in today.',
  ],
  'dash.summaryEmployee': [
    'لديك {n} مهام مفتوحة. ابدأ بالأقرب موعدًا.',
    'You have {n} open tasks. Start with the nearest deadline.',
  ],
  'dash.noTasks': ['لا توجد مهام مفتوحة. يوم هادئ!', 'No open tasks. A quiet day!'],

  'dash.addEmployee': ['إضافة موظف', 'Add employee'],
  'dash.reviewRequests': ['مراجعة الطلبات', 'Review requests'],
  'dash.newRequest': ['طلب جديد', 'New request'],
  'dash.checkIn': ['تسجيل الحضور', 'Check in'],
  'dash.checkOut': ['تسجيل الانصراف', 'Check out'],
  'dash.viewAll': ['عرض الكل', 'View all'],
  'dash.approve': ['اعتماد', 'Approve'],
  'dash.reject': ['رفض', 'Reject'],

  'dash.m.employees': ['الموظفون النشطون', 'Active employees'],
  'dash.m.employeesHint': ['في {n} أقسام', 'Across {n} departments'],
  'dash.m.present': ['الحاضرون اليوم', 'Present today'],
  'dash.m.presentHint': ['{n} من {total}', '{n} of {total}'],
  'dash.m.pending': ['طلبات معلّقة', 'Pending requests'],
  'dash.m.pendingHint': ['الأقدم منذ {n} أيام', 'Oldest is {n} days old'],
  'dash.m.pendingWaiting': ['تنتظر قرارك', 'Waiting for your decision'],
  'dash.m.pendingNone': ['لا يوجد', 'None'],
  'dash.m.interviews': ['مقابلات هذا الأسبوع', 'Interviews this week'],
  'dash.m.interviewsHint': ['اليوم: {n}', 'Today: {n}'],

  'dash.m.team': ['أعضاء الفريق', 'Team members'],
  'dash.m.teamHint': ['مرؤوسون مباشرون', 'Direct reports'],
  'dash.m.openTasks': ['مهام مفتوحة', 'Open tasks'],
  'dash.m.overdue': ['{n} متأخرة', '{n} overdue'],

  'dash.m.balance': ['رصيد الإجازة المتبقي', 'Leave days left'],
  'dash.m.balanceLow': ['رصيدك منخفض', 'Your balance is low'],
  'dash.m.latestPay': ['صافي آخر راتب', 'Latest net pay'],
  'dash.m.lastReview': ['آخر تقييم أداء', 'Latest review'],

  'dash.approvals.title': ['بانتظار قرارك', 'Needs your decision'],
  'dash.approvals.emptyTitle': ['لا توجد طلبات معلّقة', 'No pending requests'],
  'dash.approvals.open': ['فتح الطلب', 'Open request'],
  'dash.approvals.approved': ['تم اعتماد الطلب', 'Request approved'],
  'dash.approvals.rejected': ['تم رفض الطلب', 'Request rejected'],
  'dash.approvals.failed': ['تعذّر حفظ القرار', 'Could not save the decision'],

  'dash.today.title': ['الأسبوع القادم', 'Coming up'],
  'dash.today.empty': ['لا توجد مواعيد هذا الأسبوع.', 'Nothing scheduled this week.'],
  'dash.ev.interview': ['مقابلة {name}، {job}', 'Interview with {name}, {job}'],
  'dash.ev.deadline': ['موعد تسليم: {title}', 'Task due: {title}'],

  'dash.dept.title': ['الحضور حسب القسم', 'Presence by department'],
  'dash.dept.empty': ['لا توجد بيانات للأقسام.', 'No department data.'],

  'dash.team.title': ['فريقك اليوم', 'Your team today'],
  'dash.team.empty': ['لا يوجد مرؤوسون مباشرون.', 'You have no direct reports.'],
  'dash.team.notCheckedIn': ['لم يسجّل الحضور', 'Not checked in'],
  'dash.load.title': ['عبء العمل', 'Workload'],
  'dash.load.empty': ['لا توجد بيانات.', 'No data.'],
  'dash.attention.title': ['مهام تحتاج انتباهك', 'Tasks needing attention'],
  'dash.attention.empty': ['لا توجد مهام مفتوحة', 'No open tasks'],

  'dash.att.title': ['حضوري اليوم', 'My day'],
  'dash.att.in': ['سجّلت حضورك الساعة {time}.', 'You checked in at {time}.'],
  'dash.att.out': ['سجّلت انصرافك الساعة {time}.', 'You checked out at {time}.'],
  'dash.att.none': ['لم تسجّل حضورك بعد.', 'You have not checked in yet.'],
  'dash.att.done': ['انتهى يوم عملك.', 'Your workday is complete.'],
  'dash.myTasks.title': ['مهامي القادمة', 'My upcoming tasks'],
  'dash.myRequests.title': ['آخر طلباتي', 'My recent requests'],
  'dash.myRequests.empty': ['لم تقدّم أي طلب بعد', 'You have not submitted any requests'],

  'dash.st.present': ['حاضر', 'Present'],
  'dash.st.late': ['متأخر', 'Late'],
  'dash.st.absent': ['غائب', 'Absent'],
  'dash.st.on_leave': ['في إجازة', 'On leave'],

  'dash.rq.leave': ['طلب إجازة', 'Leave request'],
  'dash.rq.loan': ['طلب سلفة', 'Loan request'],
  'dash.rq.permission': ['طلب إذن', 'Permission request'],
  'dash.rq.custom': ['طلب', 'Request'],
  'dash.rs.pending': ['قيد المراجعة', 'Pending'],
  'dash.rs.approved': ['موافق عليه', 'Approved'],
  'dash.rs.rejected': ['مرفوض', 'Rejected'],

  'dash.ts.to-do': ['للتنفيذ', 'To do'],
  'dash.ts.in_progress': ['قيد التنفيذ', 'In progress'],
  'dash.ts.completed': ['مكتملة', 'Completed'],
  'dash.ts.cancelled': ['ملغاة', 'Cancelled'],
})
