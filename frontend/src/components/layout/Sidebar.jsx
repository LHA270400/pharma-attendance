import { Layout, Menu, theme } from 'antd';
import { 
  DashboardOutlined, TeamOutlined, CalendarOutlined, 
  CheckSquareOutlined, UserOutlined, ClockCircleOutlined,
  BlockOutlined, BarChartOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.jsx';
import useUIStore from '../../store/uiStore';
import { ROLES } from '../../constants/roles';

const { Sider } = Layout;

const Sidebar = () => {
  const { user } = useAuth();
  const { isSidebarCollapsed } = useUIStore();
  const navigate = useNavigate();
  const location = useLocation();
  const { token } = theme.useToken();

  const getMenuItems = () => {
    const role = user?.role;
    const items = [];

    // Dashboard
    if ([ROLES.SYS_ADMIN, ROLES.HR_ADMIN, ROLES.SUPERVISOR].includes(role)) {
      items.push({ key: '/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' });
    }

    // Worker Registration
    if (role === ROLES.WORKER) {
      items.push({ key: '/dang-ky-ca', icon: <CalendarOutlined />, label: 'Đăng Ký Ca' });
    }

    // Supervisor/HR Features
    if ([ROLES.SUPERVISOR, ROLES.HR_ADMIN, ROLES.SYS_ADMIN].includes(role)) {
      items.push({ key: '/duyet-ca', icon: <CheckSquareOutlined />, label: 'Duyệt Ca' });
      items.push({ key: '/diem-danh', icon: <TeamOutlined />, label: 'Điểm Danh' });
    }

    // Admin/HR Features
    if ([ROLES.HR_ADMIN, ROLES.SYS_ADMIN].includes(role)) {
      items.push({ key: '/qlnv', icon: <UserOutlined />, label: 'Quản Lý Nhân Viên' });
      items.push({ key: '/shifts', icon: <ClockCircleOutlined />, label: 'Danh Mục Ca' });
      items.push({ key: '/stages', icon: <BlockOutlined />, label: 'Danh Mục Khâu' });
      items.push({ key: '/reports', icon: <BarChartOutlined />, label: 'Báo Cáo' });
    }

    return items;
  };

  return (
    <Sider 
      trigger={null} 
      collapsible 
      collapsed={isSidebarCollapsed}
      theme="light"
      style={{
        boxShadow: '2px 0 8px 0 rgba(29,35,41,.05)',
        zIndex: 10,
        position: 'sticky',
        top: 0,
        left: 0,
        height: '100vh',
      }}
    >
      <div style={{ 
        height: 64, 
        padding: '16px',
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        borderBottom: `1px solid ${token.colorSplit}`,
        overflow: 'hidden'
      }}>
        <h2 style={{ 
          margin: 0, 
          color: token.colorPrimary, 
          fontSize: isSidebarCollapsed ? 0 : 18,
          transition: 'all 0.2s',
          whiteSpace: 'nowrap'
        }}>
          Pharma App
        </h2>
      </div>
      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        onClick={({ key }) => navigate(key)}
        items={getMenuItems()}
        style={{ borderRight: 0, paddingTop: 16 }}
      />
    </Sider>
  );
};

export default Sidebar;
