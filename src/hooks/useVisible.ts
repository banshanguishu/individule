import { useMemo, useState } from "react"

const useVisible = (initVisible: boolean = false) => {
    const [visible, setVisible] = useState(initVisible)

    const show = () => {
        setVisible(true)
    }

    const hide = () => {
        setVisible(false)
    }

    const toggle = () => {
        setVisible(!visible)
    }


    return {
        visible,
        show,
        hide,
        toggle,
    }
}

export default useVisible
