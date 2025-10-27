import { configureStore } from '@reduxjs/toolkit'
import counterReducer from './reducer/counterSlice'
import userReducer from './reducer/userSlice'

// 配置 store
export const store = configureStore({
  reducer: {
    counter: counterReducer,
    user: userReducer,
  },
  // 开发环境下启用 Redux DevTools
  devTools: process.env.NODE_ENV !== 'production',
})

// 推断出 `RootState` 和 `AppDispatch` 类型
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

// 导出 store
export default store