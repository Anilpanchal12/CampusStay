import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import StudentLayout from '../../layouts/StudentLayout';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import Loader from '../../components/common/Loader';
import { useFetch } from '../../hooks/useFetch';
import { studentService } from '../../services/studentService';
import StudentDashboardHome from '../../components/student/StudentDashboardHome';
import StudentRoom from '../../components/student/StudentRoom';
import StudentMess from '../../components/student/StudentMess';
import StudentFees from '../../components/student/StudentFees';
import StudentLeaves from '../../components/student/StudentLeaves';
import StudentComplaints from '../../components/student/StudentComplaints';
import StudentRecords from '../../components/student/StudentRecords';
import StudentProfile from '../../components/student/StudentProfile';

export default function StudentDashboard() {
  const { data, loading, error, refetch } = useFetch(() => studentService.getData(), []);

  if (loading && !data) return <Loader fullPage text="Loading your portal..." />;

  return (
    <ProtectedRoute role="student">
      <StudentLayout>
        <Routes>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<StudentDashboardHome data={data} loading={loading} refetch={refetch} />} />
          <Route path="room" element={<StudentRoom data={data} loading={loading} refetch={refetch} />} />
          <Route path="mess" element={<StudentMess data={data} loading={loading} refetch={refetch} />} />
          <Route path="fees" element={<StudentFees data={data} loading={loading} refetch={refetch} />} />
          <Route path="leaves" element={<StudentLeaves data={data} loading={loading} refetch={refetch} />} />
          <Route path="complaints" element={<StudentComplaints data={data} loading={loading} refetch={refetch} />} />
          <Route path="records" element={<StudentRecords data={data} loading={loading} />} />
          <Route path="profile" element={<StudentProfile data={data} loading={loading} refetch={refetch} />} />
        </Routes>
      </StudentLayout>
    </ProtectedRoute>
  );
}
