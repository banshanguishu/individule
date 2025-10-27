import React, { useState } from 'react'
import { Button, Card, Space, Typography, Input, Tag, Divider } from 'antd'
import { PlusOutlined, MinusOutlined, ReloadOutlined, LoadingOutlined } from '@ant-design/icons'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { increment, decrement, incrementByAmount, reset, setStatus } from '@/store/reducer/counterSlice'

const { Title, Text } = Typography

const RTKDemo: React.FC = () => {
  const [inputValue, setInputValue] = useState<string>('')
  
  // 从 store 中获取状态
  const count = useAppSelector((state) => state.counter.value)
  const status = useAppSelector((state) => state.counter.status)
  
  // 获取 dispatch 函数
  const dispatch = useAppDispatch()

  // 处理按指定数量增加
  const handleIncrementByAmount = () => {
    const amount = parseInt(inputValue) || 0
    if (amount !== 0) {
      dispatch(incrementByAmount(amount))
      setInputValue('')
    }
  }

  // 模拟异步操作
  const handleAsyncIncrement = async () => {
    dispatch(setStatus('loading'))
    
    // 模拟网络请求
    setTimeout(() => {
      dispatch(increment())
      dispatch(setStatus('idle'))
    }, 1000)
  }

  // 获取状态标签颜色
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'loading': return 'blue'
      case 'failed': return 'red'
      default: return 'green'
    }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <Title level={2}>Redux Toolkit 示例</Title>
      
      <Card title="计数器状态" className="mb-6">
        <div className="text-center mb-4">
          <Title level={1} className="text-blue-600">
            {count}
          </Title>
          <Tag color={getStatusColor(status)} className="mb-4">
            状态: {status}
            {status === 'loading' && <LoadingOutlined className="ml-1" />}
          </Tag>
        </div>

        <Divider>基本操作</Divider>
        
        <Space wrap className="w-full justify-center mb-4">
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => dispatch(increment())}
          >
            增加 +1
          </Button>
          
          <Button 
            icon={<MinusOutlined />}
            onClick={() => dispatch(decrement())}
          >
            减少 -1
          </Button>
          
          <Button 
            danger 
            icon={<ReloadOutlined />}
            onClick={() => dispatch(reset())}
          >
            重置
          </Button>
        </Space>

        <Divider>自定义数量操作</Divider>
        
        <Space.Compact className="w-full mb-4">
          <Input
            placeholder="输入数字"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onPressEnter={handleIncrementByAmount}
            style={{ width: '70%' }}
          />
          <Button 
            type="primary"
            onClick={handleIncrementByAmount}
            style={{ width: '30%' }}
          >
            增加
          </Button>
        </Space.Compact>

        <Divider>异步操作</Divider>
        
        <Button 
          type="dashed"
          loading={status === 'loading'}
          onClick={handleAsyncIncrement}
          className="w-full"
        >
          异步增加 +1 (1秒延迟)
        </Button>
      </Card>

      <Card title="代码示例" size="small">
        <div className="space-y-4">
          <div>
            <Text strong>1. 获取状态:</Text>
            <pre className="bg-gray-100 p-2 rounded mt-1 text-sm">
{`const count = useAppSelector((state) => state.counter.value)
const status = useAppSelector((state) => state.counter.status)`}
            </pre>
          </div>
          
          <div>
            <Text strong>2. 修改状态:</Text>
            <pre className="bg-gray-100 p-2 rounded mt-1 text-sm">
{`const dispatch = useAppDispatch()

// 基本操作
dispatch(increment())        // +1
dispatch(decrement())        // -1
dispatch(reset())           // 重置为0

// 带参数操作
dispatch(incrementByAmount(5))  // +5
dispatch(setStatus('loading'))  // 设置状态`}
            </pre>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default RTKDemo