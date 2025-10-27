import React from 'react'

interface UserAvatarProps {
  className?: string
}

const UserAvatar: React.FC<UserAvatarProps> = ({ className = "w-5 h-5 text-blue-600" }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4.418 0-8 2.239-8 5v1h16v-1c0-2.761-3.582-5-8-5z"
      />
    </svg>
  )
}

export default UserAvatar