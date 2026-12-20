'use server'

import { prisma } from "@/lib/prisma"
import { canManageTaxonomy, requireStaff } from "@/lib/auth-guards"
import * as taxonomy from "@/lib/data/taxonomy"
import { refreshNotes } from "@/lib/data/notes"
import { revalidatePath } from "next/cache"
import { isDuplicate } from "@/lib/prisma-errors"
import { z } from "zod"

const tagSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters").max(30),
    slug: z.string().min(2).max(30).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
        message: "Slug must contain only lowercase letters, numbers, and hyphens"
    })
})

import { TagFormState } from "@/lib/types/form-types"

export async function createTag(prevState: TagFormState, formData: FormData) {
    if (!(await canManageTaxonomy())) {
        return { success: false, message: 'Not authorized.' }
    }

    const validatedFields = tagSchema.safeParse({
        name: formData.get('name'),
        slug: formData.get('slug'),
    })

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Missing fields. Failed to create tag.',
            success: false
        }
    }

    const { name, slug } = validatedFields.data

    try {
        await prisma.tag.create({
            data: {
                name,
                slug,
            },
        })

        revalidatePath('/blog/dashboard')
        return {
            success: true,
            message: 'Tag created successfully.'
        }
    } catch (error) {
        return {
            success: false,
            message: isDuplicate(error)
                ? 'Another tag already has this name or slug.'
                : 'Database error. Failed to create tag.',
        }
    }
}

export async function updateTag(id: number, prevState: TagFormState, formData: FormData) {
    if (!(await canManageTaxonomy())) {
        return { success: false, message: 'Not authorized.' }
    }

    const validatedFields = tagSchema.safeParse({
        name: formData.get('name'),
        slug: formData.get('slug'),
    })

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Missing fields. Failed to update tag.',
            success: false
        }
    }

    const { name, slug } = validatedFields.data

    try {
        await prisma.tag.update({
            where: { id },
            data: {
                name,
                slug,
            },
        })

        revalidatePath('/blog/dashboard')
        refreshNotes() // notes show the name and link to the slug
        return {
            success: true,
            message: 'Tag updated successfully.'
        }
    } catch (error) {
        return {
            success: false,
            message: isDuplicate(error)
                ? 'Another tag already has this name or slug.'
                : 'Database error. Failed to update tag.',
        }
    }
}

export async function deleteTag(id: number) {
    if (!(await canManageTaxonomy())) {
        return { success: false, message: 'Not authorized.' }
    }

    try {
        const tag = await prisma.tag.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { posts: true },
                },
            },
        })

        if (tag?._count.posts && tag._count.posts > 0) {
            return {
                success: false,
                message: 'Cannot delete a tag that is used by posts'
            }
        }

        await prisma.tag.delete({
            where: { id },
        })

        revalidatePath('/blog/dashboard')
        return {
            success: true,
            message: 'Tag deleted successfully'
        }
    } catch {
        return {
            success: false,
            message: 'Failed to delete tag'
        }
    }
}

export async function getAllTags(
    params: Parameters<typeof taxonomy.getAllTags>[0] = {}
) {
    await requireStaff()
    return taxonomy.getAllTags(params)
}
