interface WorkflowPageProps {
  params: Promise<{ id: string }>
}

export default async function WorkflowPage({ params }: WorkflowPageProps) {
  const { id } = await params

  return (
    <div className="p-6">
      <p className="text-sm text-muted-foreground">Workflow ID: {id}</p>
    </div>
  )
}
