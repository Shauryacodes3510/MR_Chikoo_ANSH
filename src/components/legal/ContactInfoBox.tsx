import React from 'react';
import { BUSINESS_INFO } from '../../lib/businessInfo';

export default function ContactInfoBox() {
  const rows: Array<[string, string]> = [
    ['Brand', BUSINESS_INFO.brandName],
    ...(BUSINESS_INFO.legalName ? ([['Legal Entity', BUSINESS_INFO.legalName]] as Array<[string, string]>) : []),
    ['Website', BUSINESS_INFO.siteUrl],
    ['Email', BUSINESS_INFO.email],
    ['Support Desk', BUSINESS_INFO.supportEmail],
    ...(BUSINESS_INFO.phone ? ([['Phone', BUSINESS_INFO.phone]] as Array<[string, string]>) : []),
    ...(BUSINESS_INFO.address ? ([['Address', BUSINESS_INFO.address]] as Array<[string, string]>) : []),
    ['Support Hours', BUSINESS_INFO.supportHours],
  ];
  return (
    <div className="space-y-2 text-xs font-mono bg-slate-950 p-4 rounded-xl border border-slate-800">
      {rows.map(([k, v]) => (
        <div key={k}><strong className="text-slate-400">{k}:</strong> {v}</div>
      ))}
    </div>
  );
}
