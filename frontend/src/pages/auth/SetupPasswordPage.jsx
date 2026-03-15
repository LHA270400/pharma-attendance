import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Card, Form, Input, Button, Typography, message, Result } from 'antd';
import { LockOutlined } from '@ant-design/icons';
import { setupPassword } from '../../api/auth.api';

const { Title, Text } = Typography;

const SetupPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) {
      message.error('Thiếu mã xác thực lời mời');
    }
  }, [token]);

  const onFinish = async (values) => {
    if (!token) {
      message.error('Mã xác thực không hợp lệ');
      return;
    }

    setLoading(true);
    try {
      await setupPassword({ 
        token, 
        password: values.password 
      });
      setSuccess(true);
      message.success('Cài đặt mật khẩu thành công!');
    } catch (error) {
      message.error(error.message || 'Lỗi cài đặt mật khẩu');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f0f2f5' }}>
        <Card style={{ width: 400, textAlign: 'center' }}>
          <Result
            status="success"
            title="Thành công!"
            subTitle="Mật khẩu của bạn đã được thiết lập. Hãy đăng nhập để bắt đầu sử dụng."
            extra={[
              <Button type="primary" key="login" onClick={() => navigate('/login')}>
                Đăng nhập ngay
              </Button>
            ]}
          />
        </Card>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f0f2f5' }}>
      <Card style={{ width: 400, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Title level={3}>Thiết lập mật khẩu</Title>
          <Text type="secondary">Chào mừng bạn! Vui lòng tạo mật khẩu cho tài khoản mới.</Text>
        </div>

        <Form
          name="setup_password"
          layout="vertical"
          onFinish={onFinish}
          autoComplete="off"
        >
          <Form.Item
            name="password"
            label="Mật khẩu mới"
            rules={[
              { required: true, message: 'Vui lòng nhập mật khẩu mới' },
              { min: 6, message: 'Mật khẩu phải có ít nhất 6 ký tự' }
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Mật khẩu ít nhất 6 ký tự" />
          </Form.Item>

          <Form.Item
            name="confirm"
            label="Xác nhận mật khẩu"
            dependencies={['password']}
            rules={[
              { required: true, message: 'Vui lòng xác nhận mật khẩu' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Mật khẩu xác nhận không khớp!'));
                },
              }),
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Nhập lại mật khẩu" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" style={{ width: '100%' }} loading={loading} disabled={!token}>
              Kích hoạt tài khoản
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default SetupPasswordPage;
