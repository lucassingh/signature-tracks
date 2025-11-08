import React, { useState, useEffect, useRef, useCallback } from 'react'
import {
    Box,
    Typography,
    IconButton,
    Chip,
    alpha,
    useTheme,
} from '@mui/material'
import { motion, AnimatePresence } from 'framer-motion'
import type { PanInfo } from 'framer-motion'
import {
    Info as InfoIcon,
    NavigateBefore as NavigateBeforeIcon,
    NavigateNext as NavigateNextIcon,
    Close as CloseIcon,
} from '@mui/icons-material'

import type { Project } from '../../types/sanity'
import { ProjectService } from '../../services/project.service'
import { urlFor, urlForFile } from '../../services/sanityClient'

export const FullscreenGallery: React.FC = () => {
    const [projects, setProjects] = useState<Project[]>([])
    const [currentIndex, setCurrentIndex] = useState(0)
    const [isDetailOpen, setIsDetailOpen] = useState(false)
    const [loading, setLoading] = useState(true)
    const [direction, setDirection] = useState(0)
    const videoRefs = useRef<Map<number, HTMLVideoElement>>(new Map())
    const theme = useTheme()

    const currentProject = projects[currentIndex]

    useEffect(() => {
        const fetchProjects = async () => {
            setLoading(true)
            const data = await ProjectService.getProjectsWithMedia()
            console.log('All projects loaded:', data)
            setProjects(data)
            setLoading(false)
        }

        fetchProjects()
    }, [])

    // Función para obtener la URL del video
    const getVideoUrl = useCallback((project: Project) => {
        if (!project) return null

        if (project.videoUrl) {
            return project.videoUrl;
        }

        if (project.videoShowreel?.asset?.url) {
            return project.videoShowreel.asset.url;
        }

        if (project.videoShowreel) {
            return urlForFile(project.videoShowreel);
        }

        return null;
    }, [])

    const navigateToProject = useCallback((newIndex: number) => {
        if (newIndex < 0 || newIndex >= projects.length) return

        // Pausar video actual antes de cambiar
        const currentVideo = videoRefs.current.get(currentIndex)
        if (currentVideo) {
            currentVideo.pause()
            currentVideo.currentTime = 0
        }

        setDirection(newIndex > currentIndex ? 1 : -1)
        setCurrentIndex(newIndex)
    }, [currentIndex, projects.length])

    const handleDragEnd = useCallback((_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
        const swipeThreshold = 50
        if (info.offset.x < -swipeThreshold) {
            navigateToProject(currentIndex + 1)
        } else if (info.offset.x > swipeThreshold) {
            navigateToProject(currentIndex - 1)
        }
    }, [currentIndex, navigateToProject])

    const handleKeyPress = useCallback((event: KeyboardEvent) => {
        if (event.key === 'ArrowLeft') {
            navigateToProject(currentIndex - 1)
        } else if (event.key === 'ArrowRight') {
            navigateToProject(currentIndex + 1)
        } else if (event.key === 'Escape') {
            setIsDetailOpen(false)
        }
    }, [currentIndex, navigateToProject])

    useEffect(() => {
        window.addEventListener('keydown', handleKeyPress)
        return () => window.removeEventListener('keydown', handleKeyPress)
    }, [handleKeyPress])

    // Efecto para manejar el video cuando cambia el proyecto
    useEffect(() => {
        if (!currentProject) return

        const videoUrl = getVideoUrl(currentProject)
        if (!videoUrl) return

        // Pequeño delay para asegurar que el DOM está actualizado
        const timer = setTimeout(() => {
            const videoElement = videoRefs.current.get(currentIndex)
            if (videoElement) {
                console.log(`Playing video for project ${currentIndex}:`, currentProject.title)
                videoElement.currentTime = 0
                videoElement.play().catch((error) => {
                    console.log('Auto-play prevented:', error)
                })
            }
        }, 100)

        return () => clearTimeout(timer)
    }, [currentIndex, currentProject, getVideoUrl])

    if (loading) {
        return (
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                background: 'black'
            }}>
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    style={{
                        width: 40,
                        height: 40,
                        border: `2px solid ${theme.palette.primary.main}`,
                        borderTop: '2px solid transparent',
                        borderRadius: '50%'
                    }}
                />
            </Box>
        )
    }

    if (!currentProject || projects.length === 0) {
        return (
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                background: 'black',
                color: 'white'
            }}>
                <Typography>No projects found</Typography>
            </Box>
        )
    }

    const slideVariants = {
        enter: (direction: number) => ({
            x: direction > 0 ? '100%' : '-100%',
            opacity: 0
        }),
        center: {
            x: 0,
            opacity: 1
        },
        exit: (direction: number) => ({
            x: direction < 0 ? '100%' : '-100%',
            opacity: 0
        })
    }

    return (
        <Box sx={{
            height: '100vh',
            width: '100vw',
            overflow: 'hidden',
            background: 'black',
            position: 'fixed',
            top: 0,
            left: 0
        }}>
            {/* Proyecto Actual */}
            <Box sx={{
                position: 'relative',
                width: '100%',
                height: '100%'
            }}>
                <AnimatePresence custom={direction} mode="popLayout">
                    <motion.div
                        key={currentProject._id}
                        custom={direction}
                        variants={slideVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{
                            duration: 0.5,
                            ease: "easeInOut"
                        }}
                        drag="x"
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.2}
                        onDragEnd={handleDragEnd}
                        style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            cursor: 'grab'
                        }}
                    >
                        <ProjectSlide
                            project={currentProject}
                            index={currentIndex}
                            videoRefs={videoRefs}
                        />
                    </motion.div>
                </AnimatePresence>

                {/* Gradient overlay profesional en toda la parte inferior */}
                <Box
                    sx={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: '600px',
                        background: `linear-gradient(to top, 
                            ${alpha('#000000', 0.9)} 0%, 
                            ${alpha('#000000', 0.8)} 30%, 
                            ${alpha('#000000', 0.5)} 60%, 
                            ${alpha('#000000', 0.0)} 100%)`,
                        pointerEvents: 'none',
                        zIndex: 15
                    }}
                />

                {/* Controles y UI */}
                <GalleryUI
                    projects={projects}
                    currentIndex={currentIndex}
                    currentProject={currentProject}
                    navigateToProject={navigateToProject}
                    setIsDetailOpen={setIsDetailOpen}
                    getVideoUrl={getVideoUrl}
                    theme={theme}
                />
            </Box>

            {/* Nuevo Aside Flotante con Animación */}
            <AnimatePresence>
                {isDetailOpen && (
                    <>
                        {/* Overlay de fondo */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            style={{
                                position: 'fixed',
                                top: 0,
                                left: 0,
                                width: '100%',
                                height: '100%',
                                background: alpha('#000000', 0.5),
                                backdropFilter: 'blur(4px)',
                                zIndex: 30,
                            }}
                            onClick={() => setIsDetailOpen(false)}
                        />

                        {/* Box Flotante */}
                        <motion.div
                            initial={{
                                scale: 0.3,
                                opacity: 0,
                                x: 200,
                                y: -200,
                                borderRadius: '50%'
                            }}
                            animate={{
                                scale: 1,
                                opacity: 1,
                                x: 0,
                                y: 0,
                                borderRadius: '25px'
                            }}
                            exit={{
                                scale: 0.3,
                                opacity: 0,
                                x: 200,
                                y: -200,
                                borderRadius: '50%'
                            }}
                            transition={{
                                type: "spring",
                                damping: 30,
                                stiffness: 300,
                                duration: 0.4
                            }}
                            style={{
                                position: 'fixed',
                                top: 30,
                                right: 30,
                                bottom: 30,
                                width: '500px',
                                background: '#fff',
                                zIndex: 40,
                                borderRadius: '25px',
                                overflow: 'hidden',
                                boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                            }}
                        >
                            <ProjectDetailPanel
                                project={currentProject}
                                onClose={() => setIsDetailOpen(false)}
                            />
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </Box>
    )
}

// Componente del Panel de Detalles
interface ProjectDetailPanelProps {
    project: Project
    onClose: () => void
}

const ProjectDetailPanel: React.FC<ProjectDetailPanelProps> = ({ project, onClose }) => {
    const theme = useTheme()

    return (
        <Box sx={{
            height: '100%',
            overflow: 'hidden',
            background: '#fff',
            color: '#000',
            display: 'flex',
            flexDirection: 'column'
        }}>
            {/* Header */}
            <Box sx={{
                p: 2,
                pb: 2,
                borderBottom: `1px solid ${alpha('#000', 0.1)}`,
                background: `linear-gradient(135deg, ${alpha('#000', 0.03)} 0%, ${alpha('#000', 0.01)} 100%)`
            }}>
                <Box sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}>
                    <Typography
                        variant="h4"
                        sx={{
                            fontWeight: 700,
                            color: '#000',
                            fontSize: '1rem',
                            background: `linear-gradient(135deg, ${alpha('#000', 0.9)} 0%, ${alpha('#000', 0.7)} 100%)`,
                            backgroundClip: 'text',
                            WebkitBackgroundClip: 'text',
                            //color: 'transparent',
                            WebkitTextFillColor: 'transparent'
                        }}
                    >
                        Project Details
                    </Typography>
                    <IconButton
                        onClick={onClose}
                        sx={{
                            color: '#000',
                            '&:hover': {
                                backgroundColor: alpha('#000', 0.1)
                            }
                        }}
                    >
                        <CloseIcon />
                    </IconButton>
                </Box>
            </Box>

            {/* Contenido */}
            <Box sx={{
                p: 2,
                pt: 3,
                flex: 1,
                overflowY: 'auto',
                '&::-webkit-scrollbar': {
                    width: '0px',
                    background: 'transparent',
                },
                '&::-webkit-scrollbar-thumb': {
                    background: 'transparent',
                },
                '&': {
                    scrollbarWidth: 'none',
                    msOverflowStyle: 'none',
                },
            }}>
                {/* Información Principal */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <Box sx={{
                        background: `linear-gradient(135deg, ${alpha('#000', 0.05)} 0%, ${alpha('#000', 0.02)} 100%)`,
                        padding: 3,
                        borderRadius: 3,
                        border: `1px solid ${alpha('#000', 0.1)}`,
                        marginBottom: 3
                    }}>
                        <Typography
                            variant="h3"
                            sx={{
                                fontWeight: 800,
                                color: '#000',
                                mb: 2,
                                fontSize: '1.3rem',
                                lineHeight: 1.2,
                                background: `linear-gradient(135deg, ${alpha('#000', 0.9)} 0%, ${alpha('#000', 0.7)} 100%)`,
                                backgroundClip: 'text',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent'
                            }}
                        >
                            {project.title}
                        </Typography>

                        {project.client && (
                            <Typography
                                variant="h6"
                                sx={{
                                    color: theme.palette.primary.main,
                                    mb: 2,
                                    fontSize: '1.1rem',
                                    fontWeight: 600
                                }}
                            >
                                Client: {project.client}
                            </Typography>
                        )}

                        {project.agency && (
                            <Typography
                                variant="body1"
                                sx={{
                                    color: '#666',
                                    fontSize: '1rem'
                                }}
                            >
                                Agency: {project.agency}
                            </Typography>
                        )}
                    </Box>
                </motion.div>

                {/* Descripción */}
                {/* {project.excerpt && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <Box sx={{
                            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
                            padding: 3,
                            borderRadius: 2,
                            border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                            marginBottom: 4
                        }}>
                            <Typography
                                variant="h6"
                                sx={{
                                    color: '#000',
                                    fontWeight: 600,
                                    mb: 2,
                                    fontSize: '1.1rem'
                                }}
                            >
                                Overview
                            </Typography>
                            <Typography
                                variant="body1"
                                sx={{
                                    color: '#333',
                                    lineHeight: 1.7,
                                    fontSize: '1rem'
                                }}
                            >
                                {project.excerpt}
                            </Typography>
                        </Box>
                    </motion.div>
                )} */}

                {/* Descripción Completa */}
                {project.description && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 }}
                    >
                        <Box sx={{
                            background: `linear-gradient(135deg, ${alpha('#000', 0.03)} 0%, ${alpha('#000', 0.01)} 100%)`,
                            padding: 3,
                            borderRadius: 2,
                            border: `1px solid ${alpha('#000', 0.1)}`,
                            marginBottom: 4
                        }}>
                            <Typography
                                variant="h6"
                                sx={{
                                    color: '#000',
                                    fontWeight: 600,
                                    mb: 2,
                                    fontSize: '1.1rem'
                                }}
                            >
                                Full Description
                            </Typography>
                            <Box sx={{ color: '#333', lineHeight: 1.7, fontSize: '0.6rem' }}>
                                {renderPortableText(project.description)}
                            </Box>
                        </Box>
                    </motion.div>
                )}

                {/* Metadatos */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <Box sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                        mb: 4,
                        background: `linear-gradient(135deg, ${alpha('#000', 0.03)} 0%, ${alpha('#000', 0.01)} 100%)`,
                        padding: 3,
                        borderRadius: 2,
                        border: `1px solid ${alpha('#000', 0.1)}`
                    }}>
                        <Typography
                            variant="h6"
                            sx={{
                                color: '#000',
                                fontWeight: 600,
                                mb: 1,
                                fontSize: '1.1rem'
                            }}
                        >
                            Project Details
                        </Typography>

                        {project.projectType && (
                            <Box sx={{ display: 'flex' }}>
                                <Typography
                                    variant="subtitle2"
                                    sx={{
                                        color: '#666',
                                        minWidth: 120,
                                        fontWeight: 600
                                    }}
                                >
                                    Type:
                                </Typography>
                                <Typography variant="body1" sx={{ color: '#000', fontWeight: 500 }}>
                                    {project.projectType}
                                </Typography>
                            </Box>
                        )}

                        {project.duration && (
                            <Box sx={{ display: 'flex' }}>
                                <Typography
                                    variant="subtitle2"
                                    sx={{
                                        color: '#666',
                                        minWidth: 120,
                                        fontWeight: 600
                                    }}
                                >
                                    Duration:
                                </Typography>
                                <Typography variant="body1" sx={{ color: '#000', fontWeight: 500, fontSize: '0.7rem' }}>
                                    {project.duration}
                                </Typography>
                            </Box>
                        )}

                        {project.completionDate && (
                            <Box sx={{ display: 'flex' }}>
                                <Typography
                                    variant="subtitle2"
                                    sx={{
                                        color: '#666',
                                        minWidth: 120,
                                        fontWeight: 600
                                    }}
                                >
                                    Completed:
                                </Typography>
                                <Typography variant="body1" sx={{ color: '#000', fontWeight: 500 }}>
                                    {new Date(project.completionDate).toLocaleDateString()}
                                </Typography>
                            </Box>
                        )}
                    </Box>
                </motion.div>

                {/* Categorías y Tags */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    {project.categories && project.categories.length > 0 && (
                        <Box sx={{ mb: 3 }}>
                            <Typography
                                variant="h6"
                                sx={{
                                    color: '#000',
                                    mb: 2,
                                    fontSize: '1.1rem',
                                    fontWeight: 600
                                }}
                            >
                                Categories
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                {project.categories.map((category) => (
                                    <Chip
                                        key={category}
                                        label={category}
                                        variant="filled"
                                        sx={{
                                            color: '#fff',
                                            backgroundColor: theme.palette.primary.main,
                                            fontWeight: 600,
                                            fontSize: '0.8rem',
                                            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                                            '&:hover': {
                                                backgroundColor: theme.palette.primary.dark,
                                                transform: 'translateY(-1px)'
                                            },
                                            transition: 'all 0.2s ease'
                                        }}
                                    />
                                ))}
                            </Box>
                        </Box>
                    )}

                    {project.tags && project.tags.length > 0 && (
                        <Box sx={{ mb: 3 }}>
                            <Typography
                                variant="h6"
                                sx={{
                                    color: '#000',
                                    mb: 2,
                                    fontSize: '1.1rem',
                                    fontWeight: 600
                                }}
                            >
                                Tags
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                {project.tags.map((tag) => (
                                    <Chip
                                        key={tag}
                                        label={tag}
                                        size="small"
                                        variant="outlined"
                                        sx={{
                                            color: '#666',
                                            borderColor: theme.palette.primary.main,
                                            backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                            fontWeight: 500,
                                            fontSize: '0.75rem',
                                            '&:hover': {
                                                backgroundColor: alpha(theme.palette.primary.main, 0.2),
                                                transform: 'translateY(-1px)'
                                            },
                                            transition: 'all 0.2s ease'
                                        }}
                                    />
                                ))}
                            </Box>
                        </Box>
                    )}
                </motion.div>

                {/* Créditos */}
                {project.credits && project.credits.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                    >
                        <Box sx={{
                            background: `linear-gradient(135deg, ${alpha('#000', 0.03)} 0%, ${alpha('#000', 0.01)} 100%)`,
                            padding: 3,
                            borderRadius: 2,
                            border: `1px solid ${alpha('#000', 0.1)}`
                        }}>
                            <Typography
                                variant="h6"
                                sx={{
                                    color: '#000',
                                    mb: 2,
                                    fontSize: '1.1rem',
                                    fontWeight: 600
                                }}
                            >
                                Credits
                            </Typography>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                {project.credits.map((credit, index) => (
                                    <Box
                                        key={index}
                                        sx={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            padding: 2,
                                            borderRadius: 1,
                                            '&:nth-of-type(odd)': {
                                                backgroundColor: alpha('#000', 0.03)
                                            }
                                        }}
                                    >
                                        <Typography variant="body2" sx={{ color: '#666', fontWeight: 500 }}>
                                            {credit.role}
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: '#000', fontWeight: 600 }}>
                                            {credit.name}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>
                        </Box>
                    </motion.div>
                )}
            </Box>
        </Box>
    )
}

// Los componentes ProjectSlide y GalleryUI permanecen igual que en tu versión anterior
// ... (mantén el código existente de ProjectSlide y GalleryUI)

interface ProjectSlideProps {
    project: Project
    index: number
    videoRefs: React.MutableRefObject<Map<number, HTMLVideoElement>>
}

const ProjectSlide: React.FC<ProjectSlideProps> = ({ project, index, videoRefs }) => {
    const videoUrl = getVideoUrlStatic(project)
    const imageUrl = project.mainImage ?
        urlFor(project.mainImage).width(1920).height(1080).url() : ''

    const setVideoRef = useCallback((element: HTMLVideoElement | null) => {
        if (element) {
            videoRefs.current.set(index, element)
        } else {
            videoRefs.current.delete(index)
        }
    }, [index, videoRefs])

    return (
        <>
            {/* Video o Imagen del Proyecto */}
            {videoUrl ? (
                <Box sx={{
                    width: '100%',
                    height: '100%',
                    position: 'relative'
                }}>
                    <video
                        ref={setVideoRef}
                        style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover'
                        }}
                        muted
                        loop
                        playsInline
                        preload="auto"
                        key={`video-${project._id}`}
                    >
                        <source src={videoUrl} type="video/mp4" />
                        <source src={videoUrl} type="video/webm" />
                        Your browser does not support the video tag.
                    </video>
                </Box>
            ) : (
                <Box sx={{ position: 'relative' }}>
                    <Box
                        component="img"
                        src={imageUrl}
                        alt={project.mainImage?.alt || project.title}
                        sx={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover'
                        }}
                        onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.backgroundColor = '#333';
                        }}
                    />
                </Box>
            )}

            {/* Información del Proyecto - Rediseñada */}
            <Box
                sx={{
                    position: 'absolute',
                    bottom: 140,
                    left: 60,
                    right: 60,
                    color: 'white',
                    zIndex: 20,
                    pointerEvents: 'none',
                    maxWidth: '800px'
                }}
            >
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    {project.client && (
                        <Typography
                            variant="subtitle1"
                            sx={{
                                fontWeight: 400,
                                letterSpacing: 1,
                                mb: 1.5,
                                opacity: 0.8,
                                fontSize: { xs: '0.9rem', md: '1.1rem' },
                                textTransform: 'uppercase'
                            }}
                        >
                            {project.client}
                        </Typography>
                    )}

                    <Typography
                        variant="h1"
                        sx={{
                            fontWeight: 700,
                            fontSize: { xs: '2rem', md: '3rem' },
                            mb: 2.5,
                            lineHeight: 1.1,
                            background: '#fff',
                            backgroundClip: 'text',
                            WebkitBackgroundClip: 'text',
                            color: 'transparent',
                            WebkitTextFillColor: 'transparent'
                        }}
                    >
                        {project.title}
                    </Typography>

                    {project.excerpt && (
                        <Typography
                            variant="body1"
                            sx={{
                                fontWeight: 300,
                                maxWidth: '500px',
                                opacity: 0.9,
                                lineHeight: 1.6,
                                textShadow: '1px 1px 3px rgba(0,0,0,0.7)',
                                fontSize: { xs: '0.9rem', md: '1.1rem' },
                                padding: 2,
                                paddingLeft: 0,
                                borderRadius: 2,
                            }}
                        >
                            {project.excerpt}
                        </Typography>
                    )}
                </motion.div>
            </Box>
        </>
    )
}

interface GalleryUIProps {
    projects: Project[]
    currentIndex: number
    currentProject: Project
    navigateToProject: (index: number) => void
    setIsDetailOpen: (open: boolean) => void
    getVideoUrl: (project: Project) => string | null
    theme: any
}

const GalleryUI: React.FC<GalleryUIProps> = ({
    projects,
    currentIndex,
    currentProject,
    navigateToProject,
    setIsDetailOpen,
    getVideoUrl,
    theme
}) => {
    return (
        <>
            {/* Controles de Navegación - Esquina Inferior Izquierda */}
            <Box
                sx={{
                    position: 'absolute',
                    bottom: 60,
                    left: 60,
                    zIndex: 20,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    borderRadius: 3,
                }}
            >
                <IconButton
                    onClick={() => navigateToProject(currentIndex - 1)}
                    disabled={currentIndex === 0}
                    sx={{
                        color: 'white',
                        width: 48,
                        height: 48,
                        '&:disabled': {
                            opacity: 0.3,
                            backgroundColor: alpha('#666', 0.3)
                        },
                        transition: 'all 0.3s ease'
                    }}
                >
                    <NavigateBeforeIcon />
                </IconButton>

                <Typography
                    variant="body1"
                    sx={{
                        color: 'white',
                        minWidth: 80,
                        textAlign: 'center',
                        fontWeight: 600,
                        fontSize: '0.9rem'
                    }}
                >
                    {currentIndex + 1} / {projects.length}
                </Typography>

                <IconButton
                    onClick={() => navigateToProject(currentIndex + 1)}
                    disabled={currentIndex === projects.length - 1}
                    sx={{
                        color: 'white',
                        width: 48,
                        height: 48,
                        '&:disabled': {
                            opacity: 0.3,
                            backgroundColor: alpha('#666', 0.3)
                        },
                        transition: 'all 0.3s ease'
                    }}
                >
                    <NavigateNextIcon />
                </IconButton>
            </Box>

            {/* Botón Info - Esquina Superior Izquierda */}
            <IconButton
                onClick={() => setIsDetailOpen(true)}
                sx={{
                    position: 'absolute',
                    top: 40,
                    left: 40,
                    zIndex: 20,
                    color: 'white',
                    backgroundColor: alpha('#000000', 0.6),
                    backdropFilter: 'blur(20px)',
                    width: 48,
                    height: 48,
                    border: `1px solid ${alpha('#fff', 0.1)}`,
                    '&:hover': {
                        backgroundColor: alpha(theme.palette.primary.main, 0.8),
                        transform: 'scale(1.1)'
                    },
                    transition: 'all 0.3s ease'
                }}
            >
                <InfoIcon />
            </IconButton>

            {/* Categorías - Esquina Superior Derecha */}
            <Box
                sx={{
                    position: 'absolute',
                    top: 40,
                    right: 40,
                    zIndex: 20,
                    display: 'flex',
                    gap: 1,
                    flexWrap: 'wrap',
                    justifyContent: 'flex-end',
                    maxWidth: 300,
                    padding: 2,
                    paddingLeft: 0,
                    borderRadius: 3,
                }}
            >
                {currentProject.categories?.slice(0, 3).map((category) => (
                    <Chip
                        key={category}
                        label={category}
                        size="small"
                        variant="outlined"
                        sx={{
                            color: 'white',
                            fontWeight: 500,
                            borderColor: '#fff',
                            fontSize: '0.7rem',
                        }}
                    />
                ))}
            </Box>

            {/* Indicadores de Proyecto - Esquina Inferior Derecha */}
            <Box
                sx={{
                    position: 'absolute',
                    bottom: 60,
                    right: 60,
                    zIndex: 20,
                    display: 'flex',
                    gap: 1.5,
                    background: alpha('#000000', 0.6),
                    backdropFilter: 'blur(20px)',
                    padding: 2,
                    borderRadius: 3,
                }}
            >
                {projects.map((project, index) => {
                    const hasVideo = getVideoUrl(project)
                    return (
                        <Box
                            key={index}
                            onClick={() => navigateToProject(index)}
                            sx={{
                                width: 10,
                                height: 10,
                                borderRadius: '50%',
                                backgroundColor: index === currentIndex ?
                                    theme.palette.primary.main :
                                    hasVideo ?
                                        alpha(theme.palette.primary.main, 0.5) :
                                        alpha('#fff', 0.3),
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    backgroundColor: theme.palette.primary.main,
                                    transform: 'scale(1.3)'
                                }
                            }}
                        />
                    )
                })}
            </Box>
        </>
    )
}

// Función helper estática para evitar dependencias de useCallback
const getVideoUrlStatic = (project: Project): string | null => {
    if (!project) return null

    if (project.videoUrl) {
        return project.videoUrl;
    }

    if (project.videoShowreel?.asset?.url) {
        return project.videoShowreel.asset.url;
    }

    if (project.videoShowreel) {
        return urlForFile(project.videoShowreel);
    }

    return null;
}

const renderPortableText = (content: any) => {
    if (!content) return null;

    if (Array.isArray(content)) {
        return content.map((block, index) => {
            if (block._type === 'block') {
                return (
                    <Typography
                        key={index}
                        component="div"
                        sx={{
                            mb: 2,
                            lineHeight: 1.7
                        }}
                    >
                        {block.children?.map((child: any, childIndex: number) => (
                            <span key={childIndex}>
                                {child.text}
                            </span>
                        ))}
                    </Typography>
                );
            }
            return null;
        });
    }

    // Si es un string simple, renderízalo normalmente
    return <Typography>{content}</Typography>;
};
