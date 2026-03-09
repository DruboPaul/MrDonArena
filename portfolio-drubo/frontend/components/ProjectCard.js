// [PART 13] Project card (tailwind styled)
export function ProjectCard({ project }) {
  return (
    <div className="border rounded p-4 shadow-sm">
      <h3 className="font-semibold">{project.title}</h3>
      <p className="text-sm">{project.description}</p>
      <a className="text-blue-600 text-sm" href={'/projects/'+project.slug}>View →</a>
    </div>
  )
}
