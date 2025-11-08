// types/sanity.ts
export interface SanityFile {
    _type: 'file'
    asset: {
        _ref: string
        _type: 'reference'
        url?: string
        originalFilename?: string
        mimeType?: string
    }
}

export interface SanityImage {
    _type: 'image'
    asset: {
        _ref: string
        _type: 'reference'
    }
    alt?: string
    caption?: string
    hotspot?: {
        x: number
        y: number
        height: number
        width: number
    }
}

export interface Project {
    _id: string
    _type: 'project'
    _createdAt: string
    _updatedAt: string
    title: string
    slug: {
        current: string
    }
    client?: string
    agency?: string
    publishedAt: string
    featured: boolean
    mainImage: SanityImage
    gallery?: SanityImage[]
    videoShowreel?: SanityFile
    videoUrl?: string
    excerpt?: string
    description?: any
    credits?: Array<{
        role: string
        name: string
    }>
    categories: string[]
    tags?: string[]
    projectType?: string
    duration?: string
    completionDate?: string
    displayOrder: number
    colorAccent?: string
}

export interface ProjectsResponse {
    projects: Project[]
    total: number
}