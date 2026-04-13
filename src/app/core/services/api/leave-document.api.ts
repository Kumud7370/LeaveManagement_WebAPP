import { Injectable } from '@angular/core';
import { Leave } from '../../Models/leave.model';
import { LeaveBalance } from '../../Models/leave-balance.model';
import { HolidayService } from './holiday.api';


@Injectable({ providedIn: 'root' })
export class LeaveDocumentService {

  constructor(private holidayService: HolidayService) {}

  private readonly LOGO_LEFT = 'data:image/jpeg;base64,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';
  private readonly LOGO_RIGHT = 'data:image/jpeg;base64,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';

  // private customHolidays: Set<string> = new Set([
  //   '2025-01-26', 
  //   '2025-03-14', 
  //   '2025-03-31', 
  //   '2025-04-14', 
  //   '2025-04-18', 
  //   '2025-05-01', 
  //   '2025-08-15', 
  //   '2025-08-27', 
  //   '2025-10-02', 
  //   '2025-10-20', 
  //   '2025-10-21', 
  //   '2025-11-05', 
  //   '2025-12-25', 
  //   '2026-01-26',
  //   '2026-03-03', 
  //   '2026-03-20', 
  //   '2026-03-20', 
  //   '2026-04-03', 
  //   '2026-04-14', 
  //   '2026-05-01', 
  //   '2026-08-15', 
  //   '2026-09-16', 
  //   '2026-10-02', 
  //   '2026-10-09', 
  //   '2026-10-28', 
  //   '2026-10-29', 
  //   '2026-12-25',
  // ]);

  // // ── Public API: admin can add/remove/replace holidays ────────────────
  // setHolidays(dates: string[]): void {
  //   this.customHolidays = new Set(dates);
  // }

  // addHoliday(date: string): void {
  //   this.customHolidays.add(date);
  // }

  // removeHoliday(date: string): void {
  //   this.customHolidays.delete(date);
  // }

  // getHolidays(): string[] {
  //   return Array.from(this.customHolidays).sort();
  // }

  // private isNonWorkingDay(dt: Date): boolean {
  //   const day = dt.getDay();
  //   if (day === 0 || day === 6) return true; 
  //   const key = dt.toISOString().slice(0, 10); 
  //   return this.customHolidays.has(key);
  // }

  // private resolveAdjacentHoliday(startDate: Date | string, endDate: Date | string): { before: string; after: string } {
  //   const startDt = new Date(startDate);
  //   const endDt = new Date(endDate);

  //   const beforeDt = new Date(startDt);
  //   beforeDt.setDate(beforeDt.getDate() - 1);

  //   const afterDt = new Date(endDt);
  //   afterDt.setDate(afterDt.getDate() + 1);

  //   const before = this.isNonWorkingDay(beforeDt) ? this.formatDateNumeric(beforeDt) : '—';
  //   const after = this.isNonWorkingDay(afterDt) ? this.formatDateNumeric(afterDt) : '—';

  //   return { before, after };
  // }

  private async resolveAdjacentHolidayAsync(
    startDate: Date | string,
    endDate: Date | string
  ): Promise<{ before: string; after: string }> {
    const beforeDt = new Date(startDate);
    beforeDt.setDate(beforeDt.getDate() - 1);
    const afterDt = new Date(endDate);
    afterDt.setDate(afterDt.getDate() + 1);

    const [isBefore, isAfter] = await Promise.all([
      this.holidayService.isNonWorkingDay(beforeDt),
      this.holidayService.isNonWorkingDay(afterDt),
    ]);

    return {
      before: isBefore ? this.formatDateNumeric(beforeDt) : '—',
      after: isAfter ? this.formatDateNumeric(afterDt) : '—',
    };
  }

  // ── Number to Marathi Words ──────────────────────────────────────────
  private toMarathiWords(n: number): string {
    const ones = ['', 'एक', 'दोन', 'तीन', 'चार', 'पाच', 'सहा', 'सात', 'आठ', 'नऊ',
      'दहा', 'अकरा', 'बारा', 'तेरा', 'चौदा', 'पंधरा', 'सोळा', 'सतरा', 'अठरा', 'एकोणीस',
      'वीस', 'एकवीस', 'बावीस', 'तेवीस', 'चोवीस', 'पंचवीस', 'सव्वीस', 'सत्तावीस',
      'अठ्ठावीस', 'एकोणतीस', 'तीस'];
    if (n <= 30) return ones[n];
    return n.toString();
  }

  // ── Date Formatting (Marathi) ────────────────────────────────────────
  private formatDateMr(d: Date | string): string {
    const dt = new Date(d);
    const mrMonths = ['जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून',
      'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'];
    const mrDays = ['रविवार', 'सोमवार', 'मंगळवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
    return `${mrDays[dt.getDay()]}, ${dt.getDate()} ${mrMonths[dt.getMonth()]} ${dt.getFullYear()}`;
  }

  private formatDateShortMr(d: Date | string): string {
    const dt = new Date(d);
    const mrMonths = ['जाने.', 'फेब्रु.', 'मार्च', 'एप्रि.', 'मे', 'जून',
      'जुलै', 'ऑग.', 'सप्टें.', 'ऑक्टो.', 'नोव्हें.', 'डिसें.'];
    return `${dt.getDate()} ${mrMonths[dt.getMonth()]} ${dt.getFullYear()}`;
  }

  private formatDateNumeric(d: Date | string): string {
    const dt = new Date(d);
    const dd = String(dt.getDate()).padStart(2, '0');
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    return `दि.${dd}-${mm}-${dt.getFullYear()}`;
  }

  private formatDateTimeShort(d: Date | string | undefined): string {
    if (!d) return '—';
    const dt = new Date(d);
    return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) +
      ', ' + dt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  }

  private todayFormatted(): string {
    const dt = new Date();
    const mrMonths = ['जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून',
      'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'];
    return `${dt.getDate()} ${mrMonths[dt.getMonth()]} ${dt.getFullYear()}`;
  }

  private resumeDate(endDate: Date | string): string {
    const dt = new Date(endDate);
    dt.setDate(dt.getDate() + 1);
    return this.formatDateMr(dt);
  }

  private leaveTypeMarathi(typeName: string | undefined): string {
    if (!typeName) return 'रजा';
    const map: Record<string, string> = {
      'Casual Leave': 'आकस्मिक रजा',
      'Earned Leave': 'अर्जित रजा',
      'Medical Leave': 'वैद्यकीय रजा',
      'Sick Leave': 'आजारी रजा',
      'Half Paid Leave': 'अर्धवेतनी रजा',
      'Maternity Leave': 'प्रसूती रजा',
      'Paternity Leave': 'पितृत्व रजा',
      'Study Leave': 'अभ्यास रजा',
      'Privilege Leave': 'विशेषाधिकार रजा',
      'Annual Leave': 'वार्षिक रजा',
    };
    for (const key of Object.keys(map)) {
      if (typeName.toLowerCase().includes(key.toLowerCase())) return map[key];
    }
    return typeName;
  }

  private leaveTypeCode(typeName: string | undefined): string {
    if (!typeName) return '';
    if (typeName.toLowerCase().includes('casual')) return 'CL';
    if (typeName.toLowerCase().includes('earned')) return 'EL';
    if (typeName.toLowerCase().includes('annual')) return 'AL';
    if (typeName.toLowerCase().includes('medical')) return 'ML';
    if (typeName.toLowerCase().includes('sick')) return 'SL';
    if (typeName.toLowerCase().includes('half')) return 'HPL';
    if (typeName.toLowerCase().includes('maternity')) return 'ML';
    if (typeName.toLowerCase().includes('privilege')) return 'PL';
    return typeName.split(' ').map(w => w[0]).join('').toUpperCase();
  }

  static resolvePaid(leave: Leave): boolean {
    const raw = (leave as any).isPaidLeave;
    if (raw === false || raw === 'false') return false;
    if (raw === true || raw === 'true') return true;
    const name = (leave.leaveTypeName ?? '').toLowerCase();
    const unpaidKeywords = ['sick', 'maternity', 'paternity', 'half pay', 'unpaid'];
    return !unpaidKeywords.some(k => name.includes(k));
  }

  private getStatusNum(leave: Leave): number {
    const statusMap: Record<string, number> = {
      'Pending': 0, 'AdminApproved': 1, 'NayabApproved': 2,
      'FullyApproved': 3, 'Rejected': 4, 'Cancelled': 5
    };
    return typeof leave.leaveStatus === 'number'
      ? leave.leaveStatus
      : (statusMap[leave.leaveStatus as any] ?? 0);
  }

  private getStatusLabel(leave: Leave): string {
    const labels: Record<number, string> = {
      0: 'प्रलंबित', 1: 'प्रशासक मंजूर', 2: 'नायब तहसीलदार मंजूर',
      3: 'पूर्ण मंजूर', 4: 'नाकारले', 5: 'रद्द केले'
    };
    return labels[this.getStatusNum(leave)] ?? 'प्रलंबित';
  }

  private getStatusColor(leave: Leave): string {
    const num = this.getStatusNum(leave);
    if (num === 3) return '#166534';
    if (num === 4) return '#991b1b';
    if (num === 5) return '#475569';
    return '#92400e';
  }

  private getStatusBg(leave: Leave): string {
    const num = this.getStatusNum(leave);
    if (num === 3) return '#dcfce7';
    if (num === 4) return '#fee2e2';
    if (num === 5) return '#f1f5f9';
    return '#fef9c3';
  }

  private refNumber(leave: Leave): string {
    const id = leave.id?.slice(-6).toUpperCase() || 'XXXXXX';
    const year = new Date(leave.startDate).getFullYear();
    return `LV/${year}/${id}`;
  }
  private resolveLeaveSwaarup(leave: Leave): string {
    const isPaid = LeaveDocumentService.resolvePaid(leave);

    // 1st priority: Marathi name from DB
    const nameMr = (leave as any).leaveTypeNameMr;

    // 2nd priority: translate English name to Marathi using map
    const nameEn = leave.leaveTypeName || '';
    const nameFallback = this.leaveTypeMarathi(nameEn);

    // Use best available name
    const displayName = nameMr || nameFallback || 'रजा';

    const color = isPaid ? '#166534' : '#92400e';
    return `<span style="color:${color};font-weight:700;">${displayName}</span>`;
  }

  // ─────────────────────────────────────────────────────────────────────
  // INDIVIDUAL LEAVE SANCTION ORDER (unchanged)
  // ─────────────────────────────────────────────────────────────────────

  private buildSingleHtml(leave: Leave): string {
    const ltCode = leave.leaveTypeCode || this.leaveTypeCode(leave.leaveTypeName);
    const totalDaysWords = this.toMarathiWords(Math.ceil(Number(leave.totalDays)));
    const refNo = this.refNumber(leave);
    const today = this.todayFormatted();
    const startFmt = this.formatDateMr(leave.startDate);
    const endFmt = this.formatDateMr(leave.endDate);
    const resumeFmt = this.resumeDate(leave.endDate);
    const appliedFmt = this.formatDateShortMr(leave.appliedDate);
    const statusLabel = this.getStatusLabel(leave);
    const statusColor = this.getStatusColor(leave);
    const statusBg = this.getStatusBg(leave);
    const empName = leave.employeeName || '—';
    const empCode = leave.employeeCode || '—';
    const isPaid = LeaveDocumentService.resolvePaid(leave);

    const adminRow = `
      <tr>
        <td>टप्पा १</td>
        <td>प्रशासक / लिपिक</td>
        <td>${leave.adminApprovedByName || '—'}</td>
        <td>${leave.adminApprovedDate ? this.formatDateTimeShort(leave.adminApprovedDate) : '—'}</td>
        <td style="text-align:center;">
          ${leave.adminApprovedBy
        ? '<span style="color:#166534;font-weight:700;border:1px solid #86efac;background:#dcfce7;padding:2px 10px;border-radius:3px;">मंजूर</span>'
        : '<span style="color:#92400e;">—</span>'}
        </td>
      </tr>`;

    const nayabRow = `
      <tr>
        <td>टप्पा २</td>
        <td>नायब तहसीलदार</td>
        <td>${leave.nayabApprovedByName || '—'}</td>
        <td>${leave.nayabApprovedDate ? this.formatDateTimeShort(leave.nayabApprovedDate) : '—'}</td>
        <td style="text-align:center;">
          ${leave.nayabApprovedBy
        ? '<span style="color:#166534;font-weight:700;border:1px solid #86efac;background:#dcfce7;padding:2px 10px;border-radius:3px;">मंजूर</span>'
        : '<span style="color:#92400e;">—</span>'}
        </td>
      </tr>`;

    const tehsilRow = `
      <tr>
        <td>टप्पा ३</td>
        <td>तहसीलदार</td>
        <td>${leave.tehsildarApprovedByName || leave.approvedByName || '—'}</td>
        <td>${leave.tehsildarApprovedDate
        ? this.formatDateTimeShort(leave.tehsildarApprovedDate)
        : leave.approvedDate
          ? this.formatDateTimeShort(leave.approvedDate)
          : '—'}</td>
        <td style="text-align:center;">
          ${leave.tehsildarApprovedBy
        ? '<span style="color:#166534;font-weight:700;border:1px solid #86efac;background:#dcfce7;padding:2px 10px;border-radius:3px;">मंजूर</span>'
        : '<span style="color:#92400e;">—</span>'}
        </td>
      </tr>`;

    return `<!DOCTYPE html>
<html lang="mr">
<head>
<meta charset="UTF-8"/>
<title>रजा मंजुरी आदेश - ${empName}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Sakal Marathi', 'Noto Sans Devanagari', 'Mangal', Arial, sans-serif; font-size: 13px; background: #fff; color: #111; }
  .page { width: 210mm; min-height: 297mm; margin: 0 auto; padding: 15mm 18mm; background: #fff; position: relative; }
  .gov-header { text-align: center; border-bottom: 2.5px double #111; padding-bottom: 10px; margin-bottom: 10px; }
  .gov-title-mr { font-size: 20px; font-weight: 700; letter-spacing: 1px; }
  .gov-subtitle { font-size: 12px; color: #444; margin-top: 2px; }
  .ref-bar { display: flex; justify-content: space-between; margin: 10px 0 6px 0; font-size: 12px; }
  .doc-title { text-align: center; border-top: 1.5px solid #111; border-bottom: 1.5px solid #111; padding: 5px 0; margin: 10px 0 8px 0; }
  .doc-title-main { font-size: 15px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; }
  .doc-title-sub { font-size: 11px; color: #444; margin-top: 2px; }
  .body-text { text-align: justify; line-height: 2; margin: 10px 0; font-size: 13px; }
  .section-hd { font-weight: 700; text-decoration: underline; font-size: 12px; margin: 12px 0 4px 0; letter-spacing: 0.5px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 12px; }
  th { background: #f1f5f9; border: 1px solid #999; padding: 6px 8px; font-weight: 700; text-align: left; }
  td { border: 1px solid #999; padding: 5px 8px; vertical-align: middle; }
  tr:nth-child(even) td { background: #fafafa; }
  .td-label { font-weight: 600; color: #374151; width: 42%; }
  .td-val { font-weight: 700; color: #111; }
  .status-badge { display: inline-block; padding: 3px 14px; border-radius: 3px; font-weight: 700; font-size: 12px; border: 1.5px solid; letter-spacing: 0.5px; }
  .closing-text { text-align: justify; line-height: 2; margin: 10px 0 16px 0; font-size: 13px; }
  .sig-area { display: flex; justify-content: space-between; margin-top: 32px; font-size: 12px; }
  .sig-block { text-align: center; }
  .sig-line { border-top: 1px solid #555; width: 150px; margin: 40px auto 4px auto; }
  .watermark { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-35deg); font-size: 72px; font-weight: 900; color: rgba(0,0,0,0.04); white-space: nowrap; pointer-events: none; letter-spacing: 4px; z-index: 0; font-family: serif; }
  .content { position: relative; z-index: 1; }
  @media print { body { padding: 0; } .page { padding: 12mm 16mm; margin: 0; width: 100%; } }
</style>
</head>
<body>
<div class="page">
  <div class="watermark">महाराष्ट्र शासन</div>
  <div class="content">
    <div class="gov-header">
      <div class="gov-title-mr">महाराष्ट्र शासन · तहसील कार्यालय</div>
      <div class="gov-subtitle">Government of Maharashtra · Tehsil Office</div>
    </div>
    <div class="ref-bar">
      <span>क्र. / No.: <strong>${refNo}</strong></span>
      <span>दिनांक / Date: <strong>${today}</strong></span>
    </div>
    <div class="doc-title">
      <div class="doc-title-main">LEAVE SANCTION ORDER</div>
      <div class="doc-title-sub">रजा मंजुरी आदेश</div>
    </div>
    <p class="body-text">
      With reference to the leave application submitted by <strong><u>${empName}</u></strong>,
      Employee Code <strong><u>${empCode}</u></strong>, the following leave record is hereby documented:
    </p>
    <div class="section-hd">LEAVE DETAILS</div>
    <table>
      <tr><td class="td-label">Employee Name</td><td class="td-val">${empName}</td></tr>
      <tr><td class="td-label">Employee Code</td><td class="td-val">${empCode}</td></tr>
      <tr><td class="td-label">Leave Type</td><td class="td-val">${leave.leaveTypeName || '—'} (${ltCode})</td></tr>
      <tr><td class="td-label">Leave Category</td>
        <td class="td-val">
          ${!isPaid
        ? '<span style="background:#fef3c7;color:#92400e;padding:2px 10px;border-radius:3px;font-size:12px;font-weight:700;">अर्धवेतनी (Unpaid)</span>'
        : '<span style="background:#dcfce7;color:#166534;padding:2px 10px;border-radius:3px;font-size:12px;font-weight:700;">वेतनसह (Paid)</span>'}
        </td>
      </tr>
      <tr><td class="td-label">Leave From</td><td class="td-val">${startFmt}</td></tr>
      <tr><td class="td-label">Leave To</td><td class="td-val">${endFmt}</td></tr>
      <tr><td class="td-label">Total Days</td><td class="td-val">${leave.totalDays} (${totalDaysWords})</td></tr>
      <tr><td class="td-label">Emergency Leave</td><td class="td-val">${leave.isEmergencyLeave ? 'Yes / होय' : 'No / नाही'}</td></tr>
      <tr><td class="td-label">Date of Application</td><td class="td-val">${appliedFmt}</td></tr>
      <tr><td class="td-label">Reason for Leave</td><td class="td-val">${leave.reason || '—'}</td></tr>
      <tr>
        <td class="td-label">Current Status</td>
        <td class="td-val">
          <span class="status-badge" style="color:${statusColor};background:${statusBg};border-color:${statusColor};">
            ${statusLabel}
          </span>
        </td>
      </tr>
    </table>
    <div class="section-hd">APPROVAL CHAIN RECORD</div>
    <table>
      <thead>
        <tr>
          <th>STAGE</th><th>OFFICER</th><th>NAME</th>
          <th>DATE &amp; TIME</th><th style="text-align:center;">STATUS</th>
        </tr>
      </thead>
      <tbody>${adminRow}${nayabRow}${tehsilRow}</tbody>
    </table>
    ${leave.rejectionReason ? `
      <div style="background:#fff5f5;border:1px solid #fca5a5;border-radius:4px;padding:10px 14px;margin-bottom:12px;">
        <strong style="color:#991b1b;">Rejection Reason / नाकारण्याचे कारण:</strong>
        <span style="color:#7f1d1d;"> ${leave.rejectionReason}</span>
      </div>` : ''}
    ${leave.cancellationReason ? `
      <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:4px;padding:10px 14px;margin-bottom:12px;">
        <strong style="color:#475569;">Cancellation Reason / रद्द करण्याचे कारण:</strong>
        <span style="color:#334155;"> ${leave.cancellationReason}</span>
      </div>` : ''}
    <p class="closing-text">
      The above leave is sanctioned subject to the condition that the employee shall resume duty on
      <strong><u>${resumeFmt}</u></strong>.
    </p>
    <div class="sig-area">
      <div class="sig-block">
        <div class="sig-line"></div>
        <div>अर्जदाराची सही</div>
        <div style="color:#555;font-size:11px;">Applicant's Signature</div>
      </div>
      <div class="sig-block">
        <div class="sig-line"></div>
        <div>नियंत्रक अधिकारी</div>
        <div style="color:#555;font-size:11px;">Controlling Officer</div>
      </div>
      <div class="sig-block">
        <div class="sig-line"></div>
        <div>तहसीलदार</div>
        <div style="color:#555;font-size:11px;">Tehsildar</div>
      </div>
    </div>
  </div>
</div>
</body>
</html>`;
  }

  private async buildBulkHtmlAsync(leaves: Leave[], balanceMap: Map<string, LeaveBalance[]>, title?: string): Promise<string> {
    const now = new Date();
    const yr = now.getFullYear();
    const mrMonths = ['जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून',
      'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'];
    const printDate = `${now.getDate()} ${mrMonths[now.getMonth()]} ${yr}`;
    const seqNo = Math.floor(Math.random() * 900 + 100);
    const fileNo = Math.floor(Math.random() * 900 + 100);
    const shortYr = String(yr).slice(-2);
    const nextShortYr = String(yr + 1).slice(-2);
    const refNo = `क्र.जिकोकाठा / आस्था-३ / रजा/${shortYr}.२०${nextShortYr} / ${seqNo} | ${fileNo}`;

   const rowsArr = await Promise.all(leaves.map(async (l, idx) => {
  const startFmt = this.formatDateNumeric(l.startDate);
  const endFmt   = this.formatDateNumeric(l.endDate);

  const { before: beforeFmt, after: afterFmt } =
    await this.resolveAdjacentHolidayAsync(l.startDate, l.endDate);

  const empBalances  = balanceMap.get(l.employeeId) ?? [];
  const paidBalances = empBalances.filter(b => b.isPaidLeave !== false);
  const unpaidBalances = empBalances.filter(b => b.isPaidLeave === false);
  const paidTotal    = paidBalances.reduce((s, b) => s + (Number(b.available) || 0), 0);
  const unpaidTotal  = unpaidBalances.reduce((s, b) => s + (Number(b.available) || 0), 0);
  const hasBalance   = empBalances.length > 0;
  const paidCell     = hasBalance ? String(paidTotal) : '—';
  const unpaidCell   = hasBalance ? String(unpaidTotal) : '—';
  const leaveLabel   = this.resolveLeaveSwaarup(l);

  return `<tr>
    <td style="text-align:center;font-size:11px;">${idx + 1}</td>
    <td>
      <div style="font-weight:600;font-size:11px;">${l.employeeName || '—'}</div>
      <div style="font-size:10px;color:#444;">${(l as any).designationNameMr || (l as any).designationName || l.employeeCode || ''}</div>
    </td>
    <td style="text-align:center;font-size:11px;white-space:nowrap;">${startFmt}</td>
    <td style="text-align:center;font-size:11px;white-space:nowrap;">${endFmt}</td>
    <td style="text-align:center;font-weight:700;font-size:12px;">${l.totalDays}</td>
    <td style="font-size:11px;">${leaveLabel}</td>
    <td style="font-size:11px;">${(l.reason || '—').length > 60 ? (l.reason || '').substring(0, 60) + '…' : (l.reason || '—')}</td>
    <td style="font-size:10px;text-align:center;">
      ${beforeFmt !== '—' ? `<div style="color:#166534;">${beforeFmt}</div>` : ''}
      ${afterFmt  !== '—' ? `<div style="color:#1e40af;">${afterFmt}</div>` : ''}
      ${beforeFmt === '—' && afterFmt === '—' ? '<div style="color:#9ca3af;">—</div>' : ''}
    </td>
    <td style="text-align:center;font-weight:700;color:#166534;font-size:12px;">${paidCell}</td>
    <td style="text-align:center;font-weight:700;color:#1e40af;font-size:12px;">${unpaidCell}</td>
  </tr>`;
}));

const rows = rowsArr.join('');

    return `<!DOCTYPE html>
<html lang="mr">
<head>
<meta charset="UTF-8"/>
<title>रजा मंजुरी आदेश (सामूहिक)</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
 html, body {
  margin: 0;
  padding: 0;
  overflow-x: hidden;   
  background: #fff;
  color: #111;
  font-family: 'Sakal Marathi', 'Noto Sans Devanagari', 'Mangal', Arial, sans-serif;
  font-size: 12px;
}
.page {
  width: 297mm;
  /* ❌ Remove min-height: 210mm — this was forcing the page to be taller than viewport */
  margin: 0 auto;
  padding: 10mm 12mm;
  background: #fff;
  /* No overflow, no fixed height */
}
  /* ── Official Header with logos ── */
  .gov-header {
    display: grid;
    grid-template-columns: 64px 1fr 64px;
    align-items: center;
    border-bottom: 2.5px double #111;
    padding-bottom: 8px;
    margin-bottom: 5px;
    gap: 8px;
  }
  .gov-logo { width: 60px; height: 60px; object-fit: contain; }
  .gov-header-text { text-align: center; }
  .gov-state  { font-size: 18px; font-weight: 700; }
  .gov-dept   { font-size: 14px; font-weight: 700; margin-top: 2px; }
  .gov-office { font-size: 13px; font-weight: 600; margin-top: 2px; }
  .gov-addr   { font-size: 10.5px; color: #333; margin-top: 2px; }

  /* ── Contact bar ── */
  .contact-bar {
    display: flex; justify-content: space-between;
    font-size: 10.5px; border-bottom: 1px solid #666;
    padding: 3px 0; margin-bottom: 4px;
  }

  /* ── Paha references ── */
  .ref-paha { font-size: 11px; line-height: 1.8; margin-bottom: 4px; }

  /* ── Ref number + date ── */
  .ref-bar {
    display: flex; justify-content: space-between;
    font-size: 12px; font-weight: 600; margin: 4px 0 5px 0;
  }

  /* ── Subject ── */
  .subject-line {
    font-size: 13px; font-weight: 700; text-align: center;
    text-decoration: underline; margin: 5px 0 8px 0;
  }

  /* ── Main table ── */
  table.main-table {
    width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 10px;
  }
  table.main-table th {
    background: #e8f0fe; border: 1px solid #444;
    padding: 4px 3px; font-weight: 700; text-align: center;
    font-size: 10.5px; line-height: 1.4; vertical-align: middle; word-break: break-word;
  }
  table.main-table td {
    border: 1px solid #666; padding: 4px 4px;
    vertical-align: middle; line-height: 1.4; word-break: break-word;
  }
  table.main-table tr:nth-child(even) td { background: #fafafa; }

  /* ── Footer ── */
  .footer-text { font-size: 12px; line-height: 2; margin: 6px 0 12px 0; text-align: justify; }

  /* ── Signature — right side only like the PDF ── */
  .sig-row { display: flex; justify-content: flex-end; margin-top: 20px; }
  .sig-block { text-align: center; font-size: 12px; }
  .sig-line  { border-top: 1px solid #333; width: 170px; margin: 50px auto 4px auto; }

  /* ── प्रती ── */
  .pratti { margin-top: 14px; font-size: 12px; }
  .pratti-title { font-weight: 700; }
  .pratti ol { margin-left: 20px; margin-top: 4px; list-style-type: decimal; }

  /* ── Footer file ref ── */
  .file-ref { font-size: 10px; color: #555; margin-top: 20px; text-align: center; }

 @media print {
  html, body { overflow: visible; }   /* ← add this */
  body { padding: 0; }
  .page { margin: 0; padding: 6mm 8mm; width: 100%; }
  table.main-table { font-size: 9.5px; }
  table.main-table th { font-size: 9px; padding: 2px 2px; }
  table.main-table td { padding: 2px 3px; }
}
</style>
</head>
<body>
<div class="page">

  <!-- Official Government Header with logos from docx -->
  <div class="gov-header">
    <img class="gov-logo" src="${this.LOGO_LEFT}" alt="महाराष्ट्र शासन" />
    <div class="gov-header-text">
      <div class="gov-state">महाराष्ट्र शासन</div>
      <div class="gov-dept">वित्त विभाग</div>
      <div class="gov-office">जिल्हा कोषागार कार्यालय,ठाणे</div>
      <div class="gov-addr">जिल्हाधिकारी कार्यालय आवार, कोर्ट नाका,ठाणे(प)-४००६०१</div>
    </div>
    <img class="gov-logo" src="${this.LOGO_RIGHT}" alt="पुणे ३००" />
  </div>

  <!-- Contact bar -->
  <div class="contact-bar">
    <span>फोन नं. :०२२-२५३४९९६२/०२२-२५४४५५८४</span>
    <span>Email: toadmin-thane@mah.gov.in</span>
  </div>

  <!-- Paha references -->
  <div class="ref-paha">
    <strong>पहा :</strong> १. महाराष्ट्र नागरीसेवा (रजा) नियम १९८१ मधील नियम ५ मधीलपरिशिष्ट १ मधीलअ. क्र. ५ विषयक्र. २७<br/>
    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;२. महाराष्ट्र नागरीसेवा (रजा) नियम १९८१ मधील नियम क्र.७० (४)
  </div>

  <!-- Ref number & date -->
  <div class="ref-bar">
    <span>${refNo}</span>
    <span>दि:- <strong>${printDate}</strong></span>
  </div>

  <!-- Subject line -->
  <div class="subject-line">
    विषय :– ${title || 'जिल्हा कोषागार कार्यालयातील अधिकारी कर्मचारी यांचे रजा मंजुरी आदेश'}
  </div>

  <!-- Main leave table — exact column structure matching the PDF -->
  <table class="main-table">
    <thead>
      <tr>
        <th rowspan="2" style="width:4%;">अ.क्र.</th>
        <th rowspan="2" style="width:17%;">रजा मागणी करणाऱ्या<br/>अधिकारी/कर्मचारी<br/>यांचे नाव व पदनाम</th>
        <th colspan="2">मागणी करण्यात आलेल्या<br/>रजेचा कालावधी</th>
        <th rowspan="2" style="width:6%;">रजेचे<br/>एकूण<br/>दिवस</th>
        <th rowspan="2" style="width:10%;">रजेचे<br/>स्वरूप</th>
        <th rowspan="2" style="width:15%;">रजेचे कारण</th>
        <th rowspan="2" style="width:14%;">रजेस जोडून सुट्टी असल्यास<br/><span style="font-size:9.5px;">(रजेच्या मागे / रजेच्या पुढे)</span></th>
        <th colspan="2">रजा मंजुरी वेळी<br/>शिल्लक रजा</th>
      </tr>
      <tr>
        <th style="width:9%;">पासून</th>
        <th style="width:9%;">पर्यंत</th>
        <th style="width:6%;text-align:center;">अर्जित<br/>रजा</th>
        <th style="width:7%;text-align:center;">अर्धवेतनी<br/>रजा</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
    </tbody>
  </table>

  <!-- Official footer paragraph (verbatim from PDF) -->
  <p class="footer-text">
    उपरोक्त अधिकारी व कर्मचारी यांची रजा संपल्यानंतर त्यांच्या पूर्वीच्या पदावर फेरनेमणूक व पदस्थापना करण्यात येत
    आहे. प्रमाणित करण्यात येते की, जर संबंधित अधिकारी व कर्मचारी वरील कालवधीत रजेवर गेले नसते तर या पदावरील
    स्थानापन्न नेमणूक / नियुक्ती चालू राहिली असती.
  </p>

  <!-- Signature block — right-aligned like the PDF -->
  <div class="sig-row">
    <div class="sig-block">
      <div class="sig-line"></div>
      <div style="font-weight:700;">(जिल्हा कोषागार अधिकारी)</div>
      <div style="font-weight:600;margin-top:2px;">जिल्हा कोषागार अधिकारी</div>
      <div style="font-size:11px;color:#444;">(उपसंचालक,संवर्ग),ठाणे</div>
    </div>
  </div>

  <!-- प्रती -->
  <div class="pratti">
    <div class="pratti-title">प्रती,</div>
    <ol>
      <li>रोखपाल</li>
      <li>वैयक्तिक नस्ती</li>
    </ol>
  </div>

  <div class="file-ref">D/AASTHA-3/2025/RAJA/MANJURI AADESH</div>

</div>
</body>
</html>`;
  }

  private printViaIframe(html: string): void {
    const existing = document.getElementById('__leave-print-frame__');
    if (existing) existing.remove();

    const iframe = document.createElement('iframe');
    iframe.id = '__leave-print-frame__';

    iframe.style.cssText = `
    position: fixed;
    top: -9999px;
    left: -9999px;
    width: 1px;
    height: 1px;
    border: none;
    visibility: hidden;
    pointer-events: none;
  `;

    document.body.appendChild(iframe);

    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) {
      iframe.remove();
      return;
    }

    doc.open();
    doc.write(html);
    doc.close();

    iframe.onload = () => {
      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch (e) {
          console.error('Print failed:', e);
        }
        // Clean up after print dialog closes
        setTimeout(() => iframe.remove(), 1500);
      }, 800);
    };
  }

  printLeave(leave: Leave): void {
    const html = this.buildSingleHtml(leave);
    this.printViaIframe(html);
  }

  downloadLeave(leave: Leave): void {
    const html = this.buildSingleHtml(leave);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RajaManjuri_${leave.employeeCode || leave.id}_${new Date().toISOString().slice(0, 10)}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async printBulkLeaves(leaves: Leave[], balanceMap: Map<string, LeaveBalance[]>, title?: string): Promise<void> {
  const html = await this.buildBulkHtmlAsync(leaves, balanceMap, title);
  this.printViaIframe(html);
}

async downloadBulkLeaves(leaves: Leave[], balanceMap: Map<string, LeaveBalance[]>, title?: string): Promise<void> {
  const html = await this.buildBulkHtmlAsync(leaves, balanceMap, title);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `BulkRajaManjuri_${new Date().toISOString().slice(0, 10)}.html`;
  a.click();
  URL.revokeObjectURL(url);
}
}