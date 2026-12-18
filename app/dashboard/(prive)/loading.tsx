export default function Loading() {
  return <div className="deskSkeleton" aria-busy="true">
    <span className="deskScreenReader">Chargement…</span>
    <i style={{ width: "min(220px, 60%)", height: 32 }} />
    <i style={{ height: 40 }} />
    <div className="atelierGroup" aria-hidden="true">
      {[62, 48, 70, 54, 44].map((width) => <div key={width}>
        <i style={{ width: `${width}%`, height: 15 }} />
        <i style={{ width: `${width - 20}%`, height: 12 }} />
      </div>)}
    </div>
  </div>;
}
