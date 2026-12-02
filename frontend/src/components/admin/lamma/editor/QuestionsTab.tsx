import { useEditor } from './editor-context';
import { ChoiceForm, ClassicForm } from './formats/ListForms';
import { PictureItemsForm } from './formats/PictureItemsForm';
import { ClickableForm, OrderUpForm, SortableForm } from './formats/DragForms';
import { PictureClickForm } from './formats/PictureClickForm';
import { MapForm } from './formats/MapForm';
import { GridForm } from './formats/GridForm';

/** The form for the quiz's format. */
export function QuestionsTab() {
  const { doc } = useEditor();
  switch (doc.format) {
    case 'CLASSIC':
      return <ClassicForm />;
    case 'MULTIPLE_CHOICE':
      return <ChoiceForm />;
    case 'SLIDESHOW':
    case 'PICTURE_BOX':
      return <PictureItemsForm />;
    case 'ORDER_UP':
      return <OrderUpForm />;
    case 'SORTABLE':
      return <SortableForm />;
    case 'CLICKABLE':
      return <ClickableForm />;
    case 'PICTURE_CLICK':
      return <PictureClickForm />;
    case 'MAP':
      return <MapForm />;
    case 'GRID':
      return <GridForm />;
    default:
      return <p className="text-sm text-muted-foreground">This format has no form; use the JSON tab.</p>;
  }
}
