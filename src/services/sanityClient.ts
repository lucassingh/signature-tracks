import { createClient } from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'

export const client = createClient({
    projectId: 't7jjl1c2',
    dataset: 'production',
    apiVersion: '2023-10-01',
    useCdn: true,
})

const builder = imageUrlBuilder(client)

export const urlFor = (source: any) => {
    return builder.image(source)
}

export const urlForFile = (source: any) => {
    if (!source?.asset?._ref) {
        return null
    }

    const ref = source.asset._ref
    const [_file, id, extension] = ref.split('-')

    return `https://cdn.sanity.io/files/t7jjl1c2/production/${id}.${extension}`
}

// Queries para proyectos
export const projectsQuery = `*[_type == "project"] | order(displayOrder desc, publishedAt desc) {
  _id,
  title,
  slug,
  client,
  agency,
  publishedAt,
  featured,
  mainImage,
  excerpt,
  categories,
  tags,
  projectType,
  duration,
  completionDate,
  displayOrder,
  colorAccent
}`

export const featuredProjectsQuery = `*[_type == "project" && featured == true] | order(displayOrder desc) {
  _id,
  title,
  slug,
  client,
  mainImage,
  excerpt,
  categories,
  projectType
}`

export const projectBySlugQuery = `*[_type == "project" && slug.current == $slug][0] {
  ...,
  "gallery": gallery[]{
    ...,
    asset->
  },
  "mainImage": mainImage{
    ...,
    asset->
  }
}`

export const projectsWithMediaQuery = `*[_type == "project"] | order(displayOrder desc) {
  _id,
  title,
  slug,
  client,
  agency,
  publishedAt,
  featured,
  mainImage,
  gallery,
  videoShowreel {
    asset-> {
      _id,
      url,
      originalFilename,
      mimeType
    }
  },
  videoUrl,
  excerpt,
  description,
  credits,
  categories,
  tags,
  projectType,
  duration,
  completionDate,
  displayOrder,
  colorAccent
}`