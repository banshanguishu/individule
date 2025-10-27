import React from 'react'

interface SystemAvatarProps {
  className?: string
}

const SystemAvatar: React.FC<SystemAvatarProps> = ({ className = "w-5 h-5 text-gray-700" }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M4 8a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8zm4-4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2H8V4zm2 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm6 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM7 15h10v2H7v-2z"
      />
    </svg>
  )
}

export default SystemAvatar