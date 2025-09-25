"use server";

import { generateLevelLayout } from "@/ai/flows/generate-level-layout";
import { adaptiveEnemyBehavior, AdaptiveEnemyBehaviorInput } from "@/ai/flows/adaptive-enemy-behavior";
import { z } from "zod";

const generateLevelSchema = z.object({
    difficulty: z.enum(['easy', 'medium', 'hard']),
    theme: z.string().min(1, "Theme is required").max(50, "Theme is too long"),
});

export async function generateLevelAction(prevState: any, formData: FormData) {
    const validatedFields = generateLevelSchema.safeParse({
        difficulty: formData.get('difficulty'),
        theme: formData.get('theme'),
    });

    if (!validatedFields.success) {
        return {
            message: "Invalid form data.",
            errors: validatedFields.error.flatten().fieldErrors,
            layout: null,
        };
    }
    
    try {
        const result = await generateLevelLayout(validatedFields.data);
        return {
            message: "Level generated successfully.",
            layout: result.layout,
        };
    } catch (error) {
        return {
            message: "Failed to generate level. Please try again.",
            layout: null,
        };
    }
}


const enemyBehaviorSchema = z.object({
  playerSkillLevel: z.coerce.number().min(1).max(10),
  gameDifficulty: z.enum(['EASY', 'NORMAL', 'HARD']),
  enemyType: z.string().min(1, "Enemy type is required.").max(50, "Enemy type is too long"),
});


export async function getEnemyBehaviorAction(input: AdaptiveEnemyBehaviorInput) {
    const validatedFields = enemyBehaviorSchema.safeParse(input);

    if (!validatedFields.success) {
        return { error: "Invalid input.", data: null };
    }

    try {
        const result = await adaptiveEnemyBehavior(validatedFields.data);
        return { data: result, error: null };
    } catch (e) {
        return { error: "Failed to get enemy behavior.", data: null };
    }
}
