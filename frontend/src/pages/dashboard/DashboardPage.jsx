import { Row, Col, Card, Statistic, Typography, message, Skeleton, Button } from 'antd';
const { Title, Text } = Typography;
import { UserOutlined, CalendarOutlined, CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { Pie, Column } from '@ant-design/charts';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import { getDashboardStats } from '../../api/report.api';
import useUIStore from '../../store/uiStore';


const DashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const setPageTitle = useUIStore(state => state.setPageTitle);
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const stats = await getDashboardStats();
      setData(stats);
    } catch (err) {
      message.error('Không thể tải dữ liệu thống kê');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPageTitle('Hệ Thống Quản Lý Dược');
    fetchData();
    
    // Tự động làm mới mỗi 1 phút để đảm bảo tính real-time
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, [setPageTitle]);

  if (loading) return <Skeleton active />;

  const stats = data || {
    counts: { users: 0, activeRegistrations: 0, pendingApprovals: 0, todayAttendance: 0 },
    registrationStatus: [],
    attendanceByStage: []
  };

  // Cấu hình biểu đồ tròn (Trạng thái đăng ký)
  const pieConfig = {
    appendPadding: 10,
    data: stats.registrationStatus || [],
    angleField: 'count',
    colorField: 'statusLabel',
    radius: 0.8,
    label: {
      type: 'outer',
      content: '{name} ({value})',
    },
    interactions: [{ type: 'element-active' }],
    color: ({ status }) => {
      if (status === 'APPROVED') return '#52c41a';
      if (status === 'PENDING') return '#faad14';
      if (status === 'REJECTED') return '#ff4d4f';
      return '#1890ff';
    }
  };

  // Chuyển đổi dữ liệu sang dạng "tidy" cho biểu đồ cột nhóm
  const columnData = [];
  (stats.attendanceByStage || []).forEach(item => {
    columnData.push({
      stage_name: item.stage_name,
      type: 'Dự kiến',
      value: item['Dự kiến']
    });
    columnData.push({
      stage_name: item.stage_name,
      type: 'Thực tế',
      value: item['Thực tế']
    });
  });

  const columnConfig = {
    data: columnData,
    isGroup: true,
    xField: 'stage_name',
    yField: 'value',
    seriesField: 'type',
    label: {
      position: 'middle',
      layout: [{ type: 'interval-adjust-position' }],
    },
    color: ['#1890ff', '#722ed1'],
    meta: {
      stage_name: { alias: 'Công đoạn' },
      value: { alias: 'Số người' },
    },
  };

  return (
    <div>
      <PageHeader 
        title="Tổng Quan Hệ Thống" 
        subTitle="Thống kê nhanh tình hình nhân sự và điểm danh trong ngày" 
        extra={
          <Button icon={<ClockCircleOutlined />} onClick={fetchData}>
            Làm mới dữ liệu
          </Button>
        }
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false} hoverable>
            <Statistic 
              title="Tổng nhân viên" 
              value={stats.counts?.users || 0} 
              prefix={<UserOutlined style={{ color: '#1890ff' }} />} 
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false} hoverable>
            <Statistic 
              title="Điểm danh hôm nay" 
              value={stats.counts?.todayAttendance || 0} 
              prefix={<CheckCircleOutlined style={{ color: '#722ed1' }} />} 
              suffix={`/ ${stats.counts?.activeRegistrations || 0}`}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card 
            bordered={false} 
            hoverable 
            onClick={() => navigate('/duyet-ca')}
            style={{ cursor: 'pointer' }}
          >
            <Statistic 
              title="Đang chờ tôi duyệt" 
              value={stats.counts?.pendingApprovals || 0} 
              prefix={<ClockCircleOutlined style={{ color: '#faad14' }} />} 
              valueStyle={{ color: stats.counts?.pendingApprovals > 0 ? '#cf1322' : 'inherit' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false} hoverable>
            <Statistic 
              title="Tỷ lệ đi làm" 
              value={stats.counts?.activeRegistrations > 0 ? Math.round((stats.counts?.todayAttendance / stats.counts?.activeRegistrations) * 100) : 0} 
              prefix={<CalendarOutlined style={{ color: '#52c41a' }} />} 
              suffix="%"
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={10}>
          <Card title="Trạng thái đăng ký ca tuần này" bordered={false}>
            {stats.registrationStatus?.length > 0 ? (
              <Pie {...pieConfig} />
            ) : (
              <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Text type="secondary">Chưa có đăng ký trong tuần này</Text>
              </div>
            )}
          </Card>
        </Col>
        <Col xs={24} lg={14}>
          <Card title="Phân bổ nhân sự theo công đoạn (Hôm nay)" bordered={false}>
            {(stats.attendanceByStage || []).some(i => i['Dự kiến'] > 0 || i['Thực tế'] > 0) ? (
              <Column {...columnConfig} />
            ) : (
              <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Text type="secondary">Không có ca làm việc nào được duyệt hôm nay</Text>
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DashboardPage;
