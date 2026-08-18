import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import WardenLayout from '../../layouts/WardenLayout';
import Loader from '../../components/common/Loader';
import { useFetch } from '../../hooks/useFetch';
import { wardenService } from '../../services/wardenService';
import WardenDashboardHome from '../../components/warden/WardenDashboardHome';
import WardenStudents from '../../components/warden/WardenStudents';
import WardenRooms from '../../components/warden/WardenRooms';
import WardenPresence from '../../components/warden/WardenPresence';
import WardenMess from '../../components/warden/WardenMess';
import WardenFees from '../../components/warden/WardenFees';
import WardenLeaves from '../../components/warden/WardenLeaves';
import WardenComplaints from '../../components/warden/WardenComplaints';
import WardenRecords from '../../components/warden/WardenRecords';
import WardenProfile from '../../components/warden/WardenProfile';

export default function WardenDashboard() {
  const { data, loading, refetch } = useFetch(() => wardenService.getData(), []);

  if (loading && !data) return <Loader fullPage text="Loading admin panel..." />;

  return (
    <ProtectedRoute role="warden">
      <WardenLayout>
        <Routes>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<WardenDashboardHome data={data} loading={loading} refetch={refetch} />} />
          <Route path="students" element={<WardenStudents data={data} loading={loading} refetch={refetch} />} />
          <Route path="rooms" element={<WardenRooms data={data} loading={loading} refetch={refetch} />} />
          <Route path="presence" element={<WardenPresence data={data} loading={loading} refetch={refetch} />} />
          <Route path="mess" element={<WardenMess data={data} loading={loading} refetch={refetch} />} />
          <Route path="fees" element={<WardenFees data={data} loading={loading} refetch={refetch} />} />
          <Route path="leaves" element={<WardenLeaves data={data} loading={loading} refetch={refetch} />} />
          <Route path="complaints" element={<WardenComplaints data={data} loading={loading} refetch={refetch} />} />
          <Route path="records" element={<WardenRecords data={data} loading={loading} refetch={refetch} />} />
          <Route path="profile" element={<WardenProfile data={data} loading={loading} refetch={refetch} />} />
        </Routes>
      </WardenLayout>
    </ProtectedRoute>
  );
}
