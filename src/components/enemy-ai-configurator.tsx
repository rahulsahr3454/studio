"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getEnemyBehaviorAction } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Slider } from '@/components/ui/slider';
import { Bot, Loader2, Shield, Sword, Zap } from 'lucide-react';
import type { AdaptiveEnemyBehaviorOutput } from '@/ai/flows/adaptive-enemy-behavior';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  playerSkillLevel: z.number().min(1).max(10),
  gameDifficulty: z.enum(['EASY', 'NORMAL', 'HARD']),
  enemyType: z.string().min(1, "Enemy type is required."),
});

export default function EnemyAiConfigurator() {
  const [loading, setLoading] = useState(false);
  const [behavior, setBehavior] = useState<AdaptiveEnemyBehaviorOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      playerSkillLevel: 5,
      gameDifficulty: 'NORMAL',
      enemyType: 'Goblin',
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setLoading(true);
    setBehavior(null);
    const result = await getEnemyBehaviorAction(values);
    if(result.data){
        setBehavior(result.data);
    } else if (result.error) {
        toast({
            variant: "destructive",
            title: "AI Error",
            description: result.error,
        });
    }
    setLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Adaptive Enemy AI</CardTitle>
        <CardDescription>Configure parameters to see how the AI adjusts enemy behavior.</CardDescription>
      </CardHeader>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Player Skill: {form.watch('playerSkillLevel')}</Label>
            <Slider
              value={[form.watch('playerSkillLevel')]}
              onValueChange={(value) => form.setValue('playerSkillLevel', value[0])}
              min={1}
              max={10}
              step={1}
            />
          </div>
          <div className="space-y-2">
            <Label>Game Difficulty</Label>
            <RadioGroup
              value={form.watch('gameDifficulty')}
              onValueChange={(value) => form.setValue('gameDifficulty', value as 'EASY' | 'NORMAL' | 'HARD')}
              className="flex gap-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="EASY" id="r1" />
                <Label htmlFor="r1">Easy</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="NORMAL" id="r2" />
                <Label htmlFor="r2">Normal</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="HARD" id="r3" />
                <Label htmlFor="r3">Hard</Label>
              </div>
            </RadioGroup>
          </div>
          <div className="space-y-2">
            <Label htmlFor="enemyType">Enemy Type</Label>
            <Input id="enemyType" {...form.register('enemyType')} placeholder="e.g., Goblin, Orc" />
            {form.formState.errors.enemyType && <p className="text-sm text-destructive">{form.formState.errors.enemyType.message}</p>}
          </div>
          {behavior && (
            <Card className="bg-primary/10">
              <CardHeader className="p-4">
                <CardTitle className="text-base">Generated Behavior</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-3 gap-4 p-4 pt-0 text-center">
                <div className="flex flex-col items-center gap-1">
                  <Sword className="h-6 w-6 text-primary" />
                  <span className="text-lg font-bold">{behavior.attackDamage}</span>
                  <span className="text-xs text-muted-foreground">Damage</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Shield className="h-6 w-6 text-primary" />
                  <span className="text-lg font-bold">{behavior.movementSpeed}</span>
                  <span className="text-xs text-muted-foreground">Speed</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Zap className="h-6 w-6 text-primary" />
                  <span className="text-lg font-bold">{behavior.attackFrequency}</span>
                  <span className="text-xs text-muted-foreground">Frequency</span>
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bot className="mr-2 h-4 w-4" />}
            Get AI Behavior
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
