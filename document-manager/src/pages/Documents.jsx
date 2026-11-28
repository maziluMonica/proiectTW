
import { useState } from 'react';
import '../styles/documents.css';

function Documents() {
  // Lista documentelor demonstrative
  const [documents] = useState([
    {
      id: 1,
      name: 'Contract.pdf',
      type: 'PDF',
      folder: 'Contracte',
      author: 'Ana Popescu',
      date: '28.11.2026',
      version: 'v2',
      status: 'Aprobat'
    },
    {
      id: 2,
      name: 'Raport.docx',
      type: 'DOCX',
      folder: 'Rapoarte',
      author: 'Mihai Ionescu',
      date: '27.11.2026',
      version: 'v1',
      status: 'În lucru'
    },
    {
      id: 3,
      name: 'Proiect.xlsx',
      type: 'XLSX',
      folder: 'Proiecte',
      author: 'Ana Popescu',
      date: '26.11.2026',
      version: 'v3',
      status: 'Aprobat'
    },
    {
      id: 4,
      name: 'Prezentare.pptx',
      type: 'PPTX',
      folder: 'Prezentări',
      author: 'Elena Marin',
      date: '25.11.2026',
      version: 'v1',
      status: 'În lucru'
    },
    {
      id: 5,
      name: 'Factură.pdf',
      type: 'PDF',
      folder: 'Financiar',
      author: 'Mihai Ionescu',
      date: '24.11.2026',
      version: 'v2',
      status: 'Aprobat'
    }
  ]);

  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('Toate');

  // Filtrăm documentele după nume și tip
  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch = doc.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesType =
      selectedType === 'Toate' || doc.type === selectedType;

    return matchesSearch && matchesType;
  });

  return (
    <div className="documents-page">

      <div className="documents-heading">
        <div>
          <h1>Documente</h1>
          <p>Gestionează documentele și versiunile organizației.</p>
        </div>

        <div className="documents-count">
          {documents.length} documente
        </div>
      </div>

      <div className="documents-toolbar">
        <input
          type="text"
          placeholder="Caută un document..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={selectedType}
          onChange={(event) => setSelectedType(event.target.value)}
        >
          <option value="Toate">Toate tipurile</option>
          <option value="PDF">PDF</option>
          <option value="DOCX">DOCX</option>
          <option value="XLSX">XLSX</option>
          <option value="PPTX">PPTX</option>
        </select>
      </div>

      <div className="documents-table-card">
        <div className="documents-table-heading">
          <h2>Toate documentele</h2>
          <span>{filteredDocuments.length} rezultate</span>
        </div>

        <div className="table-scroll">
          <table className="documents-table">
            <thead>
              <tr>
                <th>Nume document</th>
                <th>Folder</th>
                <th>Autor</th>
                <th>Modificat la</th>
                <th>Versiune</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredDocuments.map((doc) => (
                <tr key={doc.id}>
                  <td>
                    <div className="document-name-cell">
                      <span className="file-icon">{doc.type}</span>
                      <strong>{doc.name}</strong>
                    </div>
                  </td>

                  <td>{doc.folder}</td>
                  <td>{doc.author}</td>
                  <td>{doc.date}</td>
                  <td>
                    <span className="version-badge">{doc.version}</span>
                  </td>
                  <td>
                    <span
                      className={
                        doc.status === 'Aprobat'
                          ? 'status-badge approved'
                          : 'status-badge pending'
                      }
                    >
                      {doc.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredDocuments.length === 0 && (
            <p className="no-documents">
              Nu am găsit documente care să corespundă căutării.
            </p>
          )}
        </div>
      </div>

    </div>
  );
}

export default Documents;
