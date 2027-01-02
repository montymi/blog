import { Link, useParams, useSearchParams } from 'react-router-dom';

import { Connections } from '@/components/Connections';
import { ProjectDetails, ProjectStatus } from '@/components/ProjectDetails';
import { Kicker, Meta, PageHeader } from '@/components/ui';
import { ShareLink } from '@/components/ShareLink';
import { ProjectLineage } from '@/components/ProjectLineage';
import { formatDate } from '@/lib/dates';
import { projectBySlug, projectCategory, projects, projectVersion } from '@/content';

import NotFound from './NotFound';

export function Projects() {
  const [params, setParams] = useSearchParams();
  const exploration = params.get('explore') ?? '';
  return (
    <div className="flex flex-col gap-8">
      <Meta
        title="Projects"
        description="Michael Montanaro's projects: a private network, the apps that run on it, shared libraries, and earlier work."
      />
      <PageHeader title="Projects" />

      <nav aria-label="Project views" className="flex flex-wrap gap-5 text-sm">
        <a href="#project-index" className="link">
          Project index ({projects.length})
        </a>
        <a href="#connections" className="link">
          Connections map
        </a>
      </nav>

      {!exploration && <ProjectIndex />}

      <ProjectLineage />
      <Connections
        key={exploration}
        queryText={exploration}
        onClear={() => {
          const next = new URLSearchParams(params);
          next.delete('explore');
          setParams(next, { replace: true });
        }}
      />

      <ShareLink path={`/projects${params.size ? `?${params}` : ''}`} label="Copy this view" />

      {exploration && <ProjectIndex />}
    </div>
  );
}

function ProjectIndex() {
  return (
    <section id="project-index" aria-label="Project index" className="scroll-mt-6">
      <ul className="flex flex-col divide-y divide-line border-y border-line">
        {projects.map((project) => (
          <li key={project.slug}>
            <Link
              to={`/projects/${project.slug}`}
              className="focus-ring group flex flex-col gap-2 py-5"
            >
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <Kicker as="span">
                  {projectCategory(project)} · {projectVersion(project)} · updated{' '}
                  {formatDate(project.updated, 'long')}
                </Kicker>
                <ProjectStatus
                  status={project.status}
                  label={
                    project.role === 'library' && project.status === 'published'
                      ? 'In use'
                      : undefined
                  }
                />
              </span>
              <span className="text-[1.3125rem] font-semibold leading-7 group-hover:text-accent">
                {project.title}
              </span>
              <span className="max-w-prose text-sm text-muted">{project.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ProjectPage() {
  const { slug = '' } = useParams();
  const project = projectBySlug(slug);
  if (!project) return <NotFound />;
  return (
    <article className="flex flex-col gap-8">
      <Meta title={project.title} description={project.description} />
      <PageHeader
        kicker={`${projectCategory(project)} · ${projectVersion(project)}`}
        title={project.title}
      >
        {project.description}
      </PageHeader>

      <ProjectDetails project={project} />

      <Link to="/projects" className="link self-start text-sm">
        All projects
      </Link>
    </article>
  );
}
