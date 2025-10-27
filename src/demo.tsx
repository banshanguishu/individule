import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import useVisible from './hooks/useVisible'

interface IProps {
  prop_one: string
  prop_two: number
  children?: React.ReactNode
  className?: string
  style?: React.CSSProperties
  onClick?: (event: React.MouseEvent<HTMLDivElement>) => void
}

interface IStateTwo {
  page: number
  limit: number
  [key: string]: any
}

const Demo: React.FC<IProps> = React.forwardRef(
  (props: IProps, ref: React.Ref<{ stateOne: string; changeStateTwo: (v: IStateTwo) => void }>) => {
    /* 1.先解构出父组件传入属性 */
    const { prop_one, prop_two, children, className, style, onClick, ...restProps } = props

    /* 2.定义state集，基本数据类型不需要也ts类型，ts会自己判断，复杂数据类型需要明确ts类型 */
    const [stateOne, setStateOne] = useState<string>('')
    const [stateTwo, setStateTwo] = useState<IStateTwo>({ page: 1, limit: 10 })
    const [loading, setLoading] = useState<boolean>(false)
    const [data, setData] = useState<any[]>([])
    const [error, setError] = useState<string | null>(null)

    /* 3.定义ref，初始值为null */
    const inputRef = useRef<HTMLInputElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)

    /* 4.缓存计算结果，避免重复计算，仅缓存计算量过大数据，不要随便缓存导致内存消耗 */
    const doubleStateOne = useMemo(() => {
      return Number(stateOne) * 2
    }, [stateOne])

    const expensiveCalculation = useMemo(() => {
      // 模拟复杂计算
      return data.reduce((sum, item) => sum + item.value, 0)
    }, [data])

    /* 5.缓存函数，避免接收该引用的子组件每次渲染重新创建，子组件需要配合React.memo使用 */
    const doubleFn = useCallback(() => {
      return Number(stateOne) * 2
    }, [stateOne])

    const handleItemClick = useCallback((id: string) => {
      console.log('Item clicked:', id)
      // 处理点击逻辑
    }, [])

    const handleSubmit = useCallback((formData: any) => {
      setLoading(true)
      // 异步提交逻辑
    }, [])

    /* 6.自定义hooks */
    const { visible, show, hide, toggle } = useVisible(false)

    /* 7.副作用hook - 按执行时机和依赖分组 */
    // 组件挂载时执行
    useEffect(() => {
      // 初始化数据获取
      const fetchInitialData = async () => {
        try {
          setLoading(true)
          // const data = await api.getData()
          // setData(data)
        } catch (error: any) {
          setError(error.message)
        } finally {
          setLoading(false)
        }
      }

      fetchInitialData()

      return () => {
        // 清理订阅、定时器等
      }
    }, [])

    // DOM操作相关的副作用
    useLayoutEffect(() => {
      if (containerRef.current) {
        // 同步DOM操作，避免闪烁
        containerRef.current.scrollTop = 0
      }
    }, [data])

    // 监听特定状态变化
    useEffect(() => {
      if (stateOne) {
        // 当stateOne变化时执行
        console.log('StateOne changed:', stateOne)
      }
    }, [stateOne])

    // 监听props变化
    useEffect(() => {
      if (prop_one !== stateOne) {
        setStateOne(prop_one)
      }
    }, [prop_one, stateOne])

    /* 8.事件处理函数 */
    const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
      event.preventDefault()
      onClick?.(event)
      // 内部处理逻辑
    }

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setStateOne(event.target.value)
    }

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        // 处理回车键
      }
    }

    /* 9.条件渲染逻辑 */
    const renderContent = () => {
      if (loading) {
        return <div>Loading...</div>
      }

      if (error) {
        return <div>Error: {error}</div>
      }

      return (
        <div>
          {data.map((item, index) => (
            <div key={item.id || index} onClick={() => handleItemClick(item.id)}>
              {item.name}
            </div>
          ))}
        </div>
      )
    }

    /* 10.通过useImperativeHandle暴露当前组件方法，需要配合react.forwardRef使用，父组件可以通过ref绑定当前组件来获取state或调用方法 */
    React.useImperativeHandle(ref, () => ({
      stateOne,
      changeStateTwo: (v: IStateTwo) => {
        setStateTwo(v)
      },
      focus: () => {
        inputRef.current?.focus()
      },
      scrollToTop: () => {
        containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }))

    /* 11.早期返回（错误边界、权限检查等） */
    if (!prop_one) {
      return <div>Missing required prop: prop_one</div>
    }

    return (
      <div 
        ref={containerRef}
        className={className}
        style={style}
        onClick={handleClick}
        {...restProps}
      >
        <h1>Hello, World!</h1>
        
        <input
          ref={inputRef}
          value={stateOne}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="Enter something..."
        />

        <div>
          <p>Double value: {doubleStateOne}</p>
          <p>Expensive calculation: {expensiveCalculation}</p>
          <button onClick={toggle}>
            {visible ? 'Hide' : 'Show'}
          </button>
        </div>

        {visible && renderContent()}
        
        {children}
      </div>
    )
  }
)

export default Demo
