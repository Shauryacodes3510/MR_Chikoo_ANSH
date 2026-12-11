import { useCallback, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Building2, ChevronRight, Home, Layers, School as SchoolIcon } from 'lucide-react';
import { soundManager } from '../../../lib/sounds';
import { ClassView } from './ClassView';
import { ExplorerContext } from './context';
import {
  buildBreadcrumbs,
  capabilitiesFor,
  ExplorerNode,
  ExplorerRoot,
  nodeKey,
  popTo,
  pushNode,
  ViewerRole,
} from './hierarchyModel';
import { OrganizationsView } from './OrganizationsView';
import { OrgView } from './OrgView';
import { SchoolView } from './SchoolView';
import { Notify } from './ui';

export interface HierarchyExplorerProps {
  /** Where the explorer starts; the breadcrumb never goes above it. */
  root: ExplorerRoot;
  /** Hides actions the viewer can't do (RLS still decides). Defaults to super admin. */
  viewerRole?: ViewerRole;
  onNotification?: (message: string, type: 'success' | 'error' | 'info') => void;
}

const LEVEL_ICON = {
  all: <Home size={12} />,
  org: <Building2 size={12} />,
  school: <SchoolIcon size={12} />,
  class: <Layers size={12} />,
};

/**
 * Drill-down explorer: Organizations → Org → School (Classes / Teachers / Students / Invites) → Class.
 * Part 3 mounts it for super admins at { level: 'all' }; Part 4 reuses it at the viewer's own level.
 */
export default function HierarchyExplorer({ root, viewerRole = 'super_admin', onNotification }: HierarchyExplorerProps) {
  const [stack, setStack] = useState<ExplorerNode[]>([root]);
  const [names, setNames] = useState<Record<string, string>>({});
  const caps = useMemo(() => capabilitiesFor(viewerRole), [viewerRole]);

  // Reset when the starting point changes (e.g. a different profile view mounts it).
  const rootKey = nodeKey(root);
  const [lastRootKey, setLastRootKey] = useState(rootKey);
  if (lastRootKey !== rootKey) {
    setLastRootKey(rootKey);
    setStack([root]);
  }

  // Parents usually pass an inline callback; keep `notify` stable so views don't reload on every render.
  const notifyRef = useRef(onNotification);
  notifyRef.current = onNotification;
  const notify: Notify = useCallback((message, type = 'info') => {
    notifyRef.current?.(message, type);
  }, []);

  const setName = useCallback((node: ExplorerNode, name: string) => {
    const key = nodeKey(node);
    setNames((n) => (n[key] === name ? n : { ...n, [key]: name }));
  }, []);

  const open = useCallback(
    (node: ExplorerNode, name?: string) => {
      if (name) setName(node, name);
      setStack((s) => pushNode(s, node));
      if (typeof window !== 'undefined') window.scrollTo?.({ top: 0, behavior: 'smooth' });
    },
    [setName],
  );

  const goTo = (index: number) => {
    soundManager.play('click');
    setStack((s) => popTo(s, index));
  };

  const crumbs = buildBreadcrumbs(stack, names);
  const current = stack[stack.length - 1];
  const ctx: ExplorerContext = {
    notify,
    caps,
    open,
    setName,
    back: () => setStack((s) => popTo(s, s.length - 2)),
    isRoot: stack.length === 1,
  };

  return (
    <div className="space-y-4">
      {crumbs.length > 1 && (
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => goTo(crumbs.length - 2)}
            className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center shrink-0"
            aria-label="Back"
          >
            <ArrowLeft size={15} />
          </button>
          <ol className="flex items-center gap-1 overflow-x-auto whitespace-nowrap text-xs font-bold min-w-0 py-1">
            {crumbs.map((c, i) => (
              <li key={c.key} className="flex items-center gap-1 shrink-0">
                {i > 0 && <ChevronRight size={12} className="text-slate-300" />}
                {c.current ? (
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 max-w-[200px] truncate" aria-current="page">
                    {LEVEL_ICON[c.node.level]} <span className="truncate">{c.label}</span>
                  </span>
                ) : (
                  <button type="button" onClick={() => goTo(c.index)} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 max-w-[160px]">
                    {LEVEL_ICON[c.node.level]} <span className="truncate">{c.label}</span>
                  </button>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}

      <div key={nodeKey(current)}>
        {current.level === 'all' && <OrganizationsView ctx={ctx} />}
        {current.level === 'org' && <OrgView id={current.id} ctx={ctx} />}
        {current.level === 'school' && <SchoolView id={current.id} ctx={ctx} />}
        {current.level === 'class' && <ClassView id={current.id} ctx={ctx} />}
      </div>
    </div>
  );
}
