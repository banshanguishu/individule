import { createSlice, PayloadAction } from '@reduxjs/toolkit'

// 定义状态的类型
interface CounterState {
  value: number
  status: 'idle' | 'loading' | 'failed'
}

// 定义初始状态
const initialState: CounterState = {
  value: 0,
  status: 'idle',
}

// 创建 slice
export const counterSlice = createSlice({
  name: 'counter',
  initialState,
  reducers: {
    // 增加计数器
    increment: (state) => {
      state.value += 1
    },
    // 减少计数器
    decrement: (state) => {
      state.value -= 1
    },
    // 根据传入的值增加计数器
    incrementByAmount: (state, action: PayloadAction<number>) => {
      state.value += action.payload
    },
    // 重置计数器
    reset: (state) => {
      state.value = 0
      state.status = 'idle'
    },
    // 设置状态
    setStatus: (state, action: PayloadAction<'idle' | 'loading' | 'failed'>) => {
      state.status = action.payload
    },
  },
})

// 导出 action creators
export const { increment, decrement, incrementByAmount, reset, setStatus } = counterSlice.actions

// 导出 reducer
export default counterSlice.reducer