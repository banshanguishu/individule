import React from 'react'

const Children = React.memo(() => {
  console.log('children rendered')

  return <div> I am the Children </div>
})

export default function Test() {
  console.log('parent rendered', React.version)

  const [count, setCount] = React.useState(0)

  const onClick = () => {
    setCount(count + 1)
  }

  const onChange = React.useCallback(() => {}, [])

  return (
    <div>
      <p>当前值：{count}</p>

      <Children />
      <button onClick={onClick}>点击我</button>
    </div>
  )
}
