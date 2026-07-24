import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';

function DashboardLayout({ children, title, subtitle }) {
  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1 private-page-bg min-vh-100">
        <Topbar title={title} subtitle={subtitle} />
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}

export default DashboardLayout;