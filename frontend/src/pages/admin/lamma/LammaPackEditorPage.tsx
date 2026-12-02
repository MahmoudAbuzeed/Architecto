import { useParams } from 'react-router-dom';
import { NewPackForm } from '@/components/admin/lamma/editor/NewPackForm';
import { PackEditor } from '@/components/admin/lamma/editor/PackEditor';

/** `/admin/lamma/quizzes/new` makes a house pack; `/admin/lamma/quizzes/:id/edit` edits any quiz. */
export default function LammaPackEditorPage() {
  const { id } = useParams();
  return id ? <PackEditor quizId={id} /> : <NewPackForm />;
}
