import type { Block as BlockType, Exercise } from '@/types/workout';
import { ExerciseRow } from './exercise-row';

interface BlockProps {
  block: BlockType;
  onUpdateExercise: (id: string, updates: Partial<Exercise['meta']>) => void;
}

export function Block({ block, onUpdateExercise }: BlockProps) {
  return (
    <section className="space-y-4 mb-8" aria-labelledby={`block-${block.block_name}`}>
      <h2 id={`block-${block.block_name}`} className="text-2xl font-bold">
        {block.block_name}
      </h2>
      
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full">
          <thead className="bg-muted">
            <tr>
              <th className="p-4 text-left font-semibold w-[60px]">
                <span className="sr-only">Выполнено</span>
              </th>
              <th className="p-4 text-left font-semibold">Упражнение</th>
              <th className="p-4 text-left font-semibold">Повторы/Время</th>
              <th className="p-4 text-left font-semibold">Сложность</th>
              <th className="p-4 text-left font-semibold">Заметки</th>
              <th className="p-4 text-left font-semibold">Аудио</th>
            </tr>
          </thead>
          <tbody>
            {block.exercises.map((exercise) => (
              <ExerciseRow
                key={exercise.id}
                exercise={exercise}
                onUpdate={onUpdateExercise}
              />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
