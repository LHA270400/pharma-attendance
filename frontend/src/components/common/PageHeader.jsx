import { Typography, Space, Breadcrumb } from 'antd';
import { useNavigate } from 'react-router-dom';

const { Title } = Typography;

const PageHeader = ({ title, subTitle, breadcrumbs, extra }) => {
  const navigate = useNavigate();

  return (
    <div style={{ marginBottom: 24 }}>
      {breadcrumbs && (
        <Breadcrumb style={{ marginBottom: 16 }}>
          {breadcrumbs.map((item, index) => (
            <Breadcrumb.Item 
              key={index} 
              style={{ cursor: item.path ? 'pointer' : 'default' }}
              onClick={() => item.path && navigate(item.path)}
            >
              {item.label}
            </Breadcrumb.Item>
          ))}
        </Breadcrumb>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Space direction="vertical" size={0}>
          <Title level={2} style={{ margin: 0 }}>{title}</Title>
          {subTitle && <Typography.Text type="secondary">{subTitle}</Typography.Text>}
        </Space>
        {extra && <div className="page-header-extra">{extra}</div>}
      </div>
    </div>
  );
};

export default PageHeader;
