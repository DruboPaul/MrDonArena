// [PART 30] Admin dashboard (simple) - requires Authorization header with Bearer token
import { useState } from 'react'
import axios from 'axios'

export default function Admin() {
  const [token, setToken] = useState('') // paste token here for demo
  const [file, setFile] = useState(null)
  const [title, setTitle] = useState('')

  async function handleUpload(e) {
    e.preventDefault()
    if (!file) return alert('choose file')
    // request presigned URL
    const res = await axios.post('/api/proxy/uploads/presign', { filename: file.name, content_type: file.type }, { headers: { Authorization: 'Bearer ' + token } })
    const { upload_url, public_url } = res.data
    // upload file directly to S3/MinIO
    await axios.put(upload_url, file, { headers: { 'Content-Type': file.type } })
    // create project metadata
    const project = { title, slug: title.toLowerCase().replace(/\s+/g, '-'), description: title, cover_image_url: public_url, published: true }
    await axios.post('/api/proxy/projects', project, { headers: { Authorization: 'Bearer ' + token } })
    alert('uploaded and project created')
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>
      <p>Paste JWT token from /v1/auth/login to the input, then upload.</p>
      <input value={token} onChange={e => setToken(e.target.value)} placeholder="JWT token" className="border p-2 w-full my-2" />
      <form onSubmit={handleUpload} className="space-y-2">
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Project title" className="border p-2 w-full" />
        <input type="file" onChange={e => setFile(e.target.files[0])} />
        <button className="bg-blue-600 text-white px-4 py-2 rounded">Upload & Create</button>
      </form>
    </div>
  )
}

export async function getServerSideProps() {
  return { props: {} }
}
