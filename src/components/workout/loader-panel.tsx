import { useState, useRef } from 'react';
import type { WorkoutData } from '@/types/workout';
import { validatorsService } from '@/services/validators.service';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, FileJson } from 'lucide-react';

interface LoaderPanelProps {
  onLoad: (data: WorkoutData) => void;
}

export function LoaderPanel({ onLoad }: LoaderPanelProps) {
  const [jsonText, setJsonText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleValidateAndLoad = (text: string) => {
    setError(null);
    
    try {
      const parsed = JSON.parse(text);
      const result = validatorsService.validateInput(parsed);
      
      if (!result.valid) {
        setError(result.error || 'Ошибка валидации');
        return;
      }
      
      if (result.data) {
        onLoad(result.data);
      }
    } catch (err) {
      setError('Неверный формат JSON');
    }
  };

  const handleTextLoad = () => {
    handleValidateAndLoad(jsonText);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const sizeValidation = validatorsService.validateFileSize(file);
    if (!sizeValidation.valid) {
      setError(sizeValidation.error || 'Ошибка размера файла');
      return;
    }

    const typeValidation = validatorsService.validateFileType(file);
    if (!typeValidation.valid) {
      setError(typeValidation.error || 'Неверный тип файла');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      handleValidateAndLoad(text);
    };
    reader.onerror = () => {
      setError('Не удалось прочитать файл');
    };
    reader.readAsText(file);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Загрузить тренировку</CardTitle>
        <CardDescription>
          Вставьте JSON с данными тренировки или загрузите файл
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="json-input" className="text-sm font-medium">
            JSON тренировки
          </label>
          <Textarea
            id="json-input"
            placeholder='{"format": "3 круга × ~5 мин / круг", "blocks": [...]}'
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            className="min-h-[200px] font-mono text-sm"
            aria-label="JSON тренировки"
          />
        </div>

        <div className="flex gap-2">
          <Button onClick={handleTextLoad} disabled={!jsonText.trim()}>
            <FileJson className="mr-2 h-4 w-4" />
            Загрузить из текста
          </Button>
          
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="mr-2 h-4 w-4" />
            Загрузить файл
          </Button>
          
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileUpload}
            className="hidden"
            aria-label="Выбрать JSON файл"
          />
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="mt-4 p-4 bg-muted rounded-lg">
          <h3 className="font-semibold mb-2 text-sm">Пример формата:</h3>
          <pre className="text-xs overflow-x-auto">
{`{
  "format": "3 круга × ~5 мин / круг",
  "blocks": [
    {
      "block_name": "Мобильность тела",
      "exercises": [
        {
          "name": "Кошка–корова",
          "reps_or_time": "10"
        }
      ]
    }
  ],
  "recommendations": {
    "between_exercises": "Без пауз"
  }
}`}
          </pre>
        </div>
      </CardContent>
    </Card>
  );
}
