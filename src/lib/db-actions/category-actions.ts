'use server'

import { prisma } from "@/lib/prisma"
import { canManageTaxonomy, requireStaff } from "@/lib/auth-guards"
import * as taxonomy from "@/lib/data/taxonomy"
import { refreshNotes } from "@/lib/data/notes"
import { revalidatePath } from "next/cache"
import { isDuplicate } from "@/lib/prisma-errors"
import { z } from "zod"

const categorySchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters").max(50),
    slug: z.string().min(2).max(50).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
        message: "Slug must contain only lowercase letters, numbers, and hyphens"
    }),
    description: z.string().max(200).optional().nullable(),
    image: z
        .string()
        .refine(
            (val) => {
                if (!val) return true;
                if (/^\/(?![/\\])/.test(val)) return true;
                try {
                    return new URL(val).protocol === "https:";
                } catch {
                    return false;
                }
            },
            { message: "Image must be an https URL or relative path" }
        )
        .optional()
        .nullable()
})


async function createCategory(formData: FormData) {
    if (!(await canManageTaxonomy())) {
        return { success: false, message: 'Not authorized.' }
    }

    const validatedFields = categorySchema.safeParse({
        name: formData.get('name'),
        slug: formData.get('slug'),
        description: formData.get('description') || null,
        image: formData.get('image') || null,
    })

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Missing fields. Failed to create category.',
            success: false
        }
    }

    const { name, slug, description, image } = validatedFields.data

    try {
        await prisma.category.create({
            data: {
                name,
                slug,
                description,
                image,
            },
        })

        revalidatePath('/blog/dashboard')
        return {
            success: true,
            message: 'Category created successfully.'
        }
    } catch (error) {
        return {
            success: false,
            message: isDuplicate(error)
                ? 'Another category already has this name or slug.'
                : 'Database error. Failed to create category.',
        }
    }
}

async function updateCategory(id: number, formData: FormData) {
    if (!(await canManageTaxonomy())) {
        return { success: false, message: 'Not authorized.' }
    }

    const validatedFields = categorySchema.safeParse({
        name: formData.get('name'),
        slug: formData.get('slug'),
        description: formData.get('description') || null,
        image: formData.get('image') || null,
    })

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Missing fields. Failed to update category.',
            success: false
        }
    }

    const { name, slug, description, image } = validatedFields.data

    try {
        await prisma.category.update({
            where: { id },
            data: {
                name,
                slug,
                description,
                image,
            },
        })

        revalidatePath('/blog/dashboard')
        refreshNotes() // notes show the name and link to the slug
        return {
            success: true,
            message: 'Category updated successfully.'
        }
    } catch (error) {
        return {
            success: false,
            message: isDuplicate(error)
                ? 'Another category already has this name or slug.'
                : 'Database error. Failed to update category.',
        }
    }
}

async function deleteCategory(id: number) {
    if (!(await canManageTaxonomy())) {
        return { success: false, message: 'Not authorized.' }
    }

    try {
        const category = await prisma.category.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { posts: true },
                },
            },
        })

        if (category?._count.posts && category._count.posts > 0) {
            return {
                success: false,
                message: 'Cannot delete a category that has posts assigned to it'
            }
        }

        await prisma.category.delete({
            where: { id },
        })

        revalidatePath('/blog/dashboard')
        return {
            success: true,
            message: 'Category deleted successfully'
        }
    } catch {
        return {
            success: false,
            message: 'Failed to delete category'
        }
    }
}

export async function getAllCategories(
    params: Parameters<typeof taxonomy.getAllCategories>[0] = {}
) {
    await requireStaff()
    return taxonomy.getAllCategories(params)
}

export {
    createCategory,
    updateCategory,
    deleteCategory
}
