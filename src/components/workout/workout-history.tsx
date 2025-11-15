import type { WorkoutHistory } from '@/types/workout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Calendar, Trash2, Eye } from 'lucide-react';

interface WorkoutHistoryProps {
  history: WorkoutHistory[];
  onLoadHistoryItem: (item: WorkoutHistory) => void;
  onDeleteHistoryItem: (id: string) => void;
}

export function WorkoutHistory({ history, onLoadHistoryItem, onDeleteHistoryItem }: WorkoutHistoryProps) {
  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const getCompletedCount = (item: WorkoutHistory) => {
    let completed = 0;
    let total = 0;
    
    item.data.blocks.forEach((block) => {
      block.exercises.forEach((exercise) => {
        total++;
        if (exercise.meta.done) completed++;
      });
    });
    
    return { completed, total };
  };

  if (history.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>История тренировок</CardTitle>
          <CardDescription>Нет сохраненных тренировок</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Calendar className="mr-2 h-4 w-4" />
          История тренировок ({history.length})
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>История тренировок</DialogTitle>
          <DialogDescription>
            Просмотр и загрузка предыдущих тренировок
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-3">
            {history.map((item) => {
              const { completed, total } = getCompletedCount(item);
              
              return (
                <Card key={item.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{formatDate(item.timestamp)}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {item.data.format}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Выполнено: {completed} / {total} упражнений
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Блоков: {item.data.blocks.length}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onLoadHistoryItem(item)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onDeleteHistoryItem(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
