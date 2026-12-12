import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, UserCheck } from 'lucide-react';
import { assignTeacher } from '../../../lib/hierarchyService';
import { soundManager } from '../../../lib/sounds';
import { describeError } from './hierarchyModel';
import { Field, FormError, inputClass, Modal, ModalActions } from './ui';

export interface PickOption {
  id: string;
  label: string;
}

/**
 * Assigns a teacher to a class through the assign_teacher_to_class RPC.
 * Fix one side (teacherId or classId) and let the user pick the other from `options`.
 */
export function AssignTeacherModal({
  open,
  title,
  subtitle,
  fixed,
  options,
  emptyText,
  onClose,
  onAssigned,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  fixed: { teacherId: string } | { classId: string };
  options: PickOption[];
  emptyText: string;
  onClose: () => void;
  onAssigned: () => void;
}) {
  const [picked, setPicked] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const pickingClass = 'teacherId' in fixed;

  useEffect(() => {
    if (open) {
      setPicked(options[0]?.id || '');
      setError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!picked) return setError(pickingClass ? 'Pick a class.' : 'Pick a teacher.');
    setSaving(true);
    setError(null);
    try {
      if ('teacherId' in fixed) await assignTeacher(fixed.teacherId, picked);
      else await assignTeacher(picked, fixed.classId);
      soundManager.play('complete');
      onAssigned();
    } catch (err) {
      setError(describeError(err, 'Could not assign the teacher.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={title} subtitle={subtitle} icon={<UserCheck size={20} />} maxWidth="max-w-md">
      <form onSubmit={submit} className="p-5 sm:p-6 space-y-4">
        <FormError message={error} />
        {options.length === 0 ? (
          <p className="text-xs text-slate-600">{emptyText}</p>
        ) : (
          <Field label={pickingClass ? 'Class' : 'Teacher'} required>
            <select className={inputClass} value={picked} onChange={(e) => setPicked(e.target.value)}>
              {options.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </select>
          </Field>
        )}
        <ModalActions onCancel={onClose} submitting={saving} submitLabel="Assign" submitIcon={<CheckCircle2 size={14} />} />
      </form>
    </Modal>
  );
}
