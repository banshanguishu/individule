import React from 'react'
import { Breadcrumb, Layout, Menu } from 'antd'
import { HomeOutlined } from '@ant-design/icons'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { routeConfig } from '@/router/index'

const { Header, Content, Footer } = Layout

const App: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()

  // 从路由配置中生成菜单项
  const menuItems = React.useMemo(() => {
    const mainRoute = routeConfig.find(route => route.path === '/')
    if (!mainRoute?.children) return []
    
    return mainRoute.children
      .filter(child => child.path && child.label) // 过滤掉索引路由和没有label的路由
      .map(child => ({
        key: child.path,
        label: child.label,
      }))
  }, [])

  // 处理菜单点击
  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(`/${key}`)
  }

  // 获取当前选中的菜单项
  const selectedKeys = React.useMemo(() => {
    const currentPath = location.pathname.slice(1) // 去掉开头的 '/'
    return currentPath ? [currentPath] : ['home'] // 默认选中 home
  }, [location.pathname])

  // 生成面包屑导航
  const breadcrumbItems = React.useMemo(() => {
    const currentPath = location.pathname.slice(1) || 'home'
    const currentRoute = menuItems.find(item => item.key === currentPath)
    
    return [
      { title: <HomeOutlined /> },
      ...(currentRoute ? [{ title: currentRoute.label }] : [])
    ]
  }, [location.pathname, menuItems])

  return (
    <Layout className="h-screen">
      <Header className="sticky top-0 z-1 w-full flex items-center">
        <div className="demo-logo" />
        <Menu
          theme="dark"
          mode="horizontal"
          selectedKeys={selectedKeys}
          items={menuItems}
          onClick={handleMenuClick}
          className="flex-1 min-w-0"
        />
      </Header>
      <Content className='py-0 px-12'>
        <Breadcrumb className='my-4!' items={breadcrumbItems} />
        <div className="p-6 bg-white rounded-lg overflow-y-auto h-[calc(100%-54px)]">
          <Outlet />
        </div>
      </Content>
      <Footer className='text-center py-3!'>Ant Design ©{new Date().getFullYear()} Created by Ant UED</Footer>
    </Layout>
  )
}

export default App
