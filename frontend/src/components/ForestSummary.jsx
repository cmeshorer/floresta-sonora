export default function ForestSummary({ insights, onPlaySound }) {
  return <details className="forest-summary">
    <summary onClick={onPlaySound}>DNA</summary>
    <div className="forest-menu-panel forest-summary-content">
      {!insights ? <p>No summary is available for this playlist.</p> : <>
        <p>{insights.conclusion}</p>
        {[
          { title: 'Genres', items: insights.genres },
          { title: 'Release decades', items: insights.decades },
        ].map(({ title, items }) => <div key={title}>
          <h2>{title}</h2>
          <ul>{items?.map(({ label, percentage }) =>
            <li key={label}><span>{label}</span><span>{percentage}%</span></li>)}</ul>
        </div>)}
      </>}
    </div>
  </details>
}
