import { Injectable } from '@angular/core';
import { Leave } from '../../../core/Models/leave.model';
import { LeaveBalance } from '../../../core/Models/leave-balance.model';

@Injectable({ providedIn: 'root' })
export class MyLeaveDocumentService {

  private printViaIframe(html: string): void {
  const existing = document.getElementById('__my-leave-print-frame__');
  if (existing) existing.remove();

  const iframe = document.createElement('iframe');
  iframe.id = '__my-leave-print-frame__';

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
    }, 600);
  };
}

printLeaveApplication(leave: Leave, balance?: LeaveBalance[]): void {
  const html = this.buildFormHtml(leave, balance);
  this.printViaIframe(html);
}

  downloadLeaveApplication(leave: Leave, balance?: LeaveBalance[]): void {
    const html = this.buildFormHtml(leave, balance);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `LeaveApplication_${leave.employeeCode || leave.id}_${this.fmtDateFile(leave.startDate)}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }

  private buildFormHtml(leave: Leave, balances?: LeaveBalance[]): string {
    const emp    = leave.employeeName   || '';
    const code   = leave.employeeCode   || '';
    const post   = (leave as any).designationNameMr || (leave as any).designationName || (leave as any).designation || '';
    const dept   = (leave as any).departmentNameMr  || (leave as any).departmentName  || (leave as any).department  ||(leave as any).departmentNameHindi|| (leave as any).deptName|| (leave as any).departmentCode || '';
    const office = (leave as any).officeName || '';
    const pay    = (leave as any).basicPay   || (leave as any).pay || '';
    const hra    = (leave as any).hra        || '';

    const leaveType   = leave.leaveTypeName || '';
    const startDate   = this.fmtDateMr(leave.startDate);
    const endDate     = this.fmtDateMr(leave.endDate);
    const totalDays   = leave.totalDays ?? 0;
    const reason      = leave.reason || '';
    const appliedDate = this.fmtDateMr(leave.appliedDate);
    const address     = (leave as any).addressDuringLeave || '';
    const isPaid      = this.resolvePaid(leave);

    const earnedBal = balances?.find(b =>
      b.leaveTypeCode === 'EL' || b.leaveTypeCode === 'PL' ||
      (b.leaveTypeName || '').toLowerCase().includes('earned') ||
      (b.leaveTypeName || '').toLowerCase().includes('privilege')
    );

    return `<!DOCTYPE html>
<html lang="mr">
<head>
<meta charset="UTF-8"/>
<title>रजेसाठी अर्ज</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
body{background:#fff;}
.page{
  font-family:'Noto Sans Devanagari',Arial,sans-serif;
  font-size:13pt;
  color:#000;
  background:#fff;
  width:100%;
  max-width:740px;
  margin:0 auto;
  padding:20px 32px 28px 32px;
}
.top-meta{font-size:9.5pt;margin-bottom:20px;line-height:1.75;color:#000;}
.top-row{display:flex;justify-content:space-between;}
.form-title{text-align:center;margin-bottom:28px;line-height:2;}
.form-title .t1{font-size:12.5pt;font-weight:600;}
.form-title .t2{font-size:11pt;}
.form-title .t3{font-size:12.5pt;font-weight:600;}
.item{display:flex;align-items:flex-start;margin-bottom:20px;line-height:1.9;font-size:12pt;}
.item-num{min-width:44px;flex-shrink:0;font-size:12pt;}
.item-body{flex:1;font-size:12pt;}
.field-row{display:flex;align-items:baseline;gap:8px;}
.dots{color:#000;}
.wrap-lbl{display:block;line-height:1.9;}
.sub-item{display:flex;align-items:flex-start;margin-top:8px;line-height:1.8;font-size:11.5pt;}
.sub-num{min-width:58px;flex-shrink:0;}
.sub-text{flex:1;}
.sig-row{display:flex;justify-content:flex-end;margin-top:4px;margin-bottom:4px;}
.sig-box{text-align:center;min-width:210px;}
.sig-line{border-bottom:1px solid #000;min-height:36px;margin-bottom:4px;}
.sig-lbl{font-size:11pt;}
.sig-date{font-size:11pt;margin-top:3px;}
.footnote{font-size:10pt;font-style:italic;margin-top:10px;margin-bottom:14px;border-top:1px solid #000;padding-top:4px;}
.sec{margin-top:18px;}
.sec-title{font-size:12pt;font-weight:600;line-height:1.8;margin-bottom:6px;}
.sec-note{font-size:10.5pt;font-weight:400;}
.sec-cert{font-size:11.5pt;line-height:1.9;margin-bottom:8px;}
.blank-line{border-bottom:1px solid #aaa;min-height:22px;margin-bottom:5px;}
.two-sig{display:flex;gap:36px;margin-top:22px;}
.two-sig-cell{flex:1;text-align:center;}
.two-sig-line{border-bottom:1px solid #000;min-height:34px;margin-bottom:4px;}
.two-sig-cap{font-size:11.5pt;font-weight:600;}
.footer{margin-top:20px;font-size:9.5pt;font-style:italic;color:#555;display:flex;justify-content:space-between;}
 
@media print {
  body { background: #fff; }
  .page { margin: 0; padding: 10mm 15mm 14mm 18mm; max-width: 100%; }
}
</style>
</head>
<body>
<div class="page">
 
  <div class="top-meta">
    <div>ये.का.मु.-५,००,०००-१०-१०-पीए-४-(एच)१३२</div>
    <div class="top-row">
      <span>शा.नि.,वि.वि.,क्र.१८८५/३३ दि. २-९-३८</span>
      <span>सर्वसा. ५८ म.</span>
    </div>
    <div class="top-row">
      <span>शा.प.,वि.वि., क्र.मनासे १०८३/सीआर-१२/सेवा-६,दि.३१ जुलै १९८५</span>
      <span>Genl.58 m</span>
    </div>
  </div>
 
  <div class="form-title">
    <div class="t1">नमुना १</div>
    <div class="t2">(महाराष्ट्र नागरी सेवा (रजा) नियम,१९८१ मधील नियम २४ पहा)</div>
    <div class="t3">रजेसाठी किंवा रजावाढीसाठी अर्ज</div>
  </div>
 
  <!-- 1 -->
  <div class="item">
    <div class="item-num">१.</div>
    <div class="item-body">
      <div class="field-row">
        <span>अर्जदाराचे नाव</span>
        <span class="dots">&nbsp;&nbsp; :</span>
        <span >${emp}${code ? ` (${code})` : ''} </span>
      </div>
    </div>
  </div>
 
  <!-- 2 -->
  <div class="item">
    <div class="item-num">२.</div>
    <div class="item-body">
      <div class="field-row">
        <span>धारण केलेले पद</span>
        <span class="dots">&nbsp;&nbsp; :</span>
        <span class="dot-line">${post} </span>
      </div>
    </div>
  </div>
 
  <!-- 3 -->
  <div class="item">
    <div class="item-num">३.</div>
    <div class="item-body">
      <div class="field-row">
        <span>विभाग, कार्यालय व शाखा</span>
        <span class="dots">&nbsp;&nbsp; :</span>
        <span class="dot-line">${dept || office || ''}</span>
      </div>
    </div>
  </div>
 
  <!-- 4 -->
  <div class="item">
    <div class="item-num">४.</div>
    <div class="item-body">
      <div class="field-row">
        <span>वेतन</span>
        <span class="dots">&nbsp;&nbsp; :</span>
      </div>
    </div>
  </div>
 
  <!-- 5 -->
  <div class="item">
    <div class="item-num">५.</div>
    <div class="item-body">
      <span class="wrap-lbl">सध्याच्या पदावर मिळणारा घरभाडे भत्ता आणि इतर पूरक</span>
      <span>भत्ते</span>
    </div>
  </div>
 
  <!-- 6 -->
  <div class="item">
    <div class="item-num">६.</div>
    <div class="item-body">
      <span class="wrap-lbl">मागितलेल्या रजेचे स्वरूप व कालावधी आणि रजा ज्या</span>
      <span>तारखेपासून पाहिजे असेल ती तारीख</span>
      <span class="dots">&nbsp;&nbsp; :</span>
      <span class="dot-line">${leaveType} — ${startDate} ते ${endDate} (${totalDays} दिवस) ${isPaid ? '— सवेतन' : '— अवेतन'}</span>
    </div>
  </div>
 
  <!-- 7 -->
  <div class="item">
    <div class="item-num">७</div>
    <div class="item-body">
      <span class="wrap-lbl">रजेच्या मागे/पुढे, असल्यास, जोडून घ्यावयाचे रविवार व</span>
      <span>सुटीचे दिवस</span>
    </div>
  </div>
 
  <!-- 8 -->
  <div class="item">
    <div class="item-num">८.</div>
    <div class="item-body">
      <div class="field-row">
        <span>रजा मागण्याची कारणे</span>
        <span class="dots">&nbsp;&nbsp; :</span>
        <span class="dot-line">${reason}</span>
      </div>
    </div>
  </div>
 
  <!-- 9 -->
  <div class="item">
    <div class="item-num">९.</div>
    <div class="item-body">
      <span class="wrap-lbl">पूर्वी घेतलेल्या रजेवरून परत आल्याची तारीख आणि त्या</span>
      <span>रजेचे स्वरूप व कालावधी.</span>
    </div>
  </div>
 
  <!-- 10 -->
  <div class="item">
    <div class="item-num">१०.</div>
    <div class="item-body">
      मला २०० -२०० &nbsp;&nbsp; या वित्तीय वर्षी &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; दिवसांची अर्जित रजा प्रत्यार्पित करावयाची आहे/नाही. ${earnedBal ? `<span style="margin-left:10px; font-weight:600;">(शिल्लक: ${earnedBal.available ?? 0} दिवस)</span>` : ''}
    </div>
  </div>
 
  <!-- 11 -->
  <div class="item">
    <div class="item-num">११.</div>
    <div class="item-body">
      <div class="field-row">
        <span>रजेच्या कालावधीतील पत्ता</span>
        <span class="dots">&nbsp;&nbsp; :</span>
      </div>
    </div>
  </div>
 
  <!-- 12 -->
  <div class="item">
    <div class="item-num">१२.</div>
    <div class="item-body">
      <div style="line-height:1.85;">
        *मी राजीनामा दिल्यास किंवा स्वेच्छेने सेवानिवृत्त झाल्यास, पुढे नमूद केलेल्या रकमा परत करण्याची हमी देत आहे :-
      </div>
      <div class="sub-item">
        <div class="sub-num">(एक)</div>
        <div class="sub-text">नियम ६१ चा पोटनियम (१) लागू करण्यात आला नसता तर परिवर्तित रजेच्या कालावधीत मिळालेले रजा वेतन आणि अर्धवेतनी रजेच्या कालावधीत अनुज्ञेय असलेले रजा वेतन, यांमधील फरकाची अनुज्ञेय झाली नसती अशी रक्कम ;</div>
      </div>
      <div class="sub-item">
        <div class="sub-num">(दोन)</div>
        <div class="sub-text">नियम ६२ चा पोटनियम (१) लागू करण्यात आला नसता तर जे अनुज्ञेय झाले नसते असे अनर्जित रजेच्या कालावधीत मिळालेले रजा वेतन.</div>
      </div>
    </div>
  </div>
 
  <!-- 13 -->
  <div class="item">
    <div class="item-num">१३.</div>
    <div class="item-body" style="line-height:1.85;">
      * मी असे प्रमाणित करीत आहे की, या अर्जाच्या तारखेस मला, तीन किंवा त्यापेक्षा अधिक हयात मुले नाहीत.
    </div>
  </div>
 
  <!-- Signature -->
  <div class="sig-row">
    <div class="sig-box">
      <div class="sig-line"></div>
      <div class="sig-lbl">अर्जदाराची सही (तारखेसह)</div>
      <div class="sig-date">अर्जाची तारीख :</div>
    </div>
  </div>
 
  <div class="footnote">* लागू नसलेला मजकूर खोडावा.</div>
 
  <!-- 14 -->
  <div class="sec">
    <div class="sec-title">१४. नियंत्रक अधिकाऱ्याचा शेरा आणि/किंवा शिफारस :--</div>
    <div class="blank-line"></div>
    <div class="two-sig">
      <div class="two-sig-cell">
        <div class="two-sig-line"></div>
        <div class="two-sig-cap">सही (तारखेसह)</div>
      </div>
      <div class="two-sig-cell">
        <div class="two-sig-line"></div>
        <div class="two-sig-cap">पदनाम :</div>
      </div>
    </div>
  </div>
 
  <!-- 15 -->
  <div class="sec" style="margin-top:22px;">
    <div class="sec-title">
      रजेच्या अनुज्ञेयतेसंबंधी प्रमाणपत्र
      <span class="sec-note">(राजपत्रित अधिकाऱ्याच्या बाबतीत लेखापरीक्षण अधिकाऱ्याने द्यावे)</span>
    </div>
    <div class="sec-title">१५.</div>
    <div class="sec-cert">
      प्रमाणित करण्यात येते की, महाराष्ट्र नागरी सेवा (रजा) नियम,१९८१ मधील नियम अनुसार त्यांच्या खात्यात,<br/>
      ................ २०० रोजी &nbsp;&nbsp;&nbsp; दिवस अर्जित रजा / &nbsp;&nbsp;&nbsp; दिवस अर्धवेतनी रजा / &nbsp;&nbsp;&nbsp; दिवस परिवर्तित रजा शिल्लक आहे.
    </div>
    <div class="two-sig">
      <div class="two-sig-cell">
        <div class="two-sig-line"></div>
        <div class="two-sig-cap">सही (तारखेसह)</div>
      </div>
      <div class="two-sig-cell">
        <div class="two-sig-line"></div>
        <div class="two-sig-cap">पदनाम :</div>
      </div>
    </div>
  </div>
 
  <!-- 16 -->
  <div class="sec" style="margin-top:22px;">
    <div class="sec-title">१६. * रजा मंजूर करणाऱ्या सक्षम प्राधिकाऱ्याचे आदेश :--</div>
    <div class="blank-line"></div>
    <div class="two-sig">
      <div class="two-sig-cell">
        <div class="two-sig-line"></div>
        <div class="two-sig-cap">सही (तारखेसह)</div>
      </div>
      <div class="two-sig-cell">
        <div class="two-sig-line"></div>
        <div class="two-sig-cap">पदनाम :</div>
      </div>
    </div>
  </div>
 
  <div class="footer">
    <span>* लागू नसलेला मजकूर खोडावा. / Delete whichever is not applicable.</span>
  </div>
 
</div>
</body>
</html>`;
  }

  private resolvePaid(leave: Leave): boolean {
    const val = (leave as any).isPaidLeave;
    if (typeof val === 'boolean') return val;
    if (typeof val === 'string') return val.toLowerCase() === 'true' || val === '1';
    if (typeof val === 'number') return val === 1;
    const name = (leave.leaveTypeName || '').toLowerCase();
    return name.includes('earned') || name.includes('privilege') || name.includes('casual');
  }

  private fmtDateMr(dateStr: string | Date): string {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('mr-IN', {
      day: '2-digit', month: 'long', year: 'numeric'
    });
  }

  private fmtDateFile(dateStr: string | Date): string {
    if (!dateStr) return '';
    return new Date(dateStr).toISOString().slice(0, 10);
  }
}