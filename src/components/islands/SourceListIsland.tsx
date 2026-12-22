import { SourceDatasetList } from 'col-browser/source-dataset-list';
import { withRouting } from 'col-browser/routing';
import { colTheme, colAuth } from '../../lib/colPaths';
import { versionCtx, routingFor } from '../../lib/island';
import './sourceList.css';

const URLSourceList = withRouting(SourceDatasetList, routingFor('sourceList'));

export default function SourceListIsland(props: Record<string, unknown>) {
  // Base releases (the Base version, annual editions up to 2025) contain no
  // Extended (XR) data, so the list's "Include merged sources" toggle is meaningless — flag
  // the wrapper so sourceList.css hides it. Extended releases keep the toggle:
  // the Extended version and, from 2026, annual editions.
  const className = versionCtx.extended ? undefined : 'sources-single';
  return (
    <div className={className}>
      <URLSourceList theme={colTheme} auth={colAuth || undefined} {...props} datasetKey={String(versionCtx.datasetKey)} />
    </div>
  );
}
