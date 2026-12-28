
import { useState, useEffect } from 'react';
import '../styles/documents.css';

function Documents() {
    const [documents, setDocuments] = useState([]);

    const [search, setSearch] = useState('');
    const [selectedType, setSelectedType] = useState('Toate');
    const [selectedFile, setSelectedFile] = useState(null);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [filteredDocuments, setFilteredDocuments] = useState([]);
    const [folders, setFolders] = useState([]);
    const [folderName, setFolderName] = useState('');
    const [selectedFolder, setSelectedFolder] = useState('');
    const [folderMessage, setFolderMessage] = useState('');

    const fetchFolders = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/folders');
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Nu s-au putut prelua folderele.');
            }
            setFolders(data.folders);
        } catch (error) {
            setFolderMessage(error.message);
        }
    };

    useEffect(() => {
        fetchFolders();
    }, []);

    useEffect(() => {
        const fetchFilteredDocuments = async () => {
            try {
                const params = new URLSearchParams();

                if (search.trim()) {
                    params.append('search', search.trim());
                }

                if (selectedType !== 'Toate') {
                    params.append('type', selectedType.toLowerCase());
                }

                const response = await fetch(
                    `http://localhost:5000/api/files?${params.toString()}`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Eroare la filtrarea documentelor.');
                }

                const formattedDocuments = data.files.map((file, index) => ({
                    id: file.fileName,
                    name: file.fileName,
                    type: file.extension.replace('.', '').toUpperCase(),
                    folder: file.folder || 'Fără folder',
                    author: 'Necunoscut',
                    date: new Date(file.uploadedAt).toLocaleDateString('ro-RO'),
                    version: 'v1',
                    status: 'În lucru'
                }));

                setFilteredDocuments(formattedDocuments);

            } catch (error) {
                console.error('Eroare la filtrarea documentelor:', error);
                setMessage(error.message);
            }
        };

        fetchFilteredDocuments();
    }, [search, selectedType]);
    useEffect(() => {
        const fetchDocuments = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/files');

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Nu s-au putut prelua documentele.');
                }

                const formattedDocuments = data.files.map((file, index) => ({
                    id: index + 1,
                    name: file.fileName,
                    type: file.extension.replace('.', '').toUpperCase(),
                    folder: file.folder || 'Fără folder',
                    author: 'Necunoscut',
                    date: new Date(file.uploadedAt).toLocaleDateString('ro-RO'),
                    version: 'v1',
                    status: 'În lucru'
                }));

                setDocuments(formattedDocuments);

            } catch (error) {
                console.error('Eroare la preluarea documentelor:', error);
                setMessage(error.message);
            }
        };

        fetchDocuments();
    }, []);

    const handleCreateFolder = async (event) => {
        event.preventDefault();
        try {
            const response = await fetch('http://localhost:5000/api/folders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: folderName })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Crearea folderului a eșuat.');

            setFolderName('');
            setFolderMessage(data.message);
            await fetchFolders();
        } catch (error) {
            setFolderMessage(error.message || 'Nu s-a putut realiza conexiunea cu serverul.');
        }
    };

    const handleRenameFolder = async (currentName) => {
        const newName = window.prompt('Noul nume al folderului:', currentName);
        if (newName === null || newName === currentName) return;

        try {
            const response = await fetch(
                `http://localhost:5000/api/folders/${encodeURIComponent(currentName)}`,
                {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name: newName })
                }
            );
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Redenumirea folderului a eșuat.');

            if (selectedFolder === currentName) setSelectedFolder(newName);
            setFolderMessage(data.message);
            await fetchFolders();
            setDocuments(prev => prev.map(doc =>
                doc.folder === currentName ? { ...doc, folder: newName } : doc
            ));
            setFilteredDocuments(prev => prev.map(doc =>
                doc.folder === currentName ? { ...doc, folder: newName } : doc
            ));
        } catch (error) {
            setFolderMessage(error.message || 'Nu s-a putut realiza conexiunea cu serverul.');
        }
    };

    const handleDeleteFolder = async (name) => {
        if (!window.confirm(`Sigur dorești să ștergi folderul ${name}?`)) return;

        try {
            const response = await fetch(
                `http://localhost:5000/api/folders/${encodeURIComponent(name)}`,
                { method: 'DELETE' }
            );
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Ștergerea folderului a eșuat.');

            if (selectedFolder === name) setSelectedFolder('');
            setFolderMessage(data.message);
            await fetchFolders();
        } catch (error) {
            setFolderMessage(error.message || 'Nu s-a putut realiza conexiunea cu serverul.');
        }
    };

    const handleUpload = async (event) => {
        event.preventDefault();

        if (!selectedFile) {
            setMessage('Selectează un document înainte de publicare.');
            return;
        }

        const formData = new FormData();
        if (selectedFolder) formData.append('folder', selectedFolder);
        formData.append('file', selectedFile);

        try {
            setLoading(true);
            setMessage('');

            const response = await fetch('http://localhost:5000/api/files/upload', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Încărcarea documentului a eșuat.');
            }
            setDocuments((prevDocuments) => [
                {
                    id: Date.now(),
                    name: data.file.fileName,
                    type: data.file.originalName.split('.').pop().toUpperCase(),
                    folder: data.file.folder || 'Fără folder',
                    author: 'Utilizator curent',
                    date: new Date().toLocaleDateString('ro-RO'),
                    version: 'v1',
                    status: 'În lucru'
                },
                ...prevDocuments
            ]);
            setFilteredDocuments(prevDocuments => [
                {
                    id: data.file.fileName,
                    name: data.file.fileName,
                    type: data.file.originalName.split('.').pop().toUpperCase(),
                    folder: data.file.folder || 'Fără folder',
                    author: 'Utilizator curent',
                    date: new Date().toLocaleDateString('ro-RO'),
                    version: 'v1',
                    status: 'În lucru'
                },
                ...prevDocuments
            ]);

            setMessage(`Succes! Documentul ${data.file.originalName} a fost încărcat.`);
            setSelectedFile(null);
            event.target.reset();
            await fetchFolders();

        } catch (error) {
            setMessage(error.message || 'Nu s-a putut realiza conexiunea cu serverul.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (fileName) => {
        const confirmed = window.confirm(
            `Sigur dorești să ștergi documentul ${fileName}?`
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `http://localhost:5000/api/files/${encodeURIComponent(fileName)}`,
                {
                    method: 'DELETE'
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Ștergerea a eșuat.');
            }

            setDocuments(prev => prev.filter(
                doc => doc.name !== fileName
            ));

            setFilteredDocuments(prev => prev.filter(
                doc => doc.name !== fileName
            ));

            setMessage(data.message);
            await fetchFolders();

        } catch (error) {
            setMessage(error.message);
        }
    };

    const handleReplace = async (fileName, file) => {
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        try {
            setLoading(true);
            setMessage('');

            const response = await fetch(
                `http://localhost:5000/api/files/${encodeURIComponent(fileName)}`,
                {
                    method: 'PUT',
                    body: formData
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Înlocuirea documentului a eșuat.');
            }

            const updatedFields = {
                type: data.file.extension.replace('.', '').toUpperCase(),
                date: new Date(data.file.uploadedAt).toLocaleDateString('ro-RO')
            };

            setDocuments(prev => prev.map(doc =>
                doc.name === fileName ? { ...doc, ...updatedFields } : doc
            ));
            setFilteredDocuments(prev => prev.map(doc =>
                doc.name === fileName ? { ...doc, ...updatedFields } : doc
            ));
            setMessage(data.message);
        } catch (error) {
            setMessage(error.message || 'Nu s-a putut realiza conexiunea cu serverul.');
        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="documents-page">
            <div className="documents-heading">
                <div>
                    <h1>Documente</h1>
                    <p>Gestionează documentele și versiunile organizației.</p>
                </div>
                <div className="documents-count">{documents.length} documente</div>
            </div>

            <div className="documents-table-card" style={{ marginBottom: '24px', padding: '20px' }}>
                <h2 style={{ marginBottom: '16px' }}>Publică un document</h2>

                <form onSubmit={handleUpload}>
                    <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                        onChange={(event) => {
                            setSelectedFile(event.target.files[0] || null);
                            setMessage('');
                        }}
                    />

                    <select
                        value={selectedFolder}
                        onChange={(event) => setSelectedFolder(event.target.value)}
                        aria-label="Folderul de destinație"
                        style={{ marginLeft: '12px' }}
                    >
                        <option value="">Fără folder</option>
                        {folders.map(folder => (
                            <option key={folder.name} value={folder.name}>{folder.name}</option>
                        ))}
                    </select>

                    <button type="submit" disabled={loading} style={{ marginLeft: '12px' }}>
                        {loading ? 'Se încarcă...' : 'Publică documentul'}
                    </button>
                </form>

                {selectedFile && (
                    <p style={{ marginTop: '12px' }}>
                        Fișier selectat: {selectedFile.name}
                    </p>
                )}

                {message && (
                    <p style={{ marginTop: '12px' }} role="status">
                        {message}
                    </p>
                )}
            </div>

            <div className="documents-table-card folders-card">
                <div className="documents-table-heading">
                    <h2>Foldere</h2>
                    <span>{folders.length} foldere</span>
                </div>

                <form className="folder-create-form" onSubmit={handleCreateFolder}>
                    <input
                        type="text"
                        value={folderName}
                        maxLength={50}
                        placeholder="Numele folderului"
                        aria-label="Numele folderului nou"
                        onChange={(event) => setFolderName(event.target.value)}
                    />
                    <button type="submit" disabled={!folderName.trim()}>
                        Creează folder
                    </button>
                </form>

                {folderMessage && <p className="folder-message" role="status">{folderMessage}</p>}

                <div className="folder-list">
                    {folders.map(folder => (
                        <div className="folder-row" key={folder.name}>
                            <span><strong>{folder.name}</strong> · {folder.documentCount} documente</span>
                            <div>
                                <button type="button" onClick={() => handleRenameFolder(folder.name)}>
                                    Redenumește
                                </button>
                                <button type="button" onClick={() => handleDeleteFolder(folder.name)}>
                                    Șterge
                                </button>
                            </div>
                        </div>
                    ))}
                    {folders.length === 0 && <p className="folder-empty">Nu există foldere create.</p>}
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
                                <th>Acțiuni</th>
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
                                    <td><span className="version-badge">{doc.version}</span></td>
                                    <td>
                                        <span className={doc.status === 'Aprobat' ? 'status-badge approved' : 'status-badge pending'}>
                                            {doc.status}
                                        </span>
                                    </td>
                                    <td>
                                        <button
                                            type="button"
                                            disabled={loading}
                                            onClick={(event) => event.currentTarget.nextElementSibling.click()}
                                        >
                                            Înlocuiește
                                        </button>
                                        <input
                                            type="file"
                                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                            hidden
                                            onChange={(event) => {
                                                handleReplace(doc.name, event.target.files[0]);
                                                event.target.value = '';
                                            }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(doc.name)}
                                        >
                                            Șterge
                                        </button>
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
