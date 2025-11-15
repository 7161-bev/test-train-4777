import type { Block as BlockType, Exercise } from '@/types/workout';
import { Block } from './block';

interface BlocksListProps {
  blocks: BlockType[];
  onUpdateExercise: (id: string, updates: Partial<Exercise['meta']>) => void;
}

export function BlocksList({ blocks, onUpdateExercise }: BlocksListProps) {
  return (
    <div className="space-y-8">
      {blocks.map((block, index) => (
        <Block
          key={`${block.block_name}-${index}`}
          block={block}
          onUpdateExercise={onUpdateExercise}
        />
      ))}
    </div>
  );
}
