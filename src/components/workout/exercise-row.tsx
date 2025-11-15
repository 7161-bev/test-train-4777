import { useState, useCallback, useRef, useEffect } from 'react';
import type { Exercise, Difficulty } from '@/types/workout';
import { audioService } from '@/services/audio.service';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Mic, Square, Play, Trash2, Loader2 } from 'lucide-react';

interface ExerciseRowProps {
  exercise: Exercise;
  onUpdate: (id: string, updates: Partial<Exercise['meta']>) => void;
}

const difficulties: Difficulty[] = ['', 'не выполнил', 'сложно', 'нормально', 'легко'];

export function ExerciseRow({ exercise, onUpdate }: ExerciseRowProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const noteTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (noteTimerRef.current) {
        clearTimeout(noteTimerRef.current);
      }
    };
  }, []);

  const handleDoneChange = useCallback((checked: boolean) => {
    onUpdate(exercise.id, { done: checked });
  }, [exercise.id, onUpdate]);

  const handleDifficultyChange = useCallback((value: Difficulty) => {
    onUpdate(exercise.id, { difficulty: value });
  }, [exercise.id, onUpdate]);

  const handleNoteChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    
    if (noteTimerRef.current) {
      clearTimeout(noteTimerRef.current);
    }

    noteTimerRef.current = setTimeout(() => {
      onUpdate(exercise.id, { note: value });
    }, 300);
  }, [exercise.id, onUpdate]);

  const handleStartRecording = useCallback(async () => {
    try {
      setIsProcessing(true);
      await audioService.startRecording(exercise.id);
      setIsRecording(true);
    } catch (error) {
      console.error('Failed to start recording:', error);
      alert(error instanceof Error ? error.message : 'Ошибка записи');
    } finally {
      setIsProcessing(false);
    }
  }, [exercise.id]);

  const handleStopRecording = useCallback(async () => {
    try {
      setIsProcessing(true);
      const audioData = await audioService.stopRecording(exercise.id);
      setIsRecording(false);
      onUpdate(exercise.id, { audio: audioData });
    } catch (error) {
      console.error('Failed to stop recording:', error);
      alert(error instanceof Error ? error.message : 'Ошибка остановки записи');
    } finally {
      setIsProcessing(false);
    }
  }, [exercise.id, onUpdate]);

  const handlePlayAudio = useCallback(() => {
    if (exercise.meta.audio?.blobUrl) {
      const audio = new Audio(exercise.meta.audio.blobUrl);
      audio.play().catch(err => {
        console.error('Failed to play audio:', err);
        alert('Не удалось воспроизвести аудио');
      });
    }
  }, [exercise.meta.audio?.blobUrl]);

  const handleDeleteAudio = useCallback(() => {
    if (exercise.meta.audio?.blobUrl) {
      audioService.revokeObjectURL(exercise.meta.audio.blobUrl);
    }
    onUpdate(exercise.id, { audio: undefined });
  }, [exercise.id, exercise.meta.audio?.blobUrl, onUpdate]);

  return (
    <tr className="border-b border-border hover:bg-muted/50">
      <td className="p-4">
        <Checkbox
          checked={exercise.meta.done}
          onCheckedChange={handleDoneChange}
          aria-label={`Отметить выполнение: ${exercise.name}`}
        />
      </td>
      <td className="p-4 font-medium">{exercise.name}</td>
      <td className="p-4 text-muted-foreground">{exercise.reps_or_time}</td>
      <td className="p-4">
        <Select value={exercise.meta.difficulty} onValueChange={handleDifficultyChange}>
          <SelectTrigger className="w-[160px]" aria-label="Сложность">
            <SelectValue placeholder="Не выбрано" />
          </SelectTrigger>
          <SelectContent>
            {difficulties.map((diff) => (
              <SelectItem key={diff || 'empty'} value={diff}>
                {diff || 'Не выбрано'}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </td>
      <td className="p-4">
        <Textarea
          placeholder="Заметки..."
          defaultValue={exercise.meta.note}
          onChange={handleNoteChange}
          className="min-h-[60px] resize-none"
          aria-label="Заметки"
        />
      </td>
      <td className="p-4">
        <div className="flex gap-2">
          {!isRecording && !exercise.meta.audio && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleStartRecording}
              disabled={isProcessing}
              aria-label="Начать запись"
            >
              {isProcessing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </Button>
          )}
          {isRecording && (
            <Button
              size="sm"
              variant="destructive"
              onClick={handleStopRecording}
              disabled={isProcessing}
              aria-label="Остановить запись"
            >
              {isProcessing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Square className="h-4 w-4" />
              )}
            </Button>
          )}
          {!isRecording && exercise.meta.audio && (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={handlePlayAudio}
                aria-label="Воспроизвести"
              >
                <Play className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleDeleteAudio}
                aria-label="Удалить запись"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}
