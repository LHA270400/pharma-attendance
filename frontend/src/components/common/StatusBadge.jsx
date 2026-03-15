import { Badge, Tag } from 'antd';
import { REGISTRATION_STATUS_LABELS } from '../../constants/status';

const StatusBadge = ({ status, type = 'registration' }) => {
  if (type === 'registration') {
    const config = REGISTRATION_STATUS_LABELS[status] || { text: status, color: 'default' };
    return <Tag color={config.color}>{config.text}</Tag>;
  }
  
  // Attendance type
  const attendanceConfig = {
    CHECKED_IN: { status: 'processing', text: 'Đã vào ca' },
    CHECKED_OUT: { status: 'success', text: 'Đã ra ca' },
    ABSENT: { status: 'error', text: 'Vắng mặt' },
    PENDING: { status: 'default', text: 'Chờ điểm danh' },
    WAITING: { status: 'default', text: 'Chờ vào ca' }
  };
  
  const config = attendanceConfig[status] || { status: 'default', text: status };
  return <Badge status={config.status} text={config.text} />;
};

export default StatusBadge;
