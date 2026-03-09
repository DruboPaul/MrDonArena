// [PART 11] Project detail with SSR
export default function ProjectDetail({ project }) {
  if (!project) return <div>Not found</div>
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">{project.title}</h1>
      <div dangerouslySetInnerHTML={{ __html: project.long_description || project.description }} />
    </div>
  )
}

export async function getServerSideProps({ params }) {
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/v1';
  const res = await fetch(`${API_BASE}/projects/${params.slug}`)
  if (res.status !== 200) return { notFound: true }
  const project = await res.json()
  return { props: { project } }
}
