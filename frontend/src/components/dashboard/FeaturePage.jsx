/* Feature placeholder — intentionally blank. The pivot enables these slots
   one at a time as each feature is built; nothing renders until then. */

export default function FeaturePage({ label = 'Feature' }) {
  return <main className="qd-feature" aria-label={label} />;
}
