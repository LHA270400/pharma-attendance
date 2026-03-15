import { Layout, Button, Dropdown, Avatar, theme, Space, Typography } from 'antd';
import { 
  MenuFoldOutlined, MenuUnfoldOutlined, 
  UserOutlined, LogoutOutlined 
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.jsx';
import useUIStore from '../../store/uiStore';
import { ROLE_LABELS } from '../../constants/roles';

const { Header: AntHeader } = Layout;
const { Text } = Typography;

const Header = () => {
  const { user, logout } = useAuth();
  const { isSidebarCollapsed, toggleSidebar, pageTitle } = useUIStore();
  const navigate = useNavigate();
  const { token } = theme.useToken();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userMenu = {
    items: [
      { key: 'profile', disabled: true, label: (
        <Space direction="vertical" size={0}>
          <Text strong>{user?.full_name}</Text>
          <Text type="secondary" size="small">{ROLE_LABELS[user?.role] || user?.role}</Text>
        </Space>
      ) },
      { type: 'divider' },
      { key: 'logout', danger: true, icon: <LogoutOutlined />, label: 'Đăng xuất', onClick: handleLogout },
    ],
  };

  return (
    <AntHeader style={{ 
      padding: '0 24px', 
      background: token.colorBgContainer, 
      display: 'flex', 
      alignItems: 'center',
      justifyContent: 'space-between',
      boxShadow: '0 1px 4px rgba(0,21,41,.08)',
      position: 'sticky',
      top: 0,
      zIndex: 9,
      width: '100%'
    }}>
      <Space size="middle">
        <Button
          type="text"
          icon={isSidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={toggleSidebar}
          style={{ fontSize: '16px', width: 48, height: 48, marginLeft: -16 }}
        />
        <Text strong style={{ fontSize: 18 }}>{pageTitle}</Text>
      </Space>
      
      <Dropdown menu={userMenu} placement="bottomRight" arrow>
        <Space style={{ cursor: 'pointer' }} size="small">
          <Text>{user?.full_name}</Text>
          <Avatar 
            style={{ backgroundColor: token.colorPrimary }} 
            icon={<UserOutlined />} 
            src={user?.avatar}
          />
        </Space>
      </Dropdown>
    </AntHeader>
  );
};

export default Header;
