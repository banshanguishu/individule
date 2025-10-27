import React from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'

// 导出路由配置，供其他组件使用
export const routeConfig = [
  {
    path: '/',
    element: React.createElement(React.lazy(() => import('../components/Layout'))),
    children: [
      {
        index: true,
        element: <Navigate to="/welcome" replace />,
      },
      {
        path: 'welcome',
        label: 'WELCOME', // 添加菜单显示名称
        element: React.createElement(React.lazy(() => import('../pages/welcome'))),
      },
      {
        path: 'rtkdemo',
        label: 'RTK DEMO', // 添加菜单显示名称
        element: React.createElement(React.lazy(() => import('../pages/rtkdemo'))),
      },
      {
        path: 'chat',
        label: 'CHAT', // 添加菜单显示名称
        element: React.createElement(React.lazy(() => import('../pages/chat'))),
      },
      {
        path: 'test',
        label: 'TEST', // 添加菜单显示名称
        element: React.createElement(React.lazy(() => import('../pages/test'))),
      },
    ],
  },
  {
    path: '/login',
    element: React.createElement(React.lazy(() => import('../pages/login'))),
  },
]

export default createBrowserRouter(routeConfig)
