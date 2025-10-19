import React from 'react'

export default function Greeting({ name = 'User' }) {
  return (
    <div className="mb-4">
      <h1 className="text-2xl sm:text-3xl font-semibold">Welcome, {name} <span className="inline-block">👋</span></h1>
      <p className="text-sm text-gray-500">Here’s your weather update for today!</p>
    </div>
  )
}
