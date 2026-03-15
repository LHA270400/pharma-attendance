import { useState } from 'react';
import { Form, Input, Button, Card, Typography, message, Flex } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.jsx';
import axiosClient from '../../api/axiosClient';

const { Title, Text } = Typography;

const LoginPage = () => {
  const [loading, setLoading] = useState(false);
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const onFinish = async (values) => {
    try {
      setLoading(true);
      const res = await axiosClient.post('/auth/login', values);
      login(res.user, res.token);
      message.success('Đăng nhập thành công!');
      
      // Redirect based on role
      switch(res.user.role) {
        case 'WORKER': navigate('/dang-ky-ca'); break;
        case 'SUPERVISOR': navigate('/duyet-ca'); break;
        default: navigate('/dashboard'); break; // SYS_ADMIN, HR_ADMIN
      }
    } catch (error) {
      message.error(error.toString() || 'Đăng nhập thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #f0f2f5 0%, #e6f4ff 100%)'
    }}>
      <Card
        style={{ width: 420, borderRadius: 16, boxShadow: '0 12px 32px rgba(0,0,0,0.08)' }}
        bodyStyle={{ padding: '40px 32px' }}
      >
        <Flex vertical align="center" style={{ marginBottom: 32 }}>
          <div style={{
            width: 64, height: 64, background: '#1677ff', borderRadius: 16,
            display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16
          }}>
            <UserOutlined style={{ fontSize: 32, color: 'white' }} />
          </div>
          <Title level={3} style={{ margin: 0 }}>Pharma Attendance</Title>
          <Text type="secondary">Hệ thống quản lý điểm danh nhà máy</Text>
        </Flex>

        <Form
          name="login_form"
          layout="vertical"
          onFinish={onFinish}
          size="large"
        >
          <Form.Item
            name="employee_code"
            rules={[{ required: true, message: 'Vui lòng nhập mã nhân viên!' }]}
          >
            <Input prefix={<UserOutlined style={{ color: '#bfbfbf' }} />} placeholder="Mã nhân viên (VD: NV001)" />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
          >
            <Input.Password prefix={<LockOutlined style={{ color: '#bfbfbf' }} />} placeholder="Mật khẩu" />
          </Form.Item>

          <Form.Item style={{ marginTop: 32, marginBottom: 0 }}>
            <Button type="primary" htmlType="submit" block loading={loading} shape="round">
              Đăng nhập
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default LoginPage;
