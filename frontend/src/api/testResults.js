// API helper untuk ambil test results dari backend

export async function fetchTestResults() {
  try {
    const response = await fetch('/api/test-results', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch test results: ${response.statusText}`)
    }

    const data = await response.json()
    return data
  } catch (error) {
    console.error('Error fetching test results:', error)
    return null
  }
}
