import { FormEvent, useEffect, useState } from 'react';
import { Building2, CheckCircle2, Layers, School as SchoolIcon } from 'lucide-react';
import {
  ActiveStatus,
  ClassRecord,
  createClass,
  createOrganization,
  createSchool,
  Organization,
  OrganizationInput,
  OrgType,
  SchoolRecord,
  updateClass,
  updateOrganization,
  updateSchool,
} from '../../../lib/hierarchyService';
import { soundManager } from '../../../lib/sounds';
import { describeError, ORG_TYPE_LABELS } from './hierarchyModel';
import { Field, FormError, inputClass, Modal, ModalActions } from './ui';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// ---------------------------------------------------------------------------
// Organization
// ---------------------------------------------------------------------------

const emptyOrg: OrganizationInput = {
  name: '',
  org_type: 'government',
  state: '',
  district: '',
  contact_name: '',
  contact_email: '',
  contact_phone: '',
  contract_start: '',
  contract_end: '',
  seat_limit: null,
  status: 'active',
};

export function OrgFormModal({
  open,
  org,
  onClose,
  onSaved,
}: {
  open: boolean;
  org: Organization | null;
  onClose: () => void;
  onSaved: (org: Organization) => void;
}) {
  const [form, setForm] = useState<OrganizationInput>(emptyOrg);
  const [seatText, setSeatText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (org) {
      const { id: _id, created_at: _c, updated_at: _u, ...rest } = org;
      setForm({ ...emptyOrg, ...rest });
      setSeatText(org.seat_limit === null ? '' : String(org.seat_limit));
    } else {
      setForm(emptyOrg);
      setSeatText('');
    }
  }, [open, org]);

  const set = <K extends keyof OrganizationInput>(k: K, v: OrganizationInput[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (form.name.trim().length < 2) return setError('Organization name is required.');
    if (form.contact_email && !EMAIL_RE.test(form.contact_email.trim())) return setError('Contact email does not look right.');
    if (form.contract_start && form.contract_end && form.contract_end < form.contract_start) {
      return setError('Contract end date must be after the start date.');
    }
    let seat: number | null = null;
    if (seatText.trim()) {
      seat = Number(seatText);
      if (!Number.isInteger(seat) || seat < 0) return setError('Seat limit must be a whole number.');
    }
    setSaving(true);
    try {
      const payload = { ...form, seat_limit: seat };
      const saved = org ? await updateOrganization(org.id, payload) : await createOrganization(payload);
      soundManager.play('complete');
      onSaved(saved);
    } catch (err) {
      setError(describeError(err, 'Could not save the organization.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={org ? 'Edit organization' : 'New organization'}
      subtitle="Government department, NGO or private school group"
      icon={<Building2 size={20} />}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={submit} className="p-5 sm:p-6 space-y-4">
        <FormError message={error} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <Field label="Name" required>
              <input className={inputClass} value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Pune Zilla Parishad" />
            </Field>
          </div>
          <Field label="Type" required>
            <select className={inputClass} value={form.org_type} onChange={(e) => set('org_type', e.target.value as OrgType)}>
              {Object.entries(ORG_TYPE_LABELS).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </Field>
          <Field label="Status">
            <select className={inputClass} value={form.status} onChange={(e) => set('status', e.target.value as ActiveStatus)}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </Field>
          <Field label="State">
            <input className={inputClass} value={form.state || ''} onChange={(e) => set('state', e.target.value)} placeholder="e.g. Maharashtra" />
          </Field>
          <Field label="District">
            <input className={inputClass} value={form.district || ''} onChange={(e) => set('district', e.target.value)} placeholder="e.g. Pune" />
          </Field>
          <Field label="Contact name">
            <input className={inputClass} value={form.contact_name || ''} onChange={(e) => set('contact_name', e.target.value)} />
          </Field>
          <Field label="Contact email">
            <input type="email" className={inputClass} value={form.contact_email || ''} onChange={(e) => set('contact_email', e.target.value)} />
          </Field>
          <Field label="Contact phone">
            <input type="tel" className={inputClass} value={form.contact_phone || ''} onChange={(e) => set('contact_phone', e.target.value)} />
          </Field>
          <Field label="Seat limit" hint="Blank = no limit">
            <input inputMode="numeric" className={inputClass} value={seatText} onChange={(e) => setSeatText(e.target.value.replace(/[^\d]/g, ''))} />
          </Field>
          <Field label="Contract start">
            <input type="date" className={inputClass} value={form.contract_start || ''} onChange={(e) => set('contract_start', e.target.value)} />
          </Field>
          <Field label="Contract end">
            <input type="date" className={inputClass} value={form.contract_end || ''} onChange={(e) => set('contract_end', e.target.value)} />
          </Field>
        </div>
        <ModalActions onCancel={onClose} submitting={saving} submitLabel={org ? 'Save changes' : 'Create organization'} submitIcon={<CheckCircle2 size={14} />} />
      </form>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// School
// ---------------------------------------------------------------------------

export function SchoolFormModal({
  open,
  organizationId,
  school,
  onClose,
  onSaved,
}: {
  open: boolean;
  organizationId: string;
  school: SchoolRecord | null;
  onClose: () => void;
  onSaved: (school: SchoolRecord) => void;
}) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [codeTouched, setCodeTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setName(school?.name || '');
    setCode(school?.school_code || '');
    setEmail(school?.email || '');
    setDistrict(school?.district || '');
    setCity(school?.city || '');
    setCodeTouched(!!school);
  }, [open, school]);

  const onName = (v: string) => {
    setName(v);
    if (!codeTouched) {
      const acronym = v.split(/\s+/).filter(Boolean).map((w) => w[0].toUpperCase()).join('').replace(/[^A-Z0-9]/g, '').slice(0, 4);
      setCode(acronym ? `SCH-${acronym}-${Math.floor(10 + Math.random() * 90)}` : '');
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) return setError('School name is required.');
    if (!code.trim()) return setError('School code is required.');
    if (!EMAIL_RE.test(email.trim())) return setError('A valid school email is required.');
    setSaving(true);
    try {
      const saved = school
        ? await updateSchool(school.id, { name, school_code: code, email, district, city })
        : await createSchool({ organization_id: organizationId, name, school_code: code, email, district, city });
      soundManager.play('complete');
      onSaved(saved);
    } catch (err) {
      setError(describeError(err, 'Could not save the school.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={school ? 'Edit school' : 'New school'} subtitle="Schools always belong to an organization" icon={<SchoolIcon size={20} />}>
      <form onSubmit={submit} className="p-5 sm:p-6 space-y-4">
        <FormError message={error} />
        <Field label="School name" required>
          <input className={inputClass} value={name} onChange={(e) => onName(e.target.value)} placeholder="e.g. ZP School Wagholi" />
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="School code" required hint="Unique">
            <input
              className={`${inputClass} font-mono uppercase`}
              value={code}
              onChange={(e) => {
                setCodeTouched(true);
                setCode(e.target.value.toUpperCase());
              }}
              placeholder="SCH-ZPW-01"
            />
          </Field>
          <Field label="School email" required hint="Unique">
            <input type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="office@school.edu.in" />
          </Field>
          <Field label="District">
            <input className={inputClass} value={district} onChange={(e) => setDistrict(e.target.value)} />
          </Field>
          <Field label="City / village">
            <input className={inputClass} value={city} onChange={(e) => setCity(e.target.value)} />
          </Field>
        </div>
        <p className="text-[11px] text-slate-500">
          No login is created here. Invite the principal from the school page once it exists.
        </p>
        <ModalActions onCancel={onClose} submitting={saving} submitLabel={school ? 'Save changes' : 'Create school'} submitIcon={<CheckCircle2 size={14} />} />
      </form>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Class
// ---------------------------------------------------------------------------

function currentAcademicYear(now = new Date()): string {
  // Indian academic year starts in June.
  const y = now.getMonth() >= 5 ? now.getFullYear() : now.getFullYear() - 1;
  return `${y}-${String((y + 1) % 100).padStart(2, '0')}`;
}

export function ClassFormModal({
  open,
  schoolId,
  klass,
  onClose,
  onSaved,
}: {
  open: boolean;
  schoolId: string;
  klass: ClassRecord | null;
  onClose: () => void;
  onSaved: (c: ClassRecord) => void;
}) {
  const [className, setClassName] = useState('');
  const [grade, setGrade] = useState('');
  const [section, setSection] = useState('');
  const [year, setYear] = useState('');
  const [nameTouched, setNameTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setClassName(klass?.class_name || '');
    setGrade(klass?.grade || '');
    setSection(klass?.section || '');
    setYear(klass?.academic_year || currentAcademicYear());
    setNameTouched(!!klass);
  }, [open, klass]);

  useEffect(() => {
    if (nameTouched || !open) return;
    const parts = [grade ? `Grade ${grade}` : '', section ? section.toUpperCase() : ''].filter(Boolean);
    setClassName(parts.join(' - '));
  }, [grade, section, nameTouched, open]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!className.trim()) return setError('Class name is required.');
    setSaving(true);
    try {
      const input = { class_name: className, grade, section: section.toUpperCase(), academic_year: year };
      const saved = klass ? await updateClass(klass.id, input) : await createClass(schoolId, input);
      soundManager.play('complete');
      onSaved(saved);
    } catch (err) {
      setError(describeError(err, 'Could not save the class.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={klass ? 'Edit class' : 'New class'} subtitle="A class code is created automatically" icon={<Layers size={20} />}>
      <form onSubmit={submit} className="p-5 sm:p-6 space-y-4">
        <FormError message={error} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Grade">
            <input className={inputClass} value={grade} onChange={(e) => setGrade(e.target.value)} placeholder="e.g. 6" />
          </Field>
          <Field label="Section">
            <input className={`${inputClass} uppercase`} value={section} onChange={(e) => setSection(e.target.value)} placeholder="e.g. A" />
          </Field>
        </div>
        <Field label="Class name" required>
          <input
            className={inputClass}
            value={className}
            onChange={(e) => {
              setNameTouched(true);
              setClassName(e.target.value);
            }}
            placeholder="e.g. Grade 6 - A"
          />
        </Field>
        <Field label="Academic year">
          <input className={inputClass} value={year} onChange={(e) => setYear(e.target.value)} placeholder="2026-27" />
        </Field>
        <ModalActions onCancel={onClose} submitting={saving} submitLabel={klass ? 'Save changes' : 'Create class'} submitIcon={<CheckCircle2 size={14} />} />
      </form>
    </Modal>
  );
}
