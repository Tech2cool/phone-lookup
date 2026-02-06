import { useState } from "react"

interface ContactData {
  name: string
  phoneNumber: string
  address: string
  field: string
}

export default function PhoneLookup() {
  const [phoneNumber, setPhoneNumber] = useState('')
  const [contactData, setContactData] = useState<ContactData | null>(null)
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(false)

    if (!phoneNumber.trim()) {
      setError('Phone number is required')
      return
    }

    setLoading(true)
    setSearched(false)
    setError(null)

    try {
      let url =`https://api.event.knocknok.co/api/exhibitor/visitors?eventId=3570b053-d910-4b5a-a963-2432288384eb&contactNumber=${phoneNumber}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      })

      const data = await response.json()
      console.log(data);
      if (response.ok) {
        setContactData(data)
      } else {
        // Contact not found - initialize with empty fields
        setContactData({
          name: '',
          phoneNumber,
          address: '',
          field: '',
        })
      }
      setSearched(true)
    } catch (err) {
      setContactData({
        name: '',
        phoneNumber,
        address: '',
        field: '',
      })
      setError('An error occurred while searching')
      setSearched(true)
    } finally {
      setLoading(false)
    }
  }

  const handleFieldChange = (field: keyof ContactData, value: string) => {
    if (contactData) {
      setContactData({ ...contactData, [field]: value })
    }
  }

  const handleSubmit = async () => {
    if (!contactData) return
    
    setLoading(true)
    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactData),
      })

      if (!response.ok) throw new Error('Submission failed')
      
      setSubmitted(true)
      setContactData(null)
      setPhoneNumber('')
      setSearched(false)
    } catch (err) {
      console.error('Submission error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 flex items-center justify-center">
          <h2 className="text-2xl">Contact Lookup</h2>
          <p>Search by phone number</p>
          <form onSubmit={handleSearch} className="space-y-4">
            <div>
              <label htmlFor="phone" className="block text-sm font-medium mb-2">
                Phone Number
              </label>
              <input
                id="phone"
                type="tel"
                placeholder="Enter phone number"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                disabled={loading}
                className="text-base"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              {loading && !contactData ? (
                <>
                  Searching...
                </>
              ) : (
                'Search'
              )}
            </button>
          </form>

          {searched && contactData && (
            <div className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input 
                  value={contactData.name} 
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  placeholder="Enter name"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Contact Number</label>
                <input 
                  value={contactData.phoneNumber} 
                  readOnly 
                  className="bg-gray-50" 
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Address</label>
                <input 
                  value={contactData.address} 
                  onChange={(e) => handleFieldChange('address', e.target.value)}
                  placeholder="Enter address"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Field</label>
                <input 
                  value={contactData.field} 
                  onChange={(e) => handleFieldChange('field', e.target.value)}
                  placeholder="Enter field"
                  disabled={loading}
                />
              </div>

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                {loading ? (
                  <>
                    Submitting...
                  </>
                ) : (
                  'Submit'
                )}
              </button>
            </div>
          )}

          {submitted && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-700 font-medium">✓ Submitted successfully!</p>
            </div>
          )}
          {error && <><p>${error ?? ""}</p></>}
    </div>
  )
}
