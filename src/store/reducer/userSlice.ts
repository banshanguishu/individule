import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export enum LoginStatusEnum {
    NotLoggedIn = 'not_logged_in',
    LoggingIn = 'logging_in',
    LoggedIn = 'logged_in',
    LoggedFailed = 'logged_failed',
}

export interface UserInfoState {
    loginStatus: LoginStatusEnum
    username: string
    avatar: string
    nickname: string
    gender: 'male' | 'female' | 'other'
    email: string
    hobbies: string[]
}

const initialState: Partial<UserInfoState> = {
    loginStatus: LoginStatusEnum.NotLoggedIn,
    username: '',
    avatar: '',
    nickname: '',
    gender: 'other',
    email: '',
    hobbies: [],
}

const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        setUserInfoState: (state, action: PayloadAction<Omit<UserInfoState, 'loginStatus'>>) => {
            Object.assign(state, action.payload)
        },
        setLoginStatus: (state, action: PayloadAction<{ loginStatus: LoginStatusEnum }>) => {
            state.loginStatus = action.payload.loginStatus
        },
    },
})

export const { setUserInfoState, setLoginStatus } = userSlice.actions

export default userSlice.reducer