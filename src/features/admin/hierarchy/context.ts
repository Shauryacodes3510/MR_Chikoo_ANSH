import { ExplorerCapabilities, ExplorerNode } from './hierarchyModel';
import { Notify } from './ui';

/** What every level view gets from the explorer shell. */
export interface ExplorerContext {
  notify: Notify;
  caps: ExplorerCapabilities;
  /** Drill down into a child node; `name` labels the breadcrumb right away. */
  open: (node: ExplorerNode, name?: string) => void;
  /** Lets a view label its own breadcrumb once its record has loaded. */
  setName: (node: ExplorerNode, name: string) => void;
  /** Go back one breadcrumb (used after deleting the current record). */
  back: () => void;
  /** True when this node is the explorer's starting point (no "back" above it). */
  isRoot: boolean;
}
