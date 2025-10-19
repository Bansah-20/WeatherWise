import React, { useState } from 'react'

export default function SearchBar({ onSearch }) {
  const [query, setQuery] = useState('')

  function submit(e) {
    e.preventDefault()
    if (!query.trim()) return
    onSearch(query.trim())
    setQuery('')
  }

  return (
    <form onSubmit={submit} className="mb-6 flex gap-2">
      <input
        className="flex-1 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300"
        placeholder="Search city (e.g. London, New York)"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700" type="submit">Search</button>
    </form>
  )
}
