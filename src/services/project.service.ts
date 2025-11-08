import type { Project } from '../types/sanity'
import { client, projectsQuery, featuredProjectsQuery, projectBySlugQuery, projectsWithMediaQuery } from './sanityClient'

export class ProjectService {
    static async getAllProjects(): Promise<Project[]> {
        try {
            const projects = await client.fetch(projectsQuery)
            return projects
        } catch (error) {
            console.error('Error fetching projects:', error)
            return []
        }
    }

    static async getFeaturedProjects(): Promise<Project[]> {
        try {
            const projects = await client.fetch(featuredProjectsQuery)
            return projects
        } catch (error) {
            console.error('Error fetching featured projects:', error)
            return []
        }
    }

    static async getProjectBySlug(slug: string): Promise<Project | null> {
        try {
            const project = await client.fetch(projectBySlugQuery, { slug })
            return project
        } catch (error) {
            console.error('Error fetching project by slug:', error)
            return null
        }
    }

    static async getProjectsByCategory(category: string): Promise<Project[]> {
        try {
            const query = `*[_type == "project" && $category in categories] | order(displayOrder desc) {
        _id,
        title,
        slug,
        client,
        mainImage,
        excerpt,
        categories,
        projectType
      }`
            const projects = await client.fetch(query, { category })
            return projects
        } catch (error) {
            console.error('Error fetching projects by category:', error)
            return []
        }
    }

    static async getProjectsWithMedia(): Promise<Project[]> {
        try {
            const projects = await client.fetch(projectsWithMediaQuery)
            console.log('Projects with media loaded:', projects) // Debug
            return projects
        } catch (error) {
            console.error('Error fetching projects with media:', error)
            return []
        }
    }
}