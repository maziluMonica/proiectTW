import { Routes, Route, Navigate } from 'react-router-dom';

import Login from './frontend/pages/Login';
import Dashboard from './frontend/pages/Dashboard';
import Documents from './frontend/pages/Documents';
import Members from './frontend/pages/Members';

import MainLayout from './frontend/components/MainLayout';

function App() {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />

            <Route path="/login" element={<Login />} />

            <Route element={<MainLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/documents" element={<Documents />} />
                <Route path="/members" element={<Members />} />
            </Route>
        </Routes>
    );
}

export default App;