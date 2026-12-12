
import '../styles/dashboard.css';

function Dashboard() {
  const statistics = [
    {
      title: 'Total documente',
      value: '128',
      icon: '▤',
      description: 'Documente în organizație'
    },
    {
      title: 'Total foldere',
      value: '24',
      icon: '▣',
      description: 'Foldere create'
    },
    {
      title: 'Membri',
      value: '12',
      icon: '♙',
      description: 'Membri activi'
    },
    {
      title: 'Modificate recent',
      value: '8',
      icon: '↻',
      description: 'În ultimele 7 zile'
    }
  ];

  const documents = [
    {
      name: 'Contract.pdf',
      author: 'Ana Popescu',
      date: '28.11.2026',
      version: 'v2'
    },
    {
      name: 'Raport.docx',
      author: 'Mihai Ionescu',
      date: '27.11.2026',
      version: 'v1'
    },
    {
      name: 'Proiect.xlsx',
      author: 'Ana Popescu',
      date: '26.11.2026',
      version: 'v3'
    }
  ];

  const activities = [
    'Ana Popescu a încărcat Contract.pdf',
    'Mihai Ionescu a modificat Raport.docx',
    'Ana Popescu a creat o versiune nouă',
    'Un membru nou a fost adăugat'
  ];

  return (
    <div className="dashboard">

      <div className="dashboard-welcome">
        <h1>Bun venit, Ana!</h1>
        <p>Acesta este spațiul de lucru al organizației tale.</p>
      </div>

      <div className="statistics-grid">
        {statistics.map((item, index) => (
          <div className="stat-card" key={index}>
            <div className="stat-card-top">
              <span>{item.title}</span>
              <div className="stat-icon">{item.icon}</div>
            </div>

            <h2>{item.value}</h2>
            <p>{item.description}</p>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">

        <section className="dashboard-panel">
          <div className="panel-header">
            <h2>Documente recente</h2>
            <a href="/documents">Vezi toate</a>
          </div>

          <div className="recent-documents">
            {documents.map((doc, index) => (
              <div className="document-row" key={index}>
                <div className="document-icon">▤</div>

                <div className="document-info">
                  <strong>{doc.name}</strong>
                  <span>{doc.author}</span>
                </div>

                <div className="document-date">
                  <span>{doc.date}</span>
                  <small>{doc.version}</small>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="panel-header">
            <h2>Activitate recentă</h2>
          </div>

          <div className="activity-list">
            {activities.map((activity, index) => (
              <div className="activity-item" key={index}>
                <div className="activity-dot"></div>
                <p>{activity}</p>
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}

export default Dashboard;
