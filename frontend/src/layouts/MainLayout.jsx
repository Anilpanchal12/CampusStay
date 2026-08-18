import Toast from '../components/common/Toast';

export default function MainLayout({ children }) {
  return (
    <div style={{ minHeight: '100vh' }}>
      {children}
      <Toast />
    </div>
  );
}
