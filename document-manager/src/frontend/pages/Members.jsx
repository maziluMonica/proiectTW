
import { useState } from 'react';
import '../styles/members.css';

function Members() {
  const [members] = useState([
    {
      id: 1,
      name: 'Ana Popescu',
      email: 'ana@companie.ro',
      initials: 'AP',
      role: 'Administrator',
      status: 'Activ'
    },
    {
      id: 2,
      name: 'Mihai Ionescu',
      email: 'mihai@companie.ro',
      initials: 'MI',
      role: 'Editor',
      status: 'Activ'
    },
    {
      id: 3,
      name: 'Elena Marin',
      email: 'elena@companie.ro',
      initials: 'EM',
      role: 'Vizualizator',
      status: 'Activ'
    },
    {
      id: 4,
      name: 'Andrei Dumitru',
      email: 'andrei@companie.ro',
      initials: 'AD',
      role: 'Editor',
      status: 'Invitat'
    },
    {
      id: 5,
      name: 'Ioana Radu',
      email: 'ioana@companie.ro',
      initials: 'IR',
      role: 'Vizualizator',
      status: 'Activ'
    }
  ]);

  const [search, setSearch] = useState('');
  const [selectedRole, setSelectedRole] = useState('Toate');

  // Căutăm și filtrăm membrii
  const filteredMembers = members.filter((member) => {
    const matchesSearch =
      member.name.toLowerCase().includes(search.toLowerCase()) ||
      member.email.toLowerCase().includes(search.toLowerCase());

    const matchesRole =
      selectedRole === 'Toate' || member.role === selectedRole;

    return matchesSearch && matchesRole;
  });

  return (
    <div className="members-page">

      <div className="members-heading">
        <div>
          <h1>Membri</h1>
          <p>Gestionează membrii și rolurile organizației.</p>
        </div>

        <div className="members-count">
          {members.length} membri
        </div>
      </div>

      <div className="members-toolbar">
        <input
          type="text"
          placeholder="Caută după nume sau e-mail..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={selectedRole}
          onChange={(event) => setSelectedRole(event.target.value)}
        >
          <option value="Toate">Toate rolurile</option>
          <option value="Administrator">Administrator</option>
          <option value="Editor">Editor</option>
          <option value="Vizualizator">Vizualizator</option>
        </select>
      </div>

      <div className="members-table-card">
        <div className="members-table-heading">
          <h2>Membrii organizației</h2>
          <span>{filteredMembers.length} rezultate</span>
        </div>

        <div className="members-table-scroll">
          <table className="members-table">
            <thead>
              <tr>
                <th>Membru</th>
                <th>Rol</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredMembers.map((member) => (
                <tr key={member.id}>
                  <td>
                    <div className="member-info">
                      <div className="member-avatar">
                        {member.initials}
                      </div>

                      <div>
                        <strong>{member.name}</strong>
                        <span>{member.email}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span className="member-role">
                      {member.role}
                    </span>
                  </td>

                  <td>
                    <span
                      className={
                        member.status === 'Activ'
                          ? 'member-status active'
                          : 'member-status invited'
                      }
                    >
                      {member.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredMembers.length === 0 && (
            <p className="no-members">
              Nu am găsit membri care să corespundă căutării.
            </p>
          )}
        </div>
      </div>

    </div>
  );
}

export default Members;
